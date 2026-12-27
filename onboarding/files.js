async function unpack(bytes,format,limit){
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
 const reader=stream.getReader(),pieces=[];
 let size=0;
 while(true){
  const {value,done}=await reader.read();
  if(done)break;
  size+=value.length;
  if(size>limit){await reader.cancel();throw Error('Expanded document too large.');}
  pieces.push(value);
 }
 return new Uint8Array(await new Blob(pieces).arrayBuffer());
}
function utf8(bytes){return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
async function readWord(bytes){
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const u16=i=>data.getUint16(i,true),u32=i=>data.getUint32(i,true);
 let end=bytes.length-22;
 while(end>=0&&end>bytes.length-65600&&u32(end)!==0x06054b50)end--;
 if(end<0||u32(end)!==0x06054b50||u16(end+10)>500)throw Error('Invalid DOCX directory.');
 const xml=new Map();
 for(let i=0,pos=u32(end+16);i<u16(end+10);i++){
  if(u32(pos)!==0x02014b50||u16(pos+8)&1)throw Error('Unsupported or encrypted DOCX.');
  const name=utf8(bytes.subarray(pos+46,pos+46+u16(pos+28)));
  if(/^word\/(document\.xml|_rels\/document\.xml\.rels|(?:header|footer)\d+\.xml)$/.test(name)){
   if(xml.size>=8||xml.has(name))throw Error('Too many document parts.');
   const offset=u32(pos+42),size=u32(pos+20),method=u16(pos+10);
   if(u32(offset)!==0x04034b50||![0,8].includes(method)||u32(pos+24)>2000000)throw Error('Unsupported DOCX entry.');
   const start=offset+30+u16(offset+26)+u16(offset+28);
   const part=bytes.subarray(start,start+size);
   const body=method===8?await unpack(part,'deflate-raw',2000000):part;
   const text=utf8(body);
   if(body.length!==u32(pos+24)||/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(text))throw Error('Unsafe or corrupt XML.');
   const doc=new DOMParser().parseFromString(text,'application/xml');
   if(doc.querySelector('parsererror'))throw Error('Malformed Word document.');
   xml.set(name,doc);
  }
  pos+=46+u16(pos+28)+u16(pos+30)+u16(pos+32);
 }
 if(xml.get('word/document.xml')?.documentElement.localName!=='document')throw Error('Missing Word document.');
 const links=new Map(),lines=[];
 for(const rel of xml.get('word/_rels/document.xml.rels')?.getElementsByTagNameNS('*','Relationship')||[]){
  const url=rel.getAttribute('Target')||'';
  if(/^https:\/\//i.test(url))links.set(rel.getAttribute('Id'),url);
 }
 for(const [name,doc] of [...xml.entries()].sort(([a],[b])=>Number(b.includes('header'))-Number(a.includes('header')))){
  for(const p of doc.getElementsByTagNameNS('*','p')){
   const pieces=[];
   for(const node of p.getElementsByTagNameNS('*','*')){
    if(node.localName==='t')pieces.push(node.textContent);
    if(['tab','br'].includes(node.localName))pieces.push(' ');
    if(node.localName==='hyperlink'&&links.has(node.getAttribute('r:id')))pieces.push(' '+links.get(node.getAttribute('r:id'))+' ');
   }
   if(pieces.length)lines.push(pieces.join(''));
  }
 }
 return lines.join('\n');
}
async function pdfModule(data){
 const source=await unpack(Uint8Array.from(atob(data),c=>c.charCodeAt(0)),'gzip',2500000);
 return URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
}
async function readPdf(bytes){
 const main=await pdfModule(PDF_MAIN),worker=await pdfModule(PDF_WORKER);
 let task;
 try{
  const pdf=await import(main);
  pdf.GlobalWorkerOptions.workerSrc=worker;
  task=pdf.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useWorkerFetch:false,enableXfa:false,verbosity:0});
  const file=await task.promise;
  if(file.numPages>12)throw Error('Maximum 12 PDF pages.');
  const result=[];
  for(let n=1;n<=file.numPages;n++){
   const page=await file.getPage(n),width=page.view[2]-page.view[0];
   const items=(await page.getTextContent()).items.filter(x=>x.str?.trim()).map(x=>({x:x.transform[4],y:x.transform[5],text:x.str,w:x.width}));
   // Detect a persistent central gutter. Preserve the source order within each line.
   if(items.length>3000||items.reduce((n,t)=>n+t.text.length,0)>60000)throw Error('Too many text fragments.');
   const cuts=[.5,.42,.35,.58,.65].map(f=>f*width);
   const cut=cuts.find(c=>items.filter(t=>t.x<c&&t.x+t.w>c).length===0&&
    items.filter(t=>t.x<c).length>=3&&items.filter(t=>t.x>=c).length>=3&&
    items.some(t=>t.x<c&&items.some(o=>o.x>=c&&Math.abs(t.y-o.y)<3&&o.x-t.x-t.w>25)));
   for(const group of cut?[items.filter(t=>t.x<cut),items.filter(t=>t.x>=cut)]:[items]){
    const rows=[];
    for(const t of group.sort((a,b)=>b.y-a.y)){
     if(!rows.length||Math.abs(rows.at(-1)[0].y-t.y)>3)rows.push([]);
     rows.at(-1).push(t);
    }
    for(const row of rows)result.push(row.sort((a,b)=>a.x-b.x).map(t=>t.text).join(' '));
   }
   for(const link of await page.getAnnotations())if(/^https:\/\//i.test(link.url||''))result.push(link.url);
   page.cleanup();
  }
  return result.join('\n');
 }finally{
  await task?.destroy();URL.revokeObjectURL(main);URL.revokeObjectURL(worker);
 }
}
async function resumeFile(file){
 if(!file||!file.name.includes('.')||file.size===0||file.size>3000000)throw Error('Choose a nonempty file up to 3 MB.');
 const ext=file.name.toLowerCase().split('.').pop(),bytes=new Uint8Array(await file.arrayBuffer());
 const sig=String.fromCharCode(...bytes.subarray(0,5));
 let text;
 if(ext==='pdf'&&sig==='%PDF-')text=await readPdf(bytes);
 else if(ext==='docx'&&sig.startsWith('PK\x03\x04'))text=await readWord(bytes);
 else if(ext==='txt'&&sig!=='%PDF-'&&!sig.startsWith('PK'))text=utf8(bytes);
 else throw Error('Format mismatch. Use PDF, DOCX or UTF-8 TXT.');
 if(!text.trim()||text.includes('\0')||text.length>60000)throw Error('No usable text or too much text. Scans need transcription. Paste up to 60,000 characters.');
 return text;
}
