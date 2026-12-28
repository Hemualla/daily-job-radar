const crypto=require('node:crypto'),vm=require('node:vm'),fs=require('node:fs');
module.exports=function fixture(){
 const files=new Map();
 const ctx=require('./sheet_fixture.cjs')({Utilities:{
  getUuid:()=>crypto.randomUUID(),DigestAlgorithm:{SHA_256:'sha256'},
  computeDigest:(alg,data)=>[...crypto.createHash(alg).update(typeof data==='string'?data:Buffer.from(data)).digest()],
  base64Decode:s=>[...Buffer.from(s,'base64')],base64Encode:b=>Buffer.from(b).toString('base64'),
  newBlob:bytes=>bytes,formatDate:()=> '2026-12'
 },Drive:{Files:{
  create(meta,bytes){
   const f={...meta,id:crypto.randomUUID(),ownedByMe:true,shared:false,trashed:false,permissions:[{type:'user',role:'owner'}],
    bytes,sha256Checksum:crypto.createHash('sha256').update(Buffer.from(bytes)).digest('hex')};
   files.set(f.id,f);return f;
  },
  get:id=>({getBytes:()=>files.get(id).bytes}),
  list:({q})=>({files:[...files.values()].filter(f=>!f.trashed&&q.includes(f.appProperties.version))}),
  update:(fields,id)=>Object.assign(files.get(id),fields)
 }}});
 vm.runInNewContext(fs.readFileSync('deployment/multi/Code.gs','utf8'),ctx);
 ctx.files=files;return ctx;
};
if(require.main===module){
 const c=module.exports();
 require('node:readline').createInterface({input:process.stdin}).on('line',s=>{
  try{console.log(JSON.stringify({ok:c.libraryRequest(...JSON.parse(s))}));}
  catch(e){console.log(JSON.stringify({error:e.message}));}
 });
}
