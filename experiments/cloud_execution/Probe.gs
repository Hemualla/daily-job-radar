/** @OnlyCurrentDoc */
function schedulePhaseOne() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const name = 'Radar run ' + Date.now();
  const sheet = book.insertSheet(name);
  sheet.appendRow(['UTC','Outcome','Fetch attempts','HTTP','Bytes','Elapsed ms','Company','Title']);
  const trigger = ScriptApp.newTrigger('phaseOneTick').timeBased().after(60000).create();
  PropertiesService.getUserProperties().setProperty('P1_' + trigger.getUniqueId(), name);
}

function phaseOneTick(event) {
  const store = PropertiesService.getUserProperties();
  const key = 'P1_' + event.triggerUid;
  const name = store.getProperty(key);
  if (!name) return;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  const start = Date.now();
  let code = 0, bytes = 0, jobs = [], status = 'Fetch or parse failed';
  try {
    const response = UrlFetchApp.fetch('https://boards-api.greenhouse.io/v1/boards/pay2dc/jobs',
      {muteHttpExceptions:true, followRedirects:false});
    code = response.getResponseCode();
    bytes = response.getContent().length;
    if (code === 200) {
      const data = JSON.parse(response.getContentText());
      jobs = data.jobs.filter(j => typeof j.title === 'string' && j.title.trim()).slice(0, 3);
      status = jobs.length ? 'Read' : 'No titles';
    } else status = 'HTTP failure';
  } catch (_) { /* Log only status, never response text. */ }
  const safe = value => "'" + String(value).trim().slice(0,180);
  const rows = (jobs.length ? jobs : [null]).map((job,i) => [
    new Date().toISOString(), status, i ? 0 : 1, code, i ? 0 : bytes, Date.now()-start,
    job ? safe(job.company_name || 'PayPay India (board label)') : '', job ? safe(job.title) : ''
  ]);
  sheet.getRange(2,1,rows.length,8).setValues(rows);
  SpreadsheetApp.flush();
  sheet.getRange('F2').setValue(Date.now()-start);
  store.deleteProperty(key);
}
