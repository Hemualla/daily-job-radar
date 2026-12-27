function jrText(v){return v==null?'':String(v).trim();}
function jrSafe(v){
  const s=jrText(v).replace(/\u0000/g,'').slice(0,6500);
  return /^[\s\uFEFF]*[=+@-]/.test(s)?"'"+s:s;
}
function jrPlain(v){
  return jrText(v).slice(0,100000).replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>')
    .replace(/&nbsp;|&#160;/g,' ').replace(/<[^>]{0,2000}>/g,' ').replace(/\s+/g,' ').trim();
}
function jrNorm(v){
  return ' '+jrText(v).toLowerCase().replace(/c\+\+/g,'cpp').replace(/c#/g,'csharp')
    .replace(/\bbangalore\b/g,'bengaluru').replace(/\bfullstack\b/g,'full stack').replace(/\bback-end\b/g,'backend')
    .replace(/\bfront-end\b/g,'frontend').replace(/\bnode\.?js\b/g,'node js').replace(/\bpostgresql\b/g,'postgres')
    .replace(/\bengineering\b/g,'engineer').replace(/\bdevelopment\b|\bdevelopers?\b/g,'develop')
    .replace(/\binternships?\b/g,'intern').replace(/\bdata scien(?:ce|tists?)\b/g,'data science')
    .replace(/\bdev ops\b/g,'devops').replace(/\banalytics engineering\b/g,'analytics engineer')
    .replace(/[^a-z0-9]+/g,' ').trim()+' ';
}
function jrList(v) {
  return Array.from(new Set(jrText(v).split(/[,;\n]/).map(jrText).filter(x=>jrNorm(x).trim())));
}
function jrProfile(values,domains) {
  const words=v=>jrList(v).map(jrNorm);
  const groups=domains.filter(r=>jrText(r[1]) && words(r[2]).length)
    .map(r=>({enabled:r[0]===true,title:jrText(r[1]),keys:words(r[2])}));
  if(!groups.some(g=>g.enabled)) throw new Error('Enable at least one domain and add keywords in Profile.');
  return {locations:words(values[0]),skills:jrList(values[1]).map(s=>[s,jrNorm(s)]),exclude:words(values[2]),
    year:jrText(values[3]),years:jrText(values[4]),genericRemote:/^(yes|true)$/i.test(jrText(values[5])),groups:groups};
}
function jrStamp(ms,format) {
  return Utilities.formatDate(new Date(ms),JR.zone,format||'yyyy-MM-dd HH:mm');
}
function jrReadCache(sheet) {
  const map=new Map(),n=sheet.getLastRow()-4;
  if(n>0)sheet.getRange(5,13,n,1).getValues().forEach(row=>{
    try {const j=JSON.parse(row[0]);if(j.key && j.source)map.set(j.key,j);} catch(e){/* Missing cache rows are rebuilt from the feed. */}
  });
  return map;
}
// Inputs here are restricted to URLs constructed from validated board slugs and numeric job IDs.
