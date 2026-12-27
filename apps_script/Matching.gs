function jrGroup(title,location,remote,p) {
  const t=jrNorm(title),loc=jrNorm(location);
  if((p.excludedLocations||[]).some(w=>loc.includes(w))||p.exclude.some(w=>t.includes(w))) return null;
  const index=p.groups.findIndex(g=>!(g.omit||[]).some(w=>t.includes(w))&&g.keys.some(w=>t.includes(w)));
  if(index<0 || !p.groups[index].enabled)return null;
  const generic=/^(remote|remote only|fully remote|work from home|remote global|global remote|worldwide remote|remote worldwide)$/.test(loc.trim());
  if(p.locations.length && loc.trim() && !p.locations.some(w=>loc.includes(w)) && !(generic && p.genericRemote)) return null;
  if(!loc.trim() && remote && !p.genericRemote && p.locations.length) return null;
  return {domain:p.groups[index].title,order:index};
}
function jrAnalyze(j,p) {
  const group=jrGroup(j.title,j.where,j.remote,p);
  if(!group)return null;
  const lines=jrCleanLines(j.description);
  const desc=lines.join(" ").slice(0,35000);
  const raw=j.title+' '+desc, body=jrNorm(raw);
  const hits=p.skills.filter(t=>jrHasSkill(raw,body,t[0])).map(t=>t[0]);
  const flags=[];
  let priority=1;
  if(/\b(intern(ship)?|campus|graduate|new grad|trainee|fresher|entry.level|apprentice|junior)\b/i.test(j.title)){priority=0;flags.push('Early career');}
  if(!j.where)flags.push('Location unclear');
  if(j.remote||/remote|worldwide|anywhere/i.test(j.where))flags.push('Check remote region');
  const exp=jrExperience(lines.join('\n'),p.years);
  if(exp.note)flags.push(exp.note);
  if(exp.high)priority=2;
  if(exp.hard && p.strict)return null;
  if(j.partial)flags.push('Open for full requirements');
  const cohort=raw.match(/(?:class of|batch(?: of)?|graduat(?:ing|ion|es?)\s*(?:in|year|by|of)?)[\s:–-]*(20\d\d)|\b(20\d\d)\s+(?:batch|graduat(?:es?|ing)|pass ?outs?)\b/i);
  if(p.year){
    for(const sentence of [j.title,...lines].join('\n').split(/[.!?;\n]/)){
      const only=sentence.match(/\b(?:class of|batch(?: of)?|graduating in)\s*(20\d\d)\s+only\b/i)
        ||sentence.match(/\b(20\d\d)\s+(?:graduates|batch|pass ?outs?)\s+only\b/i);
      if(p.strict && only && only[1]!==p.year && !/\bor\b|\bexcept\b|\bnot\b/i.test(sentence)
          && (sentence.match(/\b20\d\d\b/g)||[]).length===1)return null;
    }
    if(cohort){
      const yr=cohort[1]||cohort[2];
      flags.push('Mentions '+yr+' · verify');
      if(yr!==p.year){
        priority=2;
      }
    }else flags.push('Check batch');
  }
  const fit=jrFit(j,p,raw,hits,priority,cohort,exp,group);
  return Object.assign(group,{fit:fit.points,gaps:fit.gaps,requirements:jrRequirements(lines),contact:j.postingContact||jrPostingContact(lines),reason:flags.join('  ·  ')||'Read requirements',skills:hits.join(', ')||'—',score:hits.length,priority:priority});
}
function jrEntry(j,p,old,now) {
  if(j.deadline && j.deadline<=now)return null;
  const a=jrAnalyze(j,p);
  if(!a)return null;
  old=old||{};
  // Only a publication field counts as a publication. Never infer one from updated_at.
  const pub=j.published||(j.gh?old.published:0)||0;
  const end=j.deadline||(old.updated===j.updated?old.deadline:0)||0;
  if(end && end<=now)return null;
  return Object.assign(a,{title:j.title,where:j.where,remote:j.remote,company:j.company,link:j.link,key:j.key,source:j.source,
    platform:j.platform,dateBasis:j.dateBasis,id:j.id,gh:j.gh,published:pub,deadline:end,updated:j.updated,first:old.first||now,
    retry:old.retry||0,success:now,stale:false});
}
function jrSort(a,b){
  return a.order-b.order || a.priority-b.priority || (b.fit||0)-(a.fit||0) || b.score-a.score || b.published-a.published || a.company.localeCompare(b.company)||a.title.localeCompare(b.title);
}
function jrDay(j,now) {
  return !!j.published && j.published<=now && jrStamp(j.published,'yyyy-MM-dd')===jrStamp(now,'yyyy-MM-dd');
}
function jrExperience(text,years){
  if(years===''||!Number.isFinite(+years))return {};
  const rx=/\b(\d{1,2})(?:\s*(?:-|–|to)\s*\d{1,2})?\+?\s*(?:years?|yrs?)\b(?:\s+of)?(?:\s+(?:related|industry|work|relevant|professional|hands.on))?\s+(?:experience|as\s+(?:a|an)\b)/ig;
  let m,checks=[];
  while((m=rx.exec(text))){
    const before=text.slice(Math.max(0,m.index-55),m.index).split(/[,.;!\n]/).pop();
    const after=text.slice(rx.lastIndex,rx.lastIndex+70).split(/[,.;!\n]/)[0];
    const optional=/preferred|desirable|nice to have|bonus|a plus|optional|up to|at most|not required/i.test(before+after);
    const mandatory=/\b(minimum(?: of)?|at least|must have|requires?|required:?)[\s:]*$/i.test(before)||/^\s*(?:is )?required\b/i.test(after);
    checks.push({n:+m[1],optional:optional,mandatory:mandatory});
  }
  const core=checks.filter(x=>!x.optional);
  if(!core.length)return checks.length?{note:'Preferred experience only · check wording'}:{};
  const mandatory=core.filter(x=>x.mandatory);
  const ambiguous=text.split(/[.!?;\n]/).some(line=>/\b(?:or|alternatively|equivalent)\b/i.test(line)&&/\b(?:years?|yrs?)\b/i.test(line));
  const min=mandatory.length&&!ambiguous?Math.max(...mandatory.map(x=>x.n)):Math.min(...core.map(x=>x.n));
  const high=min>+years;
  return {high:high,hard:high&&!ambiguous&&mandatory.length>0&&!/\bor\b.{0,35}(?:equivalent|freshers?|degree)/i.test(text),
    note:(high?'Review experience · ':'Experience mentions ')+min+'y minimum · verify'};
}
const JR_SKILLS='Python, SQL, PySpark, Spark, Airflow, ETL, Kafka, AWS, Azure, GCP, Java, PostgreSQL, Docker, Linux, Git, React, Node.js, PyTorch, Scala, Databricks, Terraform, Kubernetes, Hadoop, dbt, Snowflake, Redshift, BigQuery, Pandas, NumPy, MongoDB, TensorFlow, C++, TypeScript, JavaScript, Go, Tableau, Power BI, Excel, Flask, Django, REST, FastAPI, Redis, Spring Boot, MySQL, MLflow, NLP';
function jrHasSkill(text,norm,skill){
  if(skill.trim().toLowerCase()!=='go')return norm.includes(jrNorm(skill));
  return /\bgolang\b|\bgo (?:language|programming|developer|engineer|modules|runtime)\b/i.test(text)
    || /(?:^|[,;:/|•(]\s*|\b(?:using|with|in|and)\s+)Go(?=\s*(?:$|[,;:/|).]|and\b))/.test(text);
}
function jrSkills(text){
  const norm=jrNorm(text);
  return jrList(JR_SKILLS).filter(x=>jrHasSkill(text,norm,x));
}
function jrFit(j,p,raw,hits,priority,cohort,exp,group){
  const gaps=jrSkills(raw).filter(x=>!p.skills.some(y=>y[1]===jrNorm(x)));
  const share=hits.length/Math.max(1,hits.length+gaps.length);
  const proof=jrNorm((p.projects||{})[group.domain]);
  const overlap=hits.filter(x=>proof.includes(jrNorm(x))).length;
  const points=20+Math.round(30*share)+Math.min(15,overlap*5)+
    (exp.high?0:exp.note||priority===0?15:7)+(cohort&&p.year&&cohort[0].includes(p.year)?10:cohort?0:5)+
    (j.where?5:0)+(priority===0?5:0);
  return {points:priority===2?Math.min(49,points):points,gaps:gaps.slice(0,6).join(', ')};
}
