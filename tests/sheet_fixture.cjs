const assert=require('node:assert/strict');
// In-memory Apps Script services shared by the discovery and pilot tests.
module.exports=function spreadsheet(c){
 const sheets=new Map(),props=new Map(),triggers=[];
 const chain=methods=>new Proxy(methods,{get:(obj,k,self)=>k in obj?obj[k]:()=>self});
 function insertSheet(name){
  const cells=new Map(),id=sheets.size+1;
  const sheet=chain({getSheetId:()=>id,getMaxRows:()=>1000,getMaxColumns:()=>26,getFilter:()=>null,
   getLastRow:()=>Math.max(0,...[...cells.keys()].map(k=>+k.split(':')[0])),
   appendRow:row=>sheet.getRange(sheet.getLastRow()+1,1,1,row.length).setValues([row]),
   getRange:(r,col,h=1,w=1)=>{
    if(typeof r==='string'){
     const [,a,i,b,j]=r.match(/^([A-Z])(\d+)(?::([A-Z])(\d+))?$/);
     col=a.charCodeAt(0)-64;r=+i;
     if(b){h=+j-r+1;w=b.charCodeAt(0)-63-col;}
    }
    const key=(i,j)=>(i+r)+':'+(j+col);
    const getValues=()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>cells.get(key(i,j))??''));
    const range=chain({getValues,getDisplayValues:getValues,getFormulas:()=>getValues().map(row=>row.map(()=>'')),
      clearContent:()=>{for(let i=0;i<h;i++)for(let j=0;j<w;j++)cells.delete(key(i,j));return range;},getDisplayValue:()=>getValues()[0][0],
      setValue:v=>{cells.set(key(0,0),v);return range;},
      setValues:rows=>{
        assert.equal(rows.length,h);
        rows.forEach((row,i)=>{assert.equal(row.length,w);row.forEach((v,j)=>cells.set(key(i,j),v));});
        return range;
      }});
    return range;
   }});
  sheets.set(name,sheet);return sheet;
 }
 const book=chain({getId:()=>'fixture',insertSheet,getSheets:()=>[...sheets.values()],getSheetByName:n=>sheets.get(n)});
 c.SpreadsheetApp={getActiveSpreadsheet:()=>book,flush:()=>{},getUi:()=>chain({}),newDataValidation:()=>chain({}),
   newRichTextValue:()=>chain({}),WrapStrategy:{WRAP:1}};
 c.PropertiesService={getDocumentProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})};
 c.ScriptApp={getProjectTriggers:()=>triggers,newTrigger:handler=>chain({create:()=>triggers.push({getHandlerFunction:()=>handler})}),
   deleteTrigger:t=>triggers.splice(triggers.indexOf(t),1)};
 c.LockService={getDocumentLock:()=>({tryLock:()=>!c.busy,releaseLock:()=>c.released=true})};
 return Object.assign(c,{sheets,props,triggers,book});
};
