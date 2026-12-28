const test=require('node:test'),assert=require('node:assert/strict'),fixture=require('./library_fixture.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
test('multi isolation, XML bounds, lock and staged recovery',()=>{
 const c=fixture(),rpc=c.libraryRequest;
 assert.match(c.libraryPage_(),/Deep XML/);
 c.busy=true;assert.throws(()=>rpc('open'),/busy/);c.busy=false;
 const db=rpc('open').db;
 db.preferences.titles='=IMPORTXML("bad")';
 rpc('save',{revision:0,db});
 assert.throws(()=>rpc('save',{revision:0,db}),/Another/);
 assert.equal(c.sheets.get('Private profile').getRange(2,5).getValues()[0][0][0],'~');
 const flush=c.SpreadsheetApp.flush;
 c.SpreadsheetApp.flush=()=>{throw Error('sensitive text');};
 assert.throws(()=>rpc('save',{revision:1,db}),/Check private/);
 c.SpreadsheetApp.flush=flush;
 assert.equal(rpc('open').db.revision,1);
 assert.throws(()=>rpc('save',{revision:1,db:{...db,manual:Array.from({length:52},()=>({field:'extra',value:'x'.repeat(60000)}))}}),/capacity/);
 const d=fixture();d.props.set('JR_INSTALL','test');assert.throws(()=>d.libraryRequest('open'));
});
test('legacy active and draft preserved, interrupted migration retry, stale and duplicate protection',()=>{
 const c=fixture(),rpc=c.libraryRequest,p=c.radarBlank();
 p.personal.fullName='Synthetic Candidate';p.preferences.cities={rule:'Preferred',value:'Example City'};
 p.domains[0].enabled=true;
 c.loadRadarProfile();
 c.changeRadarProfile('confirm',0,p,1,true);
 p.personal.fullName='Edited Draft';c.changeRadarProfile('draft',1,p,4,false);
 const backup=clone(rpc('backup',{revision:0}));
 const args={revision:0,legacy:2,consent:'MIGRATE'};
 assert.throws(()=>rpc('migrate',{...args,legacy:1}));
 const flush=c.SpreadsheetApp.flush;c.SpreadsheetApp.flush=()=>{throw Error('disk');};
 assert.throws(()=>rpc('migrate',args));c.SpreadsheetApp.flush=flush;
 assert.equal(rpc('open').db.records.length,0);
 rpc('migrate',args);
 const db=rpc('open').db;
 assert.equal(db.records.length,2);assert.equal(db.preferences.cities,'Example City');
 assert.equal(db.records[1].versions[0].facts[0].value,'Edited Draft');
 assert.deepEqual(clone(rpc('backup',{revision:1})),backup);
 assert.throws(()=>rpc('migrate',{...args,revision:1}));
});
test('Drive owner-only validation, checksum, idempotence, lost permissions, deletion',()=>{
 const c=fixture(),rpc=c.libraryRequest,db=rpc('open').db;
 const data=Buffer.from('synthetic'),id='a'.repeat(32);
 db.checkpoints=[{id,filename:'a.txt',size:data.length}];rpc('save',{revision:0,db});
 const args={revision:1,version:id,hash:c.libraryHash_(data),data:data.toString('base64'),format:'TXT'};
 assert.throws(()=>rpc('upload',{...args,hash:'b'.repeat(64)}));
 rpc('upload',args);rpc('upload',args);assert.equal(c.files.size,1);
 const f=[...c.files.values()][0];assert.deepEqual(Buffer.from(f.bytes),data);
 f.shared=true;assert.throws(()=>rpc('upload',args));f.shared=false;
 f.permissions.push({type:'anyone'});assert.throws(()=>rpc('upload',args));f.permissions.pop();
 rpc('trash',args);assert.ok(f.trashed);delete c.Drive;assert.throws(()=>rpc('upload',args),/access/);
});
test('weak signal abstains, custom domains and legacy domain aliases work',()=>{
 const c=fixture();
 assert.equal(c.classifyDocument('SQL').length,0);
 assert.equal(c.classifyDocument('Robotics ROS','Robots = robotics, ROS')[0].name,'Robots');
 assert.ok(c.classifyDocument('Kubernetes Docker').some(x=>x.name==='DevOps'));
});
test('overlap, master provenance and exclusions',()=>{
 const c=fixture(),db=c.libraryBlank();
 for(const [id,org,skill] of [['1','One','K8s'],['2','Two','Kubernetes']]){
  db.records.push({active:id,versions:[{id,confirmed:true,domains:[],facts:[
   {section:'skills',field:'skill',value:skill},...Object.entries({organization:org,start:'2025-02',end:'2025-08'}).map(([field,value])=>({section:'work',field,value}))]}]});
 }
 const result=c.masterResult(db);
 assert.equal(result.pending.length,4);
 assert.equal(result.facts.find(x=>x.label.startsWith('skills')).sources.length,2);
 db.records[1].archived=true;assert.equal(c.masterResult(db).pending.length,0);
});
test('restore treats imports as drafts, rejects unsafe URLs and retains no foreign Drive references',()=>{
 const c=fixture(),rpc=c.libraryRequest,db=c.libraryBlank();
 const v={id:'f'.repeat(32),format:'TXT',filename:'file.txt',size:50,text:'Skills: Python',created:'time',hash:'f'.repeat(64),confirmed:true,
  original:true,domains:[],suggestions:[],facts:[{section:'personal',field:'github',value:'javascript:alert(1)',index:0,evidence:''}]};
 db.records.push({id:'a'.repeat(32),active:v.id,name:'Example',archived:false,updated:'time',versions:[v]});
 const restore=()=>rpc('restore',{consent:'RESTORE',db:clone(db),revision:0});
 assert.throws(restore,/Invalid/);
 v.facts[0].value='https://example.invalid';
 restore();
 const after=rpc('open').db.records[0].versions[0];
 assert.equal(after.original,false);assert.equal(after.confirmed,false);
 assert.throws(restore,/Another window/);
});
test('unrelated reserved-column content remains intact',()=>{
 const c=fixture(),db=c.libraryRequest('open').db;
 c.loadRadarProfile();
 const cell=c.sheets.get('Private profile').getRange(2,5);
 cell.setValue('User data');
 assert.throws(()=>c.libraryRequest('save',{revision:0,db}),/Invalid/);
 assert.equal(cell.getDisplayValue(),'User data');
});
