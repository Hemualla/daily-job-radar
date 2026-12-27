const JR_TABLES={
  'Radar registry':['On','Employer','Board URL','Priority','Hours','Group','Provenance','Region','Date added'],
  'Radar settings':['Option','Value'],
  'Radar health':['Board','State','Last complete IST','Last failure IST','Failures','Next IST','Cursor','Jobs','India','Intern','Graduate','Tech','Priority','Hours','Last issue','Checkpoint'],
  'Radar jobs':['Posting key','Private normalized record'],
  'Radar runtime':['IST','Mode','Elapsed ms','Requests','Details','Estimated reads','Estimated writes','Pages','Errors','Budget calls','Budget trigger ms']
};
function jrPreflight(book){
  const props=PropertiesService.getDocumentProperties();
  for(const name of Object.keys(JR_TABLES)){
    const sheet=book.getSheetByName(name);
    if(sheet && props.getProperty('P2_'+name)!==String(sheet.getSheetId()))
      throw Error('Reserved tab already exists. Rename it first: '+name);
    if(sheet&&sheet.getLastRow()<1)throw Error('Restore missing headers: '+name);
    if(!sheet && props.getProperty('P2_'+name))throw Error('Restore missing tab: '+name);
  }
}
function jrInstallEngine(book,fresh){
  const props=PropertiesService.getDocumentProperties();
  for(const [name,headers] of Object.entries(JR_TABLES)){
    if(book.getSheetByName(name))continue;
    const sheet=book.insertSheet(name);
    props.setProperty('P2_'+name,String(sheet.getSheetId()));
    jrBar(sheet,1,headers);
    sheet.setFrozenRows(1);
    if(name==='Radar registry'){
      if(sheet.getMaxRows()<1001)sheet.insertRowsAfter(sheet.getMaxRows(),1001-sheet.getMaxRows());
      sheet.getRange(2,1,1000,1).insertCheckboxes();
      sheet.setColumnWidth(3,340);
    }
    if(name==='Radar settings'){
      sheet.getRange(2,1,6,2).setValues([['Group','all'],['Personal FreeHire',false],
        ['Retain closed days',90],['Pages per run',20],['Schedule hours',1],['Retain runtime rows',500]]);
      sheet.getRange('B3').insertCheckboxes();
      sheet.setColumnWidth(1,210);
    }
    if(name==='Radar jobs')sheet.hideSheet();
  }
  if(fresh){
    const tab=book.getSheetByName('Sources');
    const rows=tab.getRange(2,1,JR.maxBoards,3).getValues();
    tab.getRange(2,1,rows.length,1).setValues(rows.map(r=>[!!r[2]&&JR_PILOT.includes(jrSource(r[2]).key)]));
  }
  props.setProperty('P2_READY',book.getId());
  pauseRadar();
}
function jrSettings2(book){
  const [group,personal,days,pages,hours,logs]=book.getSheetByName('Radar settings').getRange('B2:B7').getValues().flat();
  const bounded=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max;
  if(!bounded(days,3650)||!bounded(pages,50)||![1,2,4,6,8,12].includes(hours)||!bounded(logs,5000))
    throw Error('Check Radar settings limits');
  return {group:jrText(group),personal,days,pages,hours,logs};
}
function jrLoadTable(sheet,budget,column,keyOf){
  const data=new Map(),positions=new Map(),end=sheet.getLastRow();
  for(let start=2;start<=end;start+=250){
    if(Date.now()>=budget.until)throw Error('Storage read budget exceeded. Check archived volume.');
    const block=sheet.getRange(start,column,Math.min(250,end-start+1),1).getValues();
    budget.reads++;
    block.forEach(([raw],i)=>{
      if(!raw)throw Error('Empty storage row. Restore a private backup.');
      const value=JSON.parse(raw),key=keyOf(value);
      if(!key||positions.has(key))throw Error('Corrupt storage. Restore a private backup.');
      positions.set(key,start+i);
      data.set(key,value);
    });
  }
  return {sheet,data,positions,end,budget};
}
function jrWriteBatch(table,entries,encode){
  const rows=[];
  for(const [key,item] of entries){
    let row=table.positions.get(key);
    if(!row){row=++table.end;table.positions.set(key,row);}
    const cells=encode(item);
    if(cells.some(v=>typeof v==='string'&&v.length>45000))throw Error('Cell size limit');
    rows.push({row,cells});
  }
  rows.sort((a,b)=>a.row-b.row);
  const sheet=table.sheet;
  if(table.end>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),table.end-sheet.getMaxRows());
  for(let i=0;i<rows.length;){
    const start=rows[i].row,block=[];
    while(i<rows.length && rows[i].row===start+block.length && block.length<150)block.push(rows[i++].cells);
    sheet.getRange(start,1,block.length,block[0].length).setValues(block);
    table.budget.writes++;
  }
}
function jrHealthRow(cp){
  const time=v=>v?jrStamp(v):'', e=cp.evidence||{};
  return [jrSafe(cp.key),cp.health,time(cp.success),time(cp.failed),cp.failures||0,time(cp.next),
    cp.offset||0,cp.count||0,e.india??'',e.intern??'',e.graduate??'',e.tech??'',cp.priority||'',cp.hours||'',
    jrSafe(cp.error),JSON.stringify(cp)];
}
function jrCommit(jobs,health,dirty,cp){
  // Flush order matters. An interrupted health write replays the same cycle.
  jrWriteBatch(jobs,dirty,j=>[jrSafe(j.key),JSON.stringify(j)]);
  SpreadsheetApp.flush();
  jrWriteBatch(health,[[cp.key,cp]],jrHealthRow);
  SpreadsheetApp.flush();
  health.data.set(cp.key,cp);
}
function jrArchive(table,days,now){
  // Compact engine-owned records only. Keep identity and lifecycle evidence.
  const dirty=new Map();
  for(const j of table.data.values()){
    const oldSearch=j.platform==='FreeHire'&&now-j.seen>604800000;
    const closed=j.status!=='active'&&now-Math.max(j.changed||0,j.seen||0)>=days*86400000;
    if(j.archived||!(oldSearch||closed))continue;
    j.description=j.excerpt=j.postingContact=null;
    j.archived=true;
    dirty.set(j.key,j);
    if(dirty.size===150)break;
  }
  jrWriteBatch(table,dirty,j=>[jrSafe(j.key),JSON.stringify(j)]);
}
function jrReadRegistry(book,options,budget){
  const primary=book.getSheetByName('Sources').getRange(2,1,JR.maxBoards,3).getValues();
  const sh=book.getSheetByName('Radar registry');
  const n=Math.min(1000,sh.getLastRow()-1);
  const extra=n>0?sh.getRange(2,1,n,9).getValues():[];
  if(extra.some(r=>r[2]&&!r[8])){
    const dates=extra.flatMap((r,i)=>r[2]&&!r[8]?['I'+(i+2)]:[]);
    sh.getRangeList(dates).setValue(jrStamp(Date.now()));
    budget.writes++;
  }
  budget.reads+=2;
  return jrRegistry(primary,extra,options.group,options.personal);
}
