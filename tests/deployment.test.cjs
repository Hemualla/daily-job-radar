const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/../deployment/pilot/Code.gs','utf8');
function isolated(){
 const ctx=vm.createContext({Utilities:{formatDate:()=> '2026-12'}});
 vm.runInContext(code,ctx);
 const c=require('./sheet_fixture.cjs')(ctx);
 delete c.ScriptApp;
 c.HtmlService={createHtmlOutput:html=>{c.html=html;return {setWidth(){return this;},setHeight(){return this;}};}};
 return c;
}
test('pilot package is standalone and contains no job fetch, trigger or mail service',()=>{
 const c=isolated();
 for(const name of ['setupRadar','jrScan','startRadar','refreshRadar','runRadarPilot','hourlyRadar','importResume'])
  assert.equal(c[name],undefined);
 assert.doesNotMatch(code,/\b(?:UrlFetchApp|ScriptApp|MailApp|GmailApp|DriveApp)\b/);
 assert.match(c.checkOnboardingPilot(),/Blank/);
 assert.equal(c.sheets.size,0);assert.equal(c.props.size,0);
 c.onOpen();c.runOnboardingPilot();
 assert.match(c.html,/Isolated pilot/);assert.equal(c.sheets.size,1);
 const full=fs.readFileSync(__dirname+'/../Code.gs','utf8');
 assert.equal(c.radarDialogSource_(),vm.runInNewContext(full+';radarDialogSource_()'));
});
test('pilot blocks existing content, installed workbooks and non-pilot profile stores even through RPC',()=>{
 for(const kind of ['unrelated','installed','production profile']){
  const c=isolated();
  if(kind==='unrelated')c.book.insertSheet('Notes').getRange('A1').setValue('Keep');
  if(kind==='installed')c.props.set('JR_INSTALL','fixture');
  if(kind==='production profile'){
   c.book.insertSheet('Private profile');
   c.props.set('RADAR_PROFILE_V1',JSON.stringify({book:'fixture',tab:1,pilot:false}));
  }
  const size=c.sheets.size,original=Array.from(c.props);
  for(const fn of [c.checkOnboardingPilot,c.runOnboardingPilot,c.prepareProfileForm,c.loadRadarProfile,
    ()=>c.changeRadarProfile('reset',0,null,0,'RESET')])assert.throws(fn,/blank/i);
  assert.equal(c.sheets.size,size);assert.deepEqual(Array.from(c.props),original);
 }
});
test('pilot resumes drafts, confirms and reopens private data with discovery disabled',()=>{
 const c=isolated();c.runOnboardingPilot();
 const p=c.loadRadarProfile().profile;p.domains[0].enabled=true;
 p.personal.preferredName='Synthetic';p.useForDiscovery=true;
 c.changeRadarProfile('draft',0,p,5,false);
 assert.match(c.checkOnboardingPilot(),/draft available/);
 c.runOnboardingPilot();
 assert.equal(c.loadRadarProfile().step,5);
 c.changeRadarProfile('confirm',1,p,0,true);
 c.runOnboardingPilot();
 const saved=c.loadRadarProfile();
 assert.equal(saved.profile.useForDiscovery,false);assert.equal(saved.profile.personal.preferredName,'Synthetic');
 assert.equal(c.checkOnboardingPilot(),'Profile version 1 · no draft');
 assert.equal(c.sheets.size,1);
});
test('isolated sheet fallback is available without HTML Service',()=>{
 const c=isolated();delete c.HtmlService;
 c.prepareProfileForm();
 c.sheets.get('Profile starter').getRange(1,2,8,1).setValues(['Example','','SQL','','','Data','ETL','CONFIRM'].map(x=>[x]));
 assert.equal(c.saveProfileForm().profile.skills[0].skill,'SQL');
 assert.match(c.checkOnboardingPilot(),/version 1/);
});
