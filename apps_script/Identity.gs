function jrContactKey(url){
  const m=jrText(url).match(/^https:\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?(#.*)?$/i);
  if(!m)return jrText(url);
  const host=m[1].toLowerCase().replace(/^boards\.greenhouse\.io$/,'job-boards.greenhouse.io');
  const query=(m[3]||'').split('&').filter(q=>q&&!(/^source=/i.test(q)&&/(?:^|\.)(?:greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com)$/.test(host))&&!/^(?:utm_[^=]*|gh_src|ref|referral|referrer|fbclid|gclid|lever-source)=/i.test(q)).sort();
  const hash=/^#(?:utm_|ref=|source=|apply$)/i.test(m[4]||'')?'':m[4]||'';
  return 'https://'+host+m[2].replace(/\/+$/,'')+(query.length?'?'+query.join('&'):'')+hash;
}
function jrEvidence(j){
  return [j.company,j.title,j.where].map(jrNorm).join('|');
}
function jrNative(j){
  if(j.platform!=='FreeHire')return j.key;
  const type={greenhouse:'gh',ashby:'as',lever:'lv',smartrecruiters:'sr',workable:'wk'}[j.provider];
  const parts=(j.external||'').split(':');
  return type&&parts.length===2&&parts.every(Boolean)?type+':'+parts.join('|'):j.key;
}
function jrUnique(rows){
  const exact=new Map(),similar=new Map(),out=[];
  const ordered=rows.slice().sort((a,b)=>Number(a.platform==='FreeHire')-Number(b.platform==='FreeHire')||
    Number(!!a.stale)-Number(!!b.stale));
  for(const row of ordered){
    const j=Object.assign({},row,{alternates:[],duplicate:'unique'});
    const native=jrNative(j),keys=[native&&'n:'+native,j.requisition&&'r:'+jrNorm(j.company)+'|'+j.requisition,
      ...[j.listing,j.apply,j.link].filter(Boolean).map(x=>'u:'+jrContactKey(x))].filter(Boolean);
    const group=jrEvidence(j),other=similar.get(group);
    let winner=keys.map(k=>exact.get(k)).find(Boolean);
    if(winner&&j.requisition&&winner.requisition&&winner.requisition!==j.requisition&&jrNative(winner)!==native){
      winner.duplicate=j.duplicate='review';
      winner=null;
    }
    if(winner&&winner.source===j.source&&j.key&&winner.key!==j.key&&
       !(j.requisition&&j.requisition===winner.requisition)){
      winner.duplicate=j.duplicate='review';
      winner=null;
    }
    if(!winner && other && other.duplicate!=='review' && j.where && j.platform==='FreeHire' && other.platform!=='FreeHire'
        && !j.external && !(other.requisition && j.requisition && other.requisition!==j.requisition)){
      const same=j.descriptionFingerprint && j.descriptionFingerprint===other.descriptionFingerprint;
      if((same && (j.description||'').length>=120)||
          (!j.key&&!other.key&&j.description&&j.description===other.description))winner=other;
    }
    if(winner){
      for(const key of keys)if(!exact.has(key))exact.set(key,winner);
      winner.alsoListed=true;
      winner.duplicate='canonical';
      winner.alternates.push({source:j.source,key:j.key,link:j.link});
      continue;
    }
    if(other){other.duplicate=j.duplicate='review';}
    else similar.set(group,j);
    for(const key of keys)exact.set(key,j);
    out.push(j);
  }
  return out;
}
