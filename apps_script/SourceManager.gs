// Every provider supplies a URL builder, list extractor and field reader.
// Only the validated slug and local numeric cursor can vary on list requests.
const JR_HOSTS = {
  'job-boards.greenhouse.io':'gh','boards.greenhouse.io':'gh','jobs.ashbyhq.com':'as',
  'jobs.lever.co':'lv','careers.smartrecruiters.com':'sr','apply.workable.com':'wk'
};
const JR_PERSONAL = 'https://freehire.me/api/v1/agent/jobs/search';

function jrSource(url){
  url=jrText(url);
  const match=url.match(/^https:\/\/([a-z0-9.-]+)\/([a-z0-9_][a-z0-9_.-]{0,119})\/?$/i);
  const type=url===JR_PERSONAL?'fh':match && JR_HOSTS[match[1].toLowerCase()];
  if(typeof type!=='string'||!type||match && match[2].includes('..'))throw Error('Unsupported or invalid board');
  const slug=type==='fh'?'IN':match[2];
  const provider=jrAdapter(type);
  return {type,slug,key:type+':'+slug,kind:provider.name,gh:type==='gh',
    career:type==='fh'?JR_PERSONAL:'https://'+(type==='gh'?'job-boards.greenhouse.io':match[1].toLowerCase())+'/'+slug,
    url:provider.url(slug,0)};
}
function jrAdapter(type){
  return {gh:jrGreenhouse,as:jrAshby,lv:jrLever,sr:jrSmart,wk:jrWorkable,fh:jrFreeHire}[type]();
}
function jrPage(s,body,offset){
  const a=jrAdapter(s.type), rows=body && a.list(body);
  if(!Array.isArray(rows))throw Error('Schema');
  const total=a.total?a.total(body):null;
  if(total!=null && (!Number.isSafeInteger(total)||total<0))throw Error('Schema');
  if(s.type==='sr'&&total!=null&&offset+rows.length>total)throw Error('Page drift');
  if(a.paged && total!=null && !rows.length && offset<total)throw Error('Incomplete page');
  const more=a.paged && (total!=null?offset+rows.length<total:rows.length>=100);
  return {rows,total,next:more?offset+rows.length:0};
}
