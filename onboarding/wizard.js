'use strict';
const entry=/*ENTRY*/-1;
const steps=['Welcome','Personal details','Education','Import résumé','Experience','Skills','Projects & awards','Preferences','Domains','Review','Save & manage'];
const $=s=>document.querySelector(s),view=$('#view');
let state,p,step,approved=false,busy=false;
function node(parent,tag,text,cls){
 const n=document.createElement(tag);
 if(text!=null)n.textContent=text;
 if(cls)n.className=cls;
 parent.append(n);return n;
}
function btn(parent,label,fn,cls){
 const b=node(parent,'button',label,cls);
 b.onclick=()=>{try{fn();}catch(e){message(e.message,true);}};return b;
}
function message(text='',error=false){$('#message').textContent=text;$('#message').className=error?'error':'';}
function loading(flag){
 busy=flag;
 for(const n of document.querySelectorAll('aside,main,footer button'))n.inert=flag;
}
function rpc(name,...args){
 return new Promise((resolve,reject)=>google.script.run.withSuccessHandler(resolve).withFailureHandler(reject)[name](...args));
}
async function persist(action,target,consent){
 if(busy)return;
 loading(true);message('Saving privately…');
 try{
  const result=await rpc('changeRadarProfile',action,state.revision,p,target,consent||false);
  if(!result?.profile)throw Error('Busy. Retry in a moment.');
  state=result;p=result.profile;approved=false;
  render(target);
  message(action==='confirm'?'Verified profile saved.':action==='draft'?'Draft saved.':'Profile updated.');
 }catch(e){message(e.message,true);}finally{loading(false);}
}
function human(k){return k.replace(/([A-Z])/g,' $1').replace(/^./,x=>x.toUpperCase()).replace('Cgpa','CGPA').replace('Linkedin','LinkedIn').replace('Github','GitHub');}
function field(parent,row,k,choices,label){
 const wide=/summary|details|description|responsibilities|outcomes|contributions|problem|technologies|keywords|links/i.test(k);
 const wrap=node(parent,'div',null,wide?'wide':'');
 const box=node(wrap,'label',label||human(k));
 const input=node(box,choices?'select':wide?'textarea':'input');
 if(choices)for(const choice of choices)node(input,'option',choice).value=choice;
 input.value=row[k]??'';
 input.maxLength=1800;
 input.oninput=()=>{row[k]=k==='priority'?Number(input.value):input.value;approved=false;if(row._?.[k])row._[k].verified=false;};
 if(row._?.[k]){
  evidence(wrap,row._[k]);
 }
 return input;
}
function evidence(parent,m){
 const d=node(parent,'details');
 node(d,'summary',(m.verified?'Confirmed':m.confidence)+' · '+m.source,m.confidence==='Conflicting'?'warn':'');
 node(d,'small','Original · '+m.original+(m.evidence?' — '+m.evidence:''));
}
function check(parent,text,value,change){
 const label=node(parent,'label'),c=node(label,'input');
 c.type='checkbox';c.checked=value;c.onchange=()=>change(c.checked);label.append(' '+text);return c;
}
function fields(parent,k,r){
 const grid=node(parent,'div',null,'grid');
 for(const key of RADAR_FIELDS[k].split(' '))field(grid,r,key,null,
  ({completion:'Academic completion',certificateAvailable:'Certificate available',scale:'CGPA scale',type:k==='work'?'Type (Full-time, Part-time or Freelance)':'Type',start:'Start (MMM YYYY)',end:'End (MMM YYYY or Present)'})[key]);
}
function records(k){
 const head=node(view,'div',null,'row');node(head,'h2',human(k)+' · '+p[k].length);
 btn(head,'+ Add entry',()=>{p[k].push({});render(step);$('main').scrollTop=$('main').scrollHeight;});
 p[k].forEach((r,i)=>{
  const card=node(view,'section'),line=node(card,'div',null,'row');
  node(line,'h3',r.title||r.name||r.degree||human(k)+' '+(i+1));
  btn(line,'Remove',()=>{p[k].splice(i,1);render(step);},'danger');
  fields(card,k,r);
 });
}
function replaceProfile(next){
 if(!confirm('Replace the working draft with this import? Your saved profile stays unchanged until final confirmation.'))return;
 next.domains=p.domains;next.preferences=p.preferences;
 // Carry over only manual entries when the replacement source has no such field.
 for(const key of RADAR_FIELDS.personal.split(' ')){
  if(!next.personal[key]&&p.personal[key]&&(!p.personal._?.[key]||p.personal._[key].source==='Manual'))next.personal[key]=p.personal[key];
 }
 p=next;approved=false;render(9);message('Review the imported draft before saving.');
}
function importer(){
 node(view,'p','Import first to fill earlier steps. Files are processed here in your browser. Check columns, date ranges and inferred fields before saving.');
 const upload=node(view,'label','Choose PDF, DOCX or UTF-8 TXT · 3 MB maximum','drop');
 const file=node(upload,'input');file.type='file';file.accept='.pdf,.docx,.txt';
 node(view,'h2','Or paste plain text');
 const box=node(view,'textarea');box.placeholder='Paste text with section headings and line breaks';box.rows=7;box.maxLength=60000;
 btn(view,'Extract and review',()=>replaceProfile(parseDocument(box.value)),'primary');
 node(view,'p','Scanned images and encrypted files need manual transcription. Pasted text is cleared on navigation.');
 file.onchange=async()=>{
  if(!file.files[0])return;
  loading(true);message('Reading on this device…');
  try{
   const f=file.files[0],text=await resumeFile(f);
   box.value=text;message('Check reading order or correct the text here.');
   replaceProfile(parseDocument(text,f.name.split('.').pop().toUpperCase()));
  }catch(e){message('Import failed. '+e.message+' Paste plain text instead.',true);}
  finally{loading(false);file.value='';}
 };
}
function skills(){
 node(view,'p','Remove a tag to exclude it. Add custom skills below. Open evidence to inspect the source.');
 const card=node(view,'section');
 for(const r of p.skills)btn(card,(r.skill||'Unnamed')+' ×',()=>{p.skills.splice(p.skills.indexOf(r),1);render(step);},'pill');
 const input=node(card,'input');input.placeholder='Skill name';
 btn(card,'Add skill',()=>{
  const v=input.value.trim();if(!v)return;
  const r=RADAR_INDEX.terms.get(v.toLowerCase())||{skill:v,category:'Custom'};
  if(!p.skills.some(x=>x.skill.toLowerCase()===r.skill.toLowerCase()))p.skills.push({...r});
  render(step);
 });
 const d=node(view,'details');node(d,'summary','Edit names, categories and evidence');
 for(const r of p.skills)fields(d,'skills',r);
}
function preferences(){
 node(view,'p','Leave unknown amounts blank. Use numbers and a separate currency. Preference levels are saved for future matching. Only the fields listed at confirmation affect discovery.');
 for(const k of RADAR_PREFS){
  const pref=p.preferences[k]||(p.preferences[k]={value:'',rule:k.startsWith('excluded')?'Excluded':'Preferred'});
  const row=node(view,'div',null,'grid item');
  const choices='remote hybrid onsite relocate fullTime internships internToFullTime graduatePrograms contract excludeUnknownSalary'.split(' ').includes(k)?['','Yes','No']:null;
  const input=field(row,pref,'value',choices,human(k));if(k==='joiningDate')input.type='date';
  field(row,pref,'rule',['Mandatory','Preferred','Optional','Excluded'],'Importance');
 }
}
function domains(){
 node(view,'p','Enable at least one domain. Priority 1 comes first. Adjust the keywords that identify job titles.');
 const hits=radarSuggestions(p.skills.filter(s=>s._?.skill?.verified).map(s=>s.skill));
 if(hits.length)node(view,'div','From verified skills · '+hits.slice(0,5).map(h=>h.name+' ('+h.hits.join(', ')+')').join(' · '),'notice');
 else node(view,'small','Confirm your skills in Review to see suggestions. Suggestions never switch domains on.');
 const filter=node(view,'input');filter.placeholder='Search domains';
 btn(view,'+ Custom domain',()=>{p.domains.unshift({name:'',priority:3,interest:'Secondary',enabled:false});render(step);});
 const cards=[];
 for(const d of p.domains){
  const card=node(view,'section');cards.push([card,d]);
  check(card,d.name||'New domain',d.enabled,v=>{d.enabled=v;approved=false;});
  const more=node(card,'details');node(more,'summary','Keywords and priority');more.open=!d.name;
  const grid=node(more,'div',null,'grid');
  field(grid,d,'name');field(grid,d,'priority',['1','2','3','4','5']);field(grid,d,'interest',['Primary','Secondary']);
  field(grid,d,'keywords',null,'Title keywords');field(grid,d,'excluded',null,'Excluded keywords');
 }
 filter.oninput=()=>cards.forEach(([card,d])=>card.hidden=!d.name.toLowerCase().includes(filter.value.toLowerCase()));
}
function summary(){
 const items=[p.personal.fullName,p.personal.email,p.education.length,p.skills.length,p.projects.length,p.domains.some(d=>d.enabled),Object.values(p.preferences).some(x=>x.value)];
 const m=radarMonths(p,state.today,true);
 const verified=radarMonths(p,state.today);
 node(view,'div',items.filter(Boolean).length+' of 7 profile indicators filled · '+p.skills.length+' skills · '+p.domains.filter(d=>d.enabled).length+' active domains','notice');
 node(view,'p','Preview in months · Full-time '+m.full+' · Internship '+m.intern+' · Part-time '+m.part+' · Projects '+m.academic+' · Other '+m.other);
 node(view,'p','Verified months · Full-time '+verified.full+' · Internship '+verified.intern+' · Part-time '+verified.part+' · Projects '+verified.academic+' · Other '+verified.other);
 for(const issue of new Set(radarWarnings(p,state.today)))node(view,'p',issue,'warn');
}
function review(){
 summary();
 node(view,'p','Confidence labels are heuristics. Check the original excerpts and correct any errors using Edit. Missing fields are optional.');
 btn(view,'Confirm listed skills and suggest domains',()=>{
  for(const r of p.skills){
   r._=r._||{};r._.skill={...(r._.skill||{source:'Manual',original:r.skill,confidence:'Manually confirmed'}),verified:true,reviewed:r.skill};
  }
  render(8);
 });
 for(const [k,keys] of Object.entries(RADAR_FIELDS)){
  const d=node(view,'details');node(d,'summary',human(k)+' · '+(k==='personal'?p.personal.fullName||'Optional':p[k].length));
  btn(d,'Edit',()=>render(({personal:1,education:2,work:4,internships:4,skills:5})[k]||6));
  for(const r of k==='personal'?[p.personal]:p[k])for(const key of keys.split(' '))if(r[key]){
   const item=node(d,'div',human(key)+' · '+r[key],'item');
   if(r._?.[key]){
    const meta=r._[key];
    evidence(item,meta);
    check(item,'Verified against source',meta.verified,v=>{meta.verified=v;meta.reviewed=v?r[key]:'';});
   }
  }
 }
 const d=node(view,'details');node(d,'summary','Preferences and domains');
 for(const [k,x] of Object.entries(p.preferences))if(x.value)node(d,'div',human(k)+' · '+x.value+' ('+x.rule+')','item');
 for(const x of p.domains.filter(d=>d.enabled))node(d,'div',x.name+' · '+x.interest+' · '+x.priority,'item');
}
function manage(){
 summary();
 if(!state.pilot){
  check(view,'Use this profile in discovery',p.useForDiscovery,v=>p.useForDiscovery=v);
  node(view,'p','Uses enabled domains, skills, cities and countries, remote choice, excluded roles and batch. Legacy cells stay intact. Skill claims in drafts stay off while active.');
 }
 if(state.version)node(view,'p','Use Review to inspect all saved fields and their sources.');
 btn(view,'Review all entries',()=>render(9));
 const card=node(view,'section');
 check(card,'I reviewed all entries and conflicts. Save these as my confirmed profile and replace any current version.',false,v=>approved=v);
 const tools=node(view,'details');node(tools,'summary','Export, import, rollback and reset');
 btn(tools,'Export working profile',()=>{
  const link=node(tools,'a');link.download='job-radar-profile.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 });
 node(tools,'p','Import a private Job Radar JSON export');
 const file=node(tools,'input');file.type='file';file.accept='.json';
 file.onchange=async()=>{try{
  const f=file.files[0];if(f.size>1000000)throw Error();
  const next=radarCleanProfile(JSON.parse(await f.text()));
  if(confirm('Load this profile into the working draft?')){p=next;p.useForDiscovery=false;render(9);}
 }catch(e){message('Cannot open that profile. Check the JSON export.',true);}};
 if(state.previous)btn(tools,'Restore previous version',()=>{if(confirm('Swap the two saved versions and discard the draft?'))persist('rollback',9,true);});
 if(state.draft)btn(tools,'Discard draft',()=>{if(confirm('Discard this draft?'))persist('discard',0,true);});
 node(tools,'p','Reset clears all onboarding versions and drafts. Legacy cells and application history remain.');
 const reset=node(tools,'input');reset.placeholder='Type RESET';
 btn(tools,'Reset profile',()=>{if(reset.value==='RESET'&&confirm('Erase all private profile versions?'))persist('reset',0,'RESET');},'danger');
}
function render(n){
 step=n;approved=false;view.replaceChildren();message();
 $('nav').replaceChildren();
 steps.forEach((s,i)=>{const b=btn($('nav'),'',()=>render(i));node(b,'b',i+1);b.append(s);if(n===i)b.setAttribute('aria-current','step');});
 $('#count').textContent='Step '+(n+1)+' of 11';$('progress').value=n+1;
 $('#version').textContent=(state.pilot?'Isolated pilot':'Private profile')+' · v'+state.version+(state.draft?' · Draft':'');
 $('h1').textContent=steps[n];$('#back').disabled=!n;$('#next').textContent=n===10?'Save verified profile':'Save & continue →';
 if(n===0){
  $('h1').textContent='Make Job Radar yours';
  node(view,'p','Choose the roles you want to see. Start with a résumé or enter only the details you want to share.');
  const card=node(view,'section');
  node(card,'h2','One requirement');node(card,'p','Enable one domain with title keywords. Your name, contact details and employment history are optional.');
  node(card,'h2','Your information stays private');node(card,'p','Files stay in your browser. Save stores fields and short evidence excerpts in this Google Sheet. Keep it private. Anyone with access may see your data.');
  node(card,'h2','You decide what happens next');node(card,'p','The pilot makes no job requests. Later, discovery contacts public job boards without your profile. Applications and email sending stay manual.');
  if(!state.pilot)btn(view,'Review legacy settings',async()=>{
   if(!confirm('Replace working skills, preferences and domains with legacy settings? Review sample values before confirming.'))return;
   loading(true);
   try{
    const legacy=await rpc('previewLegacyRadar');
    for(const key of ['skills','domains','preferences'])p[key]=legacy[key];
    p.useForDiscovery=false;render(5);
   }catch(e){message(e.message,true);}finally{loading(false);}
  });
  btn(view,'Import résumé first',()=>render(3),'primary');
 }else if(n===1)fields(node(view,'section'),'personal',p.personal);
 else if(n===2){node(view,'p','Keep academic completion separate from certificate issue. Use YYYY-MM-DD where known.');records('education');}
 else if(n===3)importer();
 else if(n===4){node(view,'p','Use month and year. Only explicit Full-time roles count toward professional months.');records('work');records('internships');}
 else if(n===5)skills();
 else if(n===6){records('projects');records('certifications');records('achievements');}
 else if(n===7)preferences();
 else if(n===8)domains();
 else if(n===9)review();
 else manage();
 $('main').scrollTop=0;
}
$('#back').onclick=()=>render(step-1);
$('#save').onclick=()=>persist('draft',step);
$('#next').onclick=()=>{
 if(step!==10)return persist('draft',step+1);
 if(!approved)return message('Review the profile and check the confirmation box.',true);
 try{radarCleanProfile(p,true);persist('confirm',10,true);}catch(e){message(e.message,true);}
};
loading(true);
rpc('loadRadarProfile').then(result=>{
 if(!result?.profile)throw Error('Profile busy. Reopen shortly.');
 state=result;p=state.profile;render(entry<0?state.step:entry);loading(false);
}).catch(e=>message(e.message,true));
