// Contextual evidence is a ranking aid. A filename is never a body signal.
const roleTerms={
 'Artificial Intelligence':'ai engineer,ai systems,intelligent agents,knowledge representation',
 'Machine Learning':'ml engineer,ai ml,machine learning engineer,model training,model inference,feature engineering,model deployment,classification models,sklearn',
 'Deep Learning':'neural networks,neural network,backpropagation,convolutional,autoencoder',
 'Generative AI':'gen ai,llm,large language models,langchain,vector search,prompt engineering,retrieval augmented generation',
 'Computer Vision':'image classification,object detection,image processing,opencv',
 'Natural Language Processing':'text classification,tokenization,ner,language models,sentiment analysis',
 'Data Engineering':'pipeline orchestration,data pipelines,airflow,spark,data lakes,data lake,warehouse,stream processing',
 'Data Science':'data science,regression,statistical modeling,hypothesis testing,predictive modeling',
 'Data Analytics':'data analysis,data analytics,exploratory analysis,exploratory data analysis,reporting',
 'Business Intelligence':'bi developer,bi analyst,dimensional modeling,powerbi,looker',
 'Software Engineering':'software engineering,software development,sde,algorithms,data structures,object oriented programming,design patterns,unit tests',
 'Backend Development':'backend engineer,backend developer,rest api,rest apis,express.js,nodejs,api development',
 'Frontend Development':'frontend engineer,frontend developer,reactjs,vue.js,web components,responsive ui',
 'Full Stack Development':'full stack developer,full stack engineer,mern,mean stack',
 'Cloud Engineering':'cloud computing,cloud infrastructure,cloud engineer,cloud platform,cloud services,amazon web services,google cloud,aws,ec2,s3,lambda,iam,vpc,cloudformation,cloudwatch,cloudfront,cloud run,azure functions,cloud deployment',
 'Cloud Architecture':'cloud architect,cloud architecture,landing zone,multi region,well architected,disaster recovery,hybrid cloud',
 DevOps:'devops engineer,infrastructure as code,jenkins,gitHub actions,k8s,ansible,continuous integration,gitops',
 'Site Reliability Engineering':'site reliability engineer,error budget,slo,sli,on call,reliability engineering',
 Cybersecurity:'cyber security,cybersecurity engineer,security analyst,penetration testing,ethical hacking,threat detection,vulnerability assessment,security audit,kali linux,nmap,metasploit,owasp,siem,wireshark,security operations,burp suite,information security',
 'Network Security':'network security,firewall,ids,ips,intrusion detection,snort,packet analysis',
 'Application Security':'application security,appsec,owasp,sast,dast,burp suite,secure coding',
 'Security Operations':'security operations,soc analyst,soc,siem,splunk,threat hunting,incident triage,edr',
 'Database Engineering':'database administrator,query optimization,replication,index tuning,database design',
 'Web Development':'web developer,web development,html,css,javascript,responsive design',
 'Mobile Development':'mobile engineer,mobile developer,mobile development,android,ios,swift,kotlin,dart,flutter,react native',
 'Embedded Systems':'embedded engineer,embedded software,embedded c,stm32,uart',
 IoT:'internet of things,iot engineer,raspberry pi,arduino',
 'Quality Assurance':'quality assurance,qa engineer,qa,manual testing,test cases,test plans,regression testing,defect tracking',
 'Automation Testing':'test automation,automation testing,sdet,selenium,junit,pytest,playwright,cypress',
 'Research and Development':'research engineer,research scientist,experimental design,peer reviewed,prototype research',
 'General graduate technical roles':'graduate engineer,graduate trainee,fresher,technical support,operating systems,dbms,troubleshooting'
};
const roleFamilies={
 'Cloud Computing':'Cloud Engineering','QA and Automation':'Automation Testing','QA and Testing':'Quality Assurance',
 'Mobile Application Development':'Mobile Development','General technical roles':'General graduate technical roles'
};
const backgroundTerms=new Set('java,python,sql,aws,docker,networking,azure,gcp,monitoring,incident response,excel,html,css,javascript,c++,research,experiments,publications,dashboard,dashboards,testing,postgresql,mysql,mongodb'.split(','));
function phrase(s){
 return cleanKey(s).replace(/[\/_–—-]+/g,' ').replace(/\s+/g,' ').trim();
}
function filenameHint(name){
 return phrase(name.replace(/\.[^.]+$/,'').replace(/([a-z])([A-Z])/g,'$1 $2'))
  .replace(/\b(?:v(?:ersion)?\s*\d+(?:\.\d+)*|resume|cv|20\d\d)\b/g,' ')
  .replace(/\b(?:engg|engr)\b/g,'engineer').replace(/\bcybersec\b/g,'cybersecurity')
  .replace(/\bml\b/g,'machine learning').replace(/\bfsd\b/g,'full stack developer').replace(/\s+/g,' ').trim();
}
function domainVocabulary(aliases){
 const vocab=new Map();
 function add(name,s){
  const label=Object.hasOwn(roleFamilies,name)?roleFamilies[name]:name;
  if(!vocab.has(label))vocab.set(label,new Set([phrase(label)]));
  for(const word of splitList(s))vocab.get(label).add(phrase(word));
 }
 for(const [name,s] of Object.entries(libraryDomains))add(name,s);
 for(const [name,s] of Object.entries(roleTerms))add(name,s);
 for(const line of aliases.split('\n').filter(x=>x.trim())){
  const [name,...rest]=line.split('='),words=rest.join('=').trim();
  if(!name.trim()||name.length>100||!words||words.length>500)throw Error('Use Domain = keyword, alias on each line.');
  add(name.trim(),words);
 }
 return vocab;
}
function evidenceLines(text){
 let area='Headline';
 return text.split('\n').map((raw,i)=>{
  const line=phrase(raw);
  if(/^(skills|technical skills|tools|technologies)\b/.test(line))area='Skills';
  else if(/^(projects|project experience|academic projects|personal projects)\b/.test(line))area='Projects';
  else if(/^(internships?|work experience|professional experience|experience|employment)\b/.test(line))area='Experience';
  else if(/^(summary|career objective|objective|target role|professional summary)\b/.test(line))area='Summary';
  else if(/^certific/.test(line))area='Certifications';
  else if(/^(education|academic qualifications|achievements|languages)\b/.test(line))area='Other';
  return {line,area:i>4&&area==='Headline'?'Other':area,raw:raw.trim().slice(0,160),number:i+1};
 }).filter(x=>x.line);
}
function sharedTerms(versions){
 const counts=new Map();
 if(versions.length<3)return new Set();
 for(const v of versions){
  const terms=new Set(v.facts.filter(f=>f.section==='skills').map(f=>phrase(f.value)));
  for(const term of terms)counts.set(term,(counts.get(term)||0)+1);
 }
 return new Set([...counts].filter(([,n])=>n>=.7*versions.length).map(([t])=>t));
}
function classifyDocument(text,aliases='',filename='',common=new Set()){
 const lines=evidenceLines(text),hint=filenameHint(filename),results=[],hints=[];
 for(const [name,vocab] of domainVocabulary(aliases)){
  const evidence=[],contradictions=[];
  let title=false;
  for(const term of [...vocab].sort((a,b)=>b.length-a.length)){
   const rx=new RegExp('(^|[^a-z0-9])'+term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z0-9])');
   const specific=!backgroundTerms.has(term);
   const role=specific&&(term===phrase(name)||/\b(engineer|analyst|developer|architect|scientist|administrator|sre|sde|devops|cybersecurity|cyber security|full stack|ai ml)\b/.test(term));
   if(role&&rx.test(hint)&&!hints.includes(name))hints.push(name);
   let best=null,count=0;
   for(const row of lines){
    const match=rx.exec(row.line);
    if(!match)continue;
    if(/\b(no experience (in|with)|not|unrelated to|excluding|never used|without)\s*$/.test(row.line.slice(0,match.index).trim())){
     contradictions.push(row.raw);continue;
    }
    if(evidence.some(e=>e.line===row.number&&e.term.includes(term)))continue;
    const direct=role&&['Headline','Summary','Experience'].includes(row.area)&&row.line.length<180;
    const contextual=['Experience','Projects','Certifications'].includes(row.area);
    const weight=direct?(row.area==='Headline'?12:9):common.has(term)?0.5:!specific?1:contextual?4:3;
    count++;
    if(!best||weight>best.weight)best={term,line:row.number,area:row.area,excerpt:row.raw,weight,direct};
   }
   if(best){
    if(best.direct)title=true;
    evidence.push({...best,count});
   }
  }
  if(!evidence.length)continue;
  const diversity=new Set(evidence.map(e=>e.area)).size;
  const distinct=evidence.filter(e=>e.weight>=3).length;
  const strong=title||distinct>=2||distinct===1&&evidence.length>=3;
  const support=hints.includes(name);
  const score=evidence.reduce((n,e)=>n+e.weight,0)+Math.min(3,diversity-1)+
   (support?1:0)+(evidence.some(e=>e.count>1)?0.5:0);
  if(!strong&&evidence.length<2)continue;
  const confidence=contradictions.length||!strong?'Needs review':score>=12?'High confidence':score>=6?'Moderate confidence':'Needs review';
  results.push({name,score,evidence,confidence,contradictions,filename:support,title});
 }
 results.sort((a,b)=>Number(b.title)-Number(a.title)||b.score-a.score||a.name.localeCompare(b.name));
 // A role explicitly named in the headline outranks incidental mentions later.
 results.sort((a,b)=>Number(b.evidence.some(e=>e.direct&&e.area==='Headline'))-Number(a.evidence.some(e=>e.direct&&e.area==='Headline')));
 const first=results.find(x=>x.confidence!=='Needs review');
 const mismatch=hints.filter(n=>!results.some(x=>x.name===n&&x.confidence!=='Needs review'));
 let secondaries=0;
 for(const x of results){
  x.rank=x===first?'Primary':x.confidence==='High confidence'&&x.score>=first.score*.55&&secondaries++<2?'Strong secondary':'Possible related';
  if(x===first&&mismatch.length){
   x.contradictions.push('Filename suggests '+mismatch.join(' or ')+'. Check the intended role.');
   x.confidence='Needs review';
  }
 }
 if(!first&&mismatch.length){
  for(const name of mismatch)if(!results.some(x=>x.name===name))results.push({name,score:0,rank:'Possible related',confidence:'Insufficient evidence',filename:true,evidence:[],contradictions:['Filename only. Confirm the intended role or leave unresolved.']});
 }
 return results;
}
function proposed(suggestions){
 return suggestions.filter(x=>x.rank==='Primary'||x.rank==='Strong secondary').filter(x=>x.confidence!=='Needs review').map(x=>x.name);
}
function normalizedResume(text){
 const rows=[],seen=new Set();
 for(let raw of text.normalize('NFKC').split(/\r?\n|\f/)){
  let line=raw.trim().replace(/[ \t]+/g,' ').replace(/^[●▪◦►◆‣]/,'•').replace(/\bB\s*\.\s*Tech\b/gi,'B.Tech')
   .replace(/\bC\s*G\s*P\s*A\b/gi,'CGPA').replace(/\b(technical skills|academic projects|work experience|education|internships|certifications)\s*[:–-]\s*/i,'$1: ')
   .replace(/\b(A W S|S Q L|A I|M L)\b/g,m=>m.replaceAll(' ',''));
  line=line.replace(/^([A-Z](?: [A-Z]){3,})$/,m=>headingOf(m)?m.replaceAll(' ',''):m)
   .replace(/^education(?:al)? (?:details|qualification|history)$/i,'Education')
   .replace(/^(?:internship details|industrial training)$/i,'Internships')
   .replace(/^(?:project work|key projects|major projects)$/i,'Projects')
   .replace(/^(?:certifications? and courses|professional certifications)$/i,'Certifications')
   .replace(/^(?:technical expertise|skills & tools)$/i,'Skills')
   .replace(/^(?:➤|✓|➢|→)\s*/,'• ')
   .replace(/\b(https:\/\/)\s+(?=\w)/gi,'$1');
  if(/^page\s+\d+(?:\s*(?:of|\/)\s*\d+)?$/i.test(line))continue;
  if(line&&rows.length&&line.length>8&&seen.has(line)&&/(@|linkedin\.com|github\.com)/i.test(line))continue;
  if(line)seen.add(line);
  if(rows.length&&/^(?:using|with|and|for|through|to)\s/i.test(line)&&rows.at(-1)&&!headingOf(rows.at(-1))&&!/[.!?]$/.test(rows.at(-1)))rows[rows.length-1]+=' '+line;
  else rows.push(line);
 }
 return rows.join('\n');
}
function chosenVersions(db){
 return db.records.filter(r=>!r.archived).map(currentVersion).filter(v=>db.review?.selected?.includes(v.id));
}
function planAnalysis(db,versions=db.records.map(currentVersion)){
 const common=sharedTerms(versions);
 return versions.map(v=>{
  const missing=!v.text?.trim()||v.text.trim().length<24||v.text.includes('\uFFFD');
  const suggestions=missing?[]:classifyDocument(v.text,db.aliases,v.filename,common);
  const protectedLabels=!!(v.locked||v.confirmed||db.master?.reviewed?.includes(v.id));
  const domains=missing||protectedLabels?v.domains:proposed(suggestions);
  return {id:v.id,missing,suggestions,domains,protectedLabels,
   changed:!missing&&(JSON.stringify(v.suggestions)!==JSON.stringify(suggestions)||JSON.stringify(v.domains)!==JSON.stringify(domains))};
 });
}
function applyAnalysis(db,ids){
 let count=0;
 const versions=db.records.map(currentVersion);
 for(const item of planAnalysis(db,versions)){
  if(!item.changed||!ids.includes(item.id))continue;
  const v=versions.find(x=>x.id===item.id);
  v.suggestions=item.suggestions;v.domains=item.domains;
  count++;
 }
 return count;
}
function comparison(db){
 const matrix=new Map();
 for(const r of db.records){
  const v=currentVersion(r);
  for(const f of versionFacts(v)){
   if(!['skills','projects','internships','work','certifications','education','personal','domains'].includes(f.section))continue;
   const key=f.section+' · '+f.field+' · '+cleanKey(f.value);
   if(!matrix.has(key))matrix.set(key,{section:f.section,field:f.field,value:f.value,ids:[]});
   const row=matrix.get(key);
   if(!row.ids.includes(v.id))row.ids.push(v.id);
  }
 }
 return [...matrix.values()].sort((a,b)=>a.ids.length-b.ids.length);
}
function needsReview(g){
 return !!(g.timeline||g.weak||g.options.length>1||g.duplicate);
}
function reviewIssues(v){
 const issues=[];
 if(!v.domains.length)issues.push('No domain selected');
 if(!v.locked&&!v.confirmed&&(!v.suggestions.some(x=>x.rank==='Primary'&&x.confidence==='High confidence')||v.suggestions.some(x=>x.contradictions?.length)))issues.push('Check the intended role');
 for(const section of ['personal','education','skills'])if(!v.facts.some(f=>f.section===section&&f.value))issues.push('Missing '+section);
 if(!v.text||v.text.length<24||v.text.includes('\uFFFD'))issues.push('Incomplete text · re-upload this document');
 if(v.facts.some(f=>!f.corrected&&['Review','Low','Conflicting'].includes(f.confidence)))issues.push('Review uncertain fields');
 return issues;
}
function domainAccepted(v){
 return v.confirmed||v.locked||v.suggestions.some(s=>s.rank==='Primary'&&s.confidence==='High confidence'&&!s.contradictions?.length);
}
