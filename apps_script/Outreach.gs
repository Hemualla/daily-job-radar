function jrCleanLines(raw) {
  const text=jrText(raw).slice(0,130000).replace(/&amp;/ig,'&')
    .replace(/&lt;/ig,'<').replace(/&gt;/ig,'>').replace(/&quot;/ig,'"')
    .replace(/&#(?:64|x40);|&commat;/ig,'@').replace(/&#(?:39|x27);|&apos;/ig,"'")
    .replace(/&nbsp;|&#160;/ig,' ').replace(/&bull;|•/ig,'\n')
    .replace(/<a\b[^>]*href\s*=\s*["']mailto:([^"'<>\s?]+)[^>]*>([\s\S]*?)<\/a>/gi,
      (m,mail,label)=>label.toLowerCase().includes(mail.toLowerCase())?label:label+' '+mail)
    .replace(/<\/?(?:br|li|p|h[1-6]|div|tr|ul|ol)\b[^>]*>/gi,'\n')
    .replace(/<([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})>/ig,' ($1) ')
    .replace(/<[^>]{0,1400}>/g,' ');
  return text.split(/[\r\n]+|[.!?]\s+(?=[A-Z])/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
}
function jrEmail(value) {
  const mail=jrText(value).toLowerCase();
  if(!/^[a-z0-9][a-z0-9._%+-]*@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(mail) || mail.includes('..'))return '';
  if(/privacy|accommodat|accessib|disabilit|fraud|scam|whistle|security|legal|no[._-]?reply|donotreply|abuse|ethics|support|helpdesk|compliance|^dpo@|^info@|^sales@|^press@|^marketing@|^media@|^contact@|^help@|^office@|^admin@|^gdpr@/.test(mail.split('@')[0]+'@'))return '';
  return mail;
}
function jrShared(mail){
  return /^(?:hr|careers?|jobs?|people|hiring|recruit(?:ing|ers?|ment)?|talent(?:acquisition)?|apply|applications?|join(?:us)?|resumes?|cv|team|internships?)(?:[._+-].*)?@/i.test(mail);
}
function jrNamed(line) {
  line=line.replace(/\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/ig,' ').trim().replace(/[.]+$/,'').trim();
  const m=line.match(/\b(?:recruiter|job poster|hiring manager|HR contact|talent acquisition(?: partner| specialist)?|recruitment contact|job poster|posted by)\s*(?:is\s+|[:–—-]\s*|\s+)([A-Z][a-zA-Z'’-]+(?:\s+[A-Z][a-zA-Z'’-]+){1,2})(?=\s*(?:$|[,;:|<(–—-]|at\b|via\b|[a-z0-9._%+-]+@))/i);
  if(!m)return '';
  const name=m[1].replace(/\s+(?:at|via|email)$/i,'').trim();
  return /^(?:[A-Z][a-zA-Z'’-]+\s+){1,2}[A-Z][a-zA-Z'’-]+$/.test(name) &&
    !/\b(?:Hiring|Team|Email|Contact|Recruitment|Acquisition|People|Resources|Operations|Human|Manager|Recruiter|Careers|Talent|Partner|Questions|Name|Department|Apply)\b/i.test(name)?name:'';
}
function jrPostingContact(lines){
  const ban=/\b(?:accommodat\w*|accessib\w*|disabilit\w*|privacy|data protection|fraud\w*|scam\w*|phishing|security|legal|harassment|technical support|technical issues|report abuse|suspicious|equal opportunity|unsubscribe|discrimination|complaints?|media inquiries|recruitment agencies|third[- ]party|vendors?|verification)\b/i;
  const block=lines.some(x=>/\b(?:do not (?:contact|email|e-mail) (?:us|me)|no direct outreach|apply via (?:the )?portal only|(?:please )?(?:do not|don't|never) (?:contact|email|e-mail|send|reach out|submit|apply)\b.{0,65}(?:recruiters?|hiring team|email|e-mail|resum|cv|applications?|directly|employees)|no (?:direct )?(?:emails?|e-mails?|unsolicited (?:applications?|resumes?))|(?:only apply|apply only|applications? (?:are )?only accepted) (?:on|via|through)|applications?.{0,30}(?:by|via) (?:e-?mail).{0,30}(?:not|ignored)|no (?:resumes?|applications?) by email)\b/i.test(x));
  if(block)return {kind:'Check instructions · no direct email',blocked:true};
  const candidates=new Map(),names=new Set();
  lines.forEach((line,i)=>{
    const prev=lines[i-1]||'',next=lines[i+1]||'';
    const context=(prev.length<115 && /[:–-]$|^(?:recruiter|hiring contact|how to apply|apply|contact hr|send .{0,30} to)$/i.test(prev)?prev+' ':'')+line;
    if(ban.test(context)||/\b(?:do not|don’t|don't|not accept|not monitored|never|will not|won't|cannot accept|will be ignored)\b/i.test(context))return;
    if(/^(?:only |for |if )/i.test(next)&&ban.test(next.slice(0,140)))return;
    const name=jrNamed(context);
    if(name) names.add(name);
    const emails=Array.from(new Set((line.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/ig)||[]).map(jrEmail).filter(Boolean)));
    for(const mail of emails){
      const shared=jrShared(mail);
      const cue=/\b(?:to apply|how to apply|posted by|job poster|recruiter|hiring manager|hiring contact|HR contact|talent acquisition|recruitment contact|recruiting team|hiring team|apply (?:by|via|at|here)|(?:send|email|e-mail|forward|share|submit|mail|drop)\b.{0,75}\b(?:resume|résumé|resumes|cv|cvs|portfolio|application)|questions? (?:about|regarding) (?:this|the) (?:role|job|position|opening))\b/i;
      if(!cue.test(context) && !(shared && /\b(?:reach out|contact|email|apply|careers?|jobs?|hiring|recruitment|questions|write to)\b/i.test(context.replace(mail,''))))continue;
      if(line.length>480 && !cue.test(line.slice(Math.max(0,line.toLowerCase().indexOf(mail)-155),line.toLowerCase().indexOf(mail))))continue;
      const directName=!shared && emails.length===1?name:'';
      candidates.set(mail,{mail:mail,name:directName,kind:shared?'Hiring inbox · listing':(directName?(/\b(?:posted by|job poster)\b/i.test(context)?'Job poster · listing':'Named hiring contact · listing'):'Application email · listing'),evidence:context.slice(0,300)});
    }
  });
  if(candidates.size===1)return Array.from(candidates.values())[0];
  if(candidates.size>1)return {kind:'Multiple contacts · check posting',ambiguous:true};
  if(names.size===1)return {name:Array.from(names)[0],kind:'Named in listing · email missing'};
  return {kind:'No public hiring contact found'};
}
function jrRequirements(lines){
  const heading=/^(?:(?:minimum|basic|required|preferred|key|job|technical|essential|desired|core) )?(?:requirements?|qualifications?|skills|who you are|what you bring|what you.ll (?:bring|need)|what we.re looking for|we.re looking for|you should have|what we look for|must[- ]haves?|your background)\s*[:\-–—]?/i;
  const stop=/^(?:responsibilities|about\b|benefits|perks|what (?:you.ll do|we offer)|our (?:team|culture|mission)|how to apply|why (?:us|join)|equal opportunity|role overview|compensation)/i;
  let inside=false;
  const main=[],extra=[];
  for(const x of lines){
    const begins=heading.test(x);
    if(begins)inside=true;
    else if(stop.test(x))inside=false;
    const s=x.replace(heading,'').trim();
    if(s.length<4||/@|https?:|privacy|accommodat|equal opportunity|recruiter|salary|discriminat/i.test(s))continue;
    const looks=/\b(?:required|must have|degree|bachelor|master.s|years? (?:of )?experience|proficien\w* in|knowledge of|experience (?:in|with)|familiarity with|class of|graduating|currently enrolled)\b/i.test(s);
    if(inside||looks)(inside?main:extra).push(s.length>165?s.slice(0,162)+'…':s);
  }
  return Array.from(new Set(main.concat(extra))).slice(0,3).join('\n')||'See the posting for requirements.';
}
function jrDraft(j,who,settings) {
  if(who.blocked)return ['',''];
  const name=settings.name,project=settings.projects[j.domain]||'';
  const skills=settings.confirmed && j.skills && j.skills!=='—'?j.skills.split(', ').slice(0,3):[];
  const list=skills.length>1?skills.slice(0,-1).join(', ')+' and '+skills[skills.length-1]:skills[0];
  const subject=('Interest in '+j.title+' at '+j.company+(name?' — '+name:'')).replace(/[\r\n]/g,' ').slice(0,240);
  const hello=who.name?'Hello '+who.name+',':'Hello '+j.company+' hiring team,';
  const intro=[settings.intro,'I’m interested in the '+j.title+' position at '+j.company+'.'].filter(Boolean).join(' ');
  const experience=[project,list?'My relevant skills include '+list+'.':''].filter(Boolean).join(' ');
  const ask='Would you consider my profile for this opening? I’d be happy to share more about my work.';
  const body=[hello,intro,experience,ask,'Job posting: '+j.link+(settings.link?'\nPortfolio: '+settings.link:''),name?'Best regards,\n'+name:'Thank you.'].filter(Boolean).join('\n\n');
  return [subject,body];
}
function jrLink(x){return /^https:\/\/[a-z0-9.-]+(?:\/[^\s]*)?$/i.test(jrText(x))?jrText(x):'';}
function jrResolve(j,settings) {
  const found=j.contact||{kind:'Refresh needed'};
  if(found.blocked)return found;
  const role=settings.contacts.get('job|'+jrContactKey(j.link));
  if(role)return role;
  if(found.mail||found.ambiguous)return Object.assign({source:j.link},found);
  const org=settings.contacts.get('board|'+j.source);
  if(org)return found.name?Object.assign({},org,{evidence:'Named in the job listing: '+found.name+'. The saved address is a general inbox.'}):org;
  return Object.assign({source:j.link},found);
}
function jrEnrich(j,settings){
  const who=jrResolve(j,settings);
  const copy=jrDraft(j,who,settings);
  const fit=(j.fit!=null?j.fit+'/100 · ':'')+(j.score?j.score+' skill '+(j.score===1?'match':'matches'):'Title match only')+' · '+j.domain+
    (j.priority===2?' · review eligibility':j.priority===0?' · early career':'')+(j.gaps?' · Check skills: '+j.gaps:'');
  return [j.requirements||'Review posting',fit,who.kind,who.name||'',who.mail||'',who.source||j.link,copy[0],copy[1],who.evidence||''];
}


function jrOutreachSetup(book){
  const prop=PropertiesService.getDocumentProperties();
  const stamp='JR_COPY_'+book.getId();
  if(prop.getProperty(stamp)==='2')return;
  if(book.getSheetByName('Outreach') || book.getSheetByName('Contacts'))throw new Error('Rename your existing Outreach or Contacts tab before upgrading.');
  for(const tab of ['Today','All matches']){
    const s=book.getSheetByName(tab);
    if(s.getMaxColumns()<22)s.insertColumnsAfter(s.getMaxColumns(),22-s.getMaxColumns());
    if(s.getRange(1,14,s.getMaxRows(),9).getValues().some(row=>row.some(x=>x!=='')))throw new Error('Move your own notes out of columns N–V in '+tab+' before upgrading.');
  }
  const o=book.insertSheet('Outreach');
  jrStyle(o,[205,435,460],1);
  jrBar(o,1,['OUTREACH','Edit the green cells','For manual Gmail use only']);
  o.getRange('A2:C6').setValues([
    ['Your name','','Signs your emails. Leave blank for a generic closing.'],
    ['Short introduction','','One true sentence about your degree, current role or graduation year.'],
    ['Portfolio or GitHub','','Optional. Use a public https link. No attachments are added.'],
    ['Mention matched skills','No','Set to Yes only after replacing the sample skills in Profile B4 with skills you can demonstrate.'],
    ['After editing','Job Radar → Refresh now','Select a result row, then choose Job Radar → Copy email for selected job. All emails are text only.']
  ]).setWrap(true);
  o.getRange('B2:B5').setNumberFormat('@').setBackground('#e5f5e9');
  o.setRowHeights(2,5,58);
  jrBar(o,7,['Domain','Project highlight','How to use it']);
  const names=book.getSheetByName('Profile').getRange('B11:B25').getDisplayValues();
  o.getRange('A8:C22').setValues(names.map(row=>[jrSafe(row[0]),'',row[0]?'Write a short first-person example for this domain. Leave blank to omit.':''])).setWrap(true);
  o.getRange('A8:B22').setBackground('#e5f5e9');
  o.setRowHeights(8,15,55);
  o.getRange('A24:C26').setValues([
    ['Personalize','One example per domain','If you rename a domain in Profile, use that same name in column A above.'],
    ['Verify first','Open the source before emailing','A published role contact may be a hiring manager or recruiter. The original poster may be unknown.'],
    ['No public address','Contacts tab','Save a public professional contact for one job or a general recruiting inbox for a company. Nothing will be sent automatically.']
  ]).setWrap(true);o.setRowHeights(24,3,62);
  const c=book.insertSheet('Contacts');
  jrStyle(c,[365,205,255,360,125],3);
  c.getRange('A1:E1').merge().setValue('OPTIONAL   /   Save a verified hiring contact once. This tab survives refreshes.').setBackground(JR.top).setFontWeight('bold');
  c.getRange('A2:E2').merge().setValue('Job: paste the posting URL from your browser. Board: use a Sources URL for a general careers inbox only. Add the public source URL in D. Check each address before using it.').setWrap(true);
  c.setRowHeight(1,40).setRowHeight(2,48);
  jrBar(c,3,['Job or board URL','Contact name · job only','Work email','Public source URL','Job or Board']);
  c.getRange('A4:E203').setNumberFormat('@').setBackground('#e5f5e9');
  c.setRowHeights(4,200,34);
  for(const tab of ['Today','All matches']){
    const s=book.getSheetByName(tab);
    [325,230,210,170,255,260,340,505,365].forEach((w,i)=>s.setColumnWidth(i+14,w));
    s.getRange('N1:V1').merge().setValue('REQUIREMENTS & OUTREACH    /    Select a job, then open Job Radar → Copy email for selected job').setBackground(JR.top).setFontWeight('bold');
    s.getRange('N2:V2').merge().setValue('Check the source and follow the employer’s instructions. No address is guessed. Names and shared inboxes are labeled separately.').setBackground(JR.paper);
    s.getRange('N3:V3').merge().setValue('Edit your introduction and projects in Outreach. Save contact corrections in Contacts. Changes to result rows will be replaced at refresh.');
    s.getRange('N4:V4').setValues([['Requirements · excerpt','Relevance','Contact type','Name','Email','Contact source','Subject · copy','Email body · copy','Contact evidence']]).setFontWeight('bold').setFontColor('#ffffff').setBackground('#24534a');
    s.getRange('D3').setValue('Select a row → Job Radar → Copy email for selected job. Open the job to apply yourself.').setFontSize(10);
  }
  prop.setProperty(stamp,'2');
}
function jrReadOutreach(book){
  const s=book.getSheetByName('Outreach'), c=book.getSheetByName('Contacts');
  if(!s || !c)throw new Error('Run setupRadar once to install Outreach and Contacts.');
  const settings=s.getRange('B2:B5').getDisplayValues().map(x=>jrText(x[0]));
  const projects=Object.create(null), contacts=new Map();
  s.getRange('A8:B22').getDisplayValues().forEach(([key,value])=>{if(jrText(key))projects[jrText(key)]=jrText(value).slice(0,500);});
  c.getRange('A4:E203').getDisplayValues().forEach(([url,name,mail,source,mode])=>{
    mail=jrEmail(mail);source=jrLink(source);url=jrLink(url);
    if(!mail||!source||!url)return;
    if(/^board$/i.test(jrText(mode))){
      if(!/^https:\/\/(?:job-boards\.greenhouse\.io|boards\.greenhouse\.io|jobs\.ashbyhq\.com|jobs\.lever\.co|careers\.smartrecruiters\.com|apply\.workable\.com)\/[a-z0-9_.-]+\/?$/i.test(url))return;
      try{contacts.set('board|'+jrSource(url).key,{kind:'Saved company inbox',mail:mail,source:source});}catch(e){return;}
    }else if(!jrText(mode)||/^job$/i.test(jrText(mode))){
      contacts.set('job|'+jrContactKey(url),{kind:'Saved role contact',name:jrShared(mail)?'':jrText(name).slice(0,100),mail:mail,source:source});
    }
  });
  return {name:settings[0].slice(0,100),intro:settings[1].slice(0,500),link:jrLink(settings[2]),confirmed:/^(yes|true)$/i.test(settings[3]),projects:projects,contacts:contacts};
}
function jrEscape(str){
  return jrText(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function copyJobEmail(){
  const sheet=jrBook().getActiveSheet(),range=sheet.getActiveRange(),ui=SpreadsheetApp.getUi();
  if(!['Today','All matches'].includes(sheet.getName()) || !range || range.getRow()<5 || range.getNumRows()!==1)
    return ui.alert('Select one listing in Today or All matches.');
  const r=sheet.getRange(range.getRow(),1,1,22).getDisplayValues()[0];
  if(!r[15])return ui.alert('Select a populated job row. If you just upgraded, run setupRadar first.');
  const safe=jrEscape;
  const field=(title,v,rows)=>'<div><label>'+title+'</label><button onclick="copyText(this)">Copy</button></div><textarea readonly rows="'+rows+'" onclick="this.select()">'+safe(v)+'</textarea>';
  const source=jrLink(r[18]);
  const html='<style>body{font:14px/1.4 Arial;color:#183d36;margin:12px}h2{font-size:18px;margin:0 0 5px}p{margin:6px 0}small{color:#46645c}details{padding:8px;background:#edf6ef;margin:10px 0;white-space:pre-line;overflow-wrap:anywhere}div{display:flex;justify-content:space-between;align-items:center;margin:6px 0}label{font-weight:bold}textarea{box-sizing:border-box;width:100%;font:14px/1.4 Arial;resize:vertical;border-radius:7px;border:1px solid #aac7bf;padding:9px}button{border:0;background:#165648;color:white;padding:6px 15px;border-radius:6px;cursor:pointer}a{color:#146652}</style>'+
    '<h2>'+safe(r[2])+' · '+safe(r[1])+'</h2><small>'+safe(r[14])+' · '+safe(r[11])+'</small>'+
    '<details><summary>Requirements and eligibility</summary>'+safe([r[13],r[7],'Skills: '+r[8]].join('\n'))+'</details>'+
    '<p>'+safe([r[15],r[16]].filter(Boolean).join(' · '))+(source?' · <a target="_blank" rel="noopener noreferrer" href="'+safe(source)+'">Check source</a>':'')+'</p>'+
    (r[21]?'<small>'+safe(r[21])+'</small>':'')+
    (r[17]?field('To',r[17],1):'<p>No address selected. Check the posting or save a verified email in Contacts.</p>')+
    (r[20]?field('Subject',r[19],2)+field('Message',r[20],11):'<p>Review the employer’s instructions before contacting anyone.</p>')+
    '<p id="note" role="status">Paste each field into Gmail. Review all details before sending.</p>'+
    '<script>async function copyText(button){const box=button.parentNode.nextElementSibling;box.focus();box.select();let ok=false;try{await navigator.clipboard.writeText(box.value);ok=true}catch(e){try{ok=document.execCommand("copy")}catch(ignore){}}document.getElementById("note").textContent=ok?"Copied. Paste in Gmail.":"Text selected. Press Command+C or Ctrl+C."}</script>';
  ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(600).setHeight(680),'Job Radar · Copy to Gmail');
}

function importResume(){
  const html=HtmlService.createHtmlOutput('<style>body{font:15px Arial;color:#163d39}textarea{width:98%;height:235px}button{padding:10px;background:#163d39;color:white}</style><p>Paste résumé text to detect skills. Review the suggestions in Profile B4. Your full text is discarded after processing.</p><textarea id="cv"></textarea><p id="msg"></p><button onclick="google.script.run.withSuccessHandler(function(s){document.getElementById(\'cv\').value=\'\';document.getElementById(\'msg\').textContent=s}).withFailureHandler(function(e){document.getElementById(\'msg\').textContent=e.message}).saveResumeSkills(document.getElementById(\'cv\').value)">Replace Profile skills with detected skills</button>').setWidth(510).setHeight(460);
  SpreadsheetApp.getUi().showModalDialog(html,'Import résumé skills');
}
function saveResumeSkills(raw){
  const skills=jrSkills(jrText(raw).slice(0,60000));
  if(!skills.length)throw new Error('No known skills found. Enter your skills manually in Profile B4.');
  const book=jrBook();
  book.getSheetByName('Outreach').getRange('B5').setValue('No');
  book.getSheetByName('Profile').getRange('B4').setValue(skills.join(', '));
  return 'Review these in Profile B4 before enabling Outreach B5: '+skills.join(', ');
}
