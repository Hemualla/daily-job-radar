const $=s=>document.querySelector(s),main=$('main');
const uid=()=>crypto.randomUUID().replaceAll('-',''),now=()=>new Date().toISOString();
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const h=escapeHtml;
let db,drive,legacy,step=0,focusId='',busy=false,processing=false,queue=[],dirty=false;
const steps=['Start','Import','Library','Review','Master','Preferences','Confirm'];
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
 const data=await rpc('open');({db,drive,legacy}=data);
 queue=db.checkpoints.map(t=>({...t,state:'Reselect the same file to resume',progress:0}));
 dirty=false;render();
}
async function save(options={}){
 if(busy)throw Error('Wait for the current save.');
 busy=true;status();main.inert=!processing;
 try{
  const rev=await rpc(options.restore?'restore':'save',{db,...options});
  db.revision=rev;db.master=options.confirm?masterResult(db):null;
  dirty=false;notice('Saved privately · revision '+rev);
 }finally{busy=false;main.inert=false;status();}
}
function welcome(){
 const migrate=legacy&&!db.migration&&!db.records.length;
 return '<h1>Your experience, in one place</h1><p>Keep each résumé independent. Choose what belongs in your master profile.</p>'+
 '<div class="grid"><article><h2>1 · Add documents</h2><p>Choose several files together. Text is extracted in this browser.</p>'+button('Import résumés','go',1,'primary')+'</article>'+
 '<article><h2>2 · Check the evidence</h2><p>Review each version and its suggested domains. Only confirmed versions contribute.</p>'+button('Open library','go',2)+'</article>'+
 '<article><h2>3 · Confirm your profile</h2><p>Resolve differences or leave them out. No jobs are searched or applications sent.</p>'+button('Review master','go',4)+'</article></div>'+
 '<article><h2>Private by design</h2><p>Use only your own unshared spreadsheet. Text, including contact details, is stored in this Sheet. Originals stay with you unless you choose private Drive storage. No external parser. Edits invalidate the previous master confirmation.</p>'+
 button('Export private library','export')+' <label>Restore library JSON into an empty installation<input type="file" id="restore" accept=".json"></label><small>Includes extracted text. Keep exports private. Originals must be retained separately. Restored facts need review.</small></article>'+
 (migrate?'<article class="warn"><h2>Single profile detected</h2><p>Revision '+legacy.revision+' · '+['previous','active','draft'].filter(k=>legacy[k]).join(', ')+' → independent unconfirmed records. Preferences are copied. Original files are unavailable. Existing slots remain untouched.</p>'+button('Download backup and migrate','migrate')+'</article>':'')+
 (db.migration?'<article>Imported revision '+db.migration.revision+'. Existing single profile remains separate. '+button('Return to single profile','rollback')+'</article>':'');
}
function imports(){
 return '<h1>Add résumés</h1><p>PDF, DOCX or UTF-8 TXT · 3 MB per file · 60,000 characters · up to 12 PDF pages.</p>'+
 '<article class="drop" id="drop"><label>Choose or drop multiple files<input type="file" id="files" multiple accept=".txt,.pdf,.docx"></label>'+
 '<label><input type="checkbox" id="vault" '+(drive?'':'disabled')+'>Save originals privately in My Drive</label><small>'+(drive?'Optional. Keep a local copy until verified.':'Drive service unavailable. Keep originals yourself.')+'</small></article>'+
 '<details><summary>Paste text instead</summary><label>Résumé text<textarea id="paste" rows="5"></textarea></label>'+button('Add pasted text','paste')+'</details>'+
 '<div class="row">'+button('Cancel batch','cancelAll')+button('Review library','go',2,'primary')+'</div><div id="tasks"></div>';
}
function tasks(){
 if(!$('#tasks'))return;
 $('#tasks').innerHTML=queue.map(t=>'<article><b>'+h(t.filename)+'</b> · '+t.size+' bytes<p>'+h(t.state)+'</p><div class="row"><progress aria-label="File progress" max="100" value="'+t.progress+'"></progress>'+
 (t.done?'':button('Cancel','cancel',t.id)+(t.file&&t.failed?button('Retry','retry',t.id)+button('Retry without Drive','local',t.id):''))+'</div></article>').join('');
}
function library(){
 return '<div class="row"><h1 class="grow">Résumé library · '+db.records.length+'</h1>'+button('Add résumés','go',1,'primary')+'</div>'+
 (db.records.length?'':'<article>No documents yet. Add a résumé or import a previous profile from Start.</article>')+
 '<div class="grid">'+db.records.map(r=>{
  const v=currentVersion(r);
  return '<article><h2>'+h(r.name)+'</h2>'+tag(r.archived?'Archived':v.confirmed?'Confirmed':'Needs review')+tag(r.versions.length+(r.versions.length===1?' version':' versions'))+
  '<p>'+h(v.filename)+' · '+v.size+' bytes</p><p>'+v.domains.map(tag).join('')+'</p><small>'+h(quality(v))+'<br>Updated '+h(r.updated.split('T')[0])+'</small><hr><div class="row">'+button('Review','review',r.id,'primary')+button('Rename','rename',r.id)+button(r.archived?'Restore':'Archive','archive',r.id)+button('Delete','delete',r.id,'danger')+'</div></article>';
 }).join('')+'</div>';
}
function evidence(v){
 return v.suggestions.map((x,i)=>'<p><b>'+h(x.name)+'</b> '+tag(i?'Secondary':'Primary')+tag(x.score+' pts · '+x.confidence)+'<br><small>'+h(x.evidence.map(e=>e.term+' (line '+e.line+')').join(', '))+'</small></p>').join('')||'<p>No strong signal. Enter your own domains.</p>';
}
function review(){
 const r=record();
 if(!r)return '<h1>Choose a document</h1>'+button('Open library','go',2);
 const v=currentVersion(r);
 return '<h1>'+h(r.name)+'</h1><div class="row">'+tag(v.confirmed?'Confirmed':'Needs review')+tag(v.format)+tag(quality(v))+tag(v.original?'Private Drive':'Owner keeps file')+tag(v.facts.length+' fields')+'</div>'+
 '<details><summary>Preview text and source details</summary><p>'+h(v.filename)+' · '+v.size+' bytes · '+h(v.created)+'</p><small>'+h(v.hash)+'<br>Document '+r.id+' · Version '+v.id+'</small><pre>'+h(v.text||'Legacy record without source text')+'</pre></details>'+
 '<article><h2>Suggested domains</h2><p class="hint">Heuristic points, not probabilities. Check the supporting lines.</p>'+evidence(v)+
 '<label>Confirmed domains · comma separated<input id="domains" value="'+h(v.domains.join(', '))+'"></label>'+
 '<details><summary>Custom domains and aliases</summary><label>One per line, for example Robotics = robot, ROS<textarea id="aliases">'+h(db.aliases)+'</textarea></label>'+button('Refresh suggestions','classify')+'</details></article>'+
 '<h2>Review extracted details</h2><p>Check completeness against your original. Clear a value to reject it. Confidence is per field.</p>'+
 [...new Set(v.facts.map(f=>f.section))].map(section=>'<details><summary>'+h(section)+'</summary>'+v.facts.map((f,i)=>f.section!==section?'':'<label>'+h(f.field)+' · '+(f.index+1)+' '+tag(f.confidence)+(f.category?tag(f.category):'')+'<textarea rows="2" data-fact="'+i+'">'+h(f.value)+'</textarea></label><small>'+h(f.evidence)+'</small>').join('')+'</details>').join('')+
 '<div class="row">'+button('Add detail','addFact')+button('Confirm version','accept',r.id,'primary')+'</div>'+
 '<article><h2>Version history</h2>'+r.versions.map((x,i)=>'<p>v'+(i+1)+' · '+h(x.filename)+' · '+h(x.created)+'</p><div class="row">'+(x.original?button('Download original','download',x.id):'')+(x.id===v.id?tag('Current'):button('Compare','compare',x.id)+button('Make current','activate',x.id))+'</div>').join('')+
 '<label>Replace with new version<input id="replace" type="file" accept=".pdf,.docx,.txt"></label><label><input type="checkbox" id="vault" '+(drive?'':'disabled')+'>Save new original in Drive</label><div id="comparison"></div></article>';
}
function master(){
 const groups=masterGroups(db).sort((a,b)=>Number(!!b.timeline||b.options.length>1)-Number(!!a.timeline||a.options.length>1));
 const names=new Map(db.records.map(r=>[r.active,r.name]));
 return '<h1>Build your master profile</h1><p>'+verifiedVersions(db).length+' confirmed active résumés. Unresolved values are excluded. Keep multiple only when all are valid.</p>'+
 button('Add manual fact','manual')+db.manual.map((f,i)=>'<p>'+h(f.field)+' · '+h(f.value)+' '+button('Remove manual fact','removeManual',i)+'</p>').join('')+groups.map(g=>{
  const conflict=g.timeline||g.options.length>1;
  const c=db.choices[g.key]||{};
  return '<article class="'+(conflict?'warn':'')+'"><h2>'+h(g.label)+'</h2>'+(conflict?tag(g.timeline?'Check overlapping dates':'Conflicting values'):'')+
  g.options.map((o,i)=>'<p>'+h(o.value)+'<br><small>'+h(o.sources.map(s=>names.has(s.version)?names.get(s.version)+' · '+s.version.slice(0,8):'Manual').join(', '))+'</small></p>').join('')+
  '<label>Decision<select data-group="'+h(g.key)+'">'+[['defer','Defer'],['keep','Keep all'],['reject','Reject all'],['edit','Correct manually'],...g.options.map((o,i)=>['pick'+i,'Use '+o.value])].map(([k,label])=>'<option value="'+k+'" '+(k===(c.mode==='pick'?'pick'+g.options.findIndex(o=>c.keep.includes(o.norm)):c.mode||(conflict?'defer':'keep'))?'selected':'')+'>'+h(label)+'</option>').join('')+'</select></label>'+
  (c.mode==='edit'?'<label>Correction<input data-edit="'+h(g.key)+'" value="'+h(c.value)+'"></label>':'')+'</article>';
 }).join('');
}
function preferences(){
 return '<h1>Career preferences</h1><p>All fields are optional. Leave unknown details blank.</p><article class="grid">'+libraryPrefs.map(k=>'<label>'+h(k.replace(/[A-Z]/g,x=>' '+x.toLowerCase()))+'<input maxlength="500" data-pref="'+k+'" value="'+h(db.preferences[k])+'"></label>').join('')+'</article>';
}
function finalReview(){
 const result=masterResult(db);
 return '<h1>Final review</h1><p>'+result.facts.length+' included · '+result.pending.length+' deferred. Only confirm facts you have verified.</p>'+
 (result.pending.length?'<article class="warn">Excluded · '+h(result.pending.join(', '))+'</article>':'')+
 '<article>'+result.facts.map(f=>'<p><b>'+h(f.label)+'</b> · '+h(f.value)+'<br><small>'+h(f.sources.map(x=>x.version).join(', '))+'</small></p>').join('')+
 Object.entries(db.preferences).map(([k,x])=>'<p>'+h(k)+' · '+h(x)+'</p>').join('')+'</article>'+button('Confirm master profile','confirm','','primary');
}
function render(){
 $('nav').innerHTML=steps.map((x,i)=>button((i+1)+' '+x,'go',i)).join('');
 $('nav').children[step].setAttribute('aria-current','true');
 main.innerHTML=[welcome,imports,library,review,master,preferences,finalReview][step]()+
 '<footer class="row">'+(step?button('Back','go',step-1):'')+button('Save draft','save')+button('Reload saved','reload')+'<span class="grow"></span>'+(step<6?button('Next','go',step+1,'primary'):'')+'</footer>';
 tasks();status();
 if($('#drop')){
  $('#drop').ondragover=e=>e.preventDefault();
  $('#drop').ondrop=e=>{e.preventDefault();safe(()=>enqueue([...e.dataTransfer.files]));};
 }
}
function changed(version){
 if(version){version.confirmed=false;record().updated=now();}
 if(Object.keys(db.choices).length)notice('Evidence changed. Recheck your master decisions.');
 db.master=null;db.choices={};dirty=true;status();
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
     facts=documentFacts(parseDocument(text,format),text);
     for(const f of facts)if(['linkedin','github','portfolio','links','demo','repository'].includes(f.field)&&!/^https:\/\/[a-z0-9.-]+(?:[/?#][^\s]*)?$/i.test(f.value)){
      f.value='';f.confidence='Unsafe link omitted';
     }
    }catch(e){
     if(/password/i.test(e.message))throw Error('Password protected. Supply an unlocked copy.');
     if(/No usable text/.test(e.message))throw Error('Empty, scanned or too long. Transcribe scans or use up to 60,000 characters.');
     throw Error('Unreadable or unsupported document. Check format, headings and parsing limits.');
    }
    if(t.cancelled)throw Error('Cancelled');
    const suggestions=classifyDocument(text,db.aliases);
    const v={id:t.id,filename:t.filename,format,size:t.size,hash,text,facts,created:now(),confirmed:false,
     suggestions,domains:suggestions.map(x=>x.name),original:t.vault};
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
     r.versions.push(v);r.active=v.id;r.updated=now();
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
 if(d.fact!==undefined||el.id==='domains'){
  const v=currentVersion(record());
  if(el.id==='domains'){v.domains=splitList(el.value);v.locked=true;}
  else Object.assign(v.facts[+d.fact],{value:el.value,corrected:true});
  changed(v);
 }else if(d.pref){
  if(el.value)db.preferences[d.pref]=el.value;else delete db.preferences[d.pref];
  dirty=true;db.master=null;status();
 }else if(d.edit){db.choices[d.edit].value=el.value;dirty=true;db.master=null;status();}
});
document.addEventListener('change',e=>safe(async()=>{
 const el=e.target,key=el.dataset.group;
 if(processing||busy)return;
 if(key){
  const mode=el.value,g=masterGroups(db).find(x=>x.key===key);
  db.choices[key]=mode.startsWith('pick')?{mode:'pick',keep:[g.options[+mode.slice(4)].norm]}:{mode,value:''};
  db.master=null;dirty=true;render();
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
 if(act==='go'){
  if(+id===6)masterResult(db);
  if(dirty)await save();
  step=+id;
  if(step===3&&!record())focusId=db.records[0]?.id;
 }else if(act==='review'){focusId=id;step=3;}
 else if(act==='reload'){if(!dirty||confirm('Discard unsaved changes?')){step=0;await openDb();}return;}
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
  db.removed.push(...r.versions.map(x=>x.id));db.records=db.records.filter(x=>x!==r);changed();
  try{await save({consent:'DELETE'});}catch(e){db=before;throw e;}
 }else if(act==='classify'){
  const aliases=$('#aliases').value;
  const suggestions=classifyDocument(v.text,aliases);
  db.aliases=aliases;v.suggestions=suggestions;if(!v.locked)v.domains=suggestions.map(x=>x.name);changed(v);
 }else if(act==='accept'){
  if(!v.facts.some(f=>f.value.trim()))throw Error('Enter at least one fact.');
  if(!confirm('Have you checked the extracted facts and assigned domains for this version?'))return;
  changed(v);v.confirmed=true;await save();step=2;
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
 }else if(act==='activate'){r.active=id;r.updated=now();changed();await save();}
 else if(act==='download'){
  const x=r.versions.find(x=>x.id===id);
  const raw=await rpc('download',{version:id,hash:x.hash});
  download(x.filename,new Blob([Uint8Array.from(atob(raw),c=>c.charCodeAt(0))]));return;
 }else if(act==='confirm'){
  if(!masterResult(db).facts.length)throw Error('Confirm a résumé or add verified facts first.');
  if(!confirm('Confirm the displayed master profile, excluding unresolved values?'))return;
  await save({confirm:true});step=2;
 }
 render();window.scrollTo(0,0);
}));
window.onbeforeunload=e=>{if(dirty||processing){e.preventDefault();e.returnValue=true;}};
safe(openDb);
