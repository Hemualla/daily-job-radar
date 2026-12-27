// A page is the unit of work. Health/checkpoint writes follow the data flush.
function jrCollectPage(s,cp,records,budget,p,now,commit){
  const a=jrAdapter(s.type),offset=cp.offset||0,cycle=cp.cycle||1;
  if(!Number.isSafeInteger(offset)||offset<0||offset>=10000||!Number.isSafeInteger(cycle)||cycle<1)throw Error('Page limit');
  s.failures=cp.failures||0;
  const cached=!offset&&!a.paged&&cp.success&&!cp.pending&&cp.company===s.company&&
    [...records.values()].filter(j=>j.source===s.key&&(j.cycle===cycle-1||j.cycle===cycle));
  const profileKey=jrFingerprint(JSON.stringify(p?[p.locations,p.groups,p.exclude,p.excludedLocations,p.genericRemote]:[]));
  const conditional=cached&&profileKey===cp.profileKey&&cached.length===cp.count&&!cached.some(j=>j.cycle===cycle||j.archived||j.detailUntil<=now);
  const response=jrGet(a.url(s.slug,offset),s,budget,conditional?cp.etag:null,false);
  const fingerprint=response.unchanged?cp.fingerprint:jrFingerprint(response.text);
  const reuse=conditional && fingerprint===cp.fingerprint;
  const page=reuse?{next:0,rows:[]}:jrPage(s,jrParse(response.text),offset);
  if(offset && page.rows.length && cp.pageHash===fingerprint)throw Error('Repeated page');
  if(offset && cp.expected!=null && page.total!==cp.expected)throw Error('Page drift');
  const jobs=new Map();
  let pending=offset?cp.pending||0:0;
  if(reuse){
    for(const j of cached)
      jobs.set(j.key,Object.assign({},j));
  }else{
    for(const row of page.rows){
      let j=jrRaw(row,s);
      if(!j)continue;
      if(s.type==='fh'&&p&&!jrGroup(j.title,j.where,j.remote,p))continue;
      if(offset&&records.has(j.key)&&records.get(j.key).cycle===cycle&&records.get(j.key).page!==offset&&s.type!=='fh')
        throw Error('Page drift');
      if(jobs.has(j.key)){
        if(a.paged&&s.type!=='fh')throw Error('Page drift');
        const prior=jobs.get(j.key);
        if(j.where&&!prior.where.includes(j.where))prior.where=[prior.where,j.where].join(' / ').slice(0,420);
        prior.signature=jrFingerprint(prior.signature+prior.where);
        continue;
      }
      const old=records.get(j.key);
      const detail=a.detail&&a.detail(s,j);
      if(detail && p && jrGroup(j.title,j.where,j.remote,p)){
        if(old&&old.summary===j.signature&&old.detailUntil>now){
          j=Object.assign({},old);
        }else if(jrCanRun(budget)&&budget.details<budget.detailLimit){
          const d=jrParse(jrGet(detail,s,budget,null,true).text);
          if(!d || typeof d!=='object'||Array.isArray(d)||(!d.jobAd&&!d.id&&!d.first_published)|| (d.id!=null&&String(d.id)!==j.id))throw Error('Detail mismatch');
          const summary=j.signature;
          j=jrRaw(Object.assign({},row,d,{id:row.id}),s);
          if(!j)continue;
          j.summary=summary;
          j.detailUntil=now+86400000;
        }else{
          pending++;
          if(old&&old.summary===j.signature)j=Object.assign({},old);
        }
      }
      const legacy=budget.legacy&&budget.legacy.get(j.key);
      if(!old&&legacy&&Number.isFinite(legacy.first)&&legacy.first<=now)j.first=legacy.first;
      j.page=offset;
      jobs.set(j.key,j);
    }
  }
  // A mutable search result is not a complete employer census.
  if(s.type==='fh'&&offset+page.rows.length>=200)page.next=0;
  if(page.next && page.next>=10000)throw Error('Page limit');
  if(budget.stopped&&budget.stopped())throw Error('Budget');
  const complete=!page.next && s.type!=='fh';
  const dirty=jrLifecyclePage({records,cycle},s,jobs.values(),complete,now);
  const next=Object.assign({},cp,{
    profileKey,company:s.company,offset:page.next,cycle:page.next?cycle:cycle+1,expected:page.next?page.total:null,
    pageHash:fingerprint,fingerprint:page.next?'':fingerprint,etag:page.next?'':response.etag,
    failures:0,health:page.next?'Partial':response.ms>4000?'Slow':'Healthy',error:'',
    success:page.next?cp.success||null:now,attempt:now,pending,
    next:page.next?now:now+s.hours*3600000,ms:response.ms,bytes:response.bytes,
    count:(offset?cp.count||0:0)+jobs.size,code:response.code
  });
  if(!page.next){
    const active=[...records.values()].filter(j=>j.source===s.key&&j.cycle===cycle&&j.status==='active');
    next.evidence=jrEvidenceCounts(active);
  }
  commit(dirty,next);
  return next;
}
function jrEvidenceCounts(rows){
  const result={india:0,tech:0,intern:0,graduate:0,dates:0};
  for(const j of rows){
    if(j.original||j.latest||j.calendar)result.dates++;
    if(!/\b(india|bangalore|bengaluru|gurugram|gurgaon|mumbai|pune|hyderabad|chennai|noida|delhi|kolkata|kochi|ahmedabad)\b/i.test(j.where)&&!/^in$/i.test(j.country))continue;
    result.india++;
    if(/\b(data|backend|engineer|developer|software|ai|ml|cloud|python|devops|analytics)\b/i.test(j.title))result.tech++;
    if(j.internship)result.intern++;
    if(/\b(graduate|trainee|fresher|entry.level|new grad)\b/i.test(j.title))result.graduate++;
  }
  return result;
}
