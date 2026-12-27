function runOnboardingPilot(){
 const result=jrLocked(()=>{radarStore_(true,true);return true;});
 if(result!==true)throw Error('Please retry after the previous operation.');
 radarDialog_(-1);
}
function radarDialog_(step){
 const html=radarDialogSource_().replace('/*ENTRY*/-1',String(step));
 SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(html).setWidth(940).setHeight(690),'Job Radar · Private profile');
}
function getStarted(){radarDialog_(0);}
function completeOnboarding(){radarDialog_(-1);}
function editRadarProfile(){radarDialog_(1);}
function importRadarResume(){radarDialog_(3);}
function manageRadarSkills(){radarDialog_(5);}
function manageRadarProjects(){radarDialog_(6);}
function jobPreferences(){radarDialog_(7);}
function reviewRadarProfile(){radarDialog_(9);}
function profileTools(){radarDialog_(10);}
