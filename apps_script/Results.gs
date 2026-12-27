function jrResults(reg,records,health,p,old,now){
  const enabled=new Set(reg.sources.filter(s=>s.enabled).map(s=>s.key)),entries=[];
  for(const j of records.values()){
    if(!enabled.has(j.source)||j.status!=='active'||j.published>now||j.deadline&&j.deadline<=now)continue;
    if(j.platform==='FreeHire'&&now-j.seen>604800000)continue;
    const cp=health.get(j.source)||{},prior=old.get(j.key);
    const entry=jrEntry(j,p,null,now);
    if(!entry)continue;
    for(const field of ['provider','external','requisition','listing','apply','description','descriptionFingerprint','calendar','reported'])
      entry[field]=j[field];
    entry.stale=!!(j.misses||cp.failures||cp.offset||!cp.success||j.cycle!==cp.cycle-1||now>cp.next+3600000);
    entry.first=Math.min(j.first,Number(prior&&prior.first)||j.first);
    const flags=jrFresh({...j,first:entry.first},now);
    if(j.lifecycle==='possible repost'||j.lifecycle==='reopened')flags.push(j.lifecycle);
    if(j.truncated)flags.push('Excerpt only');
    entry.reason=[entry.reason,...flags].join(' · ');
    entries.push(entry);
  }
  for(const j of old.values()){
    if(enabled.has(j.source)&&!records.has(j.key)&&!(health.get(j.source)||{}).success&&jrLink(j.link)
       &&(!j.deadline||j.deadline>now))entries.push({...j,stale:true});
  }
  const rows=jrUnique(entries).sort(jrSort);
  for(const j of rows){
    delete j.description;
    j.alternates=j.alternates.slice(0,4);
    if(j.duplicate==='review'&&!j.reason.includes('Possible duplicate'))j.reason+=' · Possible duplicate';
    if(JSON.stringify(j).length>42000)j.alternates=[];
  }
  const good=[...enabled].filter(k=>['Healthy','Slow'].includes((health.get(k)||{}).health)).length;
  const errors=reg.issues.length+[...enabled].filter(k=>(health.get(k)||{}).failures).length;
  return {rows,today:rows.filter(j=>!j.stale&&jrDay(j,now)),good,count:enabled.size,errors};
}
function jrRender(book,reg,jobs,health,p,settings,budget){
  const now=Date.now(),all=book.getSheetByName('All matches');
  const result=jrResults(reg,jobs.data,health.data,p,budget.legacy,now);
  const msg=result.good+'/'+result.count+' healthy or slow · '+result.errors+' issues';
  const status=Array.from({length:JR.maxBoards},()=>['','','']);
  for(const s of reg.sources)if(s.index<status.length){
    const c=health.data.get(s.key)||{};
    status[s.index]=[s.enabled?c.health||'Pending':'Disabled',c.success?jrStamp(c.success):'',c.pending||0];
  }
  for(const issue of reg.issues)if(issue.index<status.length)status[issue.index]=[issue.error,'',''];
  book.getSheetByName('Sources').getRange(2,4,status.length,3).setValues(status);
  jrSummary(book,result,now);
  jrWrite(all,result.rows,true,msg,now,settings);
  jrWrite(book.getSheetByName('Today'),result.today,false,msg,now,settings);
  budget.reads+=6;
  budget.writes+=18;
  return result.today.length+' today · '+result.rows.length+' total · '+msg;
}
