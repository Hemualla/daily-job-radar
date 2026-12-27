// Browser-only. Keep short excerpts, never the uploaded document.
const headings={
 education:'education|academic background|academic qualifications|educational qualifications|academics',
 skills:'technical skills|skills|technologies|technical proficiency|skills and tools|tech stack|core competencies',
 work:'professional experience|work experience|employment history|experience|research experience|work history',
 internships:'internship|internships|internship experience',
 projects:'projects|academic projects|personal projects|relevant projects|selected projects|project experience',
 certifications:'certifications|courses|certificates|courses and certifications',
 achievements:'achievements|awards|publications|leadership|extracurricular activities|honors|hackathons',
 summary:'professional summary|summary|objective|about me|career objective',
 other:'interests|hobbies|references|languages|volunteering'
};
function headingOf(label){
 const key=label.toLowerCase().replace(/[^a-z]/g,'');
 return Object.keys(headings).find(k=>headings[k].split('|').some(x=>x.replace(/ /g,'')===key));
}
function put(row,key,value,line,source,confidence='Medium',original){
 const v=String(value||'').trim().slice(0,1800);
 if(!v||row[key]===v)return;
 row._=row._||{};
 if(row[key]){
  row._[key].confidence='Conflicting';
  row._[key].evidence=(row._[key].evidence+' / '+line).slice(0,240);
  return;
 }
 row[key]=v;
 row._[key]={original:original||v,evidence:line.slice(0,140),source,confidence,verified:false};
}
const degreeRx=/\b(?:diploma|[bm]\.?\s?(?:tech|sc|eng|ca|ba|com|e\b|s\b)|ph\.?d|bachelor(?:'s)?(?: of \w+)?|master(?:'s)?(?: of \w+)?)(?=\W|$)/i;
const linksRx=/(?:https?:\/\/|(?:www\.)?(?:linkedin\.com\/in|github\.com)\/)[^\s|,<>]+/gi;
function urls(s){
 return (s.match(linksRx)||[]).map(u=>(/^https?:/i.test(u)?u:'https://'+u).replace(/[).;]+$/,''));
}
function educationFields(row,line,src){
 const add=(k,v)=>put(row,k,v,line,src);
 const degree=line.match(degreeRx);
 if(degree){
  add('degree',degree[0]);
  add('specialization',line.slice(degree.index+degree[0].length).replace(/^[.\s:–-]*(?:in\s+)?/i,'').split(/[|,;()]|20\d\d| - /)[0]);
 }
 for(const part of line.split(/[|;]/)){
  if(/\b(university|college|institute|school|iit|nit)\b/i.test(part)){
   const name=part.trim().split(/\s*[,–]\s*|\s+20\d\d/)[0];
   add(/university/i.test(part)?'university':'institution',name);
  }
 }
 const range=radarRange(line);
 if(range)add('startYear',range.start.match(/\d{4}/)[0]);
 const years=line.match(/\b(?:19|20)\d\d\b/g);
 if(years&&!/convocation|certificate|issued/i.test(line))add('graduationYear',years.at(-1));
 const marks=line.match(/\b(?:CGPA|GPA)\s*[:=-]?\s*(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?))?/i);
 if(marks){add('cgpa',marks[1]);add('scale',marks[2]);}
 add('percentage',line.match(/\b(\d{1,3}(?:\.\d+)?)\s*%/)?.[1]);
 add('status',line.match(/\b(pursuing|expected|graduated|completed|ongoing)\b/i)?.[0]);
 add('completion',line.match(/(?:academic )?completion\s*[:–-]\s*(.+?)(?:\||$)/i)?.[1]);
 add('certificateAvailable',line.match(/certificate (?:available|issued)\s*[:–-]\s*(.+?)(?:\||$)/i)?.[1]);
}
function parseDocument(text,format='Paste'){
 if(!text.trim()||text.length>60000||text.includes('\0'))throw Error('Provide 1–60,000 readable characters.');
 const p=radarBlank(),seen=new Set(),notes=new Map();
 let section='personal',row,heading='',gap=false,index=0;
 for(const raw of text.normalize('NFKC').split(/\r?\n|\f/)){
  let line=raw.replace(/[ \t]+/g,' ').trim();
  if(!line){gap=true;continue;}
  if(line.length>4000)throw Error('Break long paragraphs into shorter lines.');
  const bullet=/^[•▪●*–-]\s*/.test(line);
  line=line.replace(/^[•▪●*–-]\s*/,'');
  const label=line.split(':')[0],kind=label.length<=45&&headingOf(label);
  if(kind){
   section=kind;row=null;heading=label;gap=false;
   line=line.slice(label.length+1).trim();
   if(!line)continue;
  }
  if((section==='personal'||section==='summary')&&degreeRx.test(line)&&!/^\s*(?:be|me)\b/i.test(line)){section='education';row=null;}
  const src=format+' · '+section;
  const add=(r,key,v,conf)=>put(r,key,v,line,src,conf);
  const found=radarSkills(line.replace(linksRx,'').replace(/[\w.%+-]+@[\w.-]+/g,''),section);
  if(section!=='other')for(const hit of found){
   if(seen.has(hit.skill))continue;
   seen.add(hit.skill);
   const skill={};
   put(skill,'skill',hit.skill,line,src,section==='skills'?'High':'Medium',hit.raw);
   add(skill,'category',hit.category);
   p.skills.push(skill);
  }
  if(section==='personal'||section==='summary'){
   const r=p.personal;
   const name=line.replace(/^name\s*:\s*/i,'').split('|')[0].trim();
   if(index++===0&&/^[\p{L}.'’-]+(?: [\p{L}.'’-]+){1,4}$/u.test(name)&&!/(engineer|developer|resume|curriculum vitae|student|designer|ready to go)/i.test(name))add(r,'fullName',name,'Low');
   for(const m of line.matchAll(/[\w.%+-]+@[\w.-]+\.[a-z]{2,}/gi))add(r,'email',m[0],'High');
   for(const m of line.matchAll(/(?:\+?\d[\d ()-]{7,18}\d)/g))if(m[0].replace(/\D/g,'').length>=10)add(r,'phone',m[0]);
   for(const url of urls(line)){
    const host=new URL(url).hostname.toLowerCase().replace(/^www\./,'');
    add(r,host==='linkedin.com'?'linkedin':host==='github.com'?'github':r.portfolio?'links':'portfolio',url);
   }
   if(/^(?:location|address|based in|city)\s*[: -]/i.test(line)||/^[\p{L} .'-]+, [\p{L} .'-]+(?:, [\p{L} .'-]+)?$/u.test(line)){
    const parts=line.replace(/^(?:location|address|based in|city)\s*[: -]*/i,'').split(',').map(x=>x.trim());
    add(r,'city',parts[0],'Low');if(parts.length>2)add(r,'state',parts[1],'Low');
    if(parts.length>1)add(r,'country',parts.at(-1),'Low');
   }
   if(section==='summary'){
    if(r.summary){r.summary=(r.summary+' '+line).slice(0,1800);r._.summary.original=r.summary;}
    else add(r,'summary',line,'Low');
   }
  }else if(section==='education'){
   if(!row||degreeRx.test(line)&&row.degree){row={};p.education.push(row);}
   educationFields(row,line,src);
  }else if(['work','internships','projects'].includes(section)){
   const project=section==='projects',range=radarRange(line);
   const start=!row||!bullet&&(gap||/^(?:project|role|title)\s*:/i.test(line)||range&&row.start||
    (!project&&/\b(?:intern|engineer|analyst|developer|manager)\b/i.test(line)&&/ at |[|@]/.test(line))||
    project&&/\s[|–]\s/.test(line)&&!/^tech/i.test(line));
   if(start){
    row={};notes.set(row,[]);
    const parts=line.replace(range?.match||'','').replace(/^(?:project|role|title)\s*:/i,'').split(/\s*(?:[|@]| – | — | - | at )\s*/i).map(x=>x.trim()).filter(Boolean);
    let type=line.match(/\b(virtual internship|full[ -]?time|part[ -]?time|freelance|contract|internship)\b/i)?.[0];
    const internship=!project&&(section==='internships'||/\bintern(ship)?\b/i.test(line));
    p[internship?'internships':section].push(row);
    if(!project){
     if(parts.length>1&&/\b(intern|analyst|engineer|developer|manager)\b/i.test(parts[1]))parts.reverse();
     add(row,'organization',parts[1]);
     add(row,'type',type||(internship?'Internship':''),'Low');
    }
    add(row,'title',parts[0]);
   }
   if(range){add(row,'start',range.start);add(row,'end',range.end);}
   if(!project)add(row,'duration',line.match(/\d+\s*(?:months?|weeks?|years?)/i)?.[0]);
   if(project){
    for(const u of urls(line))add(row,/github\.com|gitlab\.com/i.test(u)?'repository':'demo',u);
    if(/^problem\s*:/i.test(line))add(row,'problem',line.slice(line.indexOf(':')+1));
   }
   notes.get(row).push({line,found,start,bullet});
  }else if(section==='certifications'){
   const rec={},parts=line.split(/\s*(?:\|| – | - | by )\s*/);
   add(rec,'name',parts[0]);add(rec,'issuer',parts[1]);
   const dates=line.match(new RegExp(RADAR_DATE,'ig'))||[];
   add(rec,'issued',dates[0]);add(rec,'expires',dates[1]);p.certifications.push(rec);
  }else if(section==='achievements'){
   const rec={};add(rec,'type',heading);add(rec,'name',line.split('|')[0]);add(rec,'details',line);p.achievements.push(rec);
  }
  gap=false;
 }
 for(const [r,items] of notes){
  const project=p.projects.includes(r),intern=p.internships.includes(r);
  const src=format+' · '+(project?'projects':intern?'internships':'work');
  const detail=items.filter(i=>!i.start).map(i=>i.line).join('\n');
  const skills=[...new Set(items.flatMap(i=>i.found.map(x=>x.skill)))];
  const add=(key,v,confidence)=>put(r,key,v,items.map(i=>i.line).join(' '),src,confidence);
  add('technologies',skills.join(', '));
  add('responsibilities',project?items.filter(i=>i.bullet).map(i=>i.line).join('\n'):detail);
  add('outcomes',items.filter(i=>/\d+(?:\.\d+)?\s*(?:%|ms\b|users|requests|records|hours|seconds|x\b)/i.test(i.line)).map(i=>i.line).join('\n'));
  if(intern)add('contributions',detail);
  if(project){
   add('description',detail);
   const domains=radarSuggestions(skills).map(x=>x.name);
   add('primary',domains[0],'Low');add('secondary',domains.slice(1).join(', '),'Low');add('roles',domains.join(', '),'Low');
  }
 }
 if(!Object.keys(p.personal).length&&!Object.keys(RADAR_FIELDS).some(k=>p[k].length))throw Error('No recognizable fields. Try pasting text with section headings.');
 return p;
}
