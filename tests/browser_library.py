"""Exercise the built library in Chromium against the real server code with in-memory Google doubles."""
import io, json, subprocess, sys, time, zipfile
from pathlib import Path
from xml.sax.saxutils import escape
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas

# Titles, skills, projects, expected domains. No personal input.
cases=[
 ('Backend engineer','Python, FastAPI, Django, Postgres','Atlas','Backend Development'),
 ('Data analyst','SQL, Excel, Tableau, Power BI','Atlas dashboard','Data Analytics'),
 ('Cloud engineer','AWS, Azure, K8s, Terraform','Cloud bridge','Cloud Engineering'),
 ('Data engineer','ETL, PySpark, SQL, Kafka','Stream atlas','Data Engineering'),
 ('ML engineer and backend developer','PyTorch, TensorFlow, FastAPI, Django','Atlas','Machine Learning|Backend Development'),
 ('Technical graduate','DBMS, Operating Systems, Git','Study planner','General technical roles'),
 ('Software intern','Java, Selenium, QA, JUnit','Quality lab','QA and Testing'),
 ('Mobile developer','Swift, Kotlin, Android','Pocket','Mobile Application Development')]
def document(lines,ext,cols=False,password=None):
    if ext=='txt':return '\n'.join(lines).encode()
    buf=io.BytesIO()
    if ext=='pdf':
        pdf=canvas.Canvas(buf,encrypt=password,invariant=1)
        pdf.setFont('Helvetica',9)
        for i,line in enumerate(lines):
            pdf.drawString(320 if cols and i>=6 else 25,760-21*(i%6 if cols else i),line)
        if not lines:pdf.rect(50,50,40,40)
        pdf.save()
    else:
        with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as z:
            rows=''.join('<w:tr><w:tc><w:p><w:r><w:t>'+escape(x)+'</w:t></w:r></w:p></w:tc></w:tr>' for x in lines)
            z.writestr('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:tbl>'+rows+'</w:tbl></w:body></w:document>')
            z.writestr('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
    return buf.getvalue()
def fixture(i):
    role,skills,title,_=cases[i]
    ext=['pdf','docx','txt','pdf','docx','txt','pdf','txt'][i]
    lines=['Alex Example',role,'demo@example.invalid' if i!=4 else 'alt@example.invalid','Education',
           'Example Institute | B.Tech CSE | '+('2026' if i==1 else '2027')+' | CGPA '+('8.2' if i==2 else '8.5'),
           'Skills',skills,'Projects',title+' | Python','- Built prototype for '+str(120+i)+' users',
           'Internships' if i==6 else 'Experience','Engineer | Lab '+str(i)+' | Jan 2025 - Mar 2025','- Tested modules']
    if i==5:lines+=['Achievements','<img src=x onerror=alert(1)>']
    return {'name':role+'.'+ext,'mimeType':'application/octet-stream','buffer':document(lines,ext,i==3)}
files=[fixture(i) for i in range(8)]
html=subprocess.check_output(['node','-e',"process.stdout.write(require('./tests/library_fixture.cjs')().libraryPage_())"]).decode()
server=subprocess.Popen(['node','tests/library_fixture.cjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
calls=[]
def bridge(action,args):
    calls.append(action)
    server.stdin.write(json.dumps([action,args])+'\n')
    server.stdin.flush()
    return json.loads(server.stdout.readline())
mock="""<script>window.google={script:{run:{withSuccessHandler(ok){return {withFailureHandler(fail){return {
 libraryRequest(a,b){window.bridge(a,b).then(r=>r.error?fail(Error(r.error)):ok(r.ok))}}}}}}}};
 window.timings=[];</script>"""
def check(page):
    page.wait_for_function('!busy && !processing')
    assert not page.locator('#message.error').count(),page.locator('#message').inner_text()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
def click(act):
    page.locator('[data-act="'+act+'"]').first.click()
    check(page)
def go(i):
    page.locator(f'nav button[data-id="{i}"]').click()
    check(page)
def shot(name):
    if len(sys.argv)>1:
        page.screenshot(path=str(Path(sys.argv[1])/(name+'.png')))
def batch(inputs):
    page.locator('#files').set_input_files(inputs)
    check(page)
def measure(records):
    scores={}
    def label(key,ok):
        s=scores.setdefault(key,[0,0]);s[0]+=int(ok);s[1]+=1
    for i,r in enumerate(records):
        v=r['versions'][0];facts=v['facts']
        def values(section,field):
            return [f['value'] for f in facts if f['section']==section and f['field']==field]
        role,skills,project,domains=cases[i]
        print("domain result",role,v["domains"])
        for x in skills.split(', '):
            if {"K8s":"Kubernetes","Postgres":"PostgreSQL","QA":"Quality Assurance"}.get(x,x) not in values("skills","skill"): print("missing",x,values("skills","skill"))
            label('skills',{'K8s':'Kubernetes','Postgres':'PostgreSQL','QA':'Quality Assurance'}.get(x,x) in values('skills','skill'))
        for field,value in [('degree','B.Tech'),('graduationYear','2026' if i==1 else '2027'),('cgpa','8.2' if i==2 else '8.5'),('institution','Example Institute')]:
            label('education',value in values('education',field))
        label('projects',project in values('projects','title'))
        label('projects',any(str(120+i) in x for x in values('projects','outcomes')))
        for field,x in [('organization','Lab '+str(i)),('start','Jan 2025'),('end','Mar 2025')]:
            label('experience',x in values('internships' if i==6 else 'work',field))
        label('contact',('alt' if i==4 else 'demo')+'@example.invalid' in values('personal','email'))
        label('contact','Alex Example' in values('personal','fullName'))
        for x in domains.split('|'):label('domains',x in v['domains'])
    print('labels',scores,'domain suggestions',sum(len(r['versions'][0]['domains']) for r in records))
    assert all(s[0]>=s[1]*.65 for s in scores.values())
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':920,'height':660})
    page.set_default_timeout(6000)
    page.expose_function('bridge',bridge)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(content_type='text/html',body=mock+html) if r.request.url=='https://fixture.invalid/' else r.abort())
    page.goto('https://fixture.invalid/')

    page.wait_for_selector('nav button')
    shot('start')
    page.evaluate("""()=>{const read=resumeFile;resumeFile=async f=>{const t=performance.now();const text=await read(f);timings.push(Math.round(performance.now()-t));return text}}""")
    go(1);page.check('#vault')
    start=time.perf_counter();batch(files[:7])
    print('seven ms',round((time.perf_counter()-start)*1000),'calls',len(calls),'parse ms',page.evaluate('timings'))
    assert not page.locator('img').count()
    records=page.evaluate('db.records')
    assert len(records)==7,errors
    measure(records)
    print('bytes', [len(x['buffer']) for x in files[:7]],page.evaluate('[JSON.stringify(db).length,JSON.stringify(db.records.map(r=>r.versions[0].facts)).length,performance.memory?.usedJSHeapSize]'))
    go(2);shot('seven')
    assert page.locator('.matrix tr').count()>10
    click('analyze');shot('analysis');click('dismiss')
    click('roles');page.locator('[data-role]').first.check();click('setRoles')
    assert page.evaluate('db.records.some(r=>currentVersion(r).locked)')
    click('none');go(6)
    assert page.locator('[data-act=confirm]').is_disabled() and 'No facts ready' in page.locator('main').inner_text()
    go(2);click('all')
    page.locator('[data-select]').last.uncheck()
    go(6);click('confirm')
    assert page.evaluate('db.master.reviewed.length===6 && db.master.facts.every(f=>f.sources.every(s=>s.version!==db.records[6].active))')
    go(2);click('all');go(6);shot('confirm');click('confirm')
    assert page.evaluate('db.master.reviewed.length===7')
    go(1)
    batch([files[7]]);batch([{**files[0],'name':'renamed.pdf'}])
    assert page.evaluate('db.records.length')==8 and 'Duplicate' in page.locator('#tasks').inner_text()
    go(2);shot('library')
    page.on('dialog',lambda d:d.accept() if accept[0] else d.dismiss())
    accept=[True]
    for i in range(8):
        page.locator('[data-act=review]').nth(i).click()
        if i==0:
            shot('review')
            with page.expect_download() as info:click('download')
            assert info.value.path().read_bytes()==files[0]['buffer']
            page.fill('#domainSearch','Custom');click('addDomain')
        click('accept')
    assert page.evaluate("db.records[0].versions[0].domains.includes('Custom')")
    go(4);shot('conflicts')
    gaps=page.evaluate('masterResult(db).pending')
    print('conflicts',gaps)
    assert all(any(x in g for g in gaps) for x in ['graduationYear','cgpa','email','outcomes','start'])
    page.locator('[data-group="personal · email"]').evaluate("el=>el.closest('details').open=true")
    page.locator('[data-group="personal · email"]').select_option('pick0')
    go(5);shot('preferences');page.fill('[data-pref=titles]','Engineer');click('save')
    go(6);click('confirm')
    assert page.evaluate("db.master.facts.some(f=>f.label==='personal · email') && db.master.pending.length>0")
    start=time.perf_counter();page.reload();page.wait_for_selector('nav button')
    print('reopen ms',round((time.perf_counter()-start)*1000))
    assert page.evaluate("db.master && db.preferences.titles==='Engineer'")
    go(2);click('details');click('archive');assert page.evaluate('db.records[0].archived');click('details');click('archive')
    click('review')
    page.locator('#replace').set_input_files({**files[2],'buffer':files[2]['buffer']+b'\n- revised'})
    check(page);go(2);click('review');click('compare')
    assert 'revised' in page.locator('#comparison').inner_text()
    click('activate')
    page.set_viewport_size({'width':390,'height':700})
    for i in [1,2,4,5,6]:go(i)
    go(2);shot('narrow');click('details');accept[0]=False;click('delete');assert page.evaluate('db.records.length')==8
    accept[0]=True;click('delete');assert page.evaluate('db.records.length')==7
    go(1)
    batch([{'name':n,'buffer':b,'mimeType':'application/octet-stream'} for n,b in [('scan.pdf',document([],'pdf')),('locked.pdf',document(['text'],'pdf',password='secret')),('bad.docx',b'PK\x03\x04bad'),('large.txt',b'x'*3000001),('empty.txt',b'')]])
    assert page.evaluate('queue.filter(t=>t.failed).length')==5
    click('retry');click('cancelAll');assert page.evaluate('!db.checkpoints.length')
    # Close mid-processing after a persisted checkpoint, then reselect to resume.
    go(1)
    page.evaluate('''async()=>{const id=uid(),file=new File(['Skills: Python, SQL'],'resume-later.txt');
       db.checkpoints.push({id,filename:file.name,size:file.size,hash:await fingerprint(file),replace:'',vault:false});await save()}''')
    page.reload();page.wait_for_selector('nav button');go(1)
    assert 'Reselect' in page.locator('#tasks').inner_text()
    batch([{'name':'resume-later.txt','mimeType':'text/plain','buffer':b'Skills: Python, SQL'}])
    assert page.evaluate('db.records.length===8 && !db.checkpoints.length')
    # Mixed success and failed items survive in the same batch.
    batch([{'name':'bad.pdf','mimeType':'application/pdf','buffer':b'bad'},
           {'name':'ok.txt','mimeType':'text/plain','buffer':b'Skills: Python, Kafka'}])
    assert page.evaluate('db.records.length===9 && db.checkpoints.length===1')
    click('cancel');assert page.evaluate('!db.checkpoints.length')
    # More varied held-out extraction checks, including uncommon formatting.
    extra=page.evaluate(r'''()=>{
      const text=["Sam Example","Location: Pune, India","sam@example.invalid","https://github.com/example","Education",
       "B.Tech in Information Technology | Example College | 2022 - 2026 | 8.1 CGPA",
       "Skills: PostgreSQL, Docker, Pandas, dbt, Polars","Projects","Telemetry | MQTT",
       "- Cut latency by 30%","Experience","Developer at Demo Labs | July 2024 to Aug 2024",
       "Certifications","Cloud essentials","Languages: English, Tamil"].join('\n');
      const parsed=parseDocument(text);
      const hits=(s,k,vs)=>vs.map(v=>documentFacts(parsed,text).some(x=>x.section===s&&x.field===k&&x.value===v));
      return {skills:hits('skills','skill',['PostgreSQL','Docker','Pandas','dbt','Polars']),
        education:[...hits('education','cgpa',['8.1']),...hits('education','graduationYear',['2026']),...hits('education','institution',['Example College'])],
        projects:[...hits('projects','title',['Telemetry']),...hits('projects','outcomes',['Cut latency by 30%'])],
        experience:[...hits('work','organization',['Demo Labs']),...hits('work','start',['July 2024']),...hits('work','end',['Aug 2024'])],
        contacts:[...hits('personal','city',['Pune']),...hits('personal','email',['sam@example.invalid']),...hits('personal','github',['https://github.com/example'])],
        domains: ['Data Engineering'].map(name=>classifyDocument(text).some(x=>x.name===name))};
    }''')
    print('challenge',extra)
    assert not errors,errors
    browser.close()
server.terminate()
print('PASS multi library')
