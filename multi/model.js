// Shared pure operations. Version IDs are immutable document identities.
// Extend only the multi pilot's vocabulary.
RADAR_INDEX.terms.set('qa',{skill:'Quality Assurance',category:'Testing'});
RADAR_INDEX.terms.set('polars',{skill:'Polars',category:'Analytics'});
RADAR_INDEX.pattern+='|QA|Polars';
const libraryDomains={...RADAR_DOMAINS,
 'Cloud Engineering':'cloud engineer,cloud engineering,AWS,Azure,GCP,EC2,cloud infrastructure,serverless',
 'Site Reliability Engineering':'SRE,site reliability,observability,prometheus,grafana,incident response',
 'Business Intelligence':'business intelligence,Power BI,Tableau,DAX,dashboard,dashboards',
 'Mobile Application Development':'mobile developer,Android,iOS,Flutter,React Native,Swift,Kotlin',
 'Embedded Systems':'embedded systems,firmware,microcontroller,RTOS,ARM',
 IoT:'IoT,internet of things,MQTT,ESP32,sensors',
 'QA and Testing':'QA,testing,test engineer,selenium,pytest,playwright,JUnit',
 'Research and Development':'research,research assistant,R&D,publications,experiments',
 'General technical roles':'technical support,troubleshooting,computer networks,operating systems,DBMS',
 'Full Stack Development':'full stack,fullstack,frontend,backend,front end,back end'
};
const libraryPrefs=[...RADAR_PREFS,'preferredDomains','completionDate','certificateAvailable','fullTimeAvailability','educationStatus','workAuthorization','visaSponsorship','noticePeriod','activeBacklogs','percentage','cgpa','employmentBonds'];
function libraryBlank(){
 return {schema:2,revision:0,records:[],removed:[],preferences:{},aliases:'',manual:[],choices:{},master:null,checkpoints:[],migration:null};
}
function cleanKey(s){return String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');}
function splitList(s){return [...new Set(s.split(',').map(x=>x.trim()).filter(Boolean))];}
function classifyDocument(text,aliases=''){
 const terms=new Map(Object.entries(libraryDomains));
 for(const line of aliases.split('\n').filter(x=>x.trim())){
  const [label,...rest]=line.split('='), name=label.trim();
  if(!name||!rest.join('').trim())throw Error('Use Domain = keyword, alias on each line.');
  terms.set(name,[terms.get(name),rest.join('=')].filter(Boolean).join(','));
 }
 const lines=text.split(/\n/).map(cleanKey);
 const result=[];
 for(const [name,words] of terms){
  const evidence=[];
  for(const term of new Set(splitList(words).map(cleanKey))){
   const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
   const rx=new RegExp('(^|[^a-z0-9])'+escaped+'(?![a-z0-9])');
   const i=lines.findIndex(l=>rx.test(l));
   if(i>=0)evidence.push({term,line:i+1,weight:i<3?3:2});
  }
  // Overlapping aliases in a single phrase are only one signal.
  const independent=evidence.filter(x=>!evidence.some(y=>x!==y&&x.line===y.line&&y.term.includes(x.term)));
  if(independent.length<2)continue;
  const score=independent.reduce((n,x)=>n+x.weight,0);
  result.push({name,score,evidence,confidence:evidence.length>=4?'Strong':'Tentative'});
 }
 return result.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name));
}
function documentFacts(p,text=''){
 const facts=[];
 for(const section of Object.keys(RADAR_FIELDS)){
  const rows=section==='personal'?[p.personal]:p[section];
  rows.forEach((row,index)=>{
   for(const [field,value] of Object.entries(row)){
    if(!value||field==='_'||field==='category')continue;
    const meta=row._?.[field]||{};
    facts.push({section,index,field,value,evidence:meta.evidence||'',confidence:meta.confidence||'Review',category:row.category||''});
   }
  });
 }
 if(!text)return facts;
 for(const [index,row] of p.education.entries()){
  const excerpt=row._?.degree?.evidence||row._?.graduationYear?.evidence||'';
  const grade=excerpt.match(/\b(\d+(?:\.\d+)?)\s*(?:CGPA|GPA)\b/i);
  if(!row.cgpa&&grade&&Number(grade[1])<=10)
   facts.push({section:'education',index,field:'cgpa',value:grade[1],evidence:excerpt,confidence:'Review'});
 }
 // Keep secondary contacts visible instead of silently choosing the first.
 for(const [field,pattern] of [['email',/[\w.%+-]+@[\w.-]+\.[a-z]{2,}/gi],['phone',/\+?\d[\d ()-]{7,18}\d/g]]){
  for(const value of new Set(text.match(pattern)||[])){
   if(field==='phone'&&value.replace(/\D/g,'').length<10)continue;
   if(!facts.some(f=>f.field===field&&f.value===value))
    facts.push({section:'personal',index:0,field,value,evidence:value,confidence:'Review'});
  }
 }
 let extra='';
 for(const line of text.split('\n')){
  const [label,...rest]=line.split(':');
  if(headingOf(label))extra=/^(languages|interests|volunteering|publications)$/i.test(label.trim())?label.trim():'';
  const value=(headingOf(label)?rest.join(':'):line).trim();
  if(extra&&value)facts.push({section:'additional',index:facts.length,field:extra,value,evidence:line,confidence:'Review'});
 }
 return facts;
}
function quality(v){
 const sections=new Set(v.facts.filter(f=>f.value).map(f=>f.section));
 const incomplete=['personal','education','skills'].filter(x=>!sections.has(x));
 const uncertain=v.facts.some(f=>['Low','Conflicting','Review'].includes(f.confidence));
 return incomplete.length?'Incomplete · check '+incomplete.join(', '):uncertain?'Mixed confidence · review':'Parsed · verify fields';
}
function currentVersion(record){return record.versions.find(v=>v.id===record.active);}
function verifiedVersions(db){
 return db.records.filter(r=>!r.archived).map(currentVersion).filter(v=>v.confirmed);
}
function versionFacts(v){
 return v.facts.filter(f=>f.value.trim()).map(f=>({...f,version:v.id})).concat(v.domains.map(value=>({section:'domains',field:'domain',value,version:v.id})));
}
function masterGroups(db){
 const groups=new Map(),periods=[];
 function add(key,label,f){
  if(!groups.has(key))groups.set(key,{key,label,options:[]});
  const g=groups.get(key);
  let norm=cleanKey(f.value);
  if(f.field==='phone')norm=norm.replace(/\D/g,'');
  if(f.section==='skills')norm=RADAR_INDEX.terms.get(norm)?.skill.toLowerCase()||norm;
  let item=g.options.find(o=>o.norm===norm);
  if(!item){item={norm,value:f.value,sources:[]};g.options.push(item);}
  item.sources.push({version:f.version,section:f.section,field:f.field,index:f.index??0,corrected:!!f.corrected});
 }
 for(const v of verifiedVersions(db)){
  const facts=versionFacts(v);
  const rows=new Map();
  for(const f of facts){
   const key=f.section+' '+(f.index||0);
   if(!rows.has(key))rows.set(key,Object.create(null));
   rows.get(key)[f.field]=f.value;
  }
  for(const f of facts){
   const row=rows.get(f.section+' '+(f.index||0));
   let context='';
   if(f.section==='education')context=(row.degree||'education').replace(/[. ]/g,'').toUpperCase();
   if(f.section==='education'&&f.field==='university')f.field='institution';
   if(['internships','work'].includes(f.section))context=row.organization||row.title||'position';
   if(f.section==='projects')context=row.title||'project';
   if(['achievements','certifications'].includes(f.section))context=row.name||'entry';
   let label=[f.section,context,f.field].filter(Boolean).join(' · ');
   let key=cleanKey(label);
   if(['skills','domains','additional'].includes(f.section))key+=' '+cleanKey(f.value);
   if(f.section==='skills')key='skill '+cleanKey(RADAR_INDEX.terms.get(cleanKey(f.value))?.skill||f.value);
   add(key,label,f);
   if(['work','internships'].includes(f.section)&&f.field==='start'&&row.end){
    const today=new Date().toISOString().slice(0,7);
    const month=(x,end)=>radarMonth(/^\d{4}$/.test(x)?x+(end?'-12':'-01'):x,today);
    const a=month(f.value),b=month(row.end,true);
    if(a!==null&&b!==null)periods.push({a,b,context,version:v.id,section:f.section,index:f.index??0});
   }
  }
 }
 for(const m of db.manual)if(m.value.trim())add('manual '+cleanKey(m.field),'Manual · '+m.field,{...m,section:'manual',version:'manual'});
 for(const p of periods){
  if(p.b<p.a||periods.some(q=>q!==p&&q.a<=p.b&&p.a<=q.b&&(q.context!==p.context||q.version===p.version))){
   for(const group of groups.values())if(group.options.some(o=>o.sources.some(s=>s.version===p.version&&s.section===p.section&&s.index===p.index&&['start','end'].includes(s.field))))group.timeline=true;
  }
 }
 return [...groups.values()];
}
function masterResult(db){
 const facts=[],pending=[];
 for(const g of masterGroups(db)){
  const choice=db.choices[g.key]||{};
  let selected=g.options;
  if(choice.mode==='reject')continue;
  if(choice.mode==='defer'||(!choice.mode&&(g.timeline||g.options.length>1))){pending.push(g.label);continue;}
  if(choice.mode==='edit'){
   if(!choice.value?.trim())throw Error('Enter the corrected value or defer.');
   selected=[{value:choice.value.trim(),sources:[{version:'manual',field:g.label,corrected:true},...g.options.flatMap(o=>o.sources)]}];
  }else if(choice.mode==='pick')selected=g.options.filter(o=>choice.keep.includes(o.norm));
  for(const o of selected)facts.push({label:g.label,value:o.value,sources:o.sources});
 }
 return {facts,pending,preferences:db.preferences};
}
