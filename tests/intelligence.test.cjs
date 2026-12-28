const test=require('node:test'),assert=require('node:assert/strict'),fixture=require('./library_fixture.cjs');
const copy=x=>JSON.parse(JSON.stringify(x));
const variants=[
 ['Machine Learning','AI/ML Engineer','PyTorch TensorFlow neural networks','Model training and feature engineering'],
 ['Cloud Engineering','Cloud Engineer','AWS VPC S3 CloudFormation','Built cloud infrastructure using Terraform'],
 ['Cybersecurity','Cybersecurity Engineer','Kali Linux Nmap OWASP','Led vulnerability assessment and threat detection'],
 ['Data Engineering','Data Engineer','Spark ETL dbt','Data pipelines with Kafka'],
 ['Full Stack Development','Full Stack Developer','React Node.js MERN','Full stack application'],
 ['Software Engineering','Software Engineer','Java Algorithms','Data structures and design patterns'],
 ['Mobile Development','Mobile Developer','Flutter Swift','Android and iOS client']
];
function synthetic(c){
 const db=c.libraryBlank();delete db.review;
 db.preferences.titles='Selected roles';
 db.records=variants.map(([name,role,skills,project],i)=>{
  const text=['Sample Candidate',role,'Education','Example Institute | B.Tech | '+(i?'2026':'2027'),
   'Skills','Python SQL Docker AWS Networking '+skills,'Experience','Intern at Sample Lab | Jan 2025 - Jun 2025',
   'Projects','Shared portal','- '+project].join('\n');
  const id=(i+1).toString().repeat(32);
  const fields=[['personal','fullName','Sample Candidate'],['education','graduationYear',i?'2026':'2027'],
   ['projects','title','Shared portal'],['projects','description',project],['internships','organization','Sample Lab'],
   ...['Python','SQL','Docker','AWS','Networking',skills.split(' ')[0]].map(x=>['skills','skill',x])];
  const facts=fields.map(([section,field,value],index)=>({section,field,value,index:section==='projects'?0:index,confidence:'High',evidence:value}));
  const v={id,filename:'document-'+i+'.txt',size:Buffer.byteLength(text),format:'TXT',text,hash:c.libraryHash_(text),
   original:false,created:'2026',confirmed:false,suggestions:[],domains:['Old'],facts};
  return {id:'a'.repeat(31)+i,name,versions:[v],active:id,archived:false,updated:'2026'};
 });
 return db;
}
function existing(c,db){
 const ctx=c.libraryLoad_();ctx.db.revision=13;c.libraryWrite_(ctx,db);
 return c.libraryRequest('open').db;
}
test('seven shared-background profiles, distinctive projects and no cross-version copying',()=>{
 const c=fixture(),db=synthetic(c),before=JSON.stringify(db);
 const start=performance.now(),plan=c.planAnalysis(db);
 console.log('seven analyses ms',Math.round(performance.now()-start));
 assert.equal(JSON.stringify(db),before);
 for(const [i,x] of plan.entries()){
  assert.equal(x.domains[0],variants[i][0],x.suggestions.map(s=>s.name).join(','));
  assert.ok(x.domains.length<=3);
 }
 const m=c.comparison(db);
 assert.ok(m.some(x=>x.value==='Python'&&x.ids.length===7));
 assert.ok(m.some(x=>x.value==='Shared portal'&&x.ids.length===7));
 assert.ok(m.some(x=>x.value==='PyTorch'&&x.ids.length===1));
});
test('generic mentions abstain and filename is only a hint',()=>{
 const c=fixture();
 for(const x of ['AWS','SQL','Networking','Docker','Python','AWS AWS AWS','Unrecognized specialization','Python SQL Docker Networking AWS']){
  assert.equal(c.proposed(c.classifyDocument(x,'','Cloud_Engineer-v5.pdf')).length,0);
 }
 const body='Security analyst\nProjects\nThreat detection using SIEM and Metasploit';
 const results=c.classifyDocument(body,'','Cloud_Engineer-v5.pdf');
 assert.equal(results[0].name,'Cybersecurity');
 assert.ok(results[0].contradictions.length);assert.equal(c.proposed(results).length,0);
 assert.equal(c.classifyDocument('Projects\nETL and data pipelines using Airflow')[0].name,'Data Engineering');
 assert.ok(c.classifyDocument('Machine Learning engineer and Backend developer\nPyTorch and FastAPI').filter(x=>x.rank!=='Possible related').length===2);
});
test('revision 14 upgrade, explicit consent, protected changes, idempotence and rollback',()=>{
 const c=fixture(),seed=synthetic(c);
 const one=seed.records[0].versions[0];one.locked=true;one.domains=['Custom'];one.facts[0].corrected=true;
 seed.records[1].versions[0].confirmed=true;
 seed.records[2].versions[0].original=true;
 seed.records[3].versions[0].text='';
 seed.master={facts:[{label:'Saved'}]};
 const db=existing(c,seed),rpc=c.libraryRequest,ids=db.records.map(r=>r.active);
 const args={revision:14,ids,consent:'REANALYZE'};
 assert.equal(db.revision,14);assert.equal(c.planAnalysis(db)[3].missing,true);
 assert.throws(()=>rpc('reanalyze',{...args,consent:''}));
 assert.equal(rpc('reanalyze',args),15);assert.throws(()=>rpc('reanalyze',args),/Another/);
 const next=rpc('open').db;
 for(const [i,r] of next.records.entries()){
  const v=r.versions[0],prior=db.records[i].versions[0];
  for(const key of ['original','confirmed','hash','id','text','facts'])assert.deepEqual(copy(v[key]),copy(prior[key]));
  if(i===0||i===1||i===3)assert.deepEqual(copy(v.domains),copy(prior.domains));
 }
 assert.deepEqual(copy(next.master),copy(db.master));assert.deepEqual(copy(next.preferences),copy(db.preferences));
 assert.equal(rpc('reanalyze',{...args,revision:15}),15);
 assert.equal(rpc('undoAnalysis',{revision:15,first:true,consent:'RESTORE'}),16);
 assert.deepEqual(copy(rpc('open').db),{...copy(db),revision:16});
});
test('failed upgrade staging leaves old state reachable and supports retry',()=>{
 const c=fixture(),db=existing(c,synthetic(c)),args={revision:14,ids:[db.records[1].active],consent:'REANALYZE'};
 let n=0;c.SpreadsheetApp.flush=()=>{if(++n===3)throw Error('interrupted');};
 assert.throws(()=>c.libraryRequest('reanalyze',args));
 assert.deepEqual(copy(c.libraryRequest('open').db),copy(db));
 assert.equal(c.libraryRequest('reanalyze',args),15);
});
test('open does not initialize storage, manual attachment checks bytes and permission',()=>{
 const c=fixture(),rpc=c.libraryRequest;rpc('open');assert.equal(c.sheets.size,0);
 const db=existing(c,synthetic(c)),v=db.records[0].versions[0];
 const args={revision:14,consent:'ATTACH',hash:v.hash,version:v.id,data:Buffer.from(v.text).toString('base64')};
 assert.throws(()=>rpc('attach',{...args,data:'YQ=='}));assert.equal(c.files.size,0);
 const drive=c.Drive;delete c.Drive;assert.throws(()=>rpc('attach',args));c.Drive=drive;
 assert.equal(rpc('attach',args),15);assert.equal(rpc('open').db.records.length,7);
 assert.equal(rpc('verify',{revision:15,version:v.id}),true);
});
test('bulk review excludes uncertain values, unselected sources and stale conflict choices',()=>{
 const c=fixture(),db=synthetic(c);db.review={selected:db.records.map(r=>r.active),required:[]};
 const first=db.records[0].versions[0];
 first.facts[0].confidence='Low';
 const g=c.masterGroups(db).find(x=>x.key.includes('graduationyear'));
 assert.equal(g.options.length,2);
 db.choices[g.key]={signature:c.choiceSignature(g),mode:'defer'};
 let result=c.masterResult(db);
 assert.ok(result.pending.includes(g.label)&&result.pending.includes('personal · fullName'));
 db.choices[g.key].mode='keep';
 db.review.selected.pop();result=c.masterResult(db);
 assert.ok(result.pending.includes(g.label));
 assert.ok(result.facts.every(f=>f.sources.every(s=>s.version!==db.records[6].active)));
 db.review.selected=[];assert.equal(c.masterResult(db).facts.length,0);
});
