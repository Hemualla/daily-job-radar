// Four slots allow current, previous, draft and a spare for a staged write.
// Only pointers and document ownership are stored in Properties Service.
function radarStore_(create=false,pilot=false){
 const book=SpreadsheetApp.getActiveSpreadsheet(),props=PropertiesService.getDocumentProperties();
 let state=JSON.parse(props.getProperty('RADAR_PROFILE_V1')||'null');
 let sheet=book.getSheetByName('Private profile');
 if(pilot&&props.getProperty('JR_INSTALL'))throw Error('Use a separate blank test Sheet.');
 if(state){
  if(state.book!==book.getId()||!sheet||state.tab!==sheet.getSheetId())throw Error('Profile storage mismatch. Restore the original tab.');
  if(pilot&&!state.pilot)throw Error('Use a separate blank test Sheet.');
 }else if(create){
  if(sheet)throw Error('Move the existing Private profile tab first.');
  if(pilot){
   if(props.getProperty('JR_INSTALL')||book.getSheets().some(s=>s.getLastRow()))throw Error('Use a new blank private spreadsheet.');
  }else jrBook();
  sheet=book.insertSheet('Private profile');
  sheet.getRange(1,1).setValue('Job Radar · Private profile storage · Use the menu to edit');
  state={book:book.getId(),tab:sheet.getSheetId(),pilot,revision:0,version:0};
  props.setProperty('RADAR_PROFILE_V1',JSON.stringify(state));
 }
 return {state,sheet,props,book};
}
function radarRead_(store,slot){
 if(!slot)return null;
 const values=store.sheet.getRange(2,slot,8,1).getValues();
 const text=values.map(([v])=>v?String(v).slice(1):'').join('');
 return JSON.parse(text);
}
function radarState_(store){
 const s=store.state,doc=radarRead_(store,s.draft||s.active);
 return {profile:doc?.profile||radarBlank(),step:doc?.step||0,version:s.version,revision:s.revision,
  draft:!!s.draft,previous:!!s.previous,pilot:s.pilot,today:jrStamp(Date.now(),'yyyy-MM')};
}
function loadRadarProfile(){
 return jrLocked(()=>radarState_(radarStore_(true)));
}
function changeRadarProfile(action,revision,profile,step,consent){
 return jrLocked(()=>{
  const store=radarStore_(true),s=store.state;
  if(s.revision!==revision)throw Error('Profile changed in another window. Reopen before saving.');
  const save=()=>store.props.setProperty('RADAR_PROFILE_V1',JSON.stringify(s));
  if(action==='reset'&&consent==='RESET'){
   const form=store.book.getSheetByName('Profile starter');
   if(form&&s.form===form.getSheetId())form.getRange(1,2,8,1).clearContent();
   store.sheet.getRange(2,1,8,4).clearContent();
   SpreadsheetApp.flush();
   s.active=s.previous=s.draft=null;s.version=0;
  }else if(action==='rollback'&&consent===true&&s.previous){
   [s.active,s.previous]=[s.previous,s.active];s.version++;s.draft=null;
  }else if(action==='discard'&&consent===true){
   s.draft=null;
  }else if(action==='draft'||action==='confirm'&&consent===true){
   const approved=action==='confirm';
   const clean=radarCleanProfile(profile,approved);
   if(store.state.pilot)clean.useForDiscovery=false;
   const slot=[1,2,3,4].find(n=>![s.active,s.previous,s.draft].includes(n));
   const data=JSON.stringify({profile:clean,step:approved?0:Math.max(0,Math.min(10,Number(step)||0))});
   // Avoid cutting a surrogate pair across cells.
   const chunks=[];
   for(let pos=0;pos<data.length;){
    let end=Math.min(data.length,pos+32000);
    if(/[\uD800-\uDBFF]/.test(data[end-1]))end--;
    chunks.push(['~'+data.slice(pos,end)]);pos=end;
   }
   while(chunks.length<8)chunks.push(['~']);
   store.sheet.getRange(2,slot,8,1).setValues(chunks);
   SpreadsheetApp.flush();
   if(JSON.stringify(radarRead_(store,slot))!==data)throw Error('Profile write incomplete. Reopen to retry.');
   if(approved){s.previous=s.active;s.active=slot;s.draft=null;s.version++;}
   else s.draft=slot;
  }else throw Error('Explicit confirmation required.');
  s.revision++;save();
  for(let i=1;i<=4;i++)if(![s.active,s.previous,s.draft].includes(i))store.sheet.getRange(2,i,8,1).clearContent();
  return radarState_(store);
 });
}
function radarApply_(p,settings){
 const store=radarStore_(),s=store.state;
 if(!s?.active||s.pilot)return;
 const user=radarRead_(store,s.active).profile;
 if(!user.useForDiscovery)return;
 const pref=k=>user.preferences[k]?.value;
 const words=v=>jrList(v).map(jrNorm);
 const locations=[pref('cities'),pref('countries')].filter(Boolean).join(',');
 if(locations)p.locations=words(locations);
 if(pref('excludedRoles'))p.exclude=words(pref('excludedRoles'));
 if(user.preferences.cities?.rule==='Excluded'||user.preferences.countries?.rule==='Excluded'){
  const excluded=['cities','countries'].filter(k=>user.preferences[k]?.rule==='Excluded');
  p.locations=words(['cities','countries'].filter(k=>!excluded.includes(k)).map(pref).join(','));
  p.excludedLocations=words(excluded.map(pref).join(','));
 }
 p.excludedLocations=(p.excludedLocations||[]).concat(words(pref('excludedLocations')));
 if(pref('remote'))p.genericRemote=pref('remote')==='Yes'&&user.preferences.remote.rule!=='Excluded';
 if(pref('graduationBatch'))p.year=pref('graduationBatch');
 if(user.skills.length)p.skills=user.skills.filter(r=>r.skill&&jrNorm(r.skill).trim()).map(r=>[r.skill,jrNorm(r.skill)]);
 p.groups=user.domains.filter(d=>d.enabled).sort((a,b)=>a.priority-b.priority).map(d=>({
  title:d.name,keys:words(d.keywords),omit:words(d.excluded),enabled:true}));
 // A changed skill list must never silently enable legacy email claims.
 settings.confirmed=false;
}
// Explicit preview only. Never change legacy cells, write a profile or enable a domain here.
function previewLegacyRadar(){
 const book=jrBook(),tab=book.getSheetByName('Profile');
 const [locations,skills,excluded,year,,remote]=tab.getRange('B3:B8').getDisplayValues().flat();
 const p=radarBlank();
 for(const [k,value] of [['cities',locations],['excludedRoles',excluded],['graduationBatch',year],['remote',remote]]){
  if(value)p.preferences[k]={value:String(value),rule:k==='excludedRoles'?'Excluded':'Preferred'};
 }
 p.skills=jrList(skills).map(skill=>({...RADAR_INDEX.terms.get(skill.toLowerCase())||{skill,category:'Custom'}}));
 for(const [,name,words] of tab.getRange('A11:C25').getDisplayValues()){
  if(!name||!words)continue;
  const d=p.domains.find(d=>d.name===name);
  if(d)d.keywords=words;
  else p.domains.push({name,keywords:words,priority:3,enabled:false,interest:'Secondary',excluded:''});
 }
 return p;
}
