/**
 * @OnlyCurrentDoc
 *
 * Daily Job Radar V2   |   Google Apps Script for a blank Google Sheet
 * Search + copy-ready outreach. No inbox access, email sending, form submissions or paid services.
 *
 * FIRST TIME OR UPGRADE (use the same bound script to preserve existing settings)
 * 1. In a new private spreadsheet, open Extensions > Apps Script.
 * 2. Replace Code.gs with the entire contents of this file. Save.
 * 3. Select setupRadar, click Run, and review the Google permissions.
 * 4. Reopen the spreadsheet. Use the Job Radar menu for refresh and pause.
 *    Setup immediately checks the default boards and creates an hourly trigger.
 * 5. Edit Profile, Sources and Outreach. Use Refresh now after editing.
 * 6. Choose a job row, then Job Radar > Copy email for selected job. On mobile,
 *    copy the To, Subject and Message cells in R, T and U. Nothing is sent.
 * 7. If the posting lists no contact, save a public hiring contact in Contacts.
 *    Role-specific contacts override the detected result. Use Board only for
 *    public recruitment inboxes, never a named recruiter from a different job.
 *
 * Each person installs their own copy in a blank spreadsheet. Share this original
 * text file, not a populated spreadsheet. Never paste a password or API key.
 * Only public job-board requests leave Google. No profile text is sent to them.
 * Personal-use starter. Check each site's terms before enabling additional feeds.
 */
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

function setupRadar() {
  const book=SpreadsheetApp.getActiveSpreadsheet();
  const state=PropertiesService.getDocumentProperties();
  const existing=JR.tabs.map(n=>book.getSheetByName(n));
  if(state.getProperty('JR_INSTALL')!==book.getId()+JR.version) {
    if(existing.some(Boolean)) throw new Error('Start in a blank spreadsheet to avoid overwriting existing tabs.');
    const sheets=JR.tabs.map(n=>book.insertSheet(n));
    [0,1].forEach(i=>jrLayout(sheets[i],i));
    jrSettings(sheets[2]);
    jrSources(sheets[3]);
    state.setProperty('JR_INSTALL',book.getId()+JR.version);
  } else if(existing.some(s=>!s)) throw new Error('A required tab is missing. Restore the tab or use a new spreadsheet.');
  jrOutreachSetup(book);
  jrV2Setup(book);
  onOpen();
  book.setActiveSheet(book.getSheetByName('Today'));
  book.moveActiveSheet(1);
  startRadar();
  refreshRadar();
}
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Job Radar')
    .addItem('Copy email for selected job','copyJobEmail')
    .addItem('Track selected job','trackJob')
    .addItem('Import résumé text','importResume')
    .addItem('Refresh now','refreshRadar')
    .addItem('Start hourly checks','startRadar')
    .addItem('Pause checks','pauseRadar').addToUi();
}
function jrBook() {
  const book=SpreadsheetApp.getActiveSpreadsheet();
  if(!book || PropertiesService.getDocumentProperties().getProperty('JR_INSTALL')!==book.getId()+JR.version)
    throw new Error('Run setupRadar from the script editor attached to a blank spreadsheet.');
  return book;
}
function jrRemoveTimers() {
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='hourlyRadar').forEach(t=>ScriptApp.deleteTrigger(t));
}
function startRadar() {
  const book=jrBook();
  jrRemoveTimers();
  ScriptApp.newTrigger('hourlyRadar').timeBased().everyHours(1).create();
  book.getSheetByName('Profile').getRange('B2').setValue('On · hourly');
}
function pauseRadar() {
  const book=jrBook();
  jrRemoveTimers();
  book.getSheetByName('Profile').getRange('B2').setValue('Paused');
}
function hourlyRadar(){
  const store=PropertiesService.getDocumentProperties(),day=jrStamp(Date.now(),'yyyy-MM-dd');
  const last=JSON.parse(store.getProperty('JR_RUNTIME')||'{}');
  const used=last.day===day?Number(last.used)||0:0;
  if(used>=70*60000)return;
  const start=Date.now();
  try{jrScan();}finally{store.setProperty('JR_RUNTIME',JSON.stringify({day:day,used:used+Date.now()-start}));}
}
function refreshRadar(){const msg=jrScan();jrBook().toast(msg,'Job Radar',8);}

function jrStyle(s,widths,frozen) {
  widths.forEach((v,i)=>s.setColumnWidth(i+1,v));
  s.setTabColor('#167466').setHiddenGridlines(true).setFrozenRows(frozen);
  s.getRange(1,1,s.getMaxRows(),widths.length).setFontFamily('Arial').setFontSize(10).setFontColor(JR.ink).setVerticalAlignment('middle');
}
function jrBar(s,r,arr) {
  s.getRange(r,1,1,arr.length).setValues([arr]).setBackground(JR.color).setFontColor('white').setFontWeight('bold');
  s.setRowHeight(r,35);
}
function jrLayout(s,index) {
  jrStyle(s,[164,170,310,96,210,145,138,255,254,158,105,140,80],4);
  s.getRange('A1:C1').merge().setValue(index?'ALL MATCHES   /   CURRENT BOARDS':'TODAY   /   JOB RADAR').setFontSize(14).setFontWeight('bold').setBackground(JR.top);
  s.getRange('D1:H1').merge().setBackground(JR.top).setFontWeight('bold');
  s.getRange('A2:C2').merge().setValue('Waiting for the first scan…').setFontWeight('bold').setBackground(JR.paper);
  s.getRange('D2:H2').merge().setBackground(JR.paper);
  s.getRange('A3:C3').merge().setValue(index?'Undated roles are included here. First seen is the discovery date.':'Dates use India time. Last published can include a repost. See All matches for undated roles.').setFontSize(9);
  s.getRange('D3:H3').merge().setValue('Open the job to apply yourself. These results refresh automatically. Save personal notes on a separate tab.').setFontSize(9);
  s.setRowHeight(1,46).setRowHeight(2,32).setRowHeight(3,29);
  jrBar(s,4,['Domain','Company','Job title','Apply','Location','Published · IST','Date basis','Eligibility checks','Matching skills','First seen · IST','Platform','Feed status','Internal ID']);
  s.hideColumns(13);
}
function jrSettings(s) {
  jrStyle(s,[204,425,510],1);
  jrBar(s,1,['PROFILE','Edit the light green cells','How the agent uses these values']);
  s.getRange('A2:C2').setValues([['Schedule','Off','Start or pause the hourly trigger from the Job Radar menu.']]);
  s.getRange('A3:C8').setNumberFormat('@').setValues(JR.fields).setWrap(true);
  s.getRange('B3:B8').setBackground('#e5f5e9');
  s.setRowHeights(2,7,54).setRowHeight(3,105).setRowHeight(4,70);
  jrBar(s,10,['Enabled','Domain','Job title keywords · comma-separated']);
  const rows=JR.domains.map(([title,words])=>[true,title,words]);
  s.getRange('A11:A25').insertCheckboxes();
  s.getRange(11,1,rows.length,3).setValues(rows);
  s.getRange('B11:C25').setBackground('#e5f5e9').setWrap(true);
  s.setRowHeights(11,15,82);
  s.getRange('A27:C29').setValues([
    ['Adjust your results','Job Radar → Refresh now','One group per job. First matching domain wins. Uncheck to hide that group. You can add groups through row 25.'],
    ['When dates are missing','All matches → Date basis','An update timestamp alone is never treated as a posting date. Unverified jobs stay out of Today.'],
    ['Review before applying','A skill count is not an ATS score.','Eligibility notes are keyword hints. Check the actual posting for batch, start date and location restrictions.']
  ]).setWrap(true);
  s.setRowHeights(27,3,57);
}
function jrSources(s) {
  jrStyle(s,[78,215,380,235,175,180],1);
  jrBar(s,1,['On','Company','Public board URL','Latest result','Last success · IST','Details pending']);
  const rows=JR.gh.map(x=>[true,x[0],'https://job-boards.greenhouse.io/'+x[1]])
    .concat(JR.ash.map(x=>[true,x[0],'https://jobs.ashbyhq.com/'+x[1]]));
  s.getRange(2,1,JR.maxBoards,1).insertCheckboxes();
  s.getRange(2,1,rows.length,3).setValues(rows);
  s.getRange(2,2,JR.maxBoards,2).setBackground('#e5f5e9');
  s.getRange(2,4,JR.maxBoards,3).setWrap(true);
  s.setRowHeights(2,JR.maxBoards,41);
  s.getRange('C1').setNote('Rows 2–61. Paste the employer’s Greenhouse, Ashby, Lever or SmartRecruiters board URL and check On. Custom domains are unsupported.');
  s.getRange('F1').setNote('Greenhouse sometimes supplies the original posting date only in job details. Up to 24 detail checks per scan. Unavailable dates remain unverified.');
  s.getRange('A63:F63').merge().setValue('The script only fetches public listings for enabled boards. Failed sources are marked here. Last results from a failed board may be kept for 24 hours.').setWrap(true);
  s.setRowHeight(63,50);
}

