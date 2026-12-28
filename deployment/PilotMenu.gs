// This menu is exclusive to the isolated bound-script package.
const JR={zone:'Asia/Kolkata'};
function onOpen(){
 SpreadsheetApp.getUi().createMenu('Job Radar pilot')
  .addItem('Open or resume onboarding','runOnboardingPilot')
  .addItem('Check installation','checkOnboardingPilot')
  .addSeparator()
  .addItem('Prepare starter form','prepareProfileForm')
  .addItem('Save starter form','saveProfileForm')
  .addToUi();
}

// Read-only check. Never log document identifiers or profile fields.
function checkOnboardingPilot(){
 const store=radarStore_();
 if(!store.state&&store.book.getSheets().some(sheet=>sheet.getLastRow()))
  throw Error('Use a new blank private spreadsheet.');
 const s=store.state;
 if(s?.active)radarCleanProfile(radarRead_(store,s.active).profile,true);
 if(s?.draft)radarCleanProfile(radarRead_(store,s.draft).profile);
 const report=!s?'Blank spreadsheet ready.':'Profile version '+s.version+' · '+(s.draft?'draft available':'no draft');
 store.book.toast(report,'Job Radar pilot',8);
 return report;
}
