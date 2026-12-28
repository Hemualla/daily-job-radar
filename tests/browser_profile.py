"""Opt-in local headless browser checks. No live Google or external documents."""
import io
import json
import subprocess
import sys
import zipfile
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas

def pdf(scan=False, password=None):
    stream = io.BytesIO()
    doc = canvas.Canvas(stream, encrypt=password)
    if scan:
        doc.rect(20,20,40,40,fill=1)
    else:
        for i, (a,b) in enumerate(zip(['Alex Example','Education','B.Tech | 2027'],
                                      ['Skills','Python, SQL','K8s'])):
            doc.drawString(40,760-22*i,a)
            doc.drawString(340,760-22*i,b)
        doc.showPage()
        doc.drawString(40,760,'Projects')
        doc.drawString(40,730,'Cloud tools | AWS')
    doc.save()
    return stream.getvalue()

def word():
    stream = io.BytesIO()
    with zipfile.ZipFile(stream,'w',zipfile.ZIP_DEFLATED) as doc:
        doc.writestr('word/document.xml','''<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="urn:r">
          <w:body><w:p><w:r><w:t>Zoë Example</w:t></w:r></w:p>
          <w:tbl><w:tr><w:tc><w:p><w:r><w:t>Skills</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>• SQL, C++</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
          <w:p><w:hyperlink r:id="r1"><w:r><w:t>Portfolio</w:t></w:r></w:hyperlink></w:p></w:body></w:document>''')
        doc.writestr('word/_rels/document.xml.rels','<Relationships><Relationship Id="r1" Target="https://example.org/work"/></Relationships>')
    return stream.getvalue()

html = subprocess.check_output(['node','-e',"""const vm=require('node:vm'),fs=require('node:fs');
process.stdout.write(vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';radarDialogSource_()'))""",sys.argv[1] if len(sys.argv)>1 else "Code.gs"]).decode()
mock = """<script>window.google={script:{run:{
withSuccessHandler(f){this.ok=f;return this},withFailureHandler(f){return this},
loadRadarProfile(){this.ok(window.saved||{profile:radarBlank(),revision:0,pilot:true,version:0,step:0,today:'2026-12'})},
changeRadarProfile(action,revision,profile,step){window.saved={profile:radarCleanProfile(profile,action==='confirm'),revision:revision+1,version:action==='confirm'?1:0,step,pilot:true,today:'2026-12'};this.ok(window.saved)}
}}}</script>"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':940,'height':690})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda route:route.abort())
    page.set_content(mock+html)
    def read(name,data):
        return page.evaluate("""async ([name,bytes])=>{try{return await resumeFile(new File([new Uint8Array(bytes)],name))}catch(e){return 'ERROR '+e.message}}""",[name,list(data)])
    text=read('sample.pdf',pdf())
    print('PDF',text[:160])
    assert 'B.Tech' in text and text.index('2027')<text.index('Skills') and 'Cloud tools' in text
    text=read('sample.docx',word())
    assert 'Zoë' in text and 'C++' in text and 'https://example.org/work' in text
    assert read('test.txt','Zoë Example'.encode())=='Zoë Example'
    for name,data in [('scan.pdf',pdf(True)),('encrypted.pdf',pdf(password='secret')),('empty.txt',b''),
                      ('bad.docx',b'PK\x03\x04invalid'),('test.exe',b'not allowed'),('test.pdf',b'plain text'),('test.txt',b'\xff')]:
        assert read(name,data).startswith('ERROR'),name
    assert page.evaluate("async()=>{try{await resumeFile(new File([new Uint8Array(3000001)],'test.txt'));return false}catch{return true}}")
    page.on('dialog',lambda d:d.accept())
    page.get_by_text('Import résumé first').click(timeout=3000)
    page.locator('textarea').fill('Alex Example\nSkills: Python, SQL\nProjects\n<img src=x onerror=alert(1)>')
    page.get_by_text('Extract and review').click()
    assert not page.locator('img').count()
    page.get_by_text('Confirm listed skills and suggest domains').click()
    page.get_by_label('Data Engineering',exact=True).check()
    page.click('#next')
    page.click('#next')
    page.click('#next')
    assert 'confirmation' in page.inner_text('#message')
    page.locator('section input[type=checkbox]').check()
    page.click('#next')
    assert page.evaluate('saved.version')==1
    page.set_viewport_size({'width':390,'height':660})
    for i in range(11):
        page.evaluate('i=>render(i)',i)
        assert page.evaluate("document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth+1"),i
    assert not errors,errors
    print('PASS browser formats, invalid files, HTML safety, navigation, mock save, narrow layouts')
    browser.close()
