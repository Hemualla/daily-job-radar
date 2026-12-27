const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../Code.gs','utf8');
function make(){
 const c=vm.createContext({URL});
 vm.runInContext(source+'\n'+fs.readFileSync(__dirname+'/../onboarding/parser.js','utf8'),c);
 return c;
}
const c=make(),month='2026-12';
const samples=[
 ['student','Alex Example\nalex@example.invalid | +1 202 555 0100\nLocation: Pune, Maharashtra, India\nhttps://linkedin.com/in/example https://github.com/example\nAcademic Background\nB.Tech in Computing | Sample University | 2023 - 2027\nCGPA: 8.7/10\nAcademic completion: 2027-05-01\nCertificate available: 2028-03-01',
 {'personal.fullName':'Alex Example','personal.email':'alex@example.invalid','personal.phone':'+1 202 555 0100','personal.city':'Pune','personal.country':'India','personal.linkedin':'https://linkedin.com/in/example','personal.github':'https://github.com/example','education.0.degree':'B.Tech','education.0.graduationYear':'2027','education.0.cgpa':'8.7','education.0.scale':'10','education.0.specialization':'Computing','education.0.university':'Sample University','education.0.completion':'2027-05-01','education.0.certificateAvailable':'2028-03-01'}],
 ['fresher','Sam Example\nTechnical Proficiency: PySpark, Spark, Postgres, SQL\nAcademic Projects\nWarehouse | Apache Spark, SQL, Kafka\n• Processed 1000 records',
 {'skills.0.skill':'PySpark','skills.1.skill':'Apache Spark','skills.2.skill':'PostgreSQL','projects.0.title':'Warehouse','projects.0.primary':'Data Engineering','projects.0.outcomes':'Processed 1000 records','months.full':0}],
 ['AI','Taylor Example\nPersonal Projects\nRoad | YOLO and U-Net\n• Image Segmentation\n\nNotes | NLP, Transformers\n• Saved 12 hours',
 {'projects.length':2,'projects.0.title':'Road','projects.1.title':'Notes','projects.1.outcomes':'Saved 12 hours','projects.0.primary':'Computer Vision'}],
 ['virtual','Chris Example\nInternships\nData Intern | Synthetic Lab | Virtual Internship | Jan 2025 – Mar 2025\n• Built SQL models',
 {'internships.0.type':'Virtual Internship','internships.0.organization':'Synthetic Lab','internships.0.title':'Data Intern','months.intern':3,'months.full':0}],
 ['overlap','Rae Example\nInternships\nML Intern | Lab A | Jan 2025 - Jun 2025\nData Intern | Lab B | Mar 2025 - Aug 2025',
 {'internships.length':2,'months.intern':8,'months.full':0}],
 ['engineer','Dee Example\nEmployment History\nSoftware Engineer | Alpha | Full-time | Jan 2023 - Dec 2024\nDeveloper | Beta | Full-time | Jul 2024 - Current\nCertifications\nCloud Basics | Lab | 2024 - 2027',
 {'work.length':2,'work.0.organization':'Alpha','work.1.end':'Current','months.full':48,'certifications.0.name':'Cloud Basics','certifications.0.issuer':'Lab','certifications.0.issued':'2024','certifications.0.expires':'2027'}],
 ['zero','Kim Example\nSkills: JS, TS, K8s\nAchievements\nWinner | Demo hackathon',{'months.full':0,'skills.0.skill':'JavaScript','skills.1.skill':'TypeScript','skills.2.skill':'Kubernetes','achievements.0.name':'Winner'}],
 ['degrees','Noa Example\nACADEMIC QUALIFICATIONS:\nB.Sc | Demo College | 2020 – 2023\n72%\nM.Tech | Demo University | 2023 – 2025',
 {'education.length':2,'education.0.percentage':'72','education.1.graduationYear':'2025','education.0.institution':'Demo College'}],
 ['missing','Ari Example\nEducation\nB.Tech in CSE\nCGPA: 8.1',{'education.0.graduationYear':undefined,'education.0.cgpa':'8.1'}],
 ['conflict','Drew Example\nEducation\nB.Tech 2027\nGraduation 2028\nCGPA 7.8\nCGPA 8.5',
 {'education.0._.graduationYear.confidence':'Conflicting','education.0._.cgpa.confidence':'Conflicting'}],
 ['ambiguity','Casey Example\nSummary\nReady to go. Rust prevention, Spring 2026 and IT support.\nSkills: C++, React Native, NoSQL, JavaScript',
 {'skills.length':4,'skills.0.skill':'C++','skills.1.skill':'React Native','skills.2.skill':'NoSQL','skills.3.skill':'JavaScript'}],
 ['unlabeled','Morgan Example\nB.Tech in CSE 2027\nPython and SQL',{'education.0.graduationYear':'2027','skills.length':2}],
 ['international','Ada Example\nLondon, United Kingdom\nSkills: GCP, Amazon Web Services\nWork Experience\nAnalyst | Sample | Part-time | 02/2025 to 04/2025',
 {'personal.country':'United Kingdom','skills.0.skill':'Google Cloud Platform','skills.1.skill':'AWS','months.part':3,'months.full':0}],
 ['nonstandard','J. Example\nLearning journey\nDiploma in Computing, 2024\nTechnologies: JS',{'personal.fullName':'J. Example','education.0.graduationYear':'2024','skills.0.skill':'JavaScript'}]
];
test('labeled field benchmark including documented misses',()=>{
 const results={},misses=[];
 for(const [id,text,expected] of samples){
  const p=c.parseDocument(text);p.months=c.radarMonths(p,month,true);
  for(const [path,wanted] of Object.entries(expected)){
   const actual=path.split('.').reduce((v,k)=>v?.[k],p);
   const tally=results[path.split('.')[0]]??=[0,0];
   tally[1]++;
   if(actual===wanted)tally[0]++;
   else misses.push(id+' '+path);
  }
 }
 console.log('Labeled checks',JSON.stringify(results),'misses',misses);
 assert.deepEqual(misses,[]);
});
test('distinct technical meanings, aliases and unsupported phrases',()=>{
 const skills=(s,section='skills')=>c.radarSkills(s,section).map(x=>x.skill).join('|');
 assert.equal(skills('C, C++, C#, Java, JavaScript, SQL, NoSQL, React Native, React, Spark, PySpark'),'C|C++|C#|Java|JavaScript|SQL|NoSQL|React Native|React|Apache Spark|PySpark');
 assert.equal(skills('GCP, sklearn, NodeJS, ReactJS, ML, DL, NLP, Go, R, Rust'),'Google Cloud Platform|Scikit-learn|Node.js|React|Machine Learning|Deep Learning|Natural Language Processing|Go|R|Rust');
 assert.equal(skills('Ready to go. IT is Spring 2026. Rust prevention.','summary'),'');
 assert.equal(skills('Ready to go'),'');
 assert.equal(c.headingOf('I used technical skills at work'),undefined);
 assert.equal(c.headingOf('T E C H N I C A L   S K I L L S:'),'skills');
});
test('date precision, confirmed fields, counts and invalid periods',()=>{
 const p=c.radarBlank();p.domains[0].enabled=true;
 p.work=[{type:'Freelance',start:'Jan 2026',end:'Feb 2026'},{type:'Full-time',start:'2023',end:'2024'}];
 p.projects=[{start:'2025-09',end:'2025-11'}];
 assert.equal(c.radarMonths(p,month).other,0);
 const m=c.radarMonths(c.radarCleanProfile(p,true),month);
 assert.equal(m.other,2);assert.equal(m.academic,3);assert.equal(m.uncertain,1);assert.equal(m.full,0);
 p.work[0].start='Sep 2026';assert.throws(()=>c.radarCleanProfile(p,true),/precedes/);
});
test('conflicts and invalid inputs do not silently change facts',()=>{
 const p=c.parseDocument('Alex Example\n+1 202 555 0101\n+1 202 555 0102\nEducation\nB.Tech 2027\nAcademic completion: 2027-06-01');
 p.preferences.joiningDate={value:'2027-01-01',rule:'Mandatory'};
 assert.match(c.radarWarnings(p,month).join(','),/phone.*Joining/);
 assert.throws(()=>c.parseDocument(' '));
 assert.throws(()=>c.radarCleanProfile({...p,schema:9}));
 assert.throws(()=>c.radarCleanProfile(p,true),/Enable/);
 p.domains[0].enabled=true;p.personal.portfolio='javascript:alert(1)';
 assert.throws(()=>c.radarCleanProfile(p,true),/HTTPS/);
});
test('challenge set reports exact field hits without treating guesses as facts',()=>{
 const cases=[
 ['Alex Example\nEducation\nBachelor of Engineering | Example University | Class of 2027','education.0.graduationYear','2027'],
 ['Lee Example\nEmployment History\nAnalyst at Example Labs | Full-time | 2022 - 2024','work.0.organization','Example Labs'],
 ['Alex Example\nEducation\nB.Tech | Exam College | May ’27','education.0.graduationYear','2027'],
 ['Sam Example\nCertifications\nCloud Badge | Example Lab | 2025','certifications.0.issuer','Example Lab'],
 ['Alex Example\nAcademic Background\nM.Tech in AI | Example University | 2025\nGPA: 3.7/4','education.0.scale','4'],
 ['Taylor Example\nAcademic Projects\nClock — Python','projects.0.title','Clock'],
 ['Kim Example\nSkills: Postgres, JavaScript','skills.1.skill','JavaScript'],
 ['Sam Example\nSoftware Engineer, Example Lab (since 2022)','work.0.organization','Example Lab'],
 ['Toni Example\nlocation: Dublin, Ireland','personal.city','Dublin'],
 ['Ari Example\nWork Experience\nData Engineer | Example Inc | Full-time | 02/2024 to 03/2024','work.0.end','03/2024']
 ];
 const misses=[];
 for(const [text,key,wanted] of cases){
  const value=key.split('.').reduce((v,k)=>v?.[k],c.parseDocument(text));
  if(value!==wanted)misses.push(key);
 }
 console.log('Challenge',cases.length-misses.length,'/',cases.length,'misses',misses);
 assert.ok(misses.length<=2);
});
