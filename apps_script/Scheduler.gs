function jrLocked(fn){
  const lock=LockService.getDocumentLock();
  if(!lock.tryLock(1000))return 'A scan is already running.';
  try{return fn();}finally{try{SpreadsheetApp.flush();}finally{lock.releaseLock();}}
}
function jrReady(){
  const book=jrBook();
  if(PropertiesService.getDocumentProperties().getProperty('P2_READY')!==book.getId())throw Error('Run setupRadar first.');
  jrPreflight(book);
  return book;
}
function jrSetMode(mode){
  const props=PropertiesService.getDocumentProperties();
  props.setProperty('P2_MODE',mode);
  if(mode!=='Running')jrRemoveTimers();
  jrBook().getSheetByName('Profile').getRange('B2').setValue(mode);
}
function pauseRadar(){jrSetMode('Paused');}
function stopRadar(){jrSetMode('Stopped');}
function startRadar(){
  return jrLocked(()=>{
    const hours=jrSettings2(jrReady()).hours;
    pauseRadar();
    ScriptApp.newTrigger('hourlyRadar').timeBased().everyHours(hours).create();
    jrSetMode('Running');
  });
}
function resumeRadar(){return startRadar();}
function hourlyRadar(){
  if(PropertiesService.getDocumentProperties().getProperty('P2_MODE')==='Running')return jrScan(true);
}
function checkRadarHealth(){
  const book=jrReady();
  book.setActiveSheet(book.getSheetByName('Radar health'));
}
function radarStats(){
  const book=jrReady();
  book.setActiveSheet(book.getSheetByName('Radar runtime'));
}
// Reserve first so a hard timeout cannot erase the cost of a started run.
function jrReserve(props,now,timed){
  let usage=JSON.parse(props.getProperty('P2_USAGE')||'null');
  if(!usage||now-usage.start>=86400000)usage={start:now,calls:0,trigger:0};
  const limit=Math.min(45,16000-usage.calls),reserve=timed?360000:0;
  if(limit<1||usage.trigger+reserve>3600000)return null;
  usage.calls+=limit;
  usage.trigger+=reserve;
  props.setProperty('P2_USAGE',JSON.stringify(usage));
  const budget=jrBudget(now+140000,limit,10);
  budget.pages=budget.errors=0;
  budget.usage=usage;
  budget.settle=()=>{
    usage.calls+=budget.calls-limit;
    if(timed)usage.trigger+=Date.now()-now-reserve;
    props.setProperty('P2_USAGE',JSON.stringify(usage));
  };
  return budget;
}
function jrQueue(sources,health,now,manual){
  const due=[];
  for(const s of sources){
    if(!s.enabled)continue;
    const cp=health.get(s.key)||{};
    if(cp.next>now&&(!manual||cp.failures))continue;
    // Age wins over priority once a board has waited long enough.
    const score=(cp.attempt||0)+('ABCD'.indexOf(s.priority))*1800000;
    due.push({s,score});
  }
  return due.sort((a,b)=>a.score-b.score).map(x=>x.s);
}
function jrRunPages(reg,options,jobs,health,budget,p,manual){
  const now=Date.now(),queue=jrQueue(reg.sources,health.data,now,manual);
  const blocked=new Set(),active=new Set(reg.sources.filter(s=>s.enabled).map(s=>s.key));
  for(const cp of health.data.values()){
    if(cp.rateUntil>now)blocked.add(cp.key.split(':')[0]);
  }
  const states=new Map();
  for(const s of reg.sources){
    if(!s.enabled&&active.has(s.key))continue;
    const prev=health.data.get(s.key)||{};
    const state=Object.assign({},prev,{key:s.key,priority:s.priority,hours:s.hours,
      health:s.enabled?(prev.health==='Disabled'||!prev.health?'Pending':prev.health):'Disabled'});
    if(JSON.stringify(state)!==JSON.stringify(prev))states.set(s.key,state);
  }
  const configured=new Set(reg.sources.map(s=>s.key));
  for(const [key,cp] of health.data)if(key.includes(':')&&!configured.has(key)&&cp.health!=='Disabled')
    states.set(key,{...cp,health:'Disabled'});
  for(const issue of reg.issues)states.set(issue.label,{key:issue.label,health:issue.health,error:issue.error});
  for(const [key,cp] of health.data)if(/^(Registry|Sources) /.test(key)&&!states.has(key)&&cp.health!=='Resolved')
    states.set(key,{key,health:'Resolved'});
  jrWriteBatch(health,states,jrHealthRow);
  states.forEach((cp,k)=>health.data.set(k,cp));
  while(queue.length&&budget.pages<options.pages&&jrCanRun(budget)){
    const s=queue.shift();
    if(blocked.has(s.type))continue;
    const cp=health.data.get(s.key);
    let dirty,next;
    budget.pages++;
    try{
      jrCollectPage(s,cp,jobs.data,budget,p,Date.now(),(records,state)=>{dirty=records;next=state;});
    }catch(e){
      if(e.message==='Budget')break;
      const time=Date.now(),failure=e.failure||jrFailure(0,{},time,cp.failures||0);
      next=Object.assign({},cp,failure,{attempt:time,failed:time,failures:(cp.failures||0)+1});
      if(!e.failure)next.error=/^(Schema|Malformed JSON|Network failure|Missing job fields|Page drift|Repeated page|Invalid ID|Rejected filter|Detail mismatch|Empty response|Incomplete page|Page limit|Payload limit|Country or company missing)$/.test(e.message)?e.message:'Invalid response';
      if(failure.health==='Rate limited'||failure.retryAfter||['HTTP 401','HTTP 403'].includes(failure.error)){
        blocked.add(s.type);
        next.rateUntil=failure.next;
      }
      if(['Page drift','Repeated page','Page limit'].includes(next.error)){
        next.offset=0;
        next.cycle=(cp.cycle||1)+1;
      }
      dirty=new Map();
      budget.errors++;
    }
    jrCommit(jobs,health,dirty,next);
    if(next.offset&&!next.failures)queue.push(s);
  }
}
function jrScan(timed){
  return jrLocked(()=>{
    const book=jrReady(),props=PropertiesService.getDocumentProperties(),now=Date.now();
    const stopped=()=>{const mode=props.getProperty('P2_MODE');return mode==='Stopped'||(timed&&mode!=='Running');};
    if(stopped())return 'Stopped';
    const options=jrSettings2(book),budget=jrReserve(props,now,timed);
    if(!budget)return 'Estimated budget exhausted';
    budget.stopped=stopped;
    let mode=timed?'Scheduled':'Manual';
    try{
      const profile=book.getSheetByName('Profile');
      const p=jrProfile(profile.getRange('B3:B8').getDisplayValues().flat(),profile.getRange('A11:C25').getValues());
      const settings=jrReadOutreach(book);
      p.strict=/^yes$/i.test(profile.getRange('B31').getDisplayValue());
      p.projects=settings.projects;
      radarApply_(p,settings);
      budget.reads+=10;
      const reg=jrReadRegistry(book,options,budget);
      budget.legacy=jrReadCache(book.getSheetByName('All matches'));
      const jobs=jrLoadTable(book.getSheetByName('Radar jobs'),budget,2,j=>j.key);
      const health=jrLoadTable(book.getSheetByName('Radar health'),budget,16,c=>c.key);
      jrRunPages(reg,options,jobs,health,budget,p,!timed);
      if(stopped()||Date.now()>now+210000){mode+=' deferred';return 'Dashboard deferred';}
      jrArchive(jobs,options.days,Date.now());
      return jrRender(book,reg,jobs,health,p,settings,budget);
    }catch(e){
      mode+=' failed';budget.errors++;
      throw e;
    }finally{
      try{
        const log=book.getSheetByName('Radar runtime');
        log.appendRow([jrStamp(now),mode,Date.now()-now,budget.calls,budget.details,budget.reads,budget.writes+1,
          budget.pages,budget.errors,budget.usage.calls-budget.limit+budget.calls,
          budget.usage.trigger+(timed?Date.now()-now-360000:0)]);
        if(log.getLastRow()>options.logs+1)log.deleteRows(2,log.getLastRow()-options.logs-1);
        SpreadsheetApp.flush();
      }finally{budget.settle();}
    }
  });
}
