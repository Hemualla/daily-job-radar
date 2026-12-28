const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const pilot=read('../deployment/pilot/Code.gs');
const html=vm.runInNewContext(pilot+';radarDialogSource_()');
const bundle=html.split('<script>')[1].split('</script>')[0];
const boundary=bundle.indexOf(read('../onboarding/wizard.js').slice(0,100));
if(boundary<0)throw Error('Wizard changed. Inspect embedded modules.');
const base=bundle.slice(0,boundary)
 // Keep the heading and row structure when Word uses table cells as columns.
 .replace("if(pieces.length)lines.push(pieces.join(''));",`if(pieces.length){
     const text=pieces.join('').trim();
     const cell=p.parentElement;
     if(cell?.localName==='tc'&&cell.previousElementSibling?.localName==='tc'&&lines.length&&
        !headingOf(lines.at(-1))&&!headingOf(text)&&lines.at(-1).length+text.length<3800)
       lines[lines.length-1]+=' | '+text;
     else lines.push(text);
    }`)
 // Exclude spanning page furniture from the gutter test, retain its text.
 .replace("const cut=cuts.find", "const body=items.filter(t=>t.w<width*.55);\n   const cut=cuts.find")
 .replace("c=>items.filter(t=>t.x<c&&t.x+t.w>c)", "c=>body.filter(t=>t.x<c&&t.x+t.w>c)")
 .replace("for(const group of cut?[items.filter(t=>t.x<cut),items.filter(t=>t.x>=cut)]", "for(const group of cut?[items.filter(t=>!body.includes(t)),body.filter(t=>t.x<cut),body.filter(t=>t.x>=cut)]")

 .replace("const v=String(value||'').trim().slice(0,1800);","const v=String(value||'').trim();")
 .replace("(r.summary+' '+line).slice(0,1800)","r.summary+' '+line")
 .replace("if(doc.querySelector('parsererror'))",`if(doc.getElementsByTagName('*').length>30000)throw Error('Too many XML nodes.');
   for(const node of doc.getElementsByTagName('*')){
    let depth=0;
    for(let n=node;n;n=n.parentNode)if(++depth>64)throw Error('Deep XML.');
   }
   if(doc.querySelector('parsererror'))`);
if(!base.includes('Deep XML')||base.includes('slice(0,1800)'))throw Error('Inspect parser bounds');
const shared=read('model.js')+'\n'+read('analysis.js');
const script=[base,shared,read('views.js'),read('ui.js')].join('\n');
new vm.Script(script);
const page=read('page.html').replace('/*APP*/',()=>script.replace(/<\/script/gi,'<\\/script'));
const code=pilot.replace(".addItem('Open or resume onboarding'",".addItem('Résumé library','openLibrary')\n  .addItem('Open or resume onboarding'")+
 '\n'+shared+'\n'+read('store.gs')+'\nfunction libraryPage_(){return [\n'+page.match(/[\s\S]{1,16000}/gu).map(x=>JSON.stringify(x)).join(',\n')+'\n].join("");}\n';
new vm.Script(code);
if(/\b(?:ScriptApp|UrlFetchApp|MailApp|GmailApp|DriveApp|startRadar|setupRadar)\b/.test(code))throw Error('Unexpected service');
const target=path.join(__dirname,'../deployment/multi/Code.gs');
if(process.argv.includes('--check')){
 if(fs.readFileSync(target,'utf8')!==code)throw Error('Rebuild multi pilot');
}else fs.writeFileSync(target,code);
