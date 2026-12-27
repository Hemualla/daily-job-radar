const test = require('node:test'), assert = require('node:assert/strict');
const vm = require('node:vm'), fs = require('node:fs');
for (const [code,body,expected] of [[200, JSON.stringify({jobs:Array(5).fill({company_name:'Demo',title:'=Example'})}), 'Read'],
  [200,'{"jobs":[]}', 'No titles'], [503,'','HTTP failure'], [200,'bad','Fetch or parse failed']]) {
  test('one shot '+expected, () => {
    let rows, attempts=0, name;
    const props=new Map(), sheet={appendRow(){},getRange(){return {setValues(r){rows=r},setValue(){}}}};
    const book={insertSheet(n){name=n;return sheet},getSheetByName(n){assert.equal(n,name);return sheet}};
    const ctx=vm.createContext({
      SpreadsheetApp:{getActiveSpreadsheet:()=>book,flush(){}},
      PropertiesService:{getUserProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v),deleteProperty:k=>props.delete(k)})},
      ScriptApp:{newTrigger(fn){assert.equal(fn,'phaseOneTick');return {timeBased(){return this},after(n){assert.equal(n,60000);return this},create(){return {getUniqueId:()=>'abc'}}}}},
      UrlFetchApp:{fetch(){attempts++;return {getResponseCode:()=>code,getContent:()=>body,getContentText:()=>body}}}
    });
    vm.runInContext(fs.readFileSync(__dirname+'/Probe.gs','utf8'),ctx);
    ctx.schedulePhaseOne();
    ctx.phaseOneTick({triggerUid:'abc'});
    ctx.phaseOneTick({triggerUid:'abc'});
    assert.equal(attempts,1);
    assert.equal(rows[0][1],expected);
    if(expected==='Read'){assert.equal(rows.length,3);assert.equal(rows[0][7],"'=Example");}
  });
}
