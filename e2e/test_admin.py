import subprocess, time, os
from playwright.sync_api import sync_playwright, expect
# Needs the backend requirements installed in the same environment, and uses the same DATABASE_URL as the server.
import sys
from pathlib import Path
B = os.getenv('BASE_URL', 'http://localhost:5173')
BACKEND = Path(__file__).resolve().parent.parent / 'backend'
EMAIL = f'admin{int(time.time())}@example.com'
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(); crashes=[]
    pg.on('pageerror', lambda e: crashes.append(str(e)) if str(e)!='Event' else None)
    go=lambda u: pg.goto(B+u, wait_until='domcontentloaded')
    btn=lambda n: pg.get_by_role('button', name=n, exact=True)
    go('/account'); btn('I’m new here').click()
    for l,v in [('Name','Boss'),('Email',EMAIL),('Password (8 or more characters)','a-long-password')]: pg.get_by_label(l, exact=True).fill(v)
    btn('Create account').click(); expect(pg.get_by_text('Saved history')).to_be_visible()
    subprocess.run([sys.executable,'make_admin.py',EMAIL], cwd=BACKEND, check=True)
    go('/account'); expect(pg.get_by_text('Manage content')).to_be_visible()
    for kind,label in [('algorithms','Shell sort'),('questions','Your question?'),('problems','Largest number')]:
        pg.get_by_label('Content type').select_option(kind); pg.wait_for_timeout(400)
        btn('Save').click(); expect(pg.get_by_text('Saved.', exact=True)).to_be_visible()
        btn('Edit').click(); expect(pg.get_by_text('Editing item')).to_be_visible(); btn('Save').click(); expect(pg.get_by_text('Saved.', exact=True)).to_be_visible()
    go('/library'); expect(pg.get_by_text('Shell sort')).to_be_visible()
    go('/practice'); pg.wait_for_timeout(1000); pg.get_by_label('Problem').select_option(label='Largest number (Easy)')
    pg.get_by_label('Language').select_option('python'); btn('Submit').click(); expect(pg.get_by_text('not set up')).to_be_visible()
    go('/account'); pg.get_by_label('Content type').select_option('problems'); btn('Delete').click(); expect(pg.get_by_text('Deleted.')).to_be_visible()
    print('admin flows ok; crashes:', crashes)
    assert not crashes, crashes
    br.close()
