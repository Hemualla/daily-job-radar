const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
function pdf(file,expected){
 const bytes=fs.readFileSync(path.join(__dirname,'vendor',file+'.gz'));
 if(crypto.createHash('sha256').update(zlib.gunzipSync(bytes)).digest('hex')!==expected)throw Error('Unexpected PDF.js module');
 return JSON.stringify(bytes.toString('base64'));
}
const libs='const PDF_MAIN='+pdf('pdf.min.mjs','27fc2a057a00f92a4334ad06e17dbd7259912954e9fb7f76400bcca5fd190a9c')+
 ',PDF_WORKER='+pdf('pdf.worker.min.mjs','1baa1844c89c80a5b2797c916e75ab29254be46d8e9cb53cb6364d7aad84be36')+';';
const script=libs+'\n'+['../apps_script/Knowledge.gs','../apps_script/Periods.gs','../apps_script/ProfileModel.gs','files.js','parser.js','wizard.js'].map(read).join('\n');
new (require('node:vm').Script)(script);
const html=read('wizard.html').replace('/*BUNDLE*/',()=>script.replace(/<\/script/gi,'<\\/script'));
module.exports='\nfunction radarDialogSource_(){return [\n'+html.match(/[\s\S]{1,16000}/gu).map(s=>JSON.stringify(s)).join(',\n')+'\n].join("");}\n';
module.exports+='\n/* PDF.js 4.10.38 · Copyright 2024 Mozilla Foundation\n'+read('vendor/PDFJS-LICENSE').trimEnd()+'\n*/\n';
