function openLibrary(){
 const html=HtmlService.createHtmlOutput(libraryPage_()).setWidth(920).setHeight(660);
 SpreadsheetApp.getUi().showModalDialog(html,'Job Radar · Résumé library');
}
function libraryAssert_(ok){if(!ok)throw Error('Invalid library data. Check fields, file size and links.');}
function validId_(x){return typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);}
function libraryValidate_(db){
 libraryAssert_(db?.schema===2&&Array.isArray(db.records)&&Array.isArray(db.manual)&&Array.isArray(db.checkpoints));
 const ids=new Set(),hashes=new Set();
 const allowed=(o,keys)=>libraryAssert_(Object.keys(o).every(k=>keys.includes(k)));
 allowed(db,Object.keys(libraryBlank()));
 function id(x){libraryAssert_(validId_(x)&&!ids.has(x));ids.add(x);}
 function str(x,n=60000){libraryAssert_(typeof x==='string'&&!x.includes('\0')&&x.length<=n);}
 function fact(f){
  str(f.field,100);str(f.value);
  if(['linkedin','github','portfolio','links','demo','repository'].includes(f.field)&&f.value)
   libraryAssert_(/^https:\/\/[a-z0-9.-]+(?:[/?#][^\s]*)?$/i.test(f.value));
 }
 str(db.aliases,4000);
 for(const x of db.removed)id(x);
 for(const r of db.records){
  allowed(r,['id','name','active','versions','archived','updated']);
  str(r.updated,50);libraryAssert_(typeof r.archived==='boolean');
  id(r.id);str(r.name,250);libraryAssert_(r.name.trim()&&currentVersion(r));
  for(const v of r.versions){
   allowed(v,['id','filename','format','size','hash','text','facts','created','confirmed','suggestions','domains','original','locked']);
   str(v.created,50);libraryAssert_(typeof v.original==='boolean');
   id(v.id);str(v.filename,300);str(v.text);
   libraryAssert_(Number.isInteger(v.size)&&v.size>=0&&v.size<=3000000&&typeof v.confirmed==='boolean');
   if(v.format!=='Legacy'){
    libraryAssert_(/^[a-f0-9]{64}$/.test(v.hash)&&!hashes.has(v.hash)&&['PDF','DOCX','TXT'].includes(v.format));
    hashes.add(v.hash);
   }
   for(const f of v.facts){fact(f);str(f.section,60);str(f.evidence);libraryAssert_(Number.isInteger(f.index));}
   for(const x of v.domains)str(x,100);
   libraryAssert_(Array.isArray(v.suggestions));
   for(const x of v.suggestions){
    str(x.name,100);str(x.confidence,40);libraryAssert_(Number.isFinite(x.score)&&Array.isArray(x.evidence));
    for(const e of x.evidence){str(e.term,200);libraryAssert_(Number.isInteger(e.line));}
   }
  }
 }
 if(db.review){
  allowed(db.review,['selected','required']);
  libraryAssert_(Array.isArray(db.review.selected)&&db.review.selected.every(validId_)&&
   Array.isArray(db.review.required)&&db.review.required.every(k=>libraryPrefs.includes(k)));
 }
 db.manual.forEach(fact);
 for(const [k,v] of Object.entries(db.preferences)){libraryAssert_(libraryPrefs.includes(k));str(v,500);}
 for(const task of db.checkpoints){
  allowed(task,['id','filename','size','hash','replace','vault']);
  id(task.id);str(task.filename,300);libraryAssert_(Number.isInteger(task.size)&&task.size>0&&task.size<=3000000);
 }
 for(const choice of Object.values(db.choices)){
  libraryAssert_(['defer','keep','reject','pick','edit'].includes(choice.mode));
  if(choice.mode==='edit')str(choice.value);
  if(choice.mode==='pick')libraryAssert_(Array.isArray(choice.keep)&&choice.keep.length);
 }
}
function libraryHash_(data){
 return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,data).map(n=>('0'+(n&255).toString(16)).slice(-2)).join('');
}
function libraryLoad_(create=true){
 const store=radarStore_(create),key='RADAR_LIBRARY_V2';
 const ptr=JSON.parse(store.props.getProperty(key)||'null');
 let db=libraryBlank();
 if(ptr){
  libraryAssert_(ptr.book===store.book.getId()&&ptr.tab===store.sheet.getSheetId());
  const range=store.sheet.getRange(2,ptr.col,ptr.count,1);
  const raw=range.getValues().map(([s])=>s.slice(5)).join('');
  libraryAssert_(libraryHash_(raw)===ptr.hash);
  db=JSON.parse(raw);
 }
 return {store,key,ptr,db};
}
function libraryWrite_(ctx,db){
 const {store,ptr,key}=ctx;
 db.revision=ctx.db.revision+1;
 const text=JSON.stringify(db);
 if(text.length>3000000)throw Error('Library capacity reached. Export before removing records.');
 const col=ptr?.col===5?6:5;
 const values=text.match(/[\s\S]{1,20000}/gu).map(x=>['~JR2:'+x]);
 const range=store.sheet.getRange(2,col,values.length,1);
 // Reject unrelated content and clear any remnants of an interrupted staging write.
 const staging=store.sheet.getRange(2,col,150,1);
 libraryAssert_(staging.getValues().every(([v])=>!v||String(v).startsWith('~JR2:'))&&
  staging.getFormulas().every(([formula])=>!formula));
 staging.clearContent();
 range.setValues(values);
 SpreadsheetApp.flush();
 libraryAssert_(range.getValues().map(([v])=>v.slice(5)).join('')===text);
 store.props.setProperty(key,JSON.stringify({book:store.book.getId(),tab:store.sheet.getSheetId(),col,count:values.length,hash:libraryHash_(text)}));
 if(ptr)store.sheet.getRange(2,ptr.col,ptr.count,1).clearContent();
 return db.revision;
}
function libraryLegacy_(store){
 const s=store.state;
 if(!s||!s.active&&!s.previous&&!s.draft)return null;
 return {state:s,active:radarRead_(store,s.active),previous:radarRead_(store,s.previous),draft:radarRead_(store,s.draft)};
}
function legacyImport_(ctx,legacy){
 const db=JSON.parse(JSON.stringify(ctx.db));
 const now=new Date().toISOString(),id=()=>Utilities.getUuid().replace(/-/g,'');
 const prior=legacy.previous,active=legacy.active;
 const make=entry=>{
  const p=entry.profile;
  return {id:id(),format:'Legacy',filename:'Original unavailable',size:0,hash:'',text:'',created:now,
   facts:documentFacts(p),suggestions:[],domains:p.domains.filter(d=>d.enabled).map(d=>d.name),confirmed:false,original:false};
 };
 for(const [name,versions] of [['Previous profile',[prior,active]],['Previous draft',[legacy.draft]]]){
  const list=versions.filter(Boolean).map(make);
  if(list.length)db.records.push({id:id(),name,active:list[list.length-1].id,versions:list,archived:false,updated:now});
 }
 const profile=(active||legacy.draft||prior).profile;
 for(const [k,p] of Object.entries(profile.preferences))if(p.value)db.preferences[k]=p.value;
 db.migration={revision:legacy.state.revision,backupHash:libraryHash_(JSON.stringify(legacy))};
 return db;
}
// No Drive IDs from client input. Only app-created files tagged for this installation.
function driveCheck_(file,book,version){
 const permissions=file.permissions||[];
 libraryAssert_(file.ownedByMe&&!file.shared&&!file.trashed&&permissions.length===1&&permissions[0].type==='user'&&permissions[0].role==='owner'
  &&file.appProperties?.library===book&&file.appProperties?.version===version);
 return file;
}
function libraryDrive_(store,action,args){
 const {version,hash}=args;
 libraryAssert_(validId_(version)&&/^[a-f0-9]{64}$/.test(hash));
 const book=libraryHash_(store.book.getId());
 const fields='id,ownedByMe,shared,trashed,permissions(type,role),appProperties,sha256Checksum';
 const q="trashed=false and appProperties has { key='library' and value='"+book+"' } and appProperties has { key='version' and value='"+version+"' }";
 const list=Drive.Files.list({q,fields:'nextPageToken,files('+fields+')'});
 libraryAssert_(!list.nextPageToken&&list.files.length<=1);
 let file=list.files[0];
 if(action==='trash'&&!file)return true;
 if(action==='upload'){
  libraryAssert_(typeof args.data==='string'&&args.data.length<=4000000&&libraryHash_(Utilities.base64Decode(args.data))===hash);
 }
 if(action==='upload'&&!file){
  const bytes=Utilities.base64Decode(args.data);
  libraryAssert_(bytes.length>0&&bytes.length<=3000000&&libraryHash_(bytes)===hash);
  const mime={PDF:'application/pdf',DOCX:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',TXT:'text/plain'}[args.format];
  libraryAssert_(mime&&(args.format==='TXT'||args.format==='PDF'&&args.data.startsWith('JVBERi0')||args.format==='DOCX'&&args.data.startsWith('UEsDB')));
  // Omitting parents creates a private My Drive root file, never a shared folder.
  file=Drive.Files.create({name:'Radar-'+version+'.'+args.format.toLowerCase(),appProperties:{library:book,version}},
   Utilities.newBlob(bytes,mime),{fields});
 }
 driveCheck_(file,book,version);
 libraryAssert_(file.sha256Checksum===hash);
 if(action==='download'){
  const bytes=Drive.Files.get(file.id,{alt:'media'}).getBytes();
  libraryAssert_(libraryHash_(bytes)===hash);
  return Utilities.base64Encode(bytes);
 }
 if(action==='trash')Drive.Files.update({trashed:true},file.id,null,{fields:'trashed'});
 return true;
}
function libraryRequest(action,args={}){
 const lock=LockService.getDocumentLock();
 if(!lock.tryLock(3000))throw Error('Library busy. Retry in a moment.');
 try{
  const ctx=libraryLoad_(action!=='open'),{store,db}=ctx;
  if(action==='open')return {db,base:!!store.props.getProperty('JR31_BASE'),backup:!!store.props.getProperty('JR31_LAST'),drive:typeof Drive!=='undefined',legacy:libraryLegacy_(store)?.state||null};
  if(args.revision!==db.revision)throw Error('Another window saved changes. Reopen before editing.');
  if(['reanalyze','undoAnalysis','attach','verify'].includes(action))return reviewUpgrade_(ctx,action,args);
  if(action==='migrate'){
   const legacy=libraryLegacy_(store);
   libraryAssert_(legacy&&args.consent==='MIGRATE'&&!db.migration&&!db.records.length&&legacy.state.revision===args.legacy);
   // v1 is never mutated. Publish snapshot and converted records in one pointer switch.
   const next=legacyImport_(ctx,legacy);
   libraryValidate_(next);
   return libraryWrite_(ctx,next);
  }
  if(action==='backup')return libraryLegacy_(store);
  if(action==='save'||action==='restore'){
   const next=args.db;
   if(action==='restore'){
    libraryAssert_(!db.records.length&&!db.removed.length&&!db.migration&&args.consent==='RESTORE');
    next.review=null;next.migration=null;next.choices={};next.master=null;next.checkpoints=[];
    for(const r of next.records)for(const v of r.versions){v.original=false;v.confirmed=false;}
   }else{
    next.migration=db.migration;
    libraryAssert_(db.removed.every(id=>next.removed.includes(id)));
    for(const r of db.records){
     const updated=next.records.find(x=>x.id===r.id);
     if(!updated)continue;
     for(const v of r.versions){
      const after=updated.versions.find(x=>x.id===v.id);
      libraryAssert_(after&&['hash','text','size','created','filename','original','format'].every(k=>v[k]===after[k]));
     }
    }
   }
   libraryValidate_(next);
   if(ctx.ptr&&!db.review&&next.review)snapshotSave_(ctx,true);
   const remaining=new Set(next.records.flatMap(r=>r.versions.map(v=>v.id)));
   const removed=db.records.flatMap(r=>r.versions).filter(v=>!remaining.has(v.id));
   if(removed.length){
    libraryAssert_(args.consent==='DELETE'&&removed.every(v=>next.removed.includes(v.id)));
    for(const v of removed)if(v.original)libraryDrive_(store,'trash',{version:v.id,hash:v.hash});
   }
   if(args.confirm){
    libraryAssert_(args.consent==='CONFIRM'&&next.review);
    const result=masterResult(next);
    libraryAssert_(result.facts.length&&chosenVersions(next).length);
    const used=new Set(result.facts.flatMap(f=>f.sources.map(s=>s.version)));
    libraryAssert_(chosenVersions(next).some(v=>used.has(v.id)));
    next.master={...result,reviewed:chosenVersions(next).map(v=>v.id).filter(id=>used.has(id)),confirmedAt:new Date().toISOString()};
   }else next.master=null;
   return libraryWrite_(ctx,next);
  }
  if(action==='upload'||action==='download'||action==='trash'){
   const v=db.records.flatMap(r=>r.versions).find(v=>v.id===args.version);
   libraryAssert_(action==='download'?v?.original&&v.hash===args.hash:!v&&db.checkpoints.some(t=>t.id===args.version));
   return libraryDrive_(store,action,args);
  }
  throw Error('Invalid action.');
 }catch(e){
  if(/^(Another window|Library capacity|Invalid library|Use a separate|Use a new blank|Profile storage|Enter the corrected)/.test(e.message))throw e;
  throw Error('Check private storage, access and available space. Reopen to verify the last save.');
 }finally{lock.releaseLock();}
}

// Preserve the first pre-upgrade snapshot until explicit removal. Later analyses
// alternate separate recovery columns. Nothing runs during a read-only open.
function snapshotKey_(first){return first?'JR31_BASE':'JR31_LAST';}
function snapshotRead_(ctx,first){
 const {store}=ctx;
 const p=JSON.parse(store.props.getProperty(snapshotKey_(first))||'null');
 libraryAssert_(p&&p.tab===store.sheet.getSheetId()&&p.book===store.book.getId()&&[7,8,9].includes(p.col));
 const raw=store.sheet.getRange(2,p.col,p.count,1).getValues().map(([v])=>v.slice(6)).join('');
 libraryAssert_(libraryHash_(raw)===p.hash);
 return JSON.parse(raw);
}
function snapshotSave_(ctx,first){
 const {store,db}=ctx,key=snapshotKey_(first);
 const old=JSON.parse(store.props.getProperty(key)||'null');
 if(old&&first){snapshotRead_(ctx,true);return;}
 const col=first?7:old?.col===8?9:8;
 const raw=JSON.stringify(db);
 const rows=raw.match(/[\s\S]{1,20000}/gu).map(x=>['~JR31:'+x]);
 const area=store.sheet.getRange(2,col,150,1);
 libraryAssert_(area.getValues().every(([v])=>!v||String(v).startsWith('~JR31:'))&&area.getFormulas().every(([f])=>!f));
 area.clearContent();
 const range=store.sheet.getRange(2,col,rows.length,1);
 range.setValues(rows);SpreadsheetApp.flush();
 libraryAssert_(range.getValues().map(([v])=>v.slice(6)).join('')===raw);
 store.props.setProperty(key,JSON.stringify({book:store.book.getId(),tab:store.sheet.getSheetId(),col,count:rows.length,hash:libraryHash_(raw)}));
 snapshotRead_(ctx,first);
}
function reviewUpgrade_(ctx,action,args){
 const {db,store}=ctx;
 const next=JSON.parse(JSON.stringify(db));
 if(action==='verify'){
  const v=db.records.flatMap(r=>r.versions).find(x=>x.id===args.version);
  libraryAssert_(v?.original);
  return libraryDrive_(store,'verify',{version:v.id,hash:v.hash});
 }
 if(action==='undoAnalysis'){
  libraryAssert_(args.consent==='RESTORE');
  const prior=snapshotRead_(ctx,args.first===true);
  // Don't orphan originals, resurrect deletions or silently lose new versions.
  const refs=d=>JSON.stringify(d.records.map(r=>[r.id,...r.versions.map(v=>[v.id,v.hash,v.original])]));
  libraryAssert_(refs(prior)===refs(db)&&!db.checkpoints.length);
  libraryValidate_(prior);
  return libraryWrite_(ctx,prior);
 }
 if(action==='attach'){
  const v=next.records.flatMap(r=>r.versions).find(x=>x.id===args.version);
  libraryAssert_(v&&!v.original&&v.hash&&v.hash===args.hash&&args.consent==='ATTACH');
  libraryDrive_(store,'upload',{version:v.id,format:v.format,hash:v.hash,data:args.data});
  v.original=true;
 }else{
  libraryAssert_(args.consent==='REANALYZE'&&Array.isArray(args.ids));
  if(!applyAnalysis(next,args.ids))return db.revision;
  snapshotSave_(ctx,true);snapshotSave_(ctx,false);
 }
 libraryValidate_(next);
 return libraryWrite_(ctx,next);
}
