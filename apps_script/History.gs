function jrEvent(j,event,now){
  j.lifecycle=event;
  const log=j.history||[];
  j.history=log.concat([[now,event,j.published,j.descriptionFingerprint]]).slice(-12);
}
function jrObserve(j,old,now,cycle){
  j.first=old&&old.first||j.first||now;
  j.seen=j.verified=now;
  j.cycle=cycle;
  j.misses=0;
  if(old&&old.status==='removed'&&j.status==='active')j.reopened=true;
  if(j.deadline&&j.deadline<=now)j.status='expired';
  if(!old){
    jrEvent(j,'new',now);
    return j;
  }
  for(const k of ['history','lifecycle','reposts','previousPublished','previousFingerprint','related','changed','reopened']){
    if(old[k]!=null)j[k]=old[k];
  }
  if(!j.published && old.published && j.gh && old.updated===j.updated)j.original=j.published=old.published;
  const newer=j.published && j.published<=now && old.published && j.published>old.published;
  if(old.descriptionFingerprint!==j.descriptionFingerprint)j.previousFingerprint=old.descriptionFingerprint||null;
  if(old.published!==j.published)j.previousPublished=old.published||null;
  if(newer)j.reposts++;
  if(old.status!==j.status || old.signature!==j.signature || newer){
    j.changed=now;
    jrEvent(j,j.status!=='active'?j.status:old.status!=='active'?'reopened':newer?'reposted':'modified',now);
  }
  return j;
}
// One missing observation per completed generation, even after a replay.
function jrFinish(records,source,cycle,now,dirty){
  for(const j of records.values()){
    if(j.source!==source||j.cycle===cycle||j.absentCycle===cycle||j.status!=='active')continue;
    j.absentCycle=cycle;
    j.misses=(j.misses||0)+1;
    if(j.misses>=2){
      j.status='removed';
      j.changed=now;
      jrEvent(j,'removed',now);
    }
    dirty.set(j.key,j);
  }
}
function jrLifecyclePage(state,s,jobs,complete,now){
  const dirty=new Map(),prior=new Map();
  const cycle=state.cycle||1;
  for(const old of state.records.values()){
    if(old.source===s.key && old.status==='removed' && old.descriptionFingerprint)
      prior.set(jrEvidence(old)+old.descriptionFingerprint,old);
  }
  for(const j of jobs){
    const old=state.records.get(j.key);
    const candidate=prior.get(jrEvidence(j)+j.descriptionFingerprint);
    const saved=jrObserve(j,old,now,cycle);
    if(!old&&candidate&&candidate.key!==j.key&&j.where){
      saved.related=candidate.key;
      jrEvent(saved,'possible repost',now);
    }
    state.records.set(saved.key,saved);
    dirty.set(saved.key,saved);
  }
  if(complete)jrFinish(state.records,s.key,cycle,now,dirty);
  return dirty;
}
