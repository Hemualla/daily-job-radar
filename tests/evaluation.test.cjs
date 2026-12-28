// Frozen synthetic evaluation. Separate from the seven development variants.
// Label secondary specializations only for explicitly dual-purpose examples.
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fixture=require('./library_fixture.cjs');
const samples=[
 ['Artificial Intelligence','AI engineer\nProjects\nPlanning with intelligent agents and knowledge representation'],
 ['Machine Learning','Machine learning engineer\nSkills: PyTorch, sklearn\nProjects\nConvolutional neural networks for image classification using OpenCV and object detection','Computer Vision'],
 ['Deep Learning','Projects\nTrained an autoencoder and neural networks with backpropagation'],
 ['Generative AI','GenAI developer\nProjects\nRAG assistant using vector search, LangChain, LLM and prompt engineering'],
 ['Computer Vision','Projects\nObject detection in traffic with OpenCV, YOLO and image processing'],
 ['Natural Language Processing','NLP engineer\nProjects\nText classification and sentiment analysis using tokenization and transformers'],
 ['Data Engineering','ETL developer\nExperience\nOrchestrated data pipelines with Airflow, Spark, Kafka and dbt'],
 ['Data Science','Data scientist\nSummary\nStatistical modeling, regression and hypothesis testing'],
 ['Data Analytics','Data analyst\nProjects\nExploratory data analysis, Pandas and reporting\nSkills: Tableau, Excel, SQL'],
 ['Business Intelligence','BI developer\nProjects\nLooker dashboards, dimensional modeling and DAX'],
 ['Software Engineering','Software engineer\nProjects\nImplemented algorithms and data structures\nSkills: Java, unit tests, Git'],
 ['Backend Development','Backend engineer\nExperience\nPython microservices with Flask, Django and REST APIs'],
 ['Frontend Development','Projects\nResponsive UI with Angular, Tailwind CSS, React and Web Components'],
 ['Full Stack Development','Full-stack engineer\nProjects\nMERN product with Django microservices, FastAPI and GraphQL','Backend Development'],
 ['Cloud Engineering','Cloud engineer\nExperience\nProvisioned Azure Functions and VPC. Terraform, Kubernetes, Jenkins, CI/CD and Ansible','DevOps'],
 ['Cloud Architecture','Cloud architect\nSummary\nMulti-region landing zone, disaster recovery and hybrid cloud'],
 ['DevOps','DevOps engineer\nProjects\nCI/CD using GitHub Actions, Jenkins and Docker'],
 ['Site Reliability Engineering','Site reliability engineer\nExperience\nSLO, on call, monitoring and error budget'],
 ['Cybersecurity','Projects\nEthical hacking and vulnerability assessment using Nmap, Metasploit and Kali Linux'],
 ['Network Security','Network security\nProjects\nIntrusion detection and packet analysis with Snort and firewall rules'],
 ['Application Security','AppSec analyst\nProjects\nSecure coding, OWASP checks with SAST, DAST and Burp Suite','Cybersecurity'],
 ['Security Operations','SOC analyst\nExperience\nSIEM, EDR, Splunk and incident triage'],
 ['Database Engineering','Database administrator\nExperience\nPostgreSQL replication, query optimization and database design'],
 ['Web Development','Web developer\nProjects\nResponsive design with HTML, CSS and JavaScript'],
 ['Mobile Development','Android developer\nProjects\nFlutter clients using Dart, Kotlin and React Native'],
 ['Embedded Systems','Firmware engineer\nProjects\nSTM32 microcontroller, RTOS and UART in embedded C'],
 ['IoT','IoT engineer\nProjects\nMQTT sensors on ESP32, Arduino and Raspberry Pi'],
 ['Quality Assurance','Manual testing\nExperience\nMaintained test plans, test cases and defect tracking'],
 ['Automation Testing','SDET\nProjects\nTest automation for payments with Playwright, Cypress and Selenium'],
 ['Research and Development','Research scientist\nProjects\nPeer reviewed work on experimental design'],
 ['General graduate technical roles','Graduate trainee\nSkills: Operating systems, DBMS, troubleshooting'],
 ['Cloud Engineering','Experience\nManaged serverless functions on Azure and Lambda. Linux and shell scripting'],
 ['Cybersecurity','Information security intern\nExperience\nDocumented system hardening and suspicious access in an audit'],
 ['Data Engineering','Projects\nPipeline orchestration for a warehouse using dbt and Airflow'],
 ['Backend Development','API developer\nProjects\nSpring Boot service and REST API\nSkills: SQL, Java, Docker'],
 ['Machine Learning','Model training and feature engineering\nProjects\nClassification models deployed with FastAPI and Django microservices using GraphQL','Backend Development'],
 ['Cloud Engineering','Infrastructure intern\nProjects\nProvisioned compute instances and buckets in AWS. IAM roles for storage access'],
 ['Software Engineering','Graduate developer\nExperience\nImplemented a compiler and a text editor in C++ using algorithms'],
 ['Data Analytics','Reporting intern\nSkills: SQL, Excel, Pandas\nProjects\nExploratory analysis of sales data'],
 ['Full Stack Development','Projects\nBuilt frontend and backend for an inventory system with React, Express.js and Node.js','Frontend Development']
];
test('held-out domain report, no tuning threshold',()=>{
 const c=fixture();let correct=0,unresolved=0,proposed=0,matched=0,secondary=0,extra=0;
 const misses=[];
 for(const [label,text,other] of samples){
  const result=c.classifyDocument(text,'','profile.pdf');
  const [primary,...rest]=c.proposed(result);
  if(primary===label)correct++;else misses.push([label,primary||'unresolved']);
  if(!primary)unresolved++;
  if(other)secondary++;
  if(rest.includes(other))matched++;
  proposed+=rest.length;
  extra+=result.filter(x=>x.name!==label&&x.name!==other).length;
  assert.ok(rest.length<=2);
 }
 console.log('held out',JSON.stringify({total:samples.length,correct,unresolved,proposed,matched,secondary,extra,misses}));
});
test('field precision and recall on independent synthetic snippets',()=>{
 const c=fixture();
 const src=c.libraryPage_().split('<script>')[1].split('</script>')[0].split('const $=s=>')[0];
 const parser=vm.runInNewContext(src+';text=>documentFacts(parseDocument(normalizedResume(text)),text)',{URL});
 const labels=[
 ['Asha Example\nEducation\nB.Tech | Example Institute | 2028 | CGPA: 7.4\nSkills: Python, SQL\nProjects\nBooks | Flask',
 ['fullName=Asha Example','degree=B.Tech','institution=Example Institute','graduationYear=2028','cgpa=7.4','skill=Python','skill=SQL','skill=Flask','title=Books']],
 ['R Example\nEducation\nSample University | B.Sc 2025\nTechnical skills: Java, K8s, Postgres\nInternship\nEngineer | Test Lab | Jan 2024 - Feb 2024',
 ['fullName=R Example','university=Sample University','degree=B.Sc','graduationYear=2025','skill=Java','skill=Kubernetes','skill=PostgreSQL','organization=Test Lab','title=Engineer','start=Jan 2024','end=Feb 2024']],
 ['Example Tester\nACADEMIC QUALIFICATIONS\nExample College | B. Tech | 2021 – 2025 | GPA 8.4\nSkills: JS, Redis, Erlang',
 ['fullName=Example Tester','institution=Example College','degree=B.Tech','graduationYear=2025','cgpa=8.4','skill=JavaScript','skill=Redis','skill=Erlang']],
 ['Example Analyst\nEducation\nMCA 2027\nProjects\nAnalysis | Tableau\n• Created dashboards using Python and SQL\nCertifications\nAnalytics Course',
 ['fullName=Example Analyst','degree=MCA','graduationYear=2027','title=Analysis','skill=Tableau','skill=Python','skill=SQL']]
 ];
 const keys=new Set(labels.flatMap(x=>x[1].map(k=>k.split('=')[0])));
 let found=0,total=0,hits=0;
 for(const [text,expected] of labels){
  const fields=parser(text).filter(f=>keys.has(f.field)).map(f=>f.field+'='+f.value);
  found+=fields.length;total+=expected.length;hits+=expected.filter(f=>fields.includes(f)).length;
 }
 console.log('exact fields',JSON.stringify({found,total,hits}));
 assert.ok(hits>0&&hits<=total&&hits<=found);
});
