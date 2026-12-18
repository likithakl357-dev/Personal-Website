"""Validate catalog, local HTML links, assets and content without any dependencies."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote, parse_qs
import json, re
root=Path(__file__).resolve().parents[1]/'src/main/resources/static'
projects=json.loads((root/'data/projects.json').read_text())
assert len(projects)==17 and len({p['id'] for p in projects})==17
assert len([p for p in projects if p['featured']])==3
assert len([p for p in projects if p.get('repo')])==12
assert len([p for p in projects if p.get('image')])==10
assert len([p for p in projects if p.get('video')])==1
assert next(p for p in projects if p.get('video'))['id']=='antenna'
ids={p['id'] for p in projects}
for p in projects:
    assert all(p.get(k) for k in ['title','category','label','stack','description','problem','approach','contribution','features']),p['id']
    if p.get('repo'): assert re.fullmatch(r'https://github\.com/[\w.-]+/[\w.-]+/?',p['repo']),p['id']
    if p.get('image'): assert (root/p['image']['src']).is_file() and p['image']['alt'],p['id']
    if p.get('video'):
        assert (root/p['video']['src']).is_file() and (root/p['video']['poster']).is_file()
        assert p['video']['caption'] and p['video']['title']
class Parser(HTMLParser):
    def __init__(self): super().__init__();self.ids=[];self.urls=[];self.labels=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        for k in ('href','src'):
            if k in a:self.urls.append(a[k])
        if tag=='label' and a.get('for'):self.labels.append(a['for'])
pages={}
for f in root.glob('*.html'):
    p=Parser();p.feed(f.read_text());pages[f.name]=p
    assert len(p.ids)==len(set(p.ids)),f.name
    assert set(p.labels)<=set(p.ids),f.name
for f,p in pages.items():
    for u in p.urls:
        url=urlparse(u)
        if url.scheme or url.netloc:continue
        if url.path:
            dest=root/unquote(url.path);assert dest.exists(),(f,u)
            if url.query and dest.name=='project.html':assert parse_qs(url.query)['id'][0] in ids
        else:dest=root/f
        if url.fragment:assert url.fragment in pages[dest.name].ids,(f,u)
for u in re.findall(r"url\(['\"]?([^)'\"]+)",(root/'css/styles.css').read_text()):
    assert (root/'css'/u).exists(),u
assert (root/'assets/AK_Likith_Charan_Professional_Resume.pdf').read_bytes().startswith(b'%PDF')
assert (root/'images/portrait-hero.jpg').read_bytes().startswith(bytes.fromhex('ffd8ff'))
home=(root/'index.html').read_text()
assert 'class="portrait-caption sr-only"' in home and 'class="cgpa-value"' in home
assert (root/'images/portrait-stage.webp').is_file()
assert (root/'images/portrait-editorial.png').is_file()
assert 'portrait-original-face' in home and 'css/editorial-hero.css' in home
assert 'intro-signal' in home and 'signal-study' not in home and 'wave-study' not in home
assert not (root/'js/signal-scene.js').exists()
assert 'class="archive-section lab-section" id="archive"' in home
assert 'id="view-gallery"' in home and 'id="view-index"' in home and 'css/lab-v54.css' in home
assert '<div class="availability"><i>' not in home
assert not re.search(r'class="eyebrow[^"]*"><i>',home)
for page in root.glob('*.html'):
    assert 'css/styles.css' in page.read_text() and 'class="brand-avatar"' in page.read_text()
assert '5.5.0' in (root.parents[3]/'pom.xml').read_text()
print('PASS: 17 projects, 3 featured, 12 repository references, 3 HTML pages, internal anchors, 10 real project images, one prototype video, fonts and PDF.')
