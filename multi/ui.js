const $=s=>document.querySelector(s),main=$('main');
const uid=()=>crypto.randomUUID().replaceAll('-',''),now=()=>new Date().toISOString();
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const h=escapeHtml;
let db,drive,legacy,base,backup,timer,step=1,focusId='',busy=false,processing=false,queue=[],dirty=false;
const verifiedFiles=new Set();
const steps=['','Import','Résumés','Edit','Candidate','Preferences','Confirm'],pathSteps=[1,2,4,5,6];
const button=(label,act,id='',style='')=>'<button class="'+style+'" data-act="'+act+'" data-id="'+h(id)+'">'+h(label)+'</button>';
const tag=text=>'<span class="tag">'+h(text)+'</span>';
const record=()=>db.records.find(r=>r.id===focusId);
const rpc=(action,params={})=>new Promise((ok,fail)=>google.script.run.withSuccessHandler(ok).withFailureHandler(e=>fail(Error(e.message))).libraryRequest(action,{revision:db?.revision??0,...params}));
function notice(text,error=false){$('#message').textContent=text;$('#message').className=error?'error':'';}
function status(){
 $('#state').textContent=busy?'Saving…':dirty?'Unsaved edits':db.master?'Master confirmed':'Draft · revision '+db.revision;
}
function download(name,blob){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
async function openDb(){
 clearTimeout(timer);const data=await rpc('open');({db,drive,legacy,base,backup}=data);selectionInit();
 queue=db.checkpoints.map(t=>({...t,state:'Reselect the same file to resume',progress:0}));
 dirty=false;render();
}
async function save(options={}){
 if(busy)throw Error('Wait for the current save.');
 clearTimeout(timer);busy=true;status();main.inert=!processing;
 try{
  const rev=await rpc(options.restore?'restore':'save',{db,...options});
  db.revision=rev;
  if(options.confirm){
   const result=masterResult(db);
   db.master={...result,reviewed:chosenVersions(db).filter(v=>result.facts.some(f=>f.sources.some(s=>s.version===v.id))).map(v=>v.id)};
  }else db.master=null;
  dirty=false;notice('Saved privately · revision '+rev);
 }finally{busy=false;main.inert=false;status();}
}
function welcome(){
 const migrate=legacy&&!db.migration&&!db.records.length;
 return '<details><summary>Privacy, export and recovery</summary><p>Use your own unshared Sheet. Extracted text stays in this document. Keep originals and exports private.</p>'+
 (backup?button('Restore before last analysis','undo'):'')+(base?button('Restore before upgrade','base'):'')+
  button('Export private library','export')+' <label>Restore library JSON into an empty installation<input type="file" id="restore" accept=".json"></label><small>Includes extracted text. Keep exports private. Originals must be retained separately. Restored facts need review.</small>'+
 (migrate?'<article class="warn"><h2>Single profile detected</h2><p>Revision '+legacy.revision+' · '+['previous','active','draft'].filter(k=>legacy[k]).join(', ')+' → independent unconfirmed records. Preferences are copied. Original files are unavailable. Existing slots remain untouched.</p>'+button('Download backup and migrate','migrate')+'</article>':'')+
 (db.migration?'<article>Imported revision '+db.migration.revision+'. Existing single profile remains separate. '+button('Return to single profile','rollback')+'</article>':'')+'</details>';
}
function imports(){
 return '<h1>Import résumés</h1>'+(db.records.length?'<article class="row"><b class="grow">'+db.records.length+' existing résumés</b>'+button('Continue review','go',2,'primary')+button('Re-analyze existing resumes','analyze')+'</article><div id="plan"></div>':'')+'<p>Only use a private spreadsheet. Extracted text is saved here. Originals stay with you by default.</p><p>PDF, DOCX or UTF-8 TXT · 3 MB per file · 60,000 characters · up to 12 PDF pages.</p>'+
 '<article class="drop" id="drop"><label>Choose or drop multiple files<input type="file" id="files" multiple accept=".txt,.pdf,.docx"></label>'+
 '<label><input type="checkbox" id="vault" '+(drive?'':'disabled')+'>Save originals privately in My Drive</label><small>'+(drive?'Optional. Keep a local copy until verified.':'Drive service unavailable. Keep originals yourself.')+'</small></article>'+
 '<details><summary>Paste text instead</summary><label>Résumé text<textarea id="paste" rows="5"></textarea></label>'+button('Add pasted text','paste')+'</details>'+
 '<div class="row">'+button('Cancel batch','cancelAll')+button('Review library','go',2,'primary')+'</div><div id="tasks"></div>'+welcome();
}
function tasks(){
 if(!$('#tasks'))return;
 $('#tasks').innerHTML=queue.map(t=>'<article><b>'+h(t.filename)+'</b> · '+t.size+' bytes<p>'+h(t.state)+'</p><div class="row"><progress aria-label="File progress" max="100" value="'+t.progress+'"></progress>'+
 (t.done?'':button('Cancel','cancel',t.id)+(t.file&&t.failed?button('Retry','retry',t.id)+button('Retry without Drive','local',t.id):''))+'</div></article>').join('');
}
function review(){
 const r=record();
 if(!r)return '<h1>Choose a document</h1>'+button('Open library','go',2);
 const v=currentVersion(r);
 return '<h1>'+h(r.name)+'</h1><div class="row">'+tag(v.confirmed?'Confirmed':'Needs review')+tag(v.format)+tag(quality(v))+tag(v.original?'Private Drive':'Owner keeps file')+tag(v.facts.length+' fields')+'</div>'+
 '<details><summary>Preview text and source details</summary><p>'+h(v.filename)+' · '+v.size+' bytes · '+h(v.created)+'</p><small>'+h(v.hash)+'<br>Document '+r.id+' · Version '+v.id+'</small><pre>'+h(v.text||'Legacy record without source text')+'</pre></details>'+
 selector(v)+'<p>'+h(storage(v))+'</p>'+(v.original?button('Verify private original','verify',r.id):'')+(!v.original&&v.hash?'<label>Attach matching original · '+h(storage(v))+'<input id="attach" type="file" '+(drive?'':'disabled')+'></label>'+(drive?'':'<small>Storage permission required</small>'):'')+
  '<h2>Review extracted details</h2><p>Check completeness against your original. Clear a value to reject it. Confidence is per field.</p>'+
 [...new Set(v.facts.map(f=>f.section))].map(section=>'<details><summary>'+h(section)+'</summary>'+v.facts.map((f,i)=>f.section!==section?'':'<label>'+h(f.field)+' · '+(f.index+1)+' '+tag(f.confidence)+(f.category?tag(f.category):'')+'<textarea rows="2" data-fact="'+i+'">'+h(f.value)+'</textarea></label><small>'+h(f.evidence)+'</small>').join('')+'</details>').join('')+
 '<div class="row">'+button('Add detail','addFact')+button('Save review','accept',r.id,'primary')+'</div>'+
 '<article><h2>Version history</h2>'+r.versions.map((x,i)=>'<p>v'+(i+1)+' · '+h(x.filename)+' · '+h(x.created)+'</p><div class="row">'+(x.original?button('Download original','download',x.id):'')+(x.id===v.id?tag('Current'):button('Compare','compare',x.id)+button('Make current','activate',x.id))+'</div>').join('')+
 '<label>Replace with new version<input id="replace" type="file" accept=".pdf,.docx,.txt"></label><label><input type="checkbox" id="vault" '+(drive?'':'disabled')+'>Save new original in Drive</label><div id="comparison"></div></article>';
}
function render(){
 const index=pathSteps.indexOf(step===3?2:step);
 $('nav').innerHTML=pathSteps.map((i,n)=>button((n+1)+' '+steps[i],'go',i)).join('');
 $('nav').children[index].setAttribute('aria-current','true');
 main.innerHTML=[imports,imports,library,review,master,preferences,finalReview][step]()+
 '<footer class="row">'+(index?button('Back','go',step===3?2:pathSteps[index-1]):'')+button('Save draft','save')+button('Reload saved','reload')+'<span class="grow"></span>'+(step<6?button('Next','go',pathSteps[index+1],'primary'):'')+'</footer>';
 tasks();status();
 if($('#drop')){
  $('#drop').ondragover=e=>e.preventDefault();
  $('#drop').ondrop=e=>{e.preventDefault();safe(()=>enqueue([...e.dataTransfer.files]));};
 }
}
function changed(version){
 if(version){version.confirmed=false;record().updated=now();}
 if(db.master)notice('Editing creates a draft. Review and confirm the master again.');
 db.master=null;dirty=true;status();
}
function autosave(){
 clearTimeout(timer);
 timer=setTimeout(()=>{if(dirty&&!processing&&!busy)safe(()=>save());},2500);
}
function safe(fn){
 Promise.resolve().then(fn).catch(e=>{notice(e.message||'Check your document and try again.',true);window.scrollTo(0,0);});
}
function base64(bytes){
 let raw='';
 for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(raw);
}
async function fingerprint(file){
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function update(t,state,progress){Object.assign(t,{state,progress});tasks();}
async function enqueue(files,replace=''){
 if(processing||busy)throw Error('Wait for this batch or cancel it.');
 const vault=$('#vault')?.checked||false;
 const selected=[];
 for(const file of files){
  let t=queue.find(x=>!x.done&&!x.file&&x.filename===file.name&&x.size===file.size);
  if(!t){
   t={id:uid(),filename:file.name,size:file.size,replace,vault};
   queue.push(t);
  }
  Object.assign(t,{file,state:'Queued',progress:0});
  selected.push(t);
 }
 step=1;render();await runQueue(selected);
}
async function runQueue(selected){
 processing=true;
 try{
  for(const t of selected){
   if(t.done)continue;
   t.failed=false;
   const file=t.file;
   try{
    if(t.cancelled)throw Error('Cancelled');
    if(!file.size||file.size>3000000)throw Error('Choose a nonempty file up to 3 MB.');
    if(!/\.(txt|docx|pdf)$/i.test(file.name))throw Error('Use PDF, DOCX or TXT.');
    update(t,'Checking content',10);
    const hash=await fingerprint(file);
    if(t.hash&&t.hash!==hash)throw Error('File changed. Reselect the original or cancel.');
    t.hash=hash;
    if(db.records.some(r=>r.versions.some(v=>v.hash===hash))){
     t.done=true;t.file=null;update(t,'Duplicate · already in library',100);continue;
    }
    const checkpoint={id:t.id,filename:t.filename,size:t.size,hash,replace:t.replace,vault:t.vault};
    const existing=db.checkpoints.find(x=>x.id===t.id);
    if(!existing)db.checkpoints.push(checkpoint);
    else Object.assign(existing,checkpoint);
    await save();
    update(t,'Extracting text and evidence',30);
    const format=file.name.split('.').pop().toUpperCase();
    let text,facts;
    try{
     text=await resumeFile(file);
     const normalized=normalizedResume(text);
     facts=documentFacts(parseDocument(normalized,format),normalized);
     for(const f of facts)if(['linkedin','github','portfolio','links','demo','repository'].includes(f.field)&&!/^https:\/\/[a-z0-9.-]+(?:[/?#][^\s]*)?$/i.test(f.value)){
      f.value='';f.confidence='Unsafe link omitted';
     }
    }catch(e){
     if(/password/i.test(e.message))throw Error('Password protected. Supply an unlocked copy.');
     if(/No usable text/.test(e.message))throw Error('Empty, scanned or too long. Transcribe scans or use up to 60,000 characters.');
     throw Error('Unreadable or unsupported document. Check format, headings and parsing limits.');
    }
    if(t.cancelled)throw Error('Cancelled');
    const suggestions=classifyDocument(text,db.aliases,t.filename,sharedTerms([...db.records.map(currentVersion),{facts}]));
    const v={id:t.id,filename:t.filename,format,size:t.size,hash,text,facts,created:now(),confirmed:false,
     suggestions,domains:proposed(suggestions),original:t.vault};
    if(t.vault){
     update(t,'Saving and verifying original',65);
     await rpc('upload',{version:t.id,format,hash,data:base64(new Uint8Array(await file.arrayBuffer()))});
    }
    if(t.cancelled)throw Error('Cancelled');
    update(t,'Saving extracted fields',85);
    const before=structuredClone(db);
    try{
     const r=t.replace?db.records.find(x=>x.id===t.replace):{id:uid(),name:file.name.replace(/\.[^.]+$/,'')||'Untitled',versions:[],archived:false};
     if(!r)throw Error('Replacement target missing.');
     r.versions.push(v);db.review.selected=db.review.selected.filter(id=>id!==r.active);db.review.selected.push(v.id);r.active=v.id;r.updated=now();
     if(!t.replace)db.records.push(r);
     db.checkpoints=db.checkpoints.filter(x=>x.id!==t.id);
     changed();await save();
    }catch(e){db=before;throw e;}
    t.done=true;t.file=null;
    update(t,'Saved · review '+facts.length+' fields',100);
   }catch(e){
    t.failed=true;update(t,e.message,0);
    if(t.cancelled)await cancelTask(t);
   }
  }
  const added=selected.filter(t=>t.done&&!t.cancelled).map(t=>t.id);
  const fresh=planAnalysis(db).filter(x=>added.includes(x.id)&&x.changed);
  if(fresh.length){applyAnalysis(db,fresh.map(x=>x.id));await save();}
 }finally{processing=false;tasks();status();}
}
async function cancelTask(t){
 if(t.done)return;
 if(db.checkpoints.some(c=>c.id===t.id)){
  if(t.vault&&t.hash){
   try{await rpc('trash',{version:t.id,hash:t.hash});}
   catch{if(!confirm('Cannot verify original cleanup. Check My Drive manually. Clear checkpoint anyway?'))return;}
  }
  db.checkpoints=db.checkpoints.filter(c=>c.id!==t.id);
  await save();
 }
 t.done=true;t.file=null;update(t,'Cancelled',0);
}
document.addEventListener('input',e=>{
 const el=e.target,d=el.dataset;
 if(d.fact!==undefined){
  const v=currentVersion(record());
  Object.assign(v.facts[+d.fact],{value:el.value,corrected:true});
  changed(v);
 }else if(d.pref){
  if(el.value)db.preferences[d.pref]=el.multiple?[...el.selectedOptions].map(o=>o.value).join(', '):el.value;else delete db.preferences[d.pref];
  dirty=true;db.master=null;status();
 }else if(d.edit){db.choices[d.edit].value=el.value;dirty=true;db.master=null;status();}
 if(dirty)autosave();
});
document.addEventListener('change',e=>safe(async()=>{
 const el=e.target,key=el.dataset.group;
 if(processing||busy)return;
 if(el.dataset.select||el.dataset.required){
  const list=el.dataset.select?'selected':'required',value=el.dataset.select||el.dataset.required;
  db.review[list]=db.review[list].filter(x=>x!==value);
  if(el.checked)db.review[list].push(value);
  changed();autosave();if(list==='selected')render();return;
 }
 if(el.id==='attach'){
  const file=el.files[0],v=currentVersion(record());
  if(!file||file.size!==v.size||await fingerprint(file)!==v.hash)throw Error('File does not match this version. Nothing linked.');
  if(!confirm('Store this matching original privately in Drive?'))return;
  if(dirty)await save();
  await rpc('attach',{version:v.id,hash:v.hash,data:base64(new Uint8Array(await file.arrayBuffer())),consent:'ATTACH'});
  await openDb();notice('Original verified and linked.');return;
 }
 if(key){
  const mode=el.value,g=masterGroups(db).find(x=>x.key===key);
  db.choices[key]=mode.startsWith('pick')?{mode:'pick',keep:[g.options[+mode.slice(4)].norm]}:{mode,value:''};
  db.choices[key].signature=choiceSignature(g);
  changed();autosave();const open=[...document.querySelectorAll('details')].map(x=>x.open);
  render();document.querySelectorAll('details').forEach((x,i)=>x.open=open[i]);
 }else if(el.id==='files'||el.id==='replace'){
  if(el.files.length)await enqueue([...el.files],el.id==='replace'?focusId:'');
 }else if(el.id==='restore'&&el.files[0]){
  if(el.files[0].size>12000000)throw Error('Export exceeds import limit.');
  if(!confirm('Import into an empty library? Review every version again.'))return;
  let imported;
  try{imported=JSON.parse(await el.files[0].text());}catch{throw Error('Invalid library export.');}
  await rpc('restore',{db:imported,consent:'RESTORE'});await openDb();
 }
}));
document.addEventListener('click',e=>safe(async()=>{
 const el=e.target.closest('button');
 if(!el)return;
 const {act,id}=el.dataset;
 const t=queue.find(x=>x.id===id);
 if(act==='cancel'||act==='cancelAll'){
  for(const item of act==='cancel'?[t]:queue){
   if(item.done)continue;
   item.cancelled=true;
   if(!processing)await cancelTask(item);
  }
  return;
 }
 if(busy||processing){notice('Wait for processing or cancel the batch.');return;}
 const r=db.records.find(r=>r.id===id)||record(),v=r&&currentVersion(r);
 if(act==='retry'||act==='local'){
  if(act==='local'){
   if(!confirm('Keep the original yourself. Check My Drive for a partial upload if access failed. Continue?'))return;
   t.vault=false;
  }
  t.cancelled=false;return runQueue([t]);
 }
 if(act==='paste')return enqueue([new File([$('#paste').value],'Pasted text.txt')]);
 if(act==='preview'||act==='details'){
  const panel=$('#'+(act==='preview'?'text':'more')+id);panel.hidden=!panel.hidden;return;
 }
 if(act==='verify'){
  await rpc('verify',{version:v.id});verifiedFiles.add(v.id);notice('Private ownership and original fingerprint verified.');render();return;
 }
 if(act==='roles'){
  const candidates=chosenVersions(db).filter(v=>!v.confirmed&&!v.locked&&v.domains.length&&v.suggestions.some(s=>s.rank==='Primary'&&s.confidence!=='Needs review'&&!s.contradictions?.length));
  $('#plan').innerHTML='<article><h2>Review selected domains</h2><p>Choose the assignments you have checked. Conflicting or legacy suggestions require individual review. This stages domains only.</p>'+
   candidates.map(v=>'<label><input type="checkbox" data-role="'+v.id+'">'+h(v.filename)+' · '+h(v.domains.join(' / '))+'</label>').join('')+
   (candidates.length?button('Use checked assignments','setRoles'):'No eligible assignments. Edit the domains or re-analyze stored text. ')+button('Cancel','dismiss')+'</article>';
  return;
 }
 if(act==='setRoles'){
  const ids=[...document.querySelectorAll('[data-role]:checked')].map(el=>el.dataset.role);
  if(!ids.length)return;
  for(const x of chosenVersions(db))if(ids.includes(x.id))x.locked=true;
  changed();await save();render();return;
 }
 if(act==='analyze'){if(dirty)await save();notice('Checking stored text…');analysisPreview();notice('Select changes to apply. Nothing written yet.');return;}
 if(act==='dismiss'){$('#plan').innerHTML='';return;}
 if(act==='apply'||act==='undo'||act==='base'){
  const ids=[...document.querySelectorAll('[data-plan]:checked')].map(x=>x.dataset.plan);
  if(act==='apply'&&!ids.length){notice('No change selected.');return;}
  if(!confirm(act==='apply'?'Back up first and apply these suggestions? Confirmed facts remain unchanged.':'Replace current library with this backup? Export newer changes first.'))return;
  if(dirty)await save();
  await rpc(act==='apply'?'reanalyze':'undoAnalysis',{ids,first:act==='base',consent:act==='apply'?'REANALYZE':'RESTORE'});
  step=2;await openDb();notice('Library updated. Review your selections.');return;
 }
 if(act==='all'||act==='none'){
  db.review.selected=act==='all'?db.records.filter(r=>!r.archived).map(r=>r.active):[];
  changed();autosave();
 }else if(act==='year'){
  db.preferences.graduationBatch=id;changed();autosave();
 }else if(['primary','removeDomain','addDomain','makePrimary'].includes(act)){
  const name=['primary','removeDomain'].includes(act)?v.domains[+id]:$('#domainSearch').value.trim();
  if(!name)return;
  v.domains=v.domains.filter(d=>cleanKey(d)!==cleanKey(name));
  if(act==='addDomain')v.domains.push(name);
  if(['primary','makePrimary'].includes(act))v.domains.unshift(name);
  v.locked=true;changed(v);autosave();
 }else if(act==='go'){
  if(+id===6)masterResult(db);
  if(dirty)await save();
  step=+id;
  if(step===3&&!record())focusId=db.records[0]?.id;
 }else if(act==='review'){focusId=id;step=3;}
 else if(act==='reload'){if(!dirty||confirm('Discard unsaved changes?')){step=1;await openDb();}return;}
 else if(act==='save'){if(!dirty&&db.master)return;await save();}
 else if(act==='export'){download('radar-library.json',new Blob([JSON.stringify(db)],{type:'application/json'}));return;}
 else if(act==='migrate'){
  const data=await rpc('backup');
  download('radar-v1-backup.json',new Blob([JSON.stringify(data)],{type:'application/json'}));
  if(!confirm('After saving the private backup, import a review copy? The old profile remains intact.'))return;
  await rpc('migrate',{consent:'MIGRATE',legacy:legacy.revision});step=2;return openDb();
 }else if(act==='rollback'){
  if(confirm('Close the library? Reopen your unchanged v1 via Job Radar pilot → Open or resume onboarding.'))google.script.host.close();
  return;
 }else if(act==='rename'){
  const value=prompt('Display name',r.name)?.trim();
  if(!value)return;
  r.name=value;r.updated=now();await save();
 }else if(act==='archive'){r.archived=!r.archived;r.updated=now();changed();await save();}
 else if(act==='delete'){
  if(!confirm('Remove '+r.name+' and every version? Managed originals will move to trash. Version IDs remain for history. Backups and legacy data remain.'))return;
  const before=structuredClone(db);
  db.review.selected=db.review.selected.filter(x=>x!==r.active);db.removed.push(...r.versions.map(x=>x.id));db.records=db.records.filter(x=>x!==r);changed();
  try{await save({consent:'DELETE'});}catch(e){db=before;throw e;}
 }else if(act==='classify'){
  const aliases=$('#aliases').value;
  const suggestions=classifyDocument(v.text,aliases,v.filename,sharedTerms(db.records.map(currentVersion)));
  db.aliases=aliases;v.suggestions=suggestions;if(!v.locked&&!v.confirmed)v.domains=proposed(suggestions);changed();
 }else if(act==='accept'){
  if(!v.facts.some(f=>f.value.trim()))throw Error('Enter at least one fact.');
  if(dirty)await save();step=2;
 }else if(act==='removeManual'){
  if(!confirm('Remove this manual fact and review the master again?'))return;
  db.manual.splice(+id,1);changed();await save();
 }else if(act==='addFact'||act==='manual'){
  const field=prompt('Field name')?.trim(),value=field&&prompt('Verified value')?.trim();
  if(!value)return;
  if(act==='manual'){db.manual.push({field,value});changed();}
  else{
   const section=field.toLowerCase()==='skill'?'skills':'additional';
   v.facts.push({section,index:v.facts.length,field:section==='skills'?'skill':field,value,confidence:'Manual',evidence:'Manual',corrected:true});changed(v);
  }
 }else if(act==='compare'){
  const lines=x=>versionFacts(x).map(f=>f.section+' · '+f.field+' · '+f.value);
  const prior=lines(r.versions.find(x=>x.id===id)),current=lines(v);
  const diff=[...current.filter(x=>!prior.includes(x)).map(x=>'+ '+x),...prior.filter(x=>!current.includes(x)).map(x=>'− '+x)];
  $('#comparison').innerHTML='<pre>'+h(diff.join('\n')||'No field changes')+'</pre>';return;
 }else if(act==='activate'){db.review.selected=db.review.selected.map(x=>x===r.active?id:x);r.active=id;r.updated=now();changed();await save();}
 else if(act==='download'){
  const x=r.versions.find(x=>x.id===id);
  const raw=await rpc('download',{version:id,hash:x.hash});
  download(x.filename,new Blob([Uint8Array.from(atob(raw),c=>c.charCodeAt(0))]));return;
 }else if(act==='confirm'){
  if(!masterResult(db).facts.length)throw Error('Confirm a résumé or add verified facts first.');
  await save({confirm:true,consent:'CONFIRM'});step=2;notice('Reviewed profile confirmed. Unresolved values remain excluded.');
 }
 render();window.scrollTo(0,0);
}));
window.onbeforeunload=e=>{if(dirty||processing){e.preventDefault();e.returnValue=true;}};
safe(openDb);
