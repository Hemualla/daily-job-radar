// Explicit schema allowlist for browser imports and server writes.
function radarCleanProfile(input,confirm=false){
 if(input?.schema!==1||!input.personal||!input.preferences||!Array.isArray(input.domains))throw Error('Expected a version 1 Job Radar profile.');
 const out=radarBlank();
 const str=(v,n=1800)=>{
  if(v==null)return '';
  if(typeof v!=='string'||v.length>n||v.includes('\0'))throw Error('Invalid field or excessive length. Shorten long entries.');
  return v.trim();
 };
 for(const [section,fields] of Object.entries(RADAR_FIELDS)){
  const list=section==='personal'?[input.personal]:input[section];
  if(!Array.isArray(list)||list.length>200)throw Error('Check profile sections. Limit 200 entries each.');
  for(const row of list){
   const clean={_:{}};
   for(const k of fields.split(' ')){
    const value=str(row[k]);
    if(!value)continue;
    if(confirm){
     if(['github','linkedin','portfolio','demo','repository'].includes(k)&&!/^https:\/\/[a-z0-9.-]+(?:[/?#][^\s]*)?$/i.test(value))throw Error('Use a complete HTTPS link for '+k);
     if(k==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))throw Error('Check your professional email.');
     if(k==='phone'&&!/^\+?[\d ().-]{7,24}$/.test(value))throw Error('Check your phone number.');
     if(/Year$/.test(k)&&!/^(19|20)\d{2}$/.test(value))throw Error('Use a four-digit year.');
     if(['cgpa','percentage','scale','backlogs'].includes(k)&&(!Number.isFinite(+value)||+value<0||k==='percentage'&&+value>100))throw Error('Check '+k);
    }
    clean[k]=value;
    const old=row._?.[k]||{};
    const original=str(old.original)||value;
    clean._[k]={original,evidence:str(old.evidence,240),source:str(old.source,100)||'Manual',
      confidence:original!==value||!old.confidence?(confirm?'Manually confirmed':'Manual edit'):str(old.confidence,40),verified:confirm||old.verified===true&&old.reviewed===value,
      reviewed:confirm?value:str(old.reviewed)};
   }
   if(confirm&&section==='skills'&&clean.category&&!clean.skill)throw Error('Enter a skill name or remove the empty tag.');
   if(section==='personal')out.personal=clean;
   else if(Object.keys(clean._).length)out[section].push(clean);
  }
 }
 for(const k of RADAR_PREFS){
  const value=str(input.preferences[k]?.value,500),rule=input.preferences[k]?.rule;
  if(!value)continue;
  if(!['Mandatory','Preferred','Optional','Excluded'].includes(rule))throw Error('Choose a preference level.');
  if(confirm&&['minimumSalary','minimumStipend','maxExperience'].includes(k)&&(!Number.isFinite(+value)||+value<0))throw Error('Enter a nonnegative number for '+k);
  if(confirm&&k==='graduationBatch'&&!/^\d{4}$/.test(value))throw Error('Check graduation batch.');
  out.preferences[k]={value,rule};
 }
 if(input.domains.length>60)throw Error('Limit 60 domains.');
 out.domains=input.domains.map(d=>({name:str(d.name,80),keywords:str(d.keywords,500),excluded:str(d.excluded,500),
  priority:[1,2,3,4,5].includes(+d.priority)?+d.priority:3,interest:d.interest==='Primary'?'Primary':'Secondary',enabled:d.enabled===true}));
 out.useForDiscovery=input.useForDiscovery===true;
 if(confirm){
  const active=out.domains.filter(d=>d.enabled);
  if(!active.length||active.some(d=>!d.name||!/[a-z0-9]/i.test(d.keywords)))throw Error('Enable at least one domain with a name and title keywords.');
  if(new Set(active.map(d=>d.name.toLowerCase())).size!==active.length)throw Error('Remove duplicate enabled domains.');
  for(const r of out.education)if(+r.cgpa>+r.scale||+r.startYear>+r.graduationYear||r.scale&&+r.scale===0)throw Error('Check education dates or CGPA scale.');
  for(const r of [...out.work,...out.internships,...out.projects]){
   const a=radarMonth(r.start),b=radarMonth(r.end);
   if(a!==null&&b!==null&&b<a)throw Error('An end date precedes its start.');
  }
 }
 if(JSON.stringify(out).length>240000)throw Error('Profile too large. Trim long entries.');
 return out;
}
function radarWarnings(p,today){
 const issues=[];
 for(const [section,keys] of Object.entries(RADAR_FIELDS)){
  for(const r of section==='personal'?[p.personal]:p[section])for(const key of keys.split(' ')){
   if(r._?.[key]?.confidence==='Conflicting'&&r[key]===r._[key].original)issues.push(section+' · '+key+' has competing values. Review evidence.');
  }
 }
 const periods=new Map();
 for(const r of [...p.work,...p.internships]){
  if(!r.title||!r.organization||!r.start)continue;
  const key=[r.organization,r.title,r.start].join('|').toLowerCase();
  if(periods.has(key)&&periods.get(key)!==r.end)issues.push('Conflicting end dates for the same employment.');
  periods.set(key,r.end);
 }
 const batch=p.preferences.graduationBatch?.value;
 if(batch&&p.education.length&&!p.education.some(r=>r.graduationYear===batch))issues.push('Batch differs from education.');
 const joining=p.preferences.joiningDate?.value;
 if(joining&&p.education.some(r=>r.completion&&/^\d{4}-\d\d-\d\d$/.test(r.completion)&&joining<r.completion))issues.push('Joining precedes academic completion.');
 const m=radarMonths(p,today,true);
 if(m.uncertain)issues.push('Some dates are missing, reversed, year-only or future. Excluded from duration.');
 if(m.overlap)issues.push('Overlapping months count once per category.');
 return issues;
}
