// Shared by the bound project and its HTML dialog. Canonical term first, then aliases.
const RADAR_TERMS={
 Languages:'Python,Java,C++,C#,C,JavaScript|JS,TypeScript|TS,Go|Golang,Rust,Kotlin,Swift,R,Scala,PHP,Ruby,Dart,Bash,Perl,MATLAB',
 'Data engineering':'Apache Spark|Spark,PySpark,Hadoop|Apache Hadoop,Kafka|Apache Kafka,Airflow|Apache Airflow,Hive,ETL,ELT,dbt,Snowflake,Databricks,Redshift,BigQuery,Data Warehousing|data warehouse,Data Pipelines|data pipeline,Flink',
 AI:'Artificial Intelligence|AI,Machine Learning|ML,Deep Learning|DL,TensorFlow,PyTorch,Scikit-learn|sklearn|scikit learn,Keras,XGBoost,LightGBM,CatBoost,CNN,RNN,LSTM,Transformers,Natural Language Processing|NLP,Computer Vision,Reinforcement Learning,Generative AI|GenAI,LLMs|LLM|large language models,RAG,YOLO,U-Net|UNet,Image Segmentation,OpenCV,MLOps,MLflow',
 Cloud:'AWS|Amazon Web Services,Azure|Microsoft Azure,Google Cloud Platform|GCP|Google Cloud,EC2,S3,Lambda|AWS Lambda,Cloud Functions,Cloud Architecture,Serverless Computing|serverless,Cloud Infrastructure',
 Backend:'Node.js|NodeJS|node js,Express.js|ExpressJS,Django,Flask,FastAPI,Spring Boot,Spring,REST APIs|REST API|RESTful APIs,GraphQL,Microservices',
 Frontend:'HTML|HTML5,CSS|CSS3,React Native,React|ReactJS|React.js,Angular,Vue|Vue.js|VueJS,Next.js|NextJS,Tailwind CSS|Tailwind',
 Databases:'SQL,NoSQL,MySQL,PostgreSQL|Postgres,MongoDB,Redis,Oracle,SQLite,Cassandra,Elasticsearch',
 DevOps:'Docker,Kubernetes|K8s,Jenkins,GitHub Actions,Terraform,Ansible,CI/CD|CI CD,Monitoring,Prometheus,Grafana',
 Analytics:'Power BI|PowerBI,Tableau,Excel,Pandas,NumPy,Matplotlib,Statistical Analysis,Seaborn',
 'Computer science':'Data Structures,Algorithms,DBMS,Operating Systems,Computer Networks,Distributed Systems|distributed data processing,Object-Oriented Programming|OOP|object oriented programming,Software Engineering',
 Tools:'Git,VS Code,Jira,Postman,Figma,Selenium,JUnit,Pytest,Playwright',
 Systems:'Linux,Windows,macOS,Ubuntu,Unix',
 Networking:'TCP/IP,DNS,HTTP,HTTPS,Wireshark,Cybersecurity,Network Security',
 Professional:'Agile,Scrum,Project Management,Technical Writing,Communication,Leadership'
};
const RADAR_DOMAINS={
 'Data Engineering':'data engineer,data pipeline,ETL,Apache Spark,PySpark,Kafka,Airflow,dbt,Hadoop,Data Warehousing',
 'Artificial Intelligence':'AI engineer,Artificial Intelligence',
 'Machine Learning':'ML engineer,Machine Learning,PyTorch,TensorFlow,Scikit-learn,Deep Learning,YOLO,U-Net',
 'Data Science':'Data Scientist,Data Science,XGBoost,Statistical Analysis',
 'Data Analytics':'data analyst,analytics,Power BI,Tableau,Pandas,SQL,Excel',
 'Cloud Computing':'Cloud Engineer,AWS,Azure,Google Cloud Platform,Cloud Infrastructure,EC2',
 DevOps:'DevOps,SRE,site reliability,Kubernetes,Docker,CI/CD,Monitoring,Terraform',
 'Backend Development':'Backend,back end,API developer,Microservices,FastAPI,Node.js,Django,Spring Boot',
 'Frontend Development':'Frontend,front end,React,Vue,Angular,Tailwind CSS',
 'Full Stack Development':'full stack,fullstack',
 'Software Engineering':'software engineer,software developer,SDE,Java,Python,C++',
 'Computer Vision':'computer vision,OpenCV,YOLO,U-Net,Image Segmentation',
 'Natural Language Processing':'NLP,Natural Language Processing,Transformers',
 'Generative AI':'Generative AI,GenAI,LLMs,RAG',
 Cybersecurity:'Cybersecurity,Security Engineer,Network Security',
 'QA and Automation':'QA,test engineer,automation engineer,Selenium,JUnit,Playwright',
 'Database Engineering':'Database Engineer,DBA,PostgreSQL,MySQL,MongoDB',
 'Graduate Engineer Trainee':'graduate,trainee,fresher',
 'Research Internships':'research intern,research assistant',
 'General Technology Internships':'technology intern,engineering intern,software intern',
 'Big Data':'Big Data,Hadoop,Apache Spark,PySpark',
 'Distributed Systems':'distributed systems,Kafka,Apache Spark',
 'Deep Learning':'Deep Learning,CNN,LSTM,U-Net,YOLO'
};
const RADAR_FIELDS={
 personal:'fullName preferredName email phone city state country linkedin github portfolio links summary',
 education:'degree specialization institution campus university startYear graduationYear completion certificateAvailable cgpa scale percentage backlogs status',
 work:'organization title type start end duration responsibilities technologies outcomes',
 internships:'organization title type start end duration responsibilities technologies contributions outcomes',
 skills:'skill category',
 projects:'title description problem technologies primary secondary roles responsibilities outcomes repository demo start end',
 certifications:'name issuer issued expires',
 achievements:'name type details'
};
const RADAR_PREFS='titles technologies companyTypes industries cities countries remote hybrid onsite relocate fullTime internships internToFullTime graduatePrograms contract minimumSalary minimumStipend currency internshipDuration joiningDate maxExperience graduationBatch internshipAvailability excludedRoles excludedTechnologies excludedCompanies excludedLocations excludeUnknownSalary'.split(' ');
function radarBlank(){
 const p={schema:1,personal:{},preferences:{},domains:[],useForDiscovery:false};
 for(const section of Object.keys(RADAR_FIELDS))if(section!=='personal')p[section]=[];
 for(const [name,keywords] of Object.entries(RADAR_DOMAINS))p.domains.push({name,keywords,excluded:'',priority:3,interest:'Secondary',enabled:false});
 return p;
}
function radarTerms(){
 const terms=new Map();
 for(const [category,list] of Object.entries(RADAR_TERMS)){
  for(const item of list.split(',')){
   const names=item.split('|');
   for(const n of names)terms.set(n.toLowerCase(),{skill:names[0],category});
  }
 }
 const pattern=Array.from(terms.keys()).sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.+/]/g,'\\$&')).join('|');
 return {terms,pattern};
}
const RADAR_INDEX=radarTerms();
function radarSkills(line,section){
 const re=new RegExp('(^|[^\\p{L}\\p{N}_])('+RADAR_INDEX.pattern+')(?![\\p{L}\\p{N}_+#])','giu');
 const result=[];
 for(const m of line.matchAll(re)){
  const raw=m[2],key=raw.toLowerCase(),context=line.slice(Math.max(0,m.index-28),m.index+m[0].length+24);
  const listed=section==='skills'||/(?:languages|stack|tools|technologies|skills)\s*:/i.test(line);
  const technical=listed||/\b(?:using|programming|developer|engineer|coded in|built with|models?|language|framework|compiler|library|training|pipeline|python|java|SQL)\b/i.test(context);
  if(/^(go|r|c|rust|spring|ai|ml|dl|js|ts|rag)$/.test(key)){
   if(!technical||(/^(r|c|ai|ml|dl|js|ts|rag)$/.test(key)&&raw!==raw.toUpperCase()&&!listed))continue;
   if(key==='go'&&(!listed&&raw!=='Go'||/\b(?:to|let.s|will|can|we)\s+go\b|\bgo (?:to|live|ahead|back|for)\b/i.test(context)))continue;
   if(/\bspring (?:20\d\d|semester|break)|\brust (?:removal|prevention)|\bvitamin c\b|\br\s*&\s*d\b/i.test(context)&&['spring','rust','c','r'].includes(key))continue;
  }
  if(['http','https'].includes(key)&&line.slice(m.index+m[0].length).startsWith('://'))continue;
  result.push({...RADAR_INDEX.terms.get(key),raw});
 }
 return result;
}
function radarSuggestions(skills){
 const known=new Set(skills.map(x=>x.toLowerCase()));
 return Object.entries(RADAR_DOMAINS).map(([name,words])=>({name,hits:words.split(',').filter(w=>known.has(w.toLowerCase()))}))
  .filter(x=>x.hits.length).sort((a,b)=>b.hits.length-a.hits.length);
}