function jrText(v){return v==null?'':String(v).trim();}
function jrSafe(v){
  const s=jrText(v).replace(/\u0000/g,'').slice(0,6500);
  return /^[\s\uFEFF]*[=+@-]/.test(s)?"'"+s:s;
}
function jrPlain(v){
  return jrText(v).slice(0,100000).replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>')
    .replace(/&nbsp;|&#160;/g,' ').replace(/<[^>]{0,2000}>/g,' ').replace(/\s+/g,' ').trim();
}
function jrNorm(v){
  return ' '+jrText(v).toLowerCase().replace(/c\+\+/g,'cpp').replace(/c#/g,'csharp')
    .replace(/\bbangalore\b/g,'bengaluru').replace(/\bfullstack\b/g,'full stack').replace(/\bback-end\b/g,'backend')
    .replace(/\bfront-end\b/g,'frontend').replace(/\bnode\.?js\b/g,'node js').replace(/\bpostgresql\b/g,'postgres')
    .replace(/\bengineering\b/g,'engineer').replace(/\bdevelopment\b|\bdevelopers?\b/g,'develop')
    .replace(/\binternships?\b/g,'intern').replace(/\bdata scien(?:ce|tists?)\b/g,'data science')
    .replace(/\bdev ops\b/g,'devops').replace(/\banalytics engineering\b/g,'analytics engineer')
    .replace(/[^a-z0-9]+/g,' ').trim()+' ';
}
function jrList(v) {
  return Array.from(new Set(jrText(v).split(/[,;\n]/).map(jrText).filter(x=>jrNorm(x).trim())));
}
function jrProfile(values,domains) {
  const words=v=>jrList(v).map(jrNorm);
  const groups=domains.filter(r=>jrText(r[1]) && words(r[2]).length)
    .map(r=>({enabled:r[0]===true,title:jrText(r[1]),keys:words(r[2])}));
  if(!groups.some(g=>g.enabled)) throw new Error('Enable at least one domain and add keywords in Profile.');
  return {locations:words(values[0]),skills:jrList(values[1]).map(s=>[s,jrNorm(s)]),exclude:words(values[2]),
    year:jrText(values[3]),years:jrText(values[4]),genericRemote:/^(yes|true)$/i.test(jrText(values[5])),groups:groups};
}
function jrSource(url){
  if(/\/{1,2}\.{1,2}(?:\/|$)/.test(jrText(url)))throw new Error('Invalid board slug');
  const alt=jrText(url).match(/^https:\/\/(jobs\.lever\.co|careers\.smartrecruiters\.com)\/([a-z0-9_.-]+)\/?$/i);
  if(alt){
    const lever=/lever/i.test(alt[1]), slug=alt[2];
    return {key:(lever?'lv:':'sr:')+slug, gh:false, kind:lever?'Lever':'SmartRecruiters',
      url:lever?'https://api.lever.co/v0/postings/'+slug+'?mode=json':
        'https://api.smartrecruiters.com/v1/companies/'+slug+'/postings?limit=100&offset=0'};
  }
  if(jrText(url)==='https://freehire.me/api/v1/agent/jobs/search'){
    return {key:'fh:IN',gh:false,kind:'FreeHire',url:jrText(url)+'?countries=IN&sort=posted_at&order=desc&description_format=text&limit=100&offset=0'};
  }
  const parts=jrText(url).match(/^https:\/\/(job-boards\.greenhouse\.io|boards\.greenhouse\.io|jobs\.ashbyhq\.com)\/([a-z0-9_-][a-z0-9._-]*)(?:[/?#].*)?$/i);
  if(!parts) throw new Error('Use a supported board URL');
  const gh=parts[1].toLowerCase().includes('greenhouse'),slug=parts[2];
  const base=gh?'https://boards-api.greenhouse.io/v1/boards/'+slug+'/jobs':'https://api.ashbyhq.com/posting-api/job-board/'+slug;
  return {key:(gh?'gh:':'as:')+slug,gh:gh,base:base,url:base+(gh?'?content=true':'')};
}
function jrStamp(ms,format) {
  return Utilities.formatDate(new Date(ms),JR.zone,format||'yyyy-MM-dd HH:mm');
}
function jrTime(v) {
  const text=jrText(v);
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:?\d\d)$/i.test(text))return 0;
  return Date.parse(text)||0;
}
function jrRaw(j,s) {
  if(s.kind)return jrOtherJob(j,s);
  if(!j || j.isListed===false || (s.gh && j.internal_job_id===null)) return null;
  const link=jrText(s.gh?j.absolute_url:(j.jobUrl||j.applyUrl));
  if(!/^https:\/\/[a-z0-9.-]+\/[^\s]*$/i.test(link) || link.length>2500 || !j.title) return null;
  const place=s.gh?(j.location||{}).name:
    [j.location,(j.address||{}).addressCountry].concat((j.secondaryLocations||[]).map(x=>x.location))
      .filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' / ');
  const uid=jrText(j.id)||link.split('?')[0];
  return {key:s.key+'|'+uid,source:s.key,id:uid,link:link,title:jrPlain(j.title).slice(0,260),company:s.company,
    where:jrPlain(place).slice(0,380),remote:j.isRemote===true,description:s.gh?j.content:(j.descriptionHtml||j.descriptionPlain),
    published:jrTime(s.gh?j.first_published:j.publishedAt),updated:jrTime(j.updated_at),deadline:jrTime(j.application_deadline),
    gh:s.gh};
}
function jrGroup(title,location,remote,p) {
  const t=jrNorm(title),loc=jrNorm(location);
  if(p.exclude.some(w=>t.includes(w))) return null;
  const index=p.groups.findIndex(g=>g.keys.some(w=>t.includes(w)));
  if(index<0 || !p.groups[index].enabled)return null;
  const generic=/^(remote|remote only|fully remote|work from home|remote global|global remote|worldwide remote|remote worldwide)$/.test(loc.trim());
  if(p.locations.length && loc.trim() && !p.locations.some(w=>loc.includes(w)) && !(generic && p.genericRemote)) return null;
  if(!loc.trim() && remote && !p.genericRemote && p.locations.length) return null;
  return {domain:p.groups[index].title,order:index};
}
function jrAnalyze(j,p) {
  const group=jrGroup(j.title,j.where,j.remote,p);
  if(!group)return null;
  const lines=jrCleanLines(j.description);
  const desc=lines.join(" ").slice(0,35000);
  const raw=j.title+' '+desc, body=jrNorm(raw);
  const hits=p.skills.filter(t=>body.includes(t[1])).map(t=>t[0]);
  const flags=[];
  let priority=1;
  if(/\b(intern(ship)?|campus|graduate|new grad|trainee|fresher|entry.level|apprentice|junior)\b/i.test(j.title)){priority=0;flags.push('Early career');}
  if(!j.where)flags.push('Location unclear');
  if(j.remote||/remote|worldwide|anywhere/i.test(j.where))flags.push('Check remote region');
  const exp=jrExperience(lines.join('\n'),p.years);
  if(exp.note)flags.push(exp.note);
  if(exp.high)priority=2;
  if(exp.hard && p.strict)return null;
  if(j.partial)flags.push('Open for full requirements');
  const cohort=raw.match(/(?:class of|batch(?: of)?|graduat(?:ing|ion|es?)\s*(?:in|year|by|of)?)[\s:–-]*(20\d\d)|\b(20\d\d)\s+(?:batch|graduat(?:es?|ing)|pass ?outs?)\b/i);
  if(p.year){
    if(cohort){
      const yr=cohort[1]||cohort[2];
      flags.push('Mentions '+yr+' · verify');
      if(yr!==p.year){
        priority=2;
        if(p.strict && !raw.includes(p.year) && /(?:class of|batch(?: of)?)\s*20\d\d\s+only\b/i.test(raw))return null;
      }
    }else flags.push('Check batch');
  }
  const fit=jrFit(j,p,body,hits,priority,cohort,exp,group);
  return Object.assign(group,{fit:fit.points,gaps:fit.gaps,requirements:jrRequirements(lines),contact:jrPostingContact(lines),reason:flags.join('  ·  ')||'Read requirements',skills:hits.join(', ')||'—',score:hits.length,priority:priority});
}
function jrEntry(j,p,old,now) {
  if(j.deadline && j.deadline<=now)return null;
  const a=jrAnalyze(j,p);
  if(!a)return null;
  old=old||{};
  // Only a publication field counts as a publication. Never infer one from updated_at.
  const pub=j.published||(j.gh?old.published:0)||0;
  const end=j.deadline||(old.updated===j.updated?old.deadline:0)||0;
  if(end && end<=now)return null;
  return Object.assign(a,{title:j.title,where:j.where,remote:j.remote,company:j.company,link:j.link,key:j.key,source:j.source,
    platform:j.platform,dateBasis:j.dateBasis,id:j.id,gh:j.gh,published:pub,deadline:end,updated:j.updated,first:old.first||now,
    retry:old.retry||0,success:now,stale:false});
}
function jrSort(a,b){
  return a.order-b.order || a.priority-b.priority || (b.fit||0)-(a.fit||0) || b.score-a.score || b.published-a.published || a.company.localeCompare(b.company)||a.title.localeCompare(b.title);
}
function jrDay(j,now) {
  return !!j.published && j.published<=now && jrStamp(j.published,'yyyy-MM-dd')===jrStamp(now,'yyyy-MM-dd');
}
function jrReadCache(sheet) {
  const map=new Map(),n=sheet.getLastRow()-4;
  if(n>0)sheet.getRange(5,13,n,1).getValues().forEach(row=>{
    try {const j=JSON.parse(row[0]);if(j.key && j.source)map.set(j.key,j);} catch(e){/* Missing cache rows are rebuilt from the feed. */}
  });
  return map;
}
// Inputs here are restricted to URLs constructed from validated board slugs and numeric job IDs.
function jrFetch(requests,size,accept,deadline) {
  for(let offset=0;offset<requests.length;offset+=size){
    const chunk=requests.slice(offset,offset+size);
    if(Date.now()>deadline) {chunk.forEach(x=>accept(x,null,'Time limit · retry'));continue;}
    const req=chunk.map(x=>({url:x.url,method:'get',muteHttpExceptions:true,followRedirects:false,headers:{Accept:'application/json','User-Agent':'DailyJobRadar/2.0 (personal job search)'}}));
    let answers;
    try {answers=UrlFetchApp.fetchAll(req);}
    catch(e){chunk.forEach(x=>accept(x,null,'Fetch failed · retry'));continue;}
    chunk.forEach((x,i)=>{
      let parsed;
      const response=answers[i],code=response.getResponseCode();
      if(code!==200){accept(x,null,'HTTP '+code);return;}
      try{parsed=JSON.parse(response.getContentText());}
      catch(e){accept(x,null,'Not JSON');return;}
      accept(x,parsed,parsed?'':'Empty response');
    });
  }
}

function jrCollect(p,sourceRows,old,now,deadline) {
  const sources=[],labels=new Set(),previous=new Map(),map=new Map();
  const status=sourceRows.map(r=>['',r[4]||'','']);
  old.forEach(j=>{
    if(!previous.has(j.source))previous.set(j.source,[]);
    previous.get(j.source).push(j);
  });
  sourceRows.forEach((r,i)=>{
    if(r[0]!==true){if(r[1])status[i][0]='Paused';return;}
    try{
      if(!jrText(r[1]))throw new Error('Enter company name');
      const s=jrSource(r[2]);
      if(labels.has(s.key))throw new Error('Duplicate board');
      labels.add(s.key);s.i=i;s.company=jrText(r[1]).slice(0,140);sources.push(s);
    }catch(err){status[i][0]='Check · '+err.message;}
  });
  // Rotate the first source to prevent starvation after slow requests.
  const pivot=sources.length?Math.floor(now/3600000)%sources.length:0;
  const expanded=jrPages(sources.slice(pivot).concat(sources.slice(0,pivot)),deadline,p);
  let good=0;
  expanded.forEach(({s,data,error})=>{
    const result=new Map();
    if(!error) {
      try {
        if(!Array.isArray(data.jobs))throw new Error('Missing list');
        data.jobs.forEach(row=>{
          const job=jrRaw(row,s);
          if(!job)return;
          const j=jrEntry(job,p,old.get(job.key),now);
          if(!j)return;
          const before=result.get(j.key);
          if(before && before.published) {
            // If a board repeats a job, keep the earliest first-publication date
            // for Greenhouse and the latest published date for Ashby.
            j.published=!j.published?before.published:(j.gh?Math.min:Math.max)(before.published,j.published);
          }
          result.set(j.key,j);
        });
      }catch(e){error='Invalid board response';}
    }
    if(error) {
      status[s.i][0]='Error · '+error;
      (previous.get(s.key)||[]).forEach(j=>{
        const group=jrGroup(j.title,j.where,j.remote,p);
        if(/^https:\/\/[a-z0-9.-]+\/[^\s]*$/i.test(j.link) && group && now-j.success<=86400000 && !(j.deadline && j.deadline<=now))
          map.set(j.key,Object.assign({},j,group,{stale:true}));
      });
      return;
    }
    good++;
    result.forEach(j=>map.set(j.key,j));
    status[s.i]=[data.jobs.length+' roles · '+result.size+' matches',jrStamp(now),data.note||''];
  });
  const missing=Array.from(map.values()).filter(j=>j.gh && !j.stale && !j.published && j.retry<=now && /^\d+$/.test(j.id));
  // A recent edit can put a record earlier in the lookup queue, never in Today by itself.
  missing.sort((a,b)=>b.updated-a.updated);
  const urls=new Map(sources.map(s=>[s.key,s.base]));
  const checks=missing.slice(0,JR.details).map(j=>({j:j,url:urls.get(j.source)+'/'+j.id}));
  jrFetch(checks,3,(item,d,err)=>{
    const j=item.j;
    if(err || !d || String(d.id)!==j.id) {j.retry=now+6*3600000;return;}
    j.published=jrTime(d.first_published);
    j.deadline=jrTime(d.application_deadline)||j.deadline;
    if(!j.published)j.retry=now+24*3600000;
    if(j.deadline && j.deadline<=now)map.delete(j.key);
  },deadline);
  const rows=jrUnique(Array.from(map.values()).filter(j=>!j.published||j.published<=now)).sort(jrSort);
  sources.filter(s=>s.gh).forEach(s=>{
    if(status[s.i][0].startsWith('Error'))return;
    const count=rows.filter(j=>j.source===s.key && !j.published).length;
    status[s.i][2]=count?count+' unverified':'—';
  });
  return {rows:rows,today:rows.filter(j=>jrDay(j,now)),status:status,count:sources.length,good:good,
    errors:status.filter(a=>/^(Error|Check)/.test(a[0])).length};
}
function jrLine(j,cache,settings) {
  const values=[j.domain,j.company,j.title,'Open ↗',j.where||(j.remote?'Remote':'Check posting'),
    j.published?jrStamp(j.published):'—',j.published?(j.dateBasis||(j.gh?'First published':'Last published')):'Unverified',
    j.reason,j.skills,jrStamp(j.first),j.platform||(j.gh?'Greenhouse':'Ashby'),(j.stale?'Cached · check link':'Listed')+(j.stage?' · '+j.stage:'')];
  return values.map(jrSafe).concat(cache?JSON.stringify(j):'',jrEnrich(j,settings).map(jrSafe));
}
function jrWrite(s,rows,cache,summary,now,settings) {
  const filter=s.getFilter();
  if(filter)filter.remove();
  const n=rows.length,old=Math.max(0,s.getLastRow()-4);
  if(n+4>s.getMaxRows())s.insertRowsAfter(s.getMaxRows(),n+4-s.getMaxRows());
  s.getRange('D1').setValue(jrStamp(now,'EEE, dd MMM yyyy')+'   ·   India time   /   '+n+' roles');
  s.getRange('A2').setValue('Refreshed '+jrStamp(now)+' IST    ·    '+summary).setBackground(JR.paper);
  const counts=new Map();
  rows.forEach(j=>counts.set(j.domain,(counts.get(j.domain)||0)+1));
  const nums=Array.from(counts).map(x=>x.join(' ')).join('   ·   ');
  s.getRange('D2').setValue(jrSafe(nums||'Check Sources for errors or adjust your Profile.')).setWrap(true);
  s.setRowHeight(2,nums.length>120?54:34);
  if(n) {
    const r=s.getRange(5,1,n,22);
    r.setNumberFormat('@').setValues(rows.map(j=>jrLine(j,cache,settings))).setFontSize(10).setFontFamily('Arial')
      .setVerticalAlignment('middle').setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
    r.setBackgrounds(rows.map((j,i)=>Array.from({length:22},(_,k)=>{
      if(k===0)return JR.colors[j.order%JR.colors.length];
      if(k===17 && jrResolve(j,settings).mail)return '#dcf4e6';
      if(k===11 && j.stale)return '#ffdfc9';
      if(k===6 && !j.published)return '#faefd5';
      return i%2?'#f2f6f5':'#ffffff';
    })));
    s.getRange(5,1,n,1).setFontWeight('bold');
    s.getRange(5,4,n,1).setRichTextValues(rows.map(j=>[SpreadsheetApp.newRichTextValue()
      .setText('Open ↗').setLinkUrl(j.link).build()]));
    s.setRowHeightsForced(5,n,82);
    s.getRange(4,1,n+1,22).createFilter();
  }
  if(old>n)s.getRange(n+5,1,old-n,22).clearContent().setBackground('#ffffff');
  if(!n){
    s.getRange('A5').setValue(cache?'No matches yet':'No dated hits yet').setFontWeight('bold');
    s.getRange('B5').setValue(cache?'Check your Profile':'See All matches');
    s.getRange('C5').setValue('Check Sources for coverage and scan errors.').setWrap(true);
    s.setRowHeight(5,56);
  }
}
function jrScan() {
  const lock=LockService.getDocumentLock();
  if(!lock.tryLock(1500))return 'A scan is already running.';
  try {
    const book=jrBook(),now=Date.now();
    const profile=book.getSheetByName('Profile'),board=book.getSheetByName('Sources');
    const p=jrProfile(profile.getRange('B3:B8').getDisplayValues().map(r=>r[0]),profile.getRange('A11:C25').getValues());
    const all=book.getSheetByName('All matches'),today=book.getSheetByName('Today');
    const sourceRows=board.getRange(2,1,JR.maxBoards,5).getValues();
    const settings=jrReadOutreach(book);
    p.strict=/^yes$/i.test(profile.getRange('B31').getDisplayValue());
    p.projects=settings.projects;
    const result=jrCollect(p,sourceRows,jrReadCache(all),now,now+160000);
    jrSummary(book,result,now);
    const msg=result.good+'/'+result.count+' boards read   ·   '+result.errors+' source issues';
    board.getRange(2,4,JR.maxBoards,3).setValues(result.status.map(r=>r.map(jrSafe)));
    jrWrite(all,result.rows,true,msg,now,settings);
    jrWrite(today,result.today,false,msg,now,settings);
    return result.today.length+' today   ·   '+result.rows.length+' total   ·   '+msg;
  } finally {
    try{SpreadsheetApp.flush();}finally{lock.releaseLock();}
  }
}


// Only evidence in the posting or saved by the sheet owner is used.
function jrCleanLines(raw) {
  const text=jrText(raw).slice(0,130000).replace(/&amp;/ig,'&')
    .replace(/&lt;/ig,'<').replace(/&gt;/ig,'>').replace(/&quot;/ig,'"')
    .replace(/&#(?:64|x40);|&commat;/ig,'@').replace(/&#(?:39|x27);|&apos;/ig,"'")
    .replace(/&nbsp;|&#160;/ig,' ').replace(/&bull;|•/ig,'\n')
    .replace(/<a\b[^>]*href\s*=\s*["']mailto:([^"'<>\s?]+)[^>]*>([\s\S]*?)<\/a>/gi,
      (m,mail,label)=>label.toLowerCase().includes(mail.toLowerCase())?label:label+' '+mail)
    .replace(/<\/?(?:br|li|p|h[1-6]|div|tr|ul|ol)\b[^>]*>/gi,'\n')
    .replace(/<([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})>/ig,' ($1) ')
    .replace(/<[^>]{0,1400}>/g,' ');
  return text.split(/[\r\n]+|[.!?]\s+(?=[A-Z])/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
}
function jrEmail(value) {
  const mail=jrText(value).toLowerCase();
  if(!/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(mail) || mail.includes('..'))return '';
  if(/privacy|accommodat|accessib|disabilit|fraud|scam|whistle|security|legal|no[._-]?reply|donotreply|abuse|ethics|support|helpdesk|compliance|^dpo@|^info@|^sales@|^press@|^marketing@|^media@|^contact@|^help@|^office@|^admin@|^gdpr@/.test(mail.split('@')[0]+'@'))return '';
  return mail;
}
function jrShared(mail){
  return /^(?:hr|careers?|jobs?|people|hiring|recruit(?:ing|ers?|ment)?|talent(?:acquisition)?|apply|applications?|join(?:us)?|resumes?|cv|team|internships?)(?:[._+-].*)?@/i.test(mail);
}
function jrNamed(line) {
  line=line.replace(/\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/ig,' ').trim().replace(/[.]+$/,'').trim();
  const m=line.match(/\b(?:recruiter|job poster|hiring manager|HR contact|talent acquisition(?: partner| specialist)?|recruitment contact|job poster|posted by)\s*(?:is\s+|[:–—-]\s*|\s+)([A-Z][a-zA-Z'’-]+(?:\s+[A-Z][a-zA-Z'’-]+){1,2})(?=\s*(?:$|[,;:|<(–—-]|at\b|via\b|[a-z0-9._%+-]+@))/i);
  if(!m)return '';
  const name=m[1].replace(/\s+(?:at|via|email)$/i,'').trim();
  return /^(?:[A-Z][a-zA-Z'’-]+\s+){1,2}[A-Z][a-zA-Z'’-]+$/.test(name) &&
    !/\b(?:Hiring|Team|Email|Contact|Recruitment|Acquisition|People|Resources|Operations|Human|Manager|Recruiter|Careers|Talent|Partner|Questions|Name|Department|Apply)\b/i.test(name)?name:'';
}
function jrPostingContact(lines){
  const ban=/\b(?:accommodat\w*|accessib\w*|disabilit\w*|privacy|data protection|fraud\w*|scam\w*|phishing|security|legal|harassment|technical support|technical issues|report abuse|suspicious|equal opportunity|unsubscribe|discrimination|complaints?|media inquiries|recruitment agencies|third[- ]party|vendors?|verification)\b/i;
  const block=lines.some(x=>/\b(?:do not (?:contact|email|e-mail) (?:us|me)|no direct outreach|apply via (?:the )?portal only|(?:please )?(?:do not|don't|never) (?:contact|email|e-mail|send|reach out|submit|apply)\b.{0,65}(?:recruiters?|hiring team|email|e-mail|resum|cv|applications?|directly|employees)|no (?:direct )?(?:emails?|e-mails?|unsolicited (?:applications?|resumes?))|(?:only apply|apply only|applications? (?:are )?only accepted) (?:on|via|through)|applications?.{0,30}(?:by|via) (?:e-?mail).{0,30}(?:not|ignored)|no (?:resumes?|applications?) by email)\b/i.test(x));
  if(block)return {kind:'Check instructions · no direct email',blocked:true};
  const candidates=new Map(),names=new Set();
  lines.forEach((line,i)=>{
    const prev=lines[i-1]||'',next=lines[i+1]||'';
    const context=(prev.length<115 && /[:–-]$|^(?:recruiter|hiring contact|how to apply|apply|contact hr|send .{0,30} to)$/i.test(prev)?prev+' ':'')+line;
    if(ban.test(context)||/\b(?:do not|don’t|don't|not accept|not monitored|never|will not|won't|cannot accept|will be ignored)\b/i.test(context))return;
    if(/^(?:only |for |if )/i.test(next)&&ban.test(next.slice(0,140)))return;
    const name=jrNamed(context);
    if(name) names.add(name);
    const emails=Array.from(new Set((line.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/ig)||[]).map(jrEmail).filter(Boolean)));
    for(const mail of emails){
      const shared=jrShared(mail);
      const cue=/\b(?:to apply|how to apply|posted by|job poster|recruiter|hiring manager|hiring contact|HR contact|talent acquisition|recruitment contact|recruiting team|hiring team|apply (?:by|via|at|here)|(?:send|email|e-mail|forward|share|submit|mail|drop)\b.{0,75}\b(?:resume|résumé|resumes|cv|cvs|portfolio|application)|questions? (?:about|regarding) (?:this|the) (?:role|job|position|opening))\b/i;
      if(!cue.test(context) && !(shared && /\b(?:reach out|contact|email|apply|careers?|jobs?|hiring|recruitment|questions|write to)\b/i.test(context.replace(mail,''))))continue;
      if(line.length>480 && !cue.test(line.slice(Math.max(0,line.toLowerCase().indexOf(mail)-155),line.toLowerCase().indexOf(mail))))continue;
      const directName=!shared && emails.length===1?name:'';
      candidates.set(mail,{mail:mail,name:directName,kind:shared?'Hiring inbox · listing':(directName?(/\b(?:posted by|job poster)\b/i.test(context)?'Job poster · listing':'Named hiring contact · listing'):'Application email · listing'),evidence:context.slice(0,300)});
    }
  });
  if(candidates.size===1)return Array.from(candidates.values())[0];
  if(candidates.size>1)return {kind:'Multiple contacts · check posting',ambiguous:true};
  if(names.size===1)return {name:Array.from(names)[0],kind:'Named in listing · email missing'};
  return {kind:'No public hiring contact found'};
}
function jrRequirements(lines){
  const heading=/^(?:(?:minimum|basic|required|preferred|key|job|technical|essential|desired|core) )?(?:requirements?|qualifications?|skills|who you are|what you bring|what you.ll (?:bring|need)|what we.re looking for|we.re looking for|you should have|what we look for|must[- ]haves?|your background)\s*[:\-–—]?/i;
  const stop=/^(?:responsibilities|about\b|benefits|perks|what (?:you.ll do|we offer)|our (?:team|culture|mission)|how to apply|why (?:us|join)|equal opportunity|role overview|compensation)/i;
  let inside=false;
  const main=[],extra=[];
  for(const x of lines){
    const begins=heading.test(x);
    if(begins)inside=true;
    else if(stop.test(x))inside=false;
    const s=x.replace(heading,'').trim();
    if(s.length<4||/@|https?:|privacy|accommodat|equal opportunity|recruiter|salary|discriminat/i.test(s))continue;
    const looks=/\b(?:required|must have|degree|bachelor|master.s|years? (?:of )?experience|proficien\w* in|knowledge of|experience (?:in|with)|familiarity with|class of|graduating|currently enrolled)\b/i.test(s);
    if(inside||looks)(inside?main:extra).push(s.length>165?s.slice(0,162)+'…':s);
  }
  return Array.from(new Set(main.concat(extra))).slice(0,3).join('\n')||'See the posting for requirements.';
}
function jrDraft(j,who,settings) {
  if(who.blocked)return ['',''];
  const name=settings.name,project=settings.projects[j.domain]||'';
  const skills=settings.confirmed && j.skills && j.skills!=='—'?j.skills.split(', ').slice(0,3):[];
  const list=skills.length>1?skills.slice(0,-1).join(', ')+' and '+skills[skills.length-1]:skills[0];
  const subject=('Interest in '+j.title+' at '+j.company+(name?' — '+name:'')).replace(/[\r\n]/g,' ').slice(0,240);
  const hello=who.name?'Hello '+who.name+',':'Hello '+j.company+' hiring team,';
  const intro=[settings.intro,'I’m interested in the '+j.title+' position at '+j.company+'.'].filter(Boolean).join(' ');
  const experience=[project,list?'My relevant skills include '+list+'.':''].filter(Boolean).join(' ');
  const ask='Would you consider my profile for this opening? I’d be happy to share more about my work.';
  const body=[hello,intro,experience,ask,'Job posting: '+j.link+(settings.link?'\nPortfolio: '+settings.link:''),name?'Best regards,\n'+name:'Thank you.'].filter(Boolean).join('\n\n');
  return [subject,body];
}
function jrContactKey(url){return jrText(url).replace(/([?&])(?:utm_\w+|gh_src|source)=[^&#]*/ig,'$1').replace(/[?&]+$/,'').replace(/\/+$/,'');}
function jrLink(x){return /^https:\/\/[a-z0-9.-]+(?:\/[^\s]*)?$/i.test(jrText(x))?jrText(x):'';}
function jrResolve(j,settings) {
  const found=j.contact||{kind:'Refresh needed'};
  if(found.blocked)return found;
  const role=settings.contacts.get('job|'+jrContactKey(j.link));
  if(role)return role;
  if(found.mail||found.ambiguous)return Object.assign({source:j.link},found);
  const org=settings.contacts.get('board|'+j.source);
  if(org)return found.name?Object.assign({},org,{evidence:'Named in the job listing: '+found.name+'. The saved address is a general inbox.'}):org;
  return Object.assign({source:j.link},found);
}
function jrEnrich(j,settings){
  const who=jrResolve(j,settings);
  const copy=jrDraft(j,who,settings);
  const fit=(j.fit!=null?j.fit+'/100 · ':'')+(j.score?j.score+' skill '+(j.score===1?'match':'matches'):'Title match only')+' · '+j.domain+
    (j.priority===2?' · review eligibility':j.priority===0?' · early career':'')+(j.gaps?' · Check skills: '+j.gaps:'');
  return [j.requirements||'Review posting',fit,who.kind,who.name||'',who.mail||'',who.source||j.link,copy[0],copy[1],who.evidence||''];
}


function jrOutreachSetup(book){
  const prop=PropertiesService.getDocumentProperties();
  const stamp='JR_COPY_'+book.getId();
  if(prop.getProperty(stamp)==='2')return;
  if(book.getSheetByName('Outreach') || book.getSheetByName('Contacts'))throw new Error('Rename your existing Outreach or Contacts tab before upgrading.');
  for(const tab of ['Today','All matches']){
    const s=book.getSheetByName(tab);
    if(s.getMaxColumns()<22)s.insertColumnsAfter(s.getMaxColumns(),22-s.getMaxColumns());
    if(s.getRange(1,14,s.getMaxRows(),9).getValues().some(row=>row.some(x=>x!=='')))throw new Error('Move your own notes out of columns N–V in '+tab+' before upgrading.');
  }
  const o=book.insertSheet('Outreach');
  jrStyle(o,[205,435,460],1);
  jrBar(o,1,['OUTREACH','Edit the green cells','For manual Gmail use only']);
  o.getRange('A2:C6').setValues([
    ['Your name','','Signs your emails. Leave blank for a generic closing.'],
    ['Short introduction','','One true sentence about your degree, current role or graduation year.'],
    ['Portfolio or GitHub','','Optional. Use a public https link. No attachments are added.'],
    ['Mention matched skills','No','Set to Yes only after replacing the sample skills in Profile B4 with skills you can demonstrate.'],
    ['After editing','Job Radar → Refresh now','Select a result row, then choose Job Radar → Copy email for selected job. All emails are text only.']
  ]).setWrap(true);
  o.getRange('B2:B5').setNumberFormat('@').setBackground('#e5f5e9');
  o.setRowHeights(2,5,58);
  jrBar(o,7,['Domain','Project highlight','How to use it']);
  const names=book.getSheetByName('Profile').getRange('B11:B25').getDisplayValues();
  o.getRange('A8:C22').setValues(names.map(row=>[jrSafe(row[0]),'',row[0]?'Write a short first-person example for this domain. Leave blank to omit.':''])).setWrap(true);
  o.getRange('A8:B22').setBackground('#e5f5e9');
  o.setRowHeights(8,15,55);
  o.getRange('A24:C26').setValues([
    ['Personalize','One example per domain','If you rename a domain in Profile, use that same name in column A above.'],
    ['Verify first','Open the source before emailing','A published role contact may be a hiring manager or recruiter. The original poster may be unknown.'],
    ['No public address','Contacts tab','Save a public professional contact for one job or a general recruiting inbox for a company. Nothing will be sent automatically.']
  ]).setWrap(true);o.setRowHeights(24,3,62);
  const c=book.insertSheet('Contacts');
  jrStyle(c,[365,205,255,360,125],3);
  c.getRange('A1:E1').merge().setValue('OPTIONAL   /   Save a verified hiring contact once. This tab survives refreshes.').setBackground(JR.top).setFontWeight('bold');
  c.getRange('A2:E2').merge().setValue('Job: paste the posting URL from your browser. Board: use a Sources URL for a general careers inbox only. Add the public source URL in D. Check each address before using it.').setWrap(true);
  c.setRowHeight(1,40).setRowHeight(2,48);
  jrBar(c,3,['Job or board URL','Contact name · job only','Work email','Public source URL','Job or Board']);
  c.getRange('A4:E203').setNumberFormat('@').setBackground('#e5f5e9');
  c.setRowHeights(4,200,34);
  for(const tab of ['Today','All matches']){
    const s=book.getSheetByName(tab);
    [325,230,210,170,255,260,340,505,365].forEach((w,i)=>s.setColumnWidth(i+14,w));
    s.getRange('N1:V1').merge().setValue('REQUIREMENTS & OUTREACH    /    Select a job, then open Job Radar → Copy email for selected job').setBackground(JR.top).setFontWeight('bold');
    s.getRange('N2:V2').merge().setValue('Check the source and follow the employer’s instructions. No address is guessed. Names and shared inboxes are labeled separately.').setBackground(JR.paper);
    s.getRange('N3:V3').merge().setValue('Edit your introduction and projects in Outreach. Save contact corrections in Contacts. Changes to result rows will be replaced at refresh.');
    s.getRange('N4:V4').setValues([['Requirements · excerpt','Relevance','Contact type','Name','Email','Contact source','Subject · copy','Email body · copy','Contact evidence']]).setFontWeight('bold').setFontColor('#ffffff').setBackground('#24534a');
    s.getRange('D3').setValue('Select a row → Job Radar → Copy email for selected job. Open the job to apply yourself.').setFontSize(10);
  }
  prop.setProperty(stamp,'2');
}
function jrReadOutreach(book){
  const s=book.getSheetByName('Outreach'), c=book.getSheetByName('Contacts');
  if(!s || !c)throw new Error('Run setupRadar once to install Outreach and Contacts.');
  const settings=s.getRange('B2:B5').getDisplayValues().map(x=>jrText(x[0]));
  const projects=Object.create(null), contacts=new Map();
  s.getRange('A8:B22').getDisplayValues().forEach(([key,value])=>{if(jrText(key))projects[jrText(key)]=jrText(value).slice(0,500);});
  c.getRange('A4:E203').getDisplayValues().forEach(([url,name,mail,source,mode])=>{
    mail=jrEmail(mail);source=jrLink(source);url=jrLink(url);
    if(!mail||!source||!url)return;
    if(/^board$/i.test(jrText(mode))){
      if(!/^https:\/\/(?:job-boards\.greenhouse\.io|boards\.greenhouse\.io|jobs\.ashbyhq\.com|jobs\.lever\.co|careers\.smartrecruiters\.com)\/[a-z0-9_.-]+\/?$/i.test(url))return;
      try{contacts.set('board|'+jrSource(url).key,{kind:'Saved company inbox',mail:mail,source:source});}catch(e){return;}
    }else if(!jrText(mode)||/^job$/i.test(jrText(mode))){
      contacts.set('job|'+jrContactKey(url),{kind:'Saved role contact',name:jrShared(mail)?'':jrText(name).slice(0,100),mail:mail,source:source});
    }
  });
  return {name:settings[0].slice(0,100),intro:settings[1].slice(0,500),link:jrLink(settings[2]),confirmed:/^(yes|true)$/i.test(settings[3]),projects:projects,contacts:contacts};
}
function jrEscape(str){
  return jrText(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function copyJobEmail(){
  const sheet=jrBook().getActiveSheet(),range=sheet.getActiveRange(),ui=SpreadsheetApp.getUi();
  if(!['Today','All matches'].includes(sheet.getName()) || !range || range.getRow()<5 || range.getNumRows()!==1)
    return ui.alert('Select one listing in Today or All matches.');
  const r=sheet.getRange(range.getRow(),1,1,22).getDisplayValues()[0];
  if(!r[15])return ui.alert('Select a populated job row. If you just upgraded, run setupRadar first.');
  const safe=jrEscape;
  const field=(title,v,rows)=>'<div><label>'+title+'</label><button onclick="copyText(this)">Copy</button></div><textarea readonly rows="'+rows+'" onclick="this.select()">'+safe(v)+'</textarea>';
  const source=jrLink(r[18]);
  const html='<style>body{font:14px/1.4 Arial;color:#183d36;margin:12px}h2{font-size:18px;margin:0 0 5px}p{margin:6px 0}small{color:#46645c}details{padding:8px;background:#edf6ef;margin:10px 0;white-space:pre-line;overflow-wrap:anywhere}div{display:flex;justify-content:space-between;align-items:center;margin:6px 0}label{font-weight:bold}textarea{box-sizing:border-box;width:100%;font:14px/1.4 Arial;resize:vertical;border-radius:7px;border:1px solid #aac7bf;padding:9px}button{border:0;background:#165648;color:white;padding:6px 15px;border-radius:6px;cursor:pointer}a{color:#146652}</style>'+
    '<h2>'+safe(r[2])+' · '+safe(r[1])+'</h2><small>'+safe(r[14])+' · '+safe(r[11])+'</small>'+
    '<details><summary>Requirements and eligibility</summary>'+safe([r[13],r[7],'Skills: '+r[8]].join('\n'))+'</details>'+
    '<p>'+safe([r[15],r[16]].filter(Boolean).join(' · '))+(source?' · <a target="_blank" rel="noopener noreferrer" href="'+safe(source)+'">Check source</a>':'')+'</p>'+
    (r[21]?'<small>'+safe(r[21])+'</small>':'')+
    (r[17]?field('To',r[17],1):'<p>No address selected. Check the posting or save a verified email in Contacts.</p>')+
    (r[20]?field('Subject',r[19],2)+field('Message',r[20],11):'<p>Review the employer’s instructions before contacting anyone.</p>')+
    '<p id="note" role="status">Paste each field into Gmail. Review all details before sending.</p>'+
    '<script>async function copyText(button){const box=button.parentNode.nextElementSibling;box.focus();box.select();let ok=false;try{await navigator.clipboard.writeText(box.value);ok=true}catch(e){try{ok=document.execCommand("copy")}catch(ignore){}}document.getElementById("note").textContent=ok?"Copied. Paste in Gmail.":"Text selected. Press Command+C or Ctrl+C."}</script>';
  ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(600).setHeight(680),'Job Radar · Copy to Gmail');
}

// V2 adapters. Never accept an arbitrary fetch URL from a worksheet or feed.
function jrPages(sources,deadline,p){
  const out=[],more=[];
  jrFetch(sources,3,(s,data,error)=>{
    const page={s:s,error:error,data:{jobs:[]}};
    out.push(page);
    if(error)return;
    const rows=s.kind==='FreeHire'?data.data:s.kind==='Lever'?data:s.kind==='SmartRecruiters'?data.content:data.jobs;
    if(!Array.isArray(rows)){page.error='Unexpected response';return;}
    page.data.jobs=rows;
    if(!['SmartRecruiters','FreeHire'].includes(s.kind))return;
    const meta=data.meta||{};
    if([meta.ignored_params,meta.ignored_values].some(x=>x && Object.keys(x).length)){
      page.error='Search filter rejected';return;
    }
    const total=Number(data.totalFound||meta.total||0);
    if(rows.length===100 && (!total || total>100)){
      more.push({url:s.url.replace('offset=0','offset=100'),page:page,total:total});
    }
  },deadline);
  jrFetch(more,2,(req,d,error)=>{
    const page=req.page,rows=d&&(d.content||d.data);
    if(error||!Array.isArray(rows)){page.data.note='Partial · second page unavailable';return;}
    page.data.jobs=page.data.jobs.concat(rows);
    if(req.total>200||rows.length===100)page.data.note='First 200 only';
  },deadline);
  // Request descriptions only for relevant public SmartRecruiters summaries.
  const details=[];
  out.filter(x=>x.s.kind==='SmartRecruiters'&&!x.error).forEach(x=>{
    for(const r of x.data.jobs){
      const j=jrOtherJob(r,x.s);
      if(!j||!j.partial||!jrGroup(j.title,j.where,j.remote,p))continue;
      details.push({url:x.s.url.split('?')[0]+'/'+r.id,row:r,page:x,when:j.published});
    }
  });
  details.sort((a,b)=>b.when-a.when);
  jrFetch(details.slice(0,20),3,(item,d,err)=>{
    if(!err&&d.jobAd)item.row.jobAd=d.jobAd;
    else item.page.data.note='Some details unavailable';
  },deadline);
  return out;
}
function jrOtherJob(row,s){
  if(!row)return null;
  let title=row.title,company=s.company,where='',remote=false,link='',published=0,description='',id=row.id,partial=false;
  let dateBasis='Posted';
  if(s.kind==='Lever'){
    title=row.text;link=row.hostedUrl||row.applyUrl;
    const cat=row.categories||{};
    where=[cat.location,...(cat.allLocations||[])].filter(Boolean).join(' / ');
    remote=row.workplaceType==='remote';
    description=[row.descriptionPlain||row.description,...(row.lists||[]).map(x=>x.text+'\n'+x.content),row.additionalPlain||row.additional].join('\n');
    // Lever creation timestamps alone do not establish publication.
  }else if(s.kind==='SmartRecruiters'){
    title=row.name;
    const l=row.location||{};
    where=[l.city,l.region,/^in$/i.test(l.country)?'India':l.country].filter(Boolean).join(', ');
    remote=!!l.remote;
    if(!/^[\w-]+$/.test(String(id||'')))return null;
    link='https://jobs.smartrecruiters.com/'+s.key.slice(3)+'/'+id;
    published=jrTime(row.releasedDate);dateBasis='Released';
    description=Object.values((row.jobAd||{}).sections||{}).map(x=>x.text).join('\n');
    partial=!description;
  }else{
    id=row.public_slug;
    if(!id||!row.company||row.closed_at)return null;
    company=jrText(row.company).slice(0,140);
    link=row.apply_url||row.url||('https://freehire.me/jobs/'+encodeURIComponent(id));
    where=[row.location,!/\bindia\b/i.test(row.location||'')&&(row.countries||[]).some(x=>/^in$/i.test(x))?'India':''].filter(Boolean).join(' / ');
    remote=row.work_mode==='remote';published=jrTime(row.posted_at);
    description=row.description||'';partial=!description;
  }
  if(!id||!title||!jrLink(link)||link.length>2500)return null;
  return {key:s.key+'|'+id,source:s.key,id:String(id),link:link,company:company,title:jrPlain(title).slice(0,260),
    where:jrPlain(where).slice(0,380),remote:remote,published:published,description:description,gh:false,updated:0,
    platform:s.kind,dateBasis:dateBasis,partial:partial};
}
function jrUnique(rows){
  const byURL=new Map(),direct=new Map();
  const key=j=>[j.company,j.title,j.where].map(jrNorm).join('|');
  rows.sort((a,b)=>Number(a.stale)-Number(b.stale)||Number(a.platform==='FreeHire')-Number(b.platform==='FreeHire'));
  for(const j of rows){
    const url=jrContactKey(j.link);
    if(byURL.has(url))continue;
    const k=key(j);
    if(j.platform==='FreeHire' && j.where && direct.has(k) && !direct.get(k).stale){
      direct.get(k).alsoListed=true;continue;
    }
    if(j.platform!=='FreeHire'&&!j.stale)direct.set(k,j);
    byURL.set(url,j);
  }
  return Array.from(byURL.values());
}

function jrExperience(text,years){
  if(years===''||!Number.isFinite(+years))return {};
  const rx=/\b(\d{1,2})(?:\s*(?:-|–|to)\s*\d{1,2})?\+?\s*(?:years?|yrs?)\b(?:\s+of)?(?:\s+(?:related|industry|work|relevant|professional|hands.on))?\s+(?:experience|as\s+(?:a|an)\b)/ig;
  let m,checks=[];
  while((m=rx.exec(text))){
    const before=text.slice(Math.max(0,m.index-55),m.index).split(/[.;!\n]/).pop();
    const after=text.slice(rx.lastIndex,rx.lastIndex+70).split(/[.;!\n]/)[0];
    const optional=/preferred|desirable|nice to have|bonus|a plus|optional|up to|at most|not required/i.test(before+after);
    const mandatory=/\b(minimum(?: of)?|at least|must have|requires?|required:?)[\s:]*$/i.test(before)||/^\s*(?:is )?required\b/i.test(after);
    checks.push({n:+m[1],optional:optional,mandatory:mandatory});
  }
  const core=checks.filter(x=>!x.optional);
  if(!core.length)return checks.length?{note:'Preferred experience only · check wording'}:{};
  const min=Math.min(...core.map(x=>x.n)),high=min>+years;
  return {high:high,hard:high&&core.every(x=>x.mandatory)&&!/\bor\b.{0,35}(?:equivalent|freshers?|degree)/i.test(text),
    note:(high?'Review experience · ':'Experience mentions ')+min+'y minimum · verify'};
}
const JR_SKILLS='Python, SQL, PySpark, Spark, Airflow, ETL, Kafka, AWS, Azure, GCP, Java, PostgreSQL, Docker, Linux, Git, React, Node.js, PyTorch, Scala, Databricks, Terraform, Kubernetes, Hadoop, dbt, Snowflake, Redshift, BigQuery, Pandas, NumPy, MongoDB, TensorFlow, C++, TypeScript, JavaScript, Go, Tableau, Power BI, Excel, Flask, Django, REST, FastAPI, Redis, Spring Boot, MySQL, MLflow, NLP';
function jrSkills(text){
  const norm=jrNorm(text);
  return jrList(JR_SKILLS).filter(x=>norm.includes(jrNorm(x)));
}
function jrFit(j,p,body,hits,priority,cohort,exp,group){
  const gaps=jrSkills(body).filter(x=>!p.skills.some(y=>y[1]===jrNorm(x)));
  const share=hits.length/Math.max(1,hits.length+gaps.length);
  const proof=jrNorm((p.projects||{})[group.domain]);
  const overlap=hits.filter(x=>proof.includes(jrNorm(x))).length;
  const points=20+Math.round(30*share)+Math.min(15,overlap*5)+
    (exp.high?0:exp.note||priority===0?15:7)+(cohort&&p.year&&cohort[0].includes(p.year)?10:cohort?0:5)+
    (j.where?5:0)+(priority===0?5:0);
  return {points:priority===2?Math.min(49,points):points,gaps:gaps.slice(0,6).join(', ')};
}
function jrV2Setup(book){
  const props=PropertiesService.getDocumentProperties(),stamp='JR_V2_'+book.getId();
  if(props.getProperty(stamp))return;
  const profile=book.getSheetByName('Profile');
  if(['Applications','Overview','Scan log'].some(x=>book.getSheetByName(x))||profile.getRange('A31:C31').getValues()[0].some(Boolean))
    throw new Error('Move existing Applications, Overview, Scan log or Profile row 31 before upgrading.');
  profile.getRange('A31:C31').setValues([['Strict filtering','Yes','Hide clear mandatory experience and batch mismatches. Set No to review instead.']]).setWrap(true);
  profile.setRowHeight(31,60);profile.getRange('B31').setBackground('#e5f5e9');
  const app=book.insertSheet('Applications'),dash=book.insertSheet('Overview'),log=book.insertSheet('Scan log');
  jrStyle(app,[170,280,350,150,155,140,370],1);
  jrBar(app,1,['Company','Role','Posting URL','Saved · IST','Stage','Follow up','Notes']);
  const validation=SpreadsheetApp.newDataValidation().requireValueInList(['Saved','Applied','Emailed','Interview','Offer','Rejected','Skipped'],true).build();
  app.getRange('E2:E1000').setDataValidation(validation);
  app.getRange('F2:F1000').setNumberFormat('yyyy-mm-dd');
  jrStyle(dash,[250,130,160,160],1);
  jrStyle(log,[180,110,110,110,100,120,125],1);
  jrBar(log,1,['Scan · IST','Feeds OK','Issues','Today','Total','FreeHire kept','Contacts']);
  const src=book.getSheetByName('Sources');
  const rows=src.getRange(2,1,JR.maxBoards,3).getValues();
  const extra=[['PayPay India','https://job-boards.greenhouse.io/pay2dc'],['Pippin Technologies India','https://job-boards.greenhouse.io/pippintitleindia'],
    ['Neuron 7','https://jobs.lever.co/neuron7'],
    ['Wayground','https://jobs.lever.co/Wayground'],
    ['Acceldata','https://jobs.lever.co/acceldata'],
    ['Bosch Group','https://careers.smartrecruiters.com/BoschGroup'],
    ['FreeHire India · personal only','https://freehire.me/api/v1/agent/jobs/search']];
  for(const [name,url] of extra){
    if(rows.some(r=>r[2]===url))continue;
    const idx=rows.findIndex(r=>!r[0]&&!r[1]&&!r[2]);
    if(idx<0)break;
    rows[idx]=[!url.includes('freehire.me'),name,url];
    src.getRange(idx+2,1,1,3).setValues([rows[idx]]);
  }
  src.getRange('C1').setNote('Use Greenhouse, Ashby, Lever or SmartRecruiters URLs. FreeHire is optional and limited to personal non-commercial use. See README.');
  props.setProperty(stamp,'1');
}
function jrSummary(book,result,now){
  const app=book.getSheetByName('Applications'),dash=book.getSheetByName('Overview'),log=book.getSheetByName('Scan log');
  if(!app||!dash||!log)throw new Error('Run setupRadar first to install V2.');
  const stages=new Map(),counts=new Map();
  let due=0;
  if(app.getLastRow()>1)app.getRange(2,1,app.getLastRow()-1,6).getDisplayValues().forEach(r=>{
    if(r[2])stages.set(jrContactKey(r[2]),r[4]||'Saved');
    if(/^\d{4}-\d\d-\d\d$/.test(r[5])&&r[5]<=jrStamp(now,'yyyy-MM-dd')&&!/^(Offer|Rejected|Skipped)$/.test(r[4]))due++;
  });
  let fh=0,emails=0;
  for(const j of result.rows){
    j.stage=stages.get(jrContactKey(j.link))||'';
    if(j.platform==='FreeHire')fh++;
    if(j.contact&&j.contact.mail)emails++;
    const row=counts.get(j.domain)||[jrSafe(j.domain),0,0,0];
    row[1]+=Number(jrDay(j,now));row[2]++;row[3]+=Number(!!(j.contact&&j.contact.mail));counts.set(j.domain,row);
  }
  dash.getRange('A1:D25').clearContent();
  jrBar(dash,1,['DAILY JOB RADAR · IST','Today','All matches','Listing emails']);
  const data=[['All domains',result.today.length,result.rows.length,emails],...counts.values()];
  dash.getRange(2,1,data.length,4).setValues(data);
  dash.getRange('A19:B23').setValues([['Last scan · IST',jrStamp(now)],['Source issues',result.errors],['FreeHire rows retained',fh],['Tracked links',stages.size],['Follow-ups due',due]]);
  dash.getRange('A19:B23').setBackground(JR.paper);
  log.appendRow([jrStamp(now),result.good,result.errors,result.today.length,result.rows.length,fh,emails]);
  if(log.getLastRow()>501)log.deleteRows(2,log.getLastRow()-501);
}
function trackJob(){
  const book=jrBook(),s=book.getActiveSheet(),r=s.getActiveRange(),app=book.getSheetByName('Applications');
  if(!['Today','All matches'].includes(s.getName())||!r||r.getNumRows()!==1||r.getRow()<5)throw new Error('Select a job row in Today or All matches.');
  const lock=LockService.getDocumentLock();
  if(!lock.tryLock(1000))throw new Error('Refresh running. Reselect the job when it finishes.');
  try{
    const row=s.getRange(r.getRow(),2,1,3),values=row.getDisplayValues()[0],rich=row.getRichTextValues()[0][2],url=jrLink(rich&&rich.getLinkUrl());
    if(!url)throw new Error('Select a job with an application link.');
    const n=app.getLastRow()-1;
    let i=n?app.getRange(2,3,n,1).getDisplayValues().findIndex(x=>jrContactKey(x[0])===jrContactKey(url)):-1;
    if(i===-1){
      app.appendRow([jrSafe(values[0]),jrSafe(values[1]),url,jrStamp(Date.now()),'Saved','','']);i=n;
    }
    book.setActiveSheet(app);app.getRange(i+2,5).activate();
  }finally{SpreadsheetApp.flush();lock.releaseLock();}
}
function importResume(){
  const html=HtmlService.createHtmlOutput('<style>body{font:15px Arial;color:#163d39}textarea{width:98%;height:235px}button{padding:10px;background:#163d39;color:white}</style><p>Paste résumé text to detect skills. Review the suggestions in Profile B4. Your full text is discarded after processing.</p><textarea id="cv"></textarea><p id="msg"></p><button onclick="google.script.run.withSuccessHandler(function(s){document.getElementById(\'cv\').value=\'\';document.getElementById(\'msg\').textContent=s}).withFailureHandler(function(e){document.getElementById(\'msg\').textContent=e.message}).saveResumeSkills(document.getElementById(\'cv\').value)">Replace Profile skills with detected skills</button>').setWidth(510).setHeight(460);
  SpreadsheetApp.getUi().showModalDialog(html,'Import résumé skills');
}
function saveResumeSkills(raw){
  const skills=jrSkills(jrText(raw).slice(0,60000));
  if(!skills.length)throw new Error('No known skills found. Enter your skills manually in Profile B4.');
  const book=jrBook();
  book.getSheetByName('Outreach').getRange('B5').setValue('No');
  book.getSheetByName('Profile').getRange('B4').setValue(skills.join(', '));
  return 'Review these in Profile B4 before enabling Outreach B5: '+skills.join(', ');
}
