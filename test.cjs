const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(__dirname+'/Code.gs','utf8');
const ctx=vm.createContext({Utilities:{formatDate:d=>new Date(+d+19800000).toISOString().slice(0,10)}});
vm.runInContext(code+'\nthis.config=JR;',ctx);
const {jrSource,jrSkills,jrAnalyze,jrEntry,jrDay,jrSafe,jrRaw,jrPostingContact,jrDraft,jrExperience,jrProfile,jrUnique,jrLine}=ctx;
const now=Date.parse('2026-10-02T19:00:00Z'), date=new Date(now).toISOString();
const p=jrProfile(ctx.config.fields.map(x=>x[1]),ctx.config.domains.map(x=>[true,...x]));
p.strict=true;
const settings={projects:{},contacts:new Map(),confirmed:false};
const job={title:'Data Engineer Intern',company:'Sample',where:'Bangalore',description:'Python, SQL, Kafka',link:'https://example.org/jobs/1',published:now};
test('rejects arbitrary fetch URLs',()=>{
 for(const url of ['https://example.org/','http://jobs.lever.co/foo','https://freehire.me/api/v1/agent/jobs/search?q=user','https://jobs.ashbyhq.com.evil.org/x'])assert.throws(()=>jrSource(url));
});
test('IST midnight, undated, expired and future jobs',()=>{
 assert.equal(jrDay({published:now-1800000},now),true);
 for(const published of [now-1800001,0,now+1])assert.equal(jrDay({published},now),false);
 assert.equal(jrEntry({...job,deadline:now},p,null,now),null);
});
test('strict rules keep preferred experience and ambiguous eligibility',()=>{
 const analyze=description=>jrAnalyze({...job,description},p);
 assert.equal(analyze('Minimum 7 years as a Data Engineer.'),null);
 assert.equal(analyze('Class of 2026 only'),null);
 assert.ok(analyze('3 years experience preferred.'));
 assert.ok(analyze('2026 or 2027 graduates are welcome.'));
 assert.ok(analyze('0–2 years of experience'));
 assert.equal(jrAnalyze({...job,where:'Remote - Canada'},p),null);
 assert.equal(jrAnalyze({...job,title:'Senior Data Engineer'},p),null);
});
test('skill extraction, fit and draft use confirmed experience only',()=>{
 const j=jrAnalyze(job,p);
 assert.equal(j.domain,'Data Engineering');assert.ok(j.fit>0&&j.fit<=100);
 assert.equal(jrSkills('SQL Python PySpark').join(','),'Python,SQL,PySpark');
 assert.doesNotMatch(jrDraft({...job,...j},{},settings)[1],/Python/);
 assert.match(jrDraft({...job,...j},{},{...settings,confirmed:true})[1],/Python/);
 assert.equal(jrLine({...j,...job,first:now},true,settings).length,22);
});
test('email instructions, privacy contacts and formula safety',()=>{
 assert.equal(jrPostingContact(['Send CV to jobs@example.org']).mail,'jobs@example.org');
 assert.equal(jrPostingContact(['For disability accommodations contact jobs@example.org']).mail,undefined);
 const who=jrPostingContact(['No direct emails','Send resume to careers@example.org']);
 assert.equal(who.blocked,true);assert.equal(jrDraft(job,who,settings)[1],'');
 assert.equal(jrSafe(' =IMPORTDATA("url")')[0],"'");
});
test('same link and tracked copy collapse while different vacancies survive',()=>{
 const j={...job,platform:'FreeHire',link:'https://example.org/go/2'};
 assert.equal(jrUnique([j,job,{...job,link:job.link+'?utm_source=x'}]).length,1);
 assert.equal(jrUnique([job,{...job,link:job.link+'b'}]).length,2);
});
const feeds=['job-boards.greenhouse.io/test','jobs.ashbyhq.com/test','jobs.lever.co/test','careers.smartrecruiters.com/Test','freehire.me/api/v1/agent/jobs/search'].map((url,i)=>[true,'Demo'+i,'https://'+url]);
// Exercise the same production page collector and result projection without Sheet I/O.
function jrCollect(profile,feeds,cache,time,until){
 const reg=ctx.jrRegistry(feeds,[],'all',true), records=new Map(),health=new Map();
 const budget=ctx.jrBudget(until,45,10);
 for(const s of reg.sources){
   let cp={key:s.key};
   try{
     do{
       cp=ctx.jrCollectPage(s,cp,records,budget,profile,time,(_,next)=>health.set(s.key,next));
     }while(cp.offset);
   }catch(e){health.set(s.key,{failures:1});}
 }
 const result=ctx.jrResults(reg,records,health,profile,cache,time);
 result.reportedToday=result.rows.filter(j=>jrDay({published:j.published||j.reported},time));
 return result;
}
function collect(mock,cache=new Map()){
 ctx.UrlFetchApp={fetchAll:requests=>requests.map(({url})=>{
   const d=mock(url);return {getResponseCode:()=>d?200:503,getContentText:()=>JSON.stringify(d)};
 })};
 return jrCollect(p,feeds,cache,now,Date.now()+30000);
}
test('end to end feed parsing, detail requests, stale cache and optional source',()=>{
 const title=job.title;
 const r=collect(url=>{
   if(url.includes('greenhouse'))return {jobs:[{id:45,title,absolute_url:job.link,location:{name:'India'},first_published:date}]};
   if(url.includes('ashby'))return {jobs:[{title,jobUrl:job.link+'a',publishedAt:date,location:'India'}]};
   if(url.includes('lever'))return [{text:title,hostedUrl:job.link+'l',id:4,categories:{location:'India'},createdAt:now}];
   if(url.includes('freehire'))return {data:[{title,company:'Extra',public_slug:'new',countries:['in'],posted_at:date,description:'Send CV to jobs@example.org'}]};
   if(url.endsWith('/42'))return {jobAd:{sections:{a:{text:'SQL required'}}}};
   return {content:[{id:42,name:title,location:{country:'IN'},releasedDate:date}]};
 });
 assert.equal(r.good,5);assert.equal(r.rows.length,5);assert.equal(r.reportedToday.length,4);assert.equal(r.today.length,3);
 assert.equal(r.rows.find(x=>x.platform==='SmartRecruiters').skills,'SQL');
 assert.equal(r.rows.find(x=>x.platform==='FreeHire').contact.mail,'jobs@example.org');
 const stale=collect(()=>null,new Map(r.rows.map(x=>[x.key,x])));
 assert.equal(stale.errors,5);assert.equal(stale.rows.length,5);assert.ok(stale.rows.every(j=>j.stale));
});
test('no Gmail or sending API',()=>assert.doesNotMatch(code,/GmailApp|MailApp|sendEmail/));
test('V2 source setup preserves existing settings and keeps FreeHire off',()=>{
 const rows=Array.from({length:60},()=>[false,'','']);
 rows[0]=[true,'Custom','https://jobs.lever.co/custom'];
 const calls=new Map(),state=new Map();
 const proxy=new Proxy({}, {get:(_,method)=>(...args)=>{
   if(method==='getValues')return args.length?[]:rows;
   if(method==='setValues'&&args[0][0].length===3)calls.set(args[0][0][1],args[0][0]);
   return proxy;
 }});
 const b={getId:()=>1,insertSheet:()=>proxy,getSheetByName:n=>n==='Sources'?proxy:n==='Profile'?{setRowHeight:()=>proxy,getRange:k=>k==='A31:C31'?{getValues:()=>[['','','']],setValues:()=>proxy}:proxy}:null};
 ctx.PropertiesService={getDocumentProperties:()=>({getProperty:k=>state.get(k),setProperty:(k,v)=>state.set(k,v)})};
 ctx.SpreadsheetApp={newDataValidation:()=>proxy};
 ctx.jrV2Setup(b);ctx.jrV2Setup(b);
 assert.equal(rows[0][1],'Custom');
 assert.equal(calls.get('FreeHire India · personal only')[0],false);
 assert.equal(calls.get('Acceldata')[0],true);
 assert.equal(rows.filter(x=>x[0]).length,7);
});
test('partial search pagination, rejected filters and bad JSON',()=>{
 const feed=[feeds[4]];
 function scan(f){
   ctx.UrlFetchApp={fetchAll:requests=>requests.map(({url})=>({getResponseCode:()=>200,getContentText:()=>f(url)}))};
   return jrCollect(p,feed,new Map(),now,Date.now()+30000);
 }
 const r=scan(url=>JSON.stringify({data:Array.from({length:url.endsWith('=100')?1:100},(_,i)=>({title:job.title,company:'X',public_slug:'x'+i+url.slice(-3),countries:['in'],posted_at:date}))}));
 assert.equal(r.reportedToday.length,101);assert.equal(r.today.length,0);
 assert.equal(scan(()=>JSON.stringify({data:[],meta:{ignored_params:['countries']}})).errors,1);
 assert.equal(scan(()=>'<html>').errors,1);
});
