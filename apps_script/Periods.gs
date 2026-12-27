const RADAR_DATE='(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?\\s+\\d{4}|\\d{4}[-/]\\d{1,2}|\\d{1,2}[/.-]\\d{4}|\\d{4})';
function radarMonth(value,today){
 const v=String(value||'').trim().toLowerCase();
 if(/^(present|current|now|ongoing)$/.test(v))return radarMonth(today);
 let m=v.match(/^(\d{4})[-/](\d\d?)$/),year,month;
 if(m){year=+m[1];month=+m[2];}
 else{
  m=v.match(/^([a-z]+|\d\d?)[. /-]+(\d{4})$/);
  if(!m)return null;
  year=+m[2];month=Number(m[1])||'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(m[1].slice(0,3))+1;
 }
 return year>=1900&&year<2200&&month>0&&month<=12?year*12+month-1:null;
}
function radarRange(line){
 const m=line.match(new RegExp('\\b('+RADAR_DATE+')\\s*(?:[-–—]|to)\\s*('+RADAR_DATE+'|present|current|ongoing|now)\\b','i'));
 return m&&{start:m[1],end:m[2],match:m[0]};
}
function radarMonths(profile,today,preview=false){
 const buckets={full:new Set(),intern:new Set(),part:new Set(),academic:new Set(),other:new Set()};
 let uncertain=0,overlap=false;
 for(const section of ['work','internships','projects'])for(const r of profile[section]){
  if(!r.start&&!r.end)continue;
  if(!preview&&(!r._?.start?.verified||!r._?.end?.verified||section==='work'&&!r._?.type?.verified))continue;
  const a=radarMonth(r.start,today),b=radarMonth(r.end,today);
  if(a===null||b===null||b<a||b>radarMonth(today)){uncertain++;continue;}
  const kind=section==='projects'?'academic':section==='internships'||/intern/i.test(r.type)?'intern':
   /^full[ -]?time$/i.test(r.type)?'full':/^part[ -]?time$/i.test(r.type)?'part':'other';
  for(let i=a;i<=b;i++){if(buckets[kind].has(i))overlap=true;buckets[kind].add(i);}
 }
 const result={uncertain,overlap};
 for(const [k,v] of Object.entries(buckets))result[k]=v.size;
 return result;
}
