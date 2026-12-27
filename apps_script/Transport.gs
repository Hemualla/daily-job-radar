function jrFailure(code,headers,now,attempt){
  const retry=jrText((headers||{})['Retry-After']||(headers||{})['retry-after']);
  const delay=retry?(/^\d+$/.test(retry)?Number(retry)*1000:Date.parse(retry)-now):0;
  const permanent=code>=400&&code<500&&![408,429].includes(code);
  const health=code===429?'Rate limited':permanent?'Invalid configuration':'Temporarily unavailable';
  const backoff=permanent?86400000:Math.min(21600000,60000*Math.pow(2,Math.min(9,attempt)))+Math.floor(Math.random()*30000);
  return {health,retryAfter:delay>0,next:now+Math.max(backoff,Number.isFinite(delay)?delay:0),error:code?'HTTP '+code:'Network failure'};
}
function jrGet(url,s,budget,etag,detail){
  if(!jrCanRun(budget)||detail&&budget.details>=budget.detailLimit)throw Error('Budget');
  const wait=(budget.last[s.type]||0)+1000-Date.now();
  if(wait>0&&typeof Utilities!=='undefined'&&typeof Utilities.sleep==='function')Utilities.sleep(wait);
  if(!jrCanRun(budget))throw Error('Budget');
  const headers={Accept:'application/json','User-Agent':'DailyJobRadar/2.2 personal research'};
  if(etag)headers['If-None-Match']=etag;
  budget.calls++;
  if(detail)budget.details++;
  budget.last[s.type]=Date.now();
  const start=Date.now();
  let response;
  try{
    response=UrlFetchApp.fetchAll([{url,headers,method:'get',followRedirects:false,muteHttpExceptions:true}])[0];
  }catch(e){throw Error('Network failure');}
  const code=response.getResponseCode(), h=response.getHeaders?response.getHeaders():{};
  const ms=Date.now()-start;
  if(code===304&&etag)return {unchanged:true,code,ms,bytes:0,etag};
  if(code!==200){
    const error=Error('HTTP '+code);
    error.failure=jrFailure(code,h,Date.now(),s.failures||0);
    throw error;
  }
  const text=response.getContentText();
  if(!text.trim())throw Error('Empty response');
  const bytes=response.getContent?response.getContent().length:text.length;
  if(bytes>12000000)throw Error('Payload limit');
  return {code,ms,bytes,text,etag:jrText(h.ETag||h.Etag||h.etag).slice(0,300)};
}
function jrParse(text){
  try{return JSON.parse(text);}catch(e){throw Error('Malformed JSON');}
}
function jrCanRun(budget){
  return budget.calls<budget.limit && Date.now()<budget.until && !(budget.stopped&&budget.stopped());
}
function jrBudget(until,limit,details){
  return {until,limit,detailLimit:details,calls:0,details:0,last:{},reads:0,writes:0};
}
