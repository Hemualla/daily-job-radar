// Public board IDs confirmed in Phase 1B. Preserve Ashby and Lever case.
const JR_PILOT=['gh:enterpret','gh:karya','gh:formaaiinc3','lv:Wayground',
  'gh:sigmoid','gh:addepar1','as:sarvam','as:Meraki-Labs','lv:acceldata','lv:neuron7',
  'gh:pay2dc','gh:doordashindia','gh:inmobi','gh:gleanwork','gh:singlestore',
  'as:aiprise','as:ema','as:bolna','as:oscilar','as:bidgely-inc'];

function jrPilotBoards(){
  const names=new Map([...JR.gh,...JR.ash,['Neuron 7','neuron7'],['Wayground','Wayground'],['Acceldata','acceldata']]
    .map(([name,id])=>[id,name]));
  return JR_PILOT.map(key=>{
    const [type,id]=key.split(':');
    const host=Object.keys(JR_HOSTS).find(h=>JR_HOSTS[h]===type);
    return Object.assign(jrSource('https://'+host+'/'+id),{company:names.get(id)});
  });
}
function jrRegistry(rows,extra,group,personal){
  const names=new Set(),boards=new Set(),sources=[],issues=[];
  rows.concat(extra).forEach(([on,name,url,level,hours,tag,origin,region],i)=>{
    if(!name&&!url&&!on)return;
    const custom=i>=rows.length;
    const label=custom?'Registry '+(i-rows.length+2):'Sources '+(i+2);
    try{
      const s=jrSource(url),n=jrNorm(name).trim();
      if(!n||jrText(name).length>140)throw Error('Invalid company');
      if(boards.has(s.key)||names.has(n))throw Error('Duplicate company or board');
      const rank=JR_PILOT.indexOf(s.key);
      const priority=custom&&level?jrText(level):rank<0?'C':rank<4?'A':'B';
      if(!/^[A-D]$/.test(priority))throw Error('Invalid priority');
      const interval=custom&&hours?Number(hours):({A:1,B:4,C:12,D:24})[priority];
      if(!Number.isInteger(interval)||interval<1||interval>720)throw Error('Invalid interval');
      const groups=[rank>=0?'pilot':'other',custom?jrText(tag):'sources'];
      const enabled=on===true&&(group==='all'||groups.includes(group))&&(s.type!=='fh'||personal===true);
      if(enabled){boards.add(s.key);names.add(n);}
      sources.push(Object.assign(s,{company:jrText(name),priority,hours:interval,enabled,
        origin:custom?jrText(origin)||'Manual':'Sources',region:custom?jrText(region):'',index:i,label}));
    }catch(e){
      issues.push({index:i,label,error:e.message,health:/Unsupported/.test(e.message)?'Unsupported':'Invalid configuration'});
    }
  });
  return {sources,issues};
}
// Import only reviewed records with an allowed contribution source.
function jrCareerRow(record){
  const s=jrSource(record.careers_url);
  const type={greenhouse:'gh',lever:'lv',ashby:'as',smartrecruiters:'sr',workable:'wk'}[record.ats];
  if(type!==s.type||record.board!==s.slug||!jrNorm(record.name).trim()||jrText(record.name).length>140||
     (record.region||'us')!=='us'||!['ats-directory','community','web-index'].includes(record.source))
    throw Error('Check platform, board, name, region and contribution rights.');
  return [false,jrSafe(record.name),s.career,'D',24,'selected',
    'Career Ops e2c8bee · '+record.source+' · CC BY 4.0 · see docs/LICENSING.md','us',jrStamp(Date.now())];
}
function importRadarBoard(){
  const ui=SpreadsheetApp.getUi();
  const response=ui.prompt('Paste one reviewed Career Ops board JSON record',ui.ButtonSet.OK_CANCEL);
  if(response.getSelectedButton()!==ui.Button.OK)return;
  const row=jrCareerRow(jrParse(response.getResponseText()));
  return jrLocked(()=>{
    const book=jrReady(),sheet=book.getSheetByName('Radar registry');
    const rows=sheet.getRange(2,1,1000,9).getValues();
    const existing=book.getSheetByName('Sources').getRange(2,1,JR.maxBoards,3).getValues().concat(rows);
    if(existing.some(r=>jrNorm(r[1])===jrNorm(row[1])||jrSameBoard(r[2],row[2])))throw Error('Duplicate board or employer');
    const index=rows.findIndex(r=>!r.some(Boolean));
    if(index<0)throw Error('Registry full');
    const dest=sheet.getRange(index+2,1,1,9);
    if(dest.getFormulas()[0].some(Boolean))throw Error('Move formulas from empty row');
    dest.setValues([row]);
  });
}
function jrSameBoard(a,b){
  try{return jrSource(a).key===jrSource(b).key;}catch(e){return false;}
}
