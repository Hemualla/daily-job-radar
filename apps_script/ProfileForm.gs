// Optional one-time starter form when a modal cannot be opened.
const RADAR_FORM=['Preferred name','City','Skills (comma separated)','Preferred cities','Batch (year)','Domain name','Domain title keywords','Type CONFIRM to save'];
function prepareProfileForm(){
 return jrLocked(()=>{
  const book=SpreadsheetApp.getActiveSpreadsheet();
  const store=radarStore_(true,!PropertiesService.getDocumentProperties().getProperty('JR_INSTALL'));
  const s=store.state;
  if(s.active||s.draft||book.getSheetByName('Profile starter'))throw Error('Use your current profile or existing form.');
  const tab=book.insertSheet('Profile starter');
  tab.getRange(1,1,8,1).setValues(RADAR_FORM.map(x=>[x]));
  tab.getRange(1,2,8,1).setNumberFormat('@').setBackground('#e6f4e9');
  tab.setColumnWidth(1,245);tab.setColumnWidth(2,330);
  s.form=tab.getSheetId();
  store.props.setProperty('RADAR_PROFILE_V1',JSON.stringify(s));
 });
}
function saveProfileForm(){
 const store=radarStore_(),s=store.state,tab=store.book.getSheetByName('Profile starter');
 if(!s||s.active||s.draft||!tab||s.form!==tab.getSheetId())throw Error('Use the original blank starter form.');
 const range=tab.getRange(1,2,8,1);
 if(range.getFormulas().some(r=>r[0]))throw Error('Use plain text only.');
 const [preferredName,city,skills,cities,year,name,keywords,ok]=range.getDisplayValues().flat();
 const p=radarBlank();p.personal={preferredName,city};
 p.skills=jrList(skills).map(skill=>({skill,category:'Manual'}));
 p.preferences.cities={value:cities,rule:'Preferred'};
 p.preferences.graduationBatch={value:year,rule:'Preferred'};
 p.domains=[{name,keywords,enabled:true,interest:'Primary',priority:1}];
 if(ok!=='CONFIRM')throw Error('Review fields then type CONFIRM in B8.');
 return changeRadarProfile('confirm',s.revision,p,0,true);
}
