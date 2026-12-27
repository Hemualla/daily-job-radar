const JR = {
  zone: 'Asia/Kolkata', color: '#163d39', paper: '#f3f6f4', ink:'#163d39',
  top: '#d9f2b6', version: 'job-radar-v1', maxBoards: 60, details: 24,
  tabs: ['Today','All matches','Profile','Sources'],
  // Order here also controls the first matching domain for hybrid job titles.
  domains: [
    ['Data Engineering','data engineer, data platform, data pipeline, data infrastructure, etl, data integration, big data, spark developer, analytics engineer, database engineer, database developer, data warehouse, data architect'],
    ['AI & ML','machine learning, artificial intelligence, ml engineer, ml intern, ai engineer, ai intern, ai developer, ai research, artificial intelligence intern, applied ml, ml scientist, genai, generative ai, ai ml, data science, computer vision, nlp, deep learning, applied scientist, research engineer, applied ai, llm, mlops'],
    ['Cloud & DevOps','cloud engineer, cloud intern, cloud support, cloud operations, platform engineer, platform intern, devops, dev ops, site reliability, sre, infrastructure engineer, cloud developer, systems engineer'],
    ['Backend','backend, back end, python developer, java developer, api developer, server side, node js developer, nodejs developer'],
    ['Software Engineering','software engineer, software develop, software intern, software trainee, sde, swe, full stack, fullstack, frontend, front end, product engineer, developer intern, engineering intern, engineering trainee, sdet, qa engineer, test engineer, automation engineer, web developer, android developer, ios developer'],
    ['Data Analytics','data analyst, data analytics, analytics intern, analyst intern, business analyst, business intelligence, bi analyst, bi developer, analytics associate, product analyst, reporting analyst, insights analyst, power bi, sql analyst, decision scientist'],
    ['Graduate & trainee','graduate engineer, graduate trainee, technology analyst, technology intern, associate engineer, technical intern, graduate program, new grad, graduate developer, engineer trainee']
  ],
  colors:['#d7f2e3','#e7e3fb','#dcecfb','#ffecd3','#eff1cf','#fce2eb','#e1e9ed'],
  fields:[
    ['Locations','India, Bengaluru, Bangalore, Hyderabad, Pune, Chennai, Mumbai, Gurugram, Gurgaon, Noida, Delhi, NCR, Kolkata, Ahmedabad, Kochi, Coimbatore, Kerala, Karnataka, Telangana, Tamil Nadu, Maharashtra, Andhra Pradesh, Worldwide, Anywhere in the world','Comma-separated. Leave blank for every location. Remove India for a stricter city filter.'],
    ['Skills','Python, SQL, PySpark, Spark, Airflow, ETL, Kafka, AWS, Java, PostgreSQL, Docker, Linux, Git, React, Node.js, PyTorch','Replace these sample keywords with skills from your résumé. Skills help rank matches within each group.'],
    ['Exclude titles','senior, sr, lead, manager, principal, staff, director, architect, head, vp, iii, iv, distinguished, expert, chief','Exact words or phrases. Clear this field to see all seniority levels.'],
    ['Graduation year','2027','Used for review notes only. A mention of a year is not proof of eligibility.'],
    ['Experience in years','0','Flags some higher experience requirements. Blank skips the check.'],
    ['Remote if country missing','Yes','Yes includes generic remote roles, flagged for review. A remote job naming only a foreign location is excluded.']
  ],
  gh:[
    ['PayPay India','pay2dc'],['Pippin Technologies India','pippintitleindia'],['Enterpret','enterpret'],['SingleStore','singlestore'],['CloudSEK','cloudsek'],
    ['Karya','karya'],['Forma.ai India','formaaiinc3'],['Razorpay','razorpaysoftwareprivatelimited'],
    ['Greenland Investment Management','greenlandinvestmentmanagement'],
    ['DoorDash India','doordashindia'],['Glean','gleanwork'],['InMobi','inmobi'],
    ['Sigmoid','sigmoid'],['GitLab','gitlab'],['Celonis','celonis'],['Canonical','canonical'],
    ['Capco','capco'],['Smartsheet','smartsheet'],['StarRez','starrez'],['IMC','imc'],
    ['Instawork','instawork'],['Addepar','addepar1']
  ],
  ash:[
    ['Sarvam','sarvam'],['AiPrise','aiprise'],['Meraki Labs','Meraki-Labs'],['Ema','ema'],
    ['Bolna AI','bolna'],['Sardine','sardine'],['Granica','granica'],['Rearc','rearc'],
    ['Oscilar','oscilar'],['qlub','qlub'],['Beyondsoft','beyondsoft'],['APEXX Global','APEXX'],
    ['Bidgely','bidgely-inc'],['Abnormal AI','Abnormal.ai'],['SavvyMoney','savvymoney'],
    ['Secfix','secfix']
  ]
};
