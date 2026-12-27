// First list page only, aggregate counters. Each successful append is its own cursor.
function runRadarPilot(){
  return jrLocked(()=>{
    const book=SpreadsheetApp.getActiveSpreadsheet(),props=PropertiesService.getDocumentProperties();
    if(props.getProperty('JR_INSTALL')||props.getProperty('P2_READY'))throw Error('Use a separate blank test spreadsheet.');
    const now=Date.now(),boards=jrPilotBoards();
    let id=props.getProperty('P2_PILOT');
    let sheet=id&&book.getSheets().find(s=>String(s.getSheetId())===id);
    if(id&&!sheet)throw Error('Restore the original pilot tab');
    if(!id){
      if(book.getSheets().some(s=>s.getLastRow()>0))throw Error('Use an empty test spreadsheet.');
      sheet=book.insertSheet('Pilot '+now);
      jrBar(sheet,1,['Employer','Board','Jobs','India','India tech','India intern','Publication fields','Fetch ms','Bytes',
        'HTTP','Issue','Calls','Run ms through fetch and parse','Started IST','Run ms through first flush']);
      props.setProperty('P2_PILOT',String(sheet.getSheetId()));
      SpreadsheetApp.flush();
    }
    const start=sheet.getLastRow()-1;
    if(start===boards.length)return 'Pilot complete';
    if(start<0||start>boards.length||start&&sheet.getRange(2,2,start,1).getValues().some(([key],i)=>key!==boards[i].key))
      throw Error('Check pilot row order');
    const budget=jrReserve(props,now,false);
    if(!budget)return 'Estimated budget exhausted';
    try{
      for(const s of boards.slice(start)){
        if(!jrCanRun(budget))break;
        const until=Number(props.getProperty('P2_WAIT_'+s.type));
        if(until>Date.now())return 'Provider cooldown';
        const before=budget.calls,time=Date.now();
        let response,issue='',code='',values=['','','','',''];
        try{
          response=jrGet(s.url,s,budget);
          code=response.code;
          const page=jrPage(s,jrParse(response.text),0);
          const jobs=page.rows.map(r=>jrRaw(r,s)).filter(Boolean),c=jrEvidenceCounts(jobs);
          values=[jobs.length,c.india,c.tech,c.intern,c.dates];
          if(page.next)issue='Partial list';
        }catch(e){
          if(e.message==='Budget')break;
          issue=e.failure?e.failure.health:'Fetch or schema error';
          if(e.failure){
            code=Number(e.failure.error.slice(5));
            if([401,403,429].includes(code)||e.failure.retryAfter)
              props.setProperty('P2_WAIT_'+s.type,String(e.failure.next));
          }
        }
        sheet.appendRow([jrSafe(s.company),s.key,...values,response?response.ms:Date.now()-time,response?response.bytes:'',
          code,issue,budget.calls-before,Date.now()-now,jrStamp(now)]);
        SpreadsheetApp.flush();
        sheet.getRange(sheet.getLastRow(),15).setValue(Date.now()-now);
      }
      return sheet.getLastRow()-1+' of '+boards.length;
    }finally{budget.settle();}
  });
}
