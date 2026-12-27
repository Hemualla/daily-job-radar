// Lightweight change marker only. Never use as a credential or vacancy ID.
function jrFingerprint(value){
  let a=2166136261,b=5381;
  for(let i=0;i<value.length;i++){
    const c=value.charCodeAt(i);
    a=Math.imul(a^c,16777619); b=Math.imul(b,33)^c;
  }
  return [value.length,a>>>0,b>>>0].join('.');
}
function jrDateOnly(value){
  if(!/^\d{4}-\d\d-\d\d$/.test(value))return null;
  const ms=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===value?value:null;
}
function jrTime(value){
  const v=jrText(value);
  if(!/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d\d:?\d\d)$/i.test(v)||!jrDateOnly(v.slice(0,10)))return null;
  return Date.parse(v)||null;
}
function jrFresh(j,now){
  const labels=[],age=now-j.published;
  if(!j.published||age<0)labels.push('Publication unknown');
  else{
    if(jrDay(j,now))labels.push('Posted today');
    if(age<=86400000)labels.push('Within 24 hours');
    if(age<=604800000)labels.push('Within seven days');
  }
  if(!j.reopened && j.first && j.first<=now && now-j.first<=86400000 && !j.reposts && !j.related)labels.push('Newly discovered');
  if(j.updated && now>=j.updated && now-j.updated<=86400000)labels.push('Recently modified');
  if(j.reposts)labels.push('Reposted');
  if(j.status==='removed')labels.push('Listing removed');
  if(j.deadline && j.deadline<=now)labels.push('Application expired');
  return labels;
}
function jrRaw(row,s){
  if(!row||typeof row!=='object')throw Error('Schema');
  const r=jrAdapter(s.type).read(row,s);
  if(r.skip)return null;
  const clean=x=>jrPlain(x).slice(0,240)||null;
  const id=jrText(r.id),title=clean(r.title),company=clean(r.company||s.company);
  const apply=jrLink(r.apply)||null,listing=jrLink(r.listing)||null,link=listing||apply;
  if(!['string','number'].includes(typeof r.id)||typeof r.title!=='string'||!id||id.length>512||!title||!company||!link||link.length>2500||apply&&apply.length>2500)throw Error('Missing job fields');
  const lines=jrCleanLines(r.description),description=lines.join('\n'), fingerprint=description?jrFingerprint(description):null;
  const original=jrTime(r.original),latest=jrTime(r.latest),published=original||latest;
  const basis={gh:'First published',as:'Last published',sr:'Released',lv:'Creation only',fh:'Reported only',wk:'Date only'};
  const number=n=>Number.isFinite(n)?n:null;
  const where=jrPlain(r.where).slice(0,420);
  const job={key:s.key+'|'+id,source:s.key,id,platform:s.kind,gh:s.gh,company,
    employerId:s.type==='fh'?jrNorm(company).trim():s.key,website:null,career:s.career,
    requisition:clean(r.req),title,originalTitle:jrText(r.title).slice(0,300),
    description:description.slice(0,6000)||null,excerpt:description.slice(0,250)||null,
    truncated:description.length>6000||jrText(r.description).length>130000,descriptionFingerprint:fingerprint,
    postingContact:description.length>6000?jrPostingContact(lines):null,
    department:clean(r.department),employment:clean(r.employment),
    internship:/\bintern(ship)?\b/i.test(title+' '+jrText(r.employment))?true:null,
    experience:clean(r.experience),seniority:clean(r.seniority),country:clean(r.country),
    state:clean(r.state),city:clean(r.city),where,mode:clean(r.mode),remote:typeof r.remote==='boolean'?r.remote:null,
    remoteEligibility:null,salaryMin:number(r.min),salaryMax:number(r.max),currency:clean(r.currency),period:clean(r.period),
    requiredSkills:null,preferredSkills:null,education:clean(r.education),graduation:null,
    original,latest,published,calendar:jrDateOnly(r.calendar),reported:jrTime(r.reported),
    dateBasis:basis[s.type],created:number(r.created)||jrTime(r.created),updated:jrTime(r.modified),
    deadline:jrTime(r.deadline),listing,apply,link,external:clean(r.external),provider:clean(r.provider),
    reliability:s.type==='fh'?'Aggregator':'Employer feed',partial:!description,
    completeness:[description,where,published||jrDateOnly(r.calendar),apply,clean(r.department)].filter(Boolean).length,
    status:r.closed?'removed':'active',duplicate:'unchecked',reposts:0,first:null,seen:null,verified:null};
  job.signature=jrFingerprint(JSON.stringify(job));
  return job;
}
