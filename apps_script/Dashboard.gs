function jrStyle(s,widths,frozen) {
  widths.forEach((v,i)=>s.setColumnWidth(i+1,v));
  s.setTabColor('#167466').setHiddenGridlines(true).setFrozenRows(frozen);
  s.getRange(1,1,s.getMaxRows(),widths.length).setFontFamily('Arial').setFontSize(10).setFontColor(JR.ink).setVerticalAlignment('middle');
}
function jrBar(s,r,arr) {
  s.getRange(r,1,1,arr.length).setValues([arr]).setBackground(JR.color).setFontColor('white').setFontWeight('bold');
  s.setRowHeight(r,35);
}
function jrLayout(s,index) {
  jrStyle(s,[164,170,310,96,210,145,138,255,254,158,105,140,80],4);
  s.getRange('A1:C1').merge().setValue(index?'ALL MATCHES   /   CURRENT BOARDS':'TODAY   /   JOB RADAR').setFontSize(14).setFontWeight('bold').setBackground(JR.top);
  s.getRange('D1:H1').merge().setBackground(JR.top).setFontWeight('bold');
  s.getRange('A2:C2').merge().setValue('Waiting for the first scan…').setFontWeight('bold').setBackground(JR.paper);
  s.getRange('D2:H2').merge().setBackground(JR.paper);
  s.getRange('A3:C3').merge().setValue(index?'Undated roles are included here. First seen is the discovery date.':'Dates use India time. Last published can include a repost. See All matches for undated roles.').setFontSize(9);
  s.getRange('D3:H3').merge().setValue('Open the job to apply yourself. These results refresh automatically. Save personal notes on a separate tab.').setFontSize(9);
  s.setRowHeight(1,46).setRowHeight(2,32).setRowHeight(3,29);
  jrBar(s,4,['Domain','Company','Job title','Apply','Location','Published · IST','Date basis','Eligibility checks','Matching skills','First seen · IST','Platform','Feed status','Internal ID']);
  s.hideColumns(13);
}
function jrSettings(s) {
  jrStyle(s,[204,425,510],1);
  jrBar(s,1,['PROFILE','Edit the light green cells','How the agent uses these values']);
  s.getRange('A2:C2').setValues([['Schedule','Off','Start or pause the trigger from the Job Radar menu.']]);
  s.getRange('A3:C8').setNumberFormat('@').setValues(JR.fields).setWrap(true);
  s.getRange('B3:B8').setBackground('#e5f5e9');
  s.setRowHeights(2,7,54).setRowHeight(3,105).setRowHeight(4,70);
  jrBar(s,10,['Enabled','Domain','Job title keywords · comma-separated']);
  const rows=JR.domains.map(([title,words])=>[true,title,words]);
  s.getRange('A11:A25').insertCheckboxes();
  s.getRange(11,1,rows.length,3).setValues(rows);
  s.getRange('B11:C25').setBackground('#e5f5e9').setWrap(true);
  s.setRowHeights(11,15,82);
  s.getRange('A27:C29').setValues([
    ['Adjust your results','Job Radar → Refresh now','One group per job. First matching domain wins. Uncheck to hide that group. You can add groups through row 25.'],
    ['When dates are missing','All matches → Date basis','An update timestamp alone is never treated as a posting date. Unverified jobs stay out of Today.'],
    ['Review before applying','A skill count is not an ATS score.','Eligibility notes are keyword hints. Check the actual posting for batch, start date and location restrictions.']
  ]).setWrap(true);
  s.setRowHeights(27,3,57);
}
function jrSources(s) {
  jrStyle(s,[78,215,380,235,175,180],1);
  jrBar(s,1,['On','Company','Public board URL','Latest result','Last success · IST','Details pending']);
  const rows=JR.gh.map(x=>[true,x[0],'https://job-boards.greenhouse.io/'+x[1]])
    .concat(JR.ash.map(x=>[true,x[0],'https://jobs.ashbyhq.com/'+x[1]]));
  s.getRange(2,1,JR.maxBoards,1).insertCheckboxes();
  s.getRange(2,1,rows.length,3).setValues(rows);
  s.getRange(2,2,JR.maxBoards,2).setBackground('#e5f5e9');
  s.getRange(2,4,JR.maxBoards,3).setWrap(true);
  s.setRowHeights(2,JR.maxBoards,41);
  s.getRange('C1').setNote('Rows 2–61. Paste the employer’s Greenhouse, Ashby, Lever, Workable or SmartRecruiters board URL and check On. Custom domains are unsupported.');
  s.getRange('F1').setNote('Greenhouse sometimes supplies the original posting date only in job details. Detail checks share a runtime budget. Unavailable dates remain unverified.');
  s.getRange('A63:F63').merge().setValue('The script only fetches public listings for enabled boards. See Radar health for stale sources. Add extra boards in Radar registry.').setWrap(true);
  s.setRowHeight(63,50);
}

