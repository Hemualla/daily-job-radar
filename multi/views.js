function pretty(s){return s.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,x=>x.toUpperCase());}
function sizeLabel(n){return n>=1000000?(n/1000000).toFixed(1)+' MB':n>=1000?(n/1000).toFixed(1)+' KB':n+' B';}
function storage(v){
 if(v.original&&verifiedFiles.has(v.id))return 'Original stored privately in Drive · checked this session';
 if(v.original)return drive?'Private Drive original · verification pending until download':'Storage permission required · original linked';
 return v.hash?'Extracted information stored · keep original on your device':'Original unavailable';
}
function selectionInit(){
 if(db.review)return;
 db.review={selected:db.records.filter(r=>!r.archived).map(r=>r.active),required:[]};
 // Legacy decisions remain available for review, never silently applied to new sources.
}
function summaryBar(){
 const selected=chosenVersions(db),issues=selected.reduce((n,v)=>n+reviewIssues(v).length,0);
 return '<div class="stats">'+[[db.records.length,'Imported'],[selected.length,'Selected'],[issues,'Document checks']].map(([n,l])=>'<div><strong>'+n+'</strong> '+l+'</div>').join('')+'</div>';
}
function compareTable(){
 const rows=comparison(db);
 return '<details><summary>Compare all résumés · '+rows.length+' fields</summary><p>Dots show where a value appears. Shared wording is not verification.</p>'+
 '<div class="matrix" tabindex="0"><table><thead><tr><th>Source detail</th>'+db.records.map(r=>'<th>'+h(r.name)+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(x=>'<tr><th>'+h(pretty(x.section)+' · '+pretty(x.field))+'<br>'+h(x.value)+'</th>'+db.records.map(r=>'<td>'+ (x.ids.includes(r.active)?'●':'–')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';
}
function domainDetails(v){
 return v.suggestions.map(x=>'<details><summary>'+h(x.name)+' '+tag(x.rank||'Previous analysis')+tag(x.confidence)+'</summary>'+
 (x.contradictions||[]).map(s=>'<p class="caution">'+h(s)+'</p>').join('')+
 (x.filename?'<p>The filename also supports this role.</p>':'')+
 x.evidence.map(e=>'<p><b>'+h(e.term)+'</b> · '+h(e.area||'Source')+' · line '+h(e.line)+'<br>'+h(e.excerpt||v.text.split('\n')[e.line-1])+'</p>').join('')+
 '<small>Ranking weight '+h(x.score)+' · role wording and distinct contextual signals, not a probability.</small></details>').join('')||'<p>Insufficient evidence. Choose a domain or leave unresolved.</p>';
}
function selector(v){
 const names=[...new Set([...Object.keys(libraryDomains),...Object.keys(roleTerms),...v.domains])].sort();
 return '<article><h2>Choose your focus</h2><p>The first domain is primary. Select a tag to make it primary.</p><div class="row">'+
 v.domains.map((name,i)=>'<span class="pill">'+button((i?'':'★ ')+name,'primary',i)+'<button data-act="removeDomain" data-id="'+i+'" aria-label="Remove '+h(name)+'">×</button></span>').join('')+'</div>'+
 '<label>Search or add a custom domain<input id="domainSearch" list="terms" maxlength="100" placeholder="Start typing a role"></label><datalist id="terms">'+names.map(x=>'<option value="'+h(x)+'"></option>').join('')+'</datalist>'+
 button('Add domain','addDomain')+' '+button('Use as primary','makePrimary')+
 '<details><summary>Suggestions and supporting text</summary>'+domainDetails(v)+'</details>'+
 '<details><summary>Custom aliases</summary><label>One per line, e.g. Robotics = robot, ROS<textarea id="aliases">'+h(db.aliases)+'</textarea></label>'+button('Refresh suggestions','classify')+'</details></article>';
}
function library(){
 if(!db.records.length)return '<h1>Review résumés</h1><article>There are no résumés yet. '+button('Import files','go',1,'primary')+'</article>';
 const list=db.records.map(r=>{
  const v=currentVersion(r),issues=reviewIssues(v),s=v.suggestions.find(x=>x.rank==='Primary');
  const confidence=v.locked?'Your selection':s?.confidence||(v.suggestions.length?'Re-analyze to update':'Insufficient evidence');
  return '<article class="card"><div class="row"><label class="grow"><input type="checkbox" data-select="'+v.id+'" '+(r.archived?'disabled':db.review.selected.includes(v.id)?'checked':'')+'>'+h(r.name)+'</label>'+
  '<small>'+h(v.format)+' · '+sizeLabel(v.size)+'</small></div><div class="row">'+tag(r.archived?'Archived':db.master?.reviewed?.includes(v.id)||v.confirmed?'Reviewed':'Draft')+tag(confidence)+
  (issues.length?'<span class="caution">'+issues.length+(issues.length===1?' check':' checks')+'</span>':'')+'</div><p><b>'+h(v.domains[0]||'Unresolved')+'</b> '+v.domains.slice(1,3).map(tag).join('')+(v.domains.length>3?tag('+'+(v.domains.length-3)):'')+'</p>'+
  '<div class="row">'+button('Edit','review',r.id)+button('Preview','preview',r.id)+button('Details','details',r.id)+'</div>'+
  '<div id="more'+r.id+'" hidden><p>'+h(storage(v))+'</p>'+issues.map(x=>'<p class="caution">'+h(x)+'</p>').join('')+
  '<p>'+v.domains.map(tag).join('')+'</p>'+domainDetails(v)+'<div class="row">'+button('Rename','rename',r.id)+button(r.archived?'Restore':'Archive','archive',r.id)+button('Delete','delete',r.id,'danger')+'</div></div>'+
  '<pre id="text'+r.id+'" hidden>'+h(v.text||'Text unavailable. Replace this file to analyze it.')+'</pre></article>';
 }).join('');
 return '<h1>Review résumés</h1>'+summaryBar()+
 '<div class="row">'+button('Select all active','all')+button('Clear selection','none')+button('Review selected domains','roles')+button('Re-analyze existing resumes','analyze')+'</div>'+
 '<p class="hint">Only selected versions enter the preview. Check uncertain suggestions before confirming.</p><div id="plan"></div>'+
 '<div class="grid">'+list+'</div>'+compareTable();
}
function analysisPreview(){
 const items=planAnalysis(db);
 $('#plan').innerHTML='<article class="warn"><h2>Review proposed changes</h2><p>Only suggestions and unlocked domains change. Existing facts, edits and confirmed domains stay intact. A backup is verified first. Changes to reviewed evidence require a new master confirmation.</p>'+
 items.map(x=>{
  const r=db.records.find(r=>r.active===x.id),v=currentVersion(r);
  return '<label><input type="checkbox" data-plan="'+x.id+'" '+(x.changed?'checked':'disabled')+'>'+h(r.name)+'</label><p>'+
  (x.missing?'Incomplete text. Re-upload this résumé only.':h((v.domains.join(', ')||'Unresolved')+' → '+(x.domains.join(', ')||'Unresolved'))+
   (x.protectedLabels?' · protected selection':'')+'<br>Suggestions: '+h(x.suggestions.map(s=>s.name).join(', ')||'Insufficient evidence')+(x.changed?'':' · unchanged'))+'</p>';
 }).join('')+button('Apply selected changes','apply','','primary')+' '+button('Cancel','dismiss')+'</article>';
}
function sectionName(g){
 const f=g.options[0].sources[0];
 if(['linkedin','github','links','portfolio','demo','repository'].includes(f.field))return 'Professional links';
 return ({personal:'Personal details',work:'Employment',domains:'Domains'})[f.section]||pretty(f.section);
}
function groupView(g){
 const c=reviewDecision(db,g);
 const old=db.choices[g.key];
 const unresolved=needsReview(g)&&!c.mode;
 const labels=[g.weak?'Uncertain extraction':'',g.timeline?'Overlapping dates':'',g.duplicate?'Repeated field':'',g.options.length>1?'Different values':''].filter(Boolean);
 const values=g.options.map(o=>'<div>'+h(o.value)+' <small>· '+o.sources.length+' source(s)</small></div>').join('');
 return '<details class="fact '+(unresolved?'warn':'')+'"><summary>'+h(pretty(g.label.split(' · ').slice(1).join(' · ')))+' '+h(labels.join(' · '))+' '+tag(c.mode|| (unresolved?'Needs review':'Proposed'))+values+'</summary>'+
 g.options.map(o=>'<p>'+h(o.value)+'<br><small>'+h(o.sources.map(s=>{
  const r=db.records.find(x=>x.active===s.version);return r?r.name+' · v'+(r.versions.findIndex(x=>x.id===s.version)+1):'Manual';
 }).join(', '))+'</small></p>').join('')+
 (old?.mode&&old.signature!==choiceSignature(g)?'<p>Earlier decision · '+h(old.mode)+' '+h(old.value||old.keep?.join(', ')||'')+'. Check the changed sources.</p>':'')+
 '<label>Decision<select data-group="'+h(g.key)+'">'+[['defer','Defer'],['keep','Keep all'],['reject','Exclude'],['edit','Correct manually'],...g.options.map((o,i)=>['pick'+i,'Use '+o.value])].map(([k,label])=>'<option value="'+k+'" '+(k===(c.mode==='pick'?'pick'+g.options.findIndex(o=>c.keep.includes(o.norm)):c.mode||(unresolved?'defer':'keep'))?'selected':'')+'>'+h(label)+'</option>').join('')+'</select></label>'+
 (c.mode==='edit'?'<label>Correction<input data-edit="'+h(g.key)+'" value="'+h(c.value)+'"></label>':'')+'</details>';
}
function emptyReason(){
 return '<article class="warn"><h2>No facts ready to confirm</h2><p>'+db.records.filter(r=>!r.archived&&!r.versions.find(v=>v.id===r.active).confirmed&&!db.master?.reviewed?.includes(r.active)).length+
 ' unreviewed. '+(!db.records.length?'Import a résumé to begin.':!chosenVersions(db).length?'Select at least one active résumé.':'Only unresolved, excluded or missing details remain. Review a field or add a verified detail.')+'</p>'+button('Review résumés','go',2)+'</article>';
}
function master(){
 const groups=masterGroups(db),issues=[],sections=new Map();
 for(const g of groups){
  const name=sectionName(g);
  if(needsReview(g)){issues.push(g);continue;}
  if(!sections.has(name))sections.set(name,[]);
  sections.get(name).push(g);
 }
 const flags=chosenVersions(db).flatMap(v=>reviewIssues(v).map(x=>v.filename+' · '+x));
 const pending=issues.filter(g=>!reviewDecision(db,g).mode||reviewDecision(db,g).mode==='defer');
 return '<h1>Review candidate information</h1><p>Shared details appear once. Expand any value to check its sources and make a decision. Unresolved fields stay out.</p>'+
 (!groups.length?emptyReason():'')+
 '<details open><summary>Problems · '+pending.length+' unresolved fields · '+flags.length+' document checks</summary>'+
 (flags.length?'<details><summary>Check missing or unclear information</summary>'+flags.map(x=>'<p>'+h(x)+'</p>').join('')+'</details>':'')+
 '<div class="issueList" tabindex="0">'+issues.map(groupView).join('')+'</div></details>'+
 [...sections].map(([name,rows])=>'<details><summary>'+h(name)+' · '+rows.length+'</summary>'+rows.map(groupView).join('')+'</details>').join('')+
 button('Add manual fact','manual')+db.manual.map((f,i)=>'<p>'+h(f.field)+' · '+h(f.value)+' '+button('Remove manual fact','removeManual',i)+'</p>').join('');
}
function preferences(){
 const groups={'Roles and employers':libraryPrefs.slice(0,4).concat(['preferredDomains','excludedCompanies','excludedRoles','excludedTechnologies']),
 'Location and availability':['cities','countries','excludedLocations','remote','hybrid','onsite','relocate','joiningDate','internshipAvailability','fullTimeAvailability','noticePeriod','workAuthorization','visaSponsorship'],
 'Education':['graduationBatch','completionDate','certificateAvailable','educationStatus','activeBacklogs','percentage','cgpa']};
 groups['Work and compensation']=libraryPrefs.filter(k=>!Object.values(groups).flat().includes(k));
 const year=masterResult(db).facts.filter(f=>f.label.endsWith('graduationYear'));
 return '<h1>Career preferences</h1><p>All fields are optional. Mark a preference required only if it is a firm constraint.</p>'+
 Object.entries(groups).map(([title,keys],i)=>'<details '+(!i?'open':'')+'><summary>'+title+'</summary><div class="grid">'+keys.map(k=>{
  const value=db.preferences[k]||'';
  let type=/Date$|Availability$|certificateAvailable/.test(k)?'date':/^(minimumSalary|minimumStipend|maxExperience|cgpa|percentage|graduationBatch|activeBacklogs)$/.test(k)?'number':'text';
  if(value&&((type==='date'&&!/^\d{4}-\d{2}-\d{2}$/.test(value))||(type==='number'&&!Number.isFinite(+value))))type='text';
  const toggle=['remote','hybrid','onsite','relocate','fullTime','internships','internToFullTime','graduatePrograms','contract','excludeUnknownSalary'].includes(k);
  const attr=' data-pref="'+k+'"';
  const multi=k==='preferredDomains'?'<select multiple size="5" '+attr+'>'+[...new Set([...splitList(value),...chosenVersions(db).flatMap(v=>v.domains),...Object.keys(roleTerms)])].map(x=>'<option '+(splitList(value).includes(x)?'selected':'')+'>'+h(x)+'</option>').join('')+'</select>':'';
  return '<div><label>'+h(pretty(k))+(multi|| (toggle?'<select'+attr+'>'+[...new Set(['','Yes','No','Flexible',value])].map(x=>'<option value="'+h(x)+'" '+(x===value?'selected':'')+'>'+h(x||'No preference')+'</option>').join('')+'</select>':'<input type="'+type+'" maxLength="500" step="any" '+attr+' value="'+h(value)+'">'))+'</label>'+
  (k==='graduationBatch'&&!value&&year.length===1?button('Use '+year[0].value,'year',year[0].value):'')+
  '<label class="hint"><input type="checkbox" data-required="'+k+'" '+(db.review.required.includes(k)?'checked':'')+'>Required</label></div>';
 }).join('')+'</div></details>').join('');
}
function finalReview(){
 const result=masterResult(db),selected=chosenVersions(db);
 const blocked=!selected.length||!result.facts.some(f=>f.sources.some(s=>s.version!=='manual'));
 const concerns=selected.flatMap(v=>reviewIssues(v).map(x=>v.filename+' · '+x));
 const excluded=masterGroups(db).filter(g=>reviewDecision(db,g).mode==='reject');
 return '<h1>Confirm your profile</h1>'+summaryBar()+(blocked?emptyReason():'')+
 '<article>'+selected.map(v=>'<p><b>'+h(v.filename)+'</b> · '+h(v.domains.join(' / ')||'Unresolved')+(domainAccepted(v)?'':' · check included facts below')+'<br><small>'+h(storage(v))+'</small></p>').join('')+'</article>'+
 '<details><summary>Document checks · '+concerns.length+'</summary>'+concerns.map(x=>'<p>'+h(x)+'</p>').join('')+'</details>'+
 '<article><h2>'+result.facts.length+' facts proposed for approval</h2>'+[...new Set(result.facts.map(f=>f.label.split(' · ')[0]))].map(section=>{
  const facts=result.facts.filter(f=>f.label.split(' · ')[0]===section);
  return '<details><summary>'+h(pretty(section))+' · '+facts.length+'</summary>'+facts.map(f=>'<p><b>'+h(pretty(f.label))+'</b> · '+h(f.value)+'</p>').join('')+'</details>';
 }).join('')+'</article>'+
 '<details><summary>Deferred or excluded · '+(result.pending.length+excluded.length)+'</summary>'+h([...result.pending,...excluded.map(g=>g.label)].join(' • '))+'</details>'+
 '<article><h2>Preferences</h2>'+Object.entries(db.preferences).map(([k,x])=>'<p>'+h(pretty(k))+' · '+h(x)+(db.review.required.includes(k)?' (required)':'')+'</p>').join('')+'</article>'+
 '<p>Approve only the listed facts and preferences for selected résumés. Excluded or unresolved values stay out.</p>'+
 '<button class="primary" data-act="confirm" '+(blocked?'disabled':'')+'>Confirm profile and reviewed resumes</button>';
}
