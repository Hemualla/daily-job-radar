const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/../Code.gs','utf8');
const now=Date.parse('2026-12-27T18:30:00Z'), date=new Date(now).toISOString();
function fixture(){
 const c=vm.createContext({Utilities:{formatDate:d=>new Date(+d+19800000).toISOString().slice(0,10)}});
 vm.runInContext(code+'\nthis.cfg=JR;',c);
 c.source=(url)=>({...c.jrSource('https://'+url),company:'Example',priority:'A',hours:1,enabled:true});
 c.budget=()=>c.jrBudget(Date.now()+50000,45,10);
 c.respond=(body,status=200,h={})=>{
  c.UrlFetchApp={fetchAll:([request])=>{
   c.req=request;
   return [{getResponseCode:()=>status,getHeaders:()=>h,getContentText:()=>JSON.stringify(body)}];
  }};
 };
 c.p=c.jrProfile(c.cfg.fields.map(x=>x[1]),c.cfg.domains.map(x=>[true,...x]));
 c.p.strict=true;
 return c;
}
const gh={id:2,title:'Data Engineer',absolute_url:'https://example.org/2',location:{name:'India'},content:'<p>SQL</p>'};
const wk={shortcode:'Ab',title:gh.title,url:gh.absolute_url,published_on:'2026-12-27',country:'India'};
const sr=id=>({id,name:gh.title,location:{country:'IN'},releasedDate:date});
test('20 unique pilot IDs, exact URLs, groups and private gate',()=>{
 const c=fixture(),boards=c.jrPilotBoards();
 assert.equal(new Set(boards.map(b=>b.key)).size,20);
 assert.ok(boards.every(b=>b.company&&b.url.startsWith('https://')));
 const rows=boards.map(b=>[true,b.company,b.career]);
 rows.push([true,'Another',boards[0].career],[true,'Free','https://freehire.me/api/v1/agent/jobs/search']);
 const reg=c.jrRegistry(rows,[],'all',false);
 assert.equal(reg.sources.filter(s=>s.enabled).length,20);
 assert.equal(reg.issues.length,1);
 assert.equal(c.jrRegistry(rows,[],'other',true).sources.filter(s=>s.enabled).length,1);
 for(const url of ['jobs.lever.co/..','jobs.ashbyhq.com/@x','user@jobs.lever.co/x','jobs.lever.co/a%2Fb','jobs.lever.co/a?u=bad'])
   assert.throws(()=>c.source(url));
});
test('selective import validates provenance, region, slug and formula safety',()=>{
 const c=fixture(),r={name:'=Demo',source:'ats-directory',board:'a',ats:'lever',careers_url:'https://jobs.lever.co/a'};
 const row=c.jrCareerRow(r);
 assert.equal(row[0],false);assert.equal(row[1][0],"'");assert.match(row[6],/CC BY/);
 for(const patch of [{region:'eu'},{source:'unknown'},{board:'b'},{ats:'other'}])assert.throws(()=>c.jrCareerRow({...r,...patch}));
});
test('Greenhouse update-only and selective details, invalid required fields',()=>{
 const c=fixture(),s=c.source('boards.greenhouse.io/test'),j=c.jrRaw({...gh,updated_at:date},s);
 assert.equal(j.published,null);assert.equal(j.updated,now);assert.equal(j.description,'SQL');
 assert.match(c.jrAdapter('gh').detail(s,j),/jobs\/2$/);
 assert.equal(c.jrAdapter('gh').detail(s,{...j,original:now}),null);
 assert.throws(()=>c.jrRaw({...gh,id:null},s));assert.equal(j.salaryMax,null);
});
test('Ashby preserves case, last publication, salary and unlisted exclusions',()=>{
 const c=fixture(),s=c.source('jobs.ashbyhq.com/Case-A'),r={id:'abc',jobUrl:gh.absolute_url,title:gh.title,
 publishedAt:date,compensation:{summaryComponents:[{compensationType:'Salary',minValue:42,currencyCode:'INR'}]}};
 assert.match(s.url,/Case-A/);
 const j=c.jrRaw(r,s);
 assert.equal(j.latest,now);assert.equal(j.original,null);assert.equal(j.salaryMin,42);
 assert.equal(c.jrRaw({...r,isListed:false},s),null);
});
test('Lever creation time and application link stay separate',()=>{
 const c=fixture(),s=c.source('jobs.lever.co/x');
 const j=c.jrRaw({id:'a',text:gh.title,createdAt:now,hostedUrl:gh.absolute_url,applyUrl:gh.absolute_url+'/apply',categories:{department:'QA'}},s);
 assert.equal(j.published,null);assert.equal(j.created,now);assert.equal(j.department,'QA');assert.match(j.apply,/apply$/);
 assert.equal(c.jrPage(s,Array(100).fill({}),100).next,200);
});
test('Workable repeats collapse and calendar precision survives',()=>{
 const c=fixture(),s=c.source('apply.workable.com/sample'),records=new Map();
 c.respond({jobs:[{...wk,city:'Pune'},{...wk,city:'Delhi'}]});
 const cp=c.jrCollectPage(s,{},records,c.budget(),null,now,()=>{});
 const j=[...records.values()][0];
 assert.equal(cp.count,1);assert.match(j.where,/Pune.*Delhi/);assert.equal(j.calendar,wk.published_on);
 assert.equal(j.published,null);assert.equal(c.jrDay(j,now),false);
});
test('FreeHire attribution, ignored values, reported dates and full text',()=>{
 const c=fixture(),s=c.source('freehire.me/api/v1/agent/jobs/search');
 assert.throws(()=>c.jrPage(s,{data:[],meta:{ignored_values:{countries:['IN']}}},0));
 assert.match(s.url,/description_format=text/);
 const j=c.jrRaw({title:'Intern',public_slug:'a',countries:['IN'],company:'X',posted_at:date,description:'SQL'},s);
 assert.equal(j.published,null);assert.equal(j.reported,now);assert.equal(j.description,'SQL');assert.match(j.link,/freehire.me/);
});
test('IST boundaries, future, expiration and missing timestamps',()=>{
 const c=fixture();
 assert.equal(c.jrTime('2026-12-28T00:00:00+05:30'),now);
 for(const t of [null,'2026-02-29T00:00:00Z','2026-12-28','2026-12-27T00:00:00'])assert.equal(c.jrTime(t),null);
 assert.equal(c.jrDay({published:now-1},now),false);
 assert.ok(c.jrFresh({published:now},now).includes('Posted today'));
 assert.ok(c.jrFresh({published:now+1},now).includes('Publication unknown'));
 assert.ok(c.jrFresh({first:now,deadline:now},now).includes('Application expired'));
 assert.ok(!c.jrFresh({first:now},now).includes('Posted today'));
});
test('native, requisition, tracking aliases, location evidence and distinct IDs',()=>{
 const c=fixture(),a={key:'gh:test|2',company:'Example',title:'Back-end Engineer',where:'Bangalore',source:'gh:test',
   description:'a'.repeat(150),descriptionFingerprint:'same',link:gh.absolute_url,platform:'Greenhouse'};
 const b={...a,key:'fh:IN|1',source:'fh:IN',company:'EXAMPLE',platform:'FreeHire',where:' Bengaluru ',title:'Backend Engineer',link:'https://example.org/go/1'};
 assert.equal(c.jrUnique([a,a]).length,1);
 assert.equal(c.jrUnique([b,a])[0].alternates.length,1);
 assert.equal(c.jrUnique([{...b,descriptionFingerprint:'other'},a])[1].duplicate,'review');
 assert.equal(c.jrUnique([{...b,descriptionFingerprint:'other',requisition:'1'},{...a,requisition:'1'}]).length,1);
 assert.equal(c.jrUnique([a,{...a,key:'gh:test|3'}]).length,2);
 assert.equal(c.jrContactKey('https://boards.greenhouse.io/x/?utm_campaign=m&b=2&ref=abc&a=1#apply'),'https://job-boards.greenhouse.io/x?a=1&b=2');
 assert.notEqual(c.jrContactKey(a.link+'?job=1'),c.jrContactKey(a.link+'?job=2'));
});
test('unchanged, modified, repost, removal, new ID review and reopening',()=>{
 const c=fixture(),s=c.source('jobs.ashbyhq.com/x'),records=new Map();
 const r={id:'a',title:gh.title,location:'India',jobUrl:gh.absolute_url,publishedAt:date,descriptionPlain:'SQL'};
 function visit(cycle,rows,complete=true){
   c.jrLifecyclePage({records,cycle},s,rows.map(x=>c.jrRaw(x,s)),complete,now+cycle*1000);
   return records.get('as:x|a');
 }
 assert.equal(visit(1,[r]).lifecycle,'new');assert.equal(visit(2,[r]).history.length,1);
 r.descriptionPlain='Python';assert.equal(visit(3,[r]).lifecycle,'modified');
 r.publishedAt=new Date(now+2000).toISOString();
 assert.equal(visit(4,[r]).lifecycle,'reposted');assert.equal(visit(4,[r]).reposts,1);
 assert.equal(visit(5,[],false).misses,0);assert.equal(visit(5,[]).misses,1);
 assert.equal(visit(5,[]).status,'active');assert.equal(visit(6,[]).status,'removed');
 visit(7,[{...r,id:'b'}]);assert.equal(records.get('as:x|b').lifecycle,'possible repost');
 assert.equal(visit(8,[r]).lifecycle,'reopened');assert.equal(visit(9,[r]).first,now+1000);
});
test('SmartRecruiters cursor survives errors, repeats, replays and malformed pages',()=>{
 const c=fixture(),s=c.source('careers.smartrecruiters.com/x'),records=new Map();
 let cp={key:s.key};
 const run=()=>c.jrCollectPage(s,cp,records,c.budget(),null,now,(_,n)=>cp=n);
 c.respond({totalFound:2,content:[sr(1)]});run();assert.equal(cp.offset,1);
 assert.throws(run,/Repeated/);assert.equal(cp.offset,1);
 c.respond({totalFound:2,content:[]});assert.throws(run,/Incomplete/);
 c.respond({totalFound:3,content:[sr(2)]});assert.throws(run,/drift/);
 c.respond({},503);assert.throws(run,/503/);
 c.respond({totalFound:2,content:[sr(2)]});run();
 assert.match(c.req.url,/offset=1/);assert.equal(cp.offset,0);assert.equal(records.size,2);
});
test('conditional cache, retry classification and quota reservation',()=>{
 const c=fixture(),s=c.source('boards.greenhouse.io/x'),records=new Map();
 c.respond({jobs:[gh]},200,{ETag:'test'});
 const cp=c.jrCollectPage(s,{},records,c.budget(),null,now,()=>{});
 c.respond({},304);c.jrCollectPage(s,cp,records,c.budget(),null,now+1,()=>{});
 assert.equal(c.req.headers['If-None-Match'],'test');assert.equal(records.size,1);
 for(const code of [400,401,403,404])assert.equal(c.jrFailure(code,{},now,0).next,now+86400000);
 assert.equal(c.jrFailure(429,{'Retry-After':'600'},now,0).next,now+600000);
 assert.ok(c.jrFailure(503,{},now,4).next>=now+960000);
 let value;
 const props={getProperty:()=>value,setProperty:(_,v)=>value=v};
 const b=c.jrReserve(props,Date.now(),true);
 assert.equal(JSON.parse(value).trigger,360000);b.calls=3;b.settle();
 assert.equal(JSON.parse(value).calls,3);
 value=JSON.stringify({start:now,calls:16000,trigger:0});assert.equal(c.jrReserve(props,now,false),null);
 value=JSON.stringify({start:now,calls:0,trigger:3500000});assert.equal(c.jrReserve(props,now,true),null);
 assert.equal(c.jrCanRun({...b,stopped:()=>true}),false);
});
test('rotation respects disabled boards, old attempts and cooldown',()=>{
 const c=fixture(),a={key:'a',enabled:true,priority:'A'},b={...a,key:'b',priority:'D'};
 const health=new Map([['a',{attempt:now}],['b',{attempt:now-86400000}]]);
 assert.equal(c.jrQueue([a,b],health,now,false)[0].key,'b');
 health.set('a',{failures:1,next:now+1});assert.equal(c.jrQueue([a,{...b,enabled:false}],health,now,true).length,0);
});
test('Go skills, alternatives and ordinary prose',()=>{
 const c=fixture();
 for(const text of ['Go','Golang','Python, Go, SQL','Go developer'])assert.ok(c.jrSkills(text).includes('Go'));
 assert.ok(!c.jrSkills('Ready to go to work').includes('Go'));
 assert.ok(c.jrExperience('Minimum 5 years of experience, 0 years of experience preferred',0).hard);
 assert.ok(!c.jrExperience('Minimum 3 years of experience or equivalent education',0).hard);
 assert.ok(c.jrAnalyze({title:gh.title,where:'India',description:'Class of 2026 or 2027 only'},c.p));
});
// Minimal cell-backed Apps Script double. Unknown formatting calls are chainable.
function spreadsheet(){
 const c=fixture(),sheets=new Map(),props=new Map(),triggers=[];
 const chain=methods=>new Proxy(methods,{get:(obj,k,self)=>k in obj?obj[k]:()=>self});
 function insertSheet(name){
  const cells=new Map(),id=sheets.size+1;
  const sheet=chain({getSheetId:()=>id,getMaxRows:()=>1000,getMaxColumns:()=>26,getFilter:()=>null,
   getLastRow:()=>Math.max(0,...[...cells.keys()].map(k=>+k.split(':')[0])),
   appendRow:row=>sheet.getRange(sheet.getLastRow()+1,1,1,row.length).setValues([row]),
   getRange:(r,col,h=1,w=1)=>{
    if(typeof r==='string'){
     const [,a,i,b,j]=r.match(/^([A-Z])(\d+)(?::([A-Z])(\d+))?$/);
     col=a.charCodeAt(0)-64;r=+i;
     if(b){h=+j-r+1;w=b.charCodeAt(0)-63-col;}
    }
    const key=(i,j)=>(i+r)+':'+(j+col);
    const getValues=()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>cells.get(key(i,j))??''));
    const range=chain({getValues,getDisplayValues:getValues,getFormulas:()=>getValues().map(row=>row.map(()=>'')),
      clearContent:()=>{for(let i=0;i<h;i++)for(let j=0;j<w;j++)cells.delete(key(i,j));return range;},getDisplayValue:()=>getValues()[0][0],
      setValue:v=>{cells.set(key(0,0),v);return range;},
      setValues:rows=>{
        assert.equal(rows.length,h);
        rows.forEach((row,i)=>{assert.equal(row.length,w);row.forEach((v,j)=>cells.set(key(i,j),v));});
        return range;
      }});
    return range;
   }});
  sheets.set(name,sheet);return sheet;
 }
 const book=chain({getId:()=>'fixture',insertSheet,getSheets:()=>[...sheets.values()],getSheetByName:n=>sheets.get(n)});
 c.SpreadsheetApp={getActiveSpreadsheet:()=>book,flush:()=>{},getUi:()=>chain({}),newDataValidation:()=>chain({}),
   newRichTextValue:()=>chain({}),WrapStrategy:{WRAP:1}};
 c.PropertiesService={getDocumentProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})};
 c.ScriptApp={getProjectTriggers:()=>triggers,newTrigger:handler=>chain({create:()=>triggers.push({getHandlerFunction:()=>handler})}),
   deleteTrigger:t=>triggers.splice(triggers.indexOf(t),1)};
 c.LockService={getDocumentLock:()=>({tryLock:()=>!c.busy,releaseLock:()=>c.released=true})};
 return Object.assign(c,{sheets,props,triggers,book});
}
test('fresh setup, migration and real scan path preserve tracker, notes, overrides and preferences',()=>{
 const c=spreadsheet();c.setupRadar();
 const tab=n=>c.sheets.get(n),rows=tab('Sources').getRange(2,1,60,3).getValues();
 assert.equal(rows.filter(r=>r[0]).length,20);assert.equal(rows.filter(r=>r[2]).length,43);
 assert.equal(c.triggers.length,0);
 const source=tab('Sources').getRange(2,1,60,3);
 const custom=[true,'Custom','https://boards.greenhouse.io/fixture'];
 source.setValues([custom,...rows.slice(1).map(r=>[false,r[1],r[2]])]);
 const app=tab('Applications').getRange(2,1,1,7),track=['Custom','Role',gh.absolute_url,'saved','Applied','2026-12-27','keep'];
 app.setValues([track]);tab('Profile').getRange('B4').setValue('SQL');
 tab('Contacts').getRange('B4').setValue('Keep override');
 for(const n of [...c.sheets.keys()])if(n.startsWith('Radar ')){c.sheets.delete(n);c.props.delete('P2_'+n);}
 c.props.delete('P2_READY');
 c.setupRadar();c.setupRadar();
 c.respond({jobs:[{...gh,first_published:new Date(Date.now()-1000).toISOString()}]});
 assert.match(c.jrScan(),/1 total/);
 assert.equal(tab('Radar jobs').getLastRow(),2);
 assert.equal(tab('All matches').getRange('L5').getDisplayValue(),'Listed · Applied');
 c.respond({},503);c.jrScan();
 assert.match(tab('All matches').getRange('L5').getDisplayValue(),/Cached/);
 assert.deepEqual(app.getValues()[0],track);assert.deepEqual(source.getValues()[0],custom);
 assert.equal(tab('Contacts').getRange('B4').getDisplayValue(),'Keep override');
 assert.equal(tab('Profile').getRange('B4').getDisplayValue(),'SQL');
 assert.throws(()=>c.runRadarPilot(),/separate/);
 c.startRadar();c.resumeRadar();assert.equal(c.triggers.length,1);c.pauseRadar();assert.equal(c.triggers.length,0);
 c.stopRadar();assert.equal(c.jrScan(),'Stopped');
});
test('data flush failure leaves health unchanged, retry upserts one row',()=>{
 const c=spreadsheet();c.setupRadar();
 const jobs=()=>c.jrLoadTable(c.sheets.get('Radar jobs'),c.budget(),2,j=>j.key);
 const health=()=>c.jrLoadTable(c.sheets.get('Radar health'),c.budget(),16,j=>j.key);
 const dirty=new Map([['a',{key:'a'}]]),cp={key:'gh:test',offset:100,health:'Partial'};
 c.SpreadsheetApp.flush=()=>{throw Error('write failure');};
 assert.throws(()=>c.jrCommit(jobs(),health(),dirty,cp),/write failure/);
 assert.equal(health().data.size,0);
 c.SpreadsheetApp.flush=()=>{};c.jrCommit(jobs(),health(),dirty,cp);
 assert.equal(jobs().end,2);assert.equal(health().data.get(cp.key).offset,100);
});
test('overlap, reserved tab and provider cooldown isolation',()=>{
 const c=spreadsheet();c.busy=true;assert.match(c.jrScan(),/already/);
 c.busy=false;c.book.insertSheet('Radar jobs');assert.throws(()=>c.setupRadar(),/Reserved/);
 const d=spreadsheet();d.setupRadar();
 d.respond({},429,{'Retry-After':'300'});d.jrScan();
 assert.equal(d.sheets.get('Radar runtime').getRange('D2').getDisplayValue(),3);
 d.jrScan();assert.equal(d.sheets.get('Radar runtime').getRange('D3').getDisplayValue(),0);
});
test('pilot resumes after 3 requests and never adds a schedule or duplicates completed rows',()=>{
 const c=spreadsheet();c.props.set('P2_USAGE',JSON.stringify({start:Date.now(),calls:15997,trigger:0}));
 c.UrlFetchApp={fetchAll:([{url}])=>[{getResponseCode:()=>200,getContentText:()=>url.includes('lever')?'[]':'{"jobs":[]}'}]};
 assert.equal(c.runRadarPilot(),'3 of 20');c.props.delete('P2_USAGE');
 assert.equal(c.runRadarPilot(),'20 of 20');assert.equal(c.runRadarPilot(),'Pilot complete');
 assert.equal(c.sheets.size,1);assert.equal(c.triggers.length,0);
});
test('selective Greenhouse details respect cap and reuse previously verified results',()=>{
 const c=fixture(),s=c.source('boards.greenhouse.io/x'),records=new Map();
 let calls=0;
 c.UrlFetchApp={fetchAll:([{url}])=>{
  calls++;
  return [{getResponseCode:()=>200,getContentText:()=>JSON.stringify(url.includes('?')?{jobs:[gh,{...gh,id:3}]}:
    {id:+url.slice(-1),first_published:date})}];
 }};
 const budget=c.budget();budget.detailLimit=1;
 const cp=c.jrCollectPage(s,{},records,budget,c.p,now,()=>{});
 assert.equal(cp.pending,1);assert.equal(calls,2);
 const next=c.jrCollectPage(s,cp,records,c.budget(),c.p,now+100,()=>{});
 assert.equal(calls,4);assert.equal(next.pending,0);assert.equal(records.get('gh:x|3').original,now);
});
test('closed retention keeps identity and protects no-contact instructions beyond stored excerpt',()=>{
 const c=spreadsheet();c.setupRadar();
 const j=c.jrRaw({...gh,content:'x'.repeat(6400)+'\nNo direct emails.'},c.source('boards.greenhouse.io/x'));
 assert.equal(j.description.length,6000);assert.equal(c.jrAnalyze(j,c.p).contact.blocked,true);
 const t=c.jrLoadTable(c.sheets.get('Radar jobs'),c.budget(),2,r=>r.key);
 t.data.set(j.key,j);j.status='removed';j.seen=now;
 c.jrArchive(t,1,now+86400001);assert.equal(j.description,null);assert.equal(j.id,'2');
 assert.ok(j.descriptionFingerprint);
});
test('FreeHire redirect with matching board and native ID resolves to employer',()=>{
 const c=fixture(),a=c.jrRaw(gh,c.source('boards.greenhouse.io/x'));
 const b={...a,platform:'FreeHire',source:'fh:IN',key:'fh:IN|b',provider:'greenhouse',external:'x:2',
   link:'https://example.org/go',listing:null,descriptionFingerprint:null};
 const rows=c.jrUnique([b,a]);
 assert.equal(rows.length,1);assert.equal(rows[0].key,a.key);assert.equal(rows[0].alternates[0].key,b.key);
});
test('a data-only commit cannot reuse a pre-interruption validator',()=>{
 const c=fixture(),s=c.source('boards.greenhouse.io/x'),records=new Map();
 c.respond({jobs:[gh]},200,{ETag:'v1'});
 const cp=c.jrCollectPage(s,{},records,c.budget(),null,now,()=>{});
 c.respond({jobs:[{...gh,content:'changed'}]},200,{ETag:'v2'});
 assert.throws(()=>c.jrCollectPage(s,cp,records,c.budget(),null,now+1,()=>{throw Error('interrupted');}));
 c.respond({jobs:[gh]},200,{ETag:'v1'});
 c.jrCollectPage(s,cp,records,c.budget(),null,now+2,()=>{});
 assert.equal(c.req.headers['If-None-Match'],undefined);assert.equal(records.get('gh:x|2').description,'SQL');
});
test('isolated pilot, resume draft, approval, concurrency, rollback, private reset and isolation',()=>{
 const a=spreadsheet(),b=spreadsheet();
 a.radarStore_(true,true);b.radarStore_(true,true);
 const p=a.loadRadarProfile().profile;
 p.personal.fullName='=IMPORTDATA("example")';
 p.domains[0].enabled=true;p.useForDiscovery=true;
 p.preferences.countries={value:'Australia, India',rule:'Preferred'};
 const draft=a.changeRadarProfile('draft',0,p,6,false);
 assert.equal(draft.draft,true);assert.equal(a.loadRadarProfile().step,6);
 assert.equal(b.loadRadarProfile().profile.personal.fullName,undefined);
 assert.throws(()=>a.changeRadarProfile('confirm',1,p,0,false),/confirmation/);
 const first=a.changeRadarProfile('confirm',1,p,0,true);
 assert.equal(first.version,1);assert.equal(first.profile.useForDiscovery,false);
 assert.equal(first.profile.personal._.fullName.verified,true);
 assert.equal(a.sheets.get('Private profile').getRange(2,2).getDisplayValue()[0],'~');
 assert.throws(()=>a.changeRadarProfile('draft',1,p,1),/changed/);
 p.personal.fullName='Different Example';
 const second=a.changeRadarProfile('confirm',2,p,0,true);
 assert.equal(second.version,2);
 assert.equal(a.changeRadarProfile('rollback',3,null,0,true).profile.personal.fullName[0],'=');
 assert.throws(()=>a.changeRadarProfile('reset',4,null,0,true),/confirmation/);
 a.changeRadarProfile('reset',4,null,0,'RESET');
 assert.equal(a.loadRadarProfile().version,0);
 assert.equal(a.sheets.get('Private profile').getLastRow(),1);assert.equal(a.triggers.length,0);
});
test('legacy preview, opt-in runtime overlay and reset leave user cells intact',()=>{
 const a=spreadsheet();a.setupRadar();
 const track=a.sheets.get('Applications').getRange('G2');track.setValue('Owner notes');
 const legacy=a.sheets.get('Profile').getRange('B4');legacy.setValue('SQL');
 assert.throws(()=>a.radarStore_(true,true),/blank/);
 const imported=a.previewLegacyRadar();assert.equal(imported.skills[0].skill,'SQL');
 const p=a.loadRadarProfile().profile,settings={confirmed:true};
 p.skills=[{skill:'Python'}];p.preferences.countries={value:'Australia',rule:'Mandatory'};
 p.domains[0].enabled=true;p.domains[0].excluded='architect';
 const profile={skills:['SQL']};
 a.changeRadarProfile('confirm',0,p,0,true);a.radarApply_(profile,settings);
 assert.equal(profile.skills[0],'SQL');
 p.useForDiscovery=true;
 a.changeRadarProfile('confirm',1,p,0,true);a.radarApply_(profile,settings);
 assert.equal(profile.skills[0][0],'Python');assert.equal(settings.confirmed,false);
 assert.equal(profile.locations[0].trim(),'australia');
 assert.equal(a.jrGroup('Data Engineer Architect','Australia',false,{...profile,exclude:[]}),null);
 a.changeRadarProfile('reset',2,null,0,'RESET');
 assert.equal(track.getDisplayValue(),'Owner notes');assert.equal(legacy.getDisplayValue(),'SQL');
});
test('failed replacement and incomplete writes never replace verified data',()=>{
 const a=spreadsheet();a.radarStore_(true,true);
 const p=a.loadRadarProfile().profile;p.domains[0].enabled=true;p.personal.fullName='First Example';
 a.changeRadarProfile('confirm',0,p,0,true);
 assert.throws(()=>a.changeRadarProfile('confirm',1,{schema:99},0,true));
 p.personal.fullName='New Example';
 const original=a.SpreadsheetApp.flush;
 a.SpreadsheetApp.flush=()=>{throw Error('mock write failure');};
 assert.throws(()=>a.changeRadarProfile('confirm',1,p,0,true));
 a.SpreadsheetApp.flush=original;
 assert.equal(a.loadRadarProfile().profile.personal.fullName,'First Example');
 assert.equal(a.loadRadarProfile().revision,1);
});
test('sheet-only starter requires confirmation and preserves unrelated cells',()=>{
 const a=spreadsheet();a.prepareProfileForm();
 const sheet=a.sheets.get('Profile starter');
 sheet.getRange(1,2,7,1).setValues(['Test','Pune','Python','Pune','2027','Data','ETL'].map(v=>[v]));
 assert.throws(()=>a.saveProfileForm(),/CONFIRM/);sheet.getRange('B8').setValue('CONFIRM');
 assert.equal(a.saveProfileForm().profile.skills[0].skill,'Python');assert.throws(()=>a.saveProfileForm());
 sheet.getRange('C9').setValue('Unrelated');
 a.changeRadarProfile('reset',1,null,0,'RESET');
 assert.equal(sheet.getRange('B1').getDisplayValue(),'');assert.equal(sheet.getRange('C9').getDisplayValue(),'Unrelated');
});
test('onboarding pilot opens only its isolated sheet and does not enable the engine',()=>{
 const a=spreadsheet();let html;
 a.HtmlService={createHtmlOutput:s=>{html=s;return {setWidth(){return this;},setHeight(){return this;}};}};
 a.runOnboardingPilot();a.runOnboardingPilot();
 assert.match(html,/Private to this spreadsheet/);assert.equal(a.sheets.size,1);
 assert.equal(a.triggers.length,0);assert.throws(()=>a.setupRadar(),/separate/);
 const b=spreadsheet();b.book.insertSheet('Notes').getRange('A1').setValue('Unrelated');
 assert.throws(()=>b.runOnboardingPilot(),/blank/);assert.equal(b.sheets.size,1);
});