function jrLine(j,cache,settings) {
  const values=[j.domain,j.company,j.title,'Open ↗',j.where||(j.remote?'Remote':'Check posting'),
    j.published?jrStamp(j.published):j.calendar||'—',j.published||j.calendar?(j.dateBasis||(j.gh?'First published':'Last published')):'Unverified',
    j.reason,j.skills,jrStamp(j.first),j.platform||(j.gh?'Greenhouse':'Ashby'),(j.stale?'Cached · check link':'Listed')+(j.stage?' · '+j.stage:'')];
  return values.map(jrSafe).concat(cache?JSON.stringify(j):'',jrEnrich(j,settings).map(jrSafe));
}
function jrWrite(s,rows,cache,summary,now,settings) {
  const filter=s.getFilter();
  if(filter)filter.remove();
  const n=rows.length,old=Math.max(0,s.getLastRow()-4);
  if(n+4>s.getMaxRows())s.insertRowsAfter(s.getMaxRows(),n+4-s.getMaxRows());
  s.getRange('D1').setValue(jrStamp(now,'EEE, dd MMM yyyy')+'   ·   India time   /   '+n+' roles');
  s.getRange('A2').setValue('Refreshed '+jrStamp(now)+' IST    ·    '+summary).setBackground(JR.paper);
  const counts=new Map();
  rows.forEach(j=>counts.set(j.domain,(counts.get(j.domain)||0)+1));
  const nums=Array.from(counts).map(x=>x.join(' ')).join('   ·   ');
  s.getRange('D2').setValue(jrSafe(nums||'Check Sources for errors or adjust your Profile.')).setWrap(true);
  s.setRowHeight(2,nums.length>120?54:34);
  if(n) {
    const r=s.getRange(5,1,n,22);
    r.setNumberFormat('@').setValues(rows.map(j=>jrLine(j,cache,settings))).setFontSize(10).setFontFamily('Arial')
      .setVerticalAlignment('middle').setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
    r.setBackgrounds(rows.map((j,i)=>Array.from({length:22},(_,k)=>{
      if(k===0)return JR.colors[j.order%JR.colors.length];
      if(k===17 && jrResolve(j,settings).mail)return '#dcf4e6';
      if(k===11 && j.stale)return '#ffdfc9';
      if(k===6 && !j.published)return '#faefd5';
      return i%2?'#f2f6f5':'#ffffff';
    })));
    s.getRange(5,1,n,1).setFontWeight('bold');
    s.getRange(5,4,n,1).setRichTextValues(rows.map(j=>[SpreadsheetApp.newRichTextValue()
      .setText('Open ↗').setLinkUrl(j.link).build()]));
    s.setRowHeightsForced(5,n,82);
    s.getRange(4,1,n+1,22).createFilter();
  }
  if(old>n)s.getRange(n+5,1,old-n,22).clearContent().setBackground('#ffffff');
  if(!n){
    s.getRange('A5').setValue(cache?'No matches yet':'No dated hits yet').setFontWeight('bold');
    s.getRange('B5').setValue(cache?'Check your Profile':'See All matches');
    s.getRange('C5').setValue('Check Sources for coverage and scan errors.').setWrap(true);
    s.setRowHeight(5,56);
  }
}
function jrSummary(book,result,now){
  const app=book.getSheetByName('Applications'),dash=book.getSheetByName('Overview'),log=book.getSheetByName('Scan log');
  if(!app||!dash||!log)throw new Error('Run setupRadar first to install V2.');
  const stages=new Map(),counts=new Map();
  let due=0;
  if(app.getLastRow()>1)app.getRange(2,1,app.getLastRow()-1,6).getDisplayValues().forEach(r=>{
    if(r[2])stages.set(jrContactKey(r[2]),r[4]||'Saved');
    if(/^\d{4}-\d\d-\d\d$/.test(r[5])&&r[5]<=jrStamp(now,'yyyy-MM-dd')&&!/^(Offer|Rejected|Skipped)$/.test(r[4]))due++;
  });
  let fh=0,emails=0;
  for(const j of result.rows){
    j.stage=[j.link,j.apply,...(j.alternates||[]).map(a=>a.link)].map(url=>stages.get(jrContactKey(url))).find(Boolean)||'';
    if(j.platform==='FreeHire')fh++;
    if(j.contact&&j.contact.mail)emails++;
    const row=counts.get(j.domain)||[jrSafe(j.domain),0,0,0];
    row[1]+=Number(!j.stale&&jrDay(j,now));row[2]++;row[3]+=Number(!!(j.contact&&j.contact.mail));counts.set(j.domain,row);
  }
  dash.getRange('A1:D25').clearContent();
  jrBar(dash,1,['DAILY JOB RADAR · IST','Today','All matches','Listing emails']);
  // Stay inside the existing Overview area, even with many enabled profile domains.
  const groups=[...counts.values()];
  if(groups.length>16){
    const rest=groups.splice(15);
    groups.push(['Other domains',...[1,2,3].map(i=>rest.reduce((total,r)=>total+r[i],0))]);
  }
  const data=[['All domains',result.today.length,result.rows.length,emails],...groups];
  dash.getRange(2,1,data.length,4).setValues(data);
  dash.getRange('A19:B23').setValues([['Last scan · IST',jrStamp(now)],['Source issues',result.errors],['FreeHire rows retained',fh],['Tracked links',stages.size],['Follow-ups due',due]]);
  dash.getRange('A19:B23').setBackground(JR.paper);
  log.appendRow([jrStamp(now),result.good,result.errors,result.today.length,result.rows.length,fh,emails]);
  if(log.getLastRow()>501)log.deleteRows(2,log.getLastRow()-501);
}
function trackJob(){
  const book=jrBook(),s=book.getActiveSheet(),r=s.getActiveRange(),app=book.getSheetByName('Applications');
  if(!['Today','All matches'].includes(s.getName())||!r||r.getNumRows()!==1||r.getRow()<5)throw new Error('Select a job row in Today or All matches.');
  const lock=LockService.getDocumentLock();
  if(!lock.tryLock(1000))throw new Error('Refresh running. Reselect the job when it finishes.');
  try{
    const row=s.getRange(r.getRow(),2,1,3),values=row.getDisplayValues()[0],rich=row.getRichTextValues()[0][2],url=jrLink(rich&&rich.getLinkUrl());
    if(!url)throw new Error('Select a job with an application link.');
    const n=app.getLastRow()-1;
    let i=n?app.getRange(2,3,n,1).getDisplayValues().findIndex(x=>jrContactKey(x[0])===jrContactKey(url)):-1;
    if(i===-1){
      app.appendRow([jrSafe(values[0]),jrSafe(values[1]),url,jrStamp(Date.now()),'Saved','','']);i=n;
    }
    book.setActiveSheet(app);app.getRange(i+2,5).activate();
  }finally{SpreadsheetApp.flush();lock.releaseLock();}
}
