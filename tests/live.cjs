// Opt-in read-only integration checks. Only aggregate evidence leaves this process.
const fs=require('node:fs'), vm=require('node:vm'), {execFileSync}=require('node:child_process');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('Code.gs','utf8'),ctx);
const boards=ctx.jrPilotBoards();
for(const url of ['https://careers.smartrecruiters.com/BoschGroup','https://apply.workable.com/mercari-india','https://freehire.me/api/v1/agent/jobs/search']){
  const s=ctx.jrSource(url); s.company=s.slug; boards.push(s);
}
let failures=0;
const blocked=new Set();
async function run(){
 for(const s of boards){
  if(blocked.has(s.type))continue;
  const a=ctx.jrAdapter(s.type);
  let offset=0;
  do{
    await new Promise(resolve=>setTimeout(resolve,1100));
    const start=Date.now();
    const raw=execFileSync('curl',['--silent','--show-error','--max-time','30','--max-filesize','12000000',
      '-A','DailyJobRadar/2.2 personal research','-w','\n%{http_code}',a.url(s.slug,offset)],{maxBuffer:13000000});
    const elapsed=Date.now()-start, code=+raw.subarray(-3).toString();
    if(code!==200){
      console.log(s.key,code); failures++;
      if([401,403,429].includes(code))blocked.add(s.type);
      break;
    }
    try{
      const page=ctx.jrPage(s,JSON.parse(raw.subarray(0,-4)),offset);
      const jobs=page.rows.map(r=>ctx.jrRaw(r,s)).filter(Boolean);
      const c=ctx.jrEvidenceCounts(jobs);
      console.log(s.key,offset,code,elapsed,raw.length-4,jobs.length,c.india,c.tech,c.intern,c.dates);
      offset=s.type==='sr'&&!offset?page.next:0;
    }catch(e){failures++;console.log(s.key,'schema error',e.name);break;}
  }while(offset);
 }
 process.exitCode=failures?1:0;
}
run();
