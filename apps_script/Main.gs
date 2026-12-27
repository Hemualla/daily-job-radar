function setupRadar() {
  const book=SpreadsheetApp.getActiveSpreadsheet();
  const state=PropertiesService.getDocumentProperties();
  if(JSON.parse(state.getProperty('RADAR_PROFILE_V1')||'null')?.pilot)throw Error('Keep the onboarding pilot separate. Start in a new spreadsheet.');
  jrPreflight(book);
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
  jrInstallEngine(book,!existing.some(Boolean));
}
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Job Radar')
    .addItem('Get started','getStarted')
    .addItem('Complete onboarding','completeOnboarding')
    .addItem('Import résumé','importRadarResume')
    .addItem('Edit profile','editRadarProfile')
    .addItem('Job preferences','jobPreferences')
    .addItem('Manage skills','manageRadarSkills')
    .addItem('Manage projects','manageRadarProjects')
    .addItem('Review extraction and completeness','reviewRadarProfile')
    .addItem('Profile summary, export or reset','profileTools')
    .addSeparator()
    .addItem('Copy email for selected job','copyJobEmail')
    .addItem('Track selected job','trackJob')
    .addItem('Legacy skill import · Profile B4 only','importResume')
    .addItem('Refresh now','refreshRadar')
    .addItem('Start or resume checks','startRadar')
    .addItem('Import selected employer','importRadarBoard')
    .addItem('System health','checkRadarHealth')
    .addItem('Runtime statistics','radarStats')
    .addItem('Emergency stop','stopRadar')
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
function refreshRadar(){const msg=jrScan();jrBook().toast(msg,'Job Radar',8);}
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
  src.getRange('C1').setNote('Use Greenhouse, Ashby, Lever, Workable or SmartRecruiters URLs. FreeHire is optional and limited to personal non-commercial use. See README.');
  props.setProperty(stamp,'1');
}
