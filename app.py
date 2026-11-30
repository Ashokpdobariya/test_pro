import re, os, sys, sqlite3, zipfile, time, uuid, threading, shutil, json, urllib.parse
from flask import Flask, request, jsonify, send_from_directory, Response
if getattr(sys, 'frozen', False):
    BASE = os.path.dirname(sys.executable)       # exe ni bajuma data/backups bane
    RES = getattr(sys, '_MEIPASS', BASE)         # exe ni andar ni static files
else:
    BASE = RES = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(RES, 'static')
DATA = os.path.join(BASE, 'data'); UP = os.path.join(DATA, 'uploads'); BK = os.path.join(BASE, 'backups')
BKP = os.path.join(BK, 'photos')   # customer-backup na photos ni nakal
DB = os.path.join(DATA, 'khata.db'); FONTS = os.path.join(RES, 'fonts')
for d in (UP, BK, BKP): os.makedirs(d, exist_ok=True)
app = Flask(__name__, static_folder=STATIC, static_url_path='')
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0   # navo app.js hammesha load thay
@app.after_request
def _nocache(r):
    r.headers['Cache-Control'] = 'no-store'; return r

from authentication import init_auth
init_auth(app)   # login: authentication/ folder (login vagar kai khule nahi)

def db():
    c = sqlite3.connect(DB); c.row_factory = sqlite3.Row; c.execute('PRAGMA foreign_keys=ON')
    c.execute('''CREATE TABLE IF NOT EXISTS cust_backups(id INTEGER PRIMARY KEY, customer_id INTEGER, customer_name TEXT, phone TEXT,
        reason TEXT, detail TEXT, balance REAL, n INTEGER, created TEXT, data TEXT)''')   # FK nathi: customer delete thay to pan backup rahe
    if 'mode' not in [r[1] for r in c.execute('PRAGMA table_info(txns)')] and c.execute("SELECT 1 FROM sqlite_master WHERE name='txns'").fetchone():
        c.execute("ALTER TABLE txns ADD COLUMN mode TEXT DEFAULT 'cash'"); c.commit()   # junu db / restore karelu junu backup hoy to pan mode column umere
    return c
def init():
    with db() as c:
        c.executescript('''CREATE TABLE IF NOT EXISTS customers(id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, address TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS txns(id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        type TEXT NOT NULL CHECK(type IN('debit','credit')), amount REAL NOT NULL, note TEXT, date TEXT, photo TEXT);''')
        cols = [r[1] for r in c.execute('PRAGMA table_info(txns)')]
        if 'mode' not in cols: c.execute("ALTER TABLE txns ADD COLUMN mode TEXT DEFAULT 'cash'")   # junu database hoy to mode column umere
init()
MODES = ('cash', 'cheque', 'gpay')

def snap_customer(c, cid, reason, detail=''):
    """Ek customer no snapshot (customer + badhi entries) cust_backups ma save kare."""
    cu = c.execute('SELECT * FROM customers WHERE id=?', (cid,)).fetchone()
    if not cu: return None
    rows = [dict(r) for r in c.execute('SELECT * FROM txns WHERE customer_id=? ORDER BY date, id', (cid,))]
    bal = sum(r['amount'] if r['type'] == 'debit' else -r['amount'] for r in rows)
    for r in rows:   # photos pan backup ma: delete/edit thay to pan backup ma photo rahe
        if r['photo'] and os.path.exists(os.path.join(UP, r['photo'])) and not os.path.exists(os.path.join(BKP, r['photo'])):
            shutil.copy2(os.path.join(UP, r['photo']), os.path.join(BKP, r['photo']))
    cur = c.execute('INSERT INTO cust_backups(customer_id,customer_name,phone,reason,detail,balance,n,created,data) VALUES(?,?,?,?,?,?,?,?,?)',
                    (cid, cu['name'], cu['phone'], reason, detail, bal, len(rows), time.strftime('%Y-%m-%d %H:%M:%S'),
                     json.dumps(dict(customer=dict(cu), txns=rows), ensure_ascii=False)))
    return cur.lastrowid

@app.route('/')
def index(): return send_from_directory(STATIC, 'index.html')
@app.route('/api/backup-photos/<path:f>')
def backup_photos(f): return send_from_directory(BKP if os.path.exists(os.path.join(BKP, f)) else UP, f)
@app.route('/uploads/<path:f>')
def uploads(f): return send_from_directory(UP, f)

@app.get('/api/customers')
def customers():
    with db() as c:
        rows = c.execute('''SELECT c.*, COALESCE(SUM(CASE WHEN t.type='debit' THEN t.amount ELSE -t.amount END),0) balance
          FROM customers c LEFT JOIN txns t ON t.customer_id=c.id GROUP BY c.id ORDER BY c.name COLLATE NOCASE''').fetchall()
    return jsonify([dict(r) for r in rows])
@app.post('/api/customers')
def add_customer():
    d = request.json; name = (d.get('name') or '').strip()
    if not name: return jsonify(error='name_required'), 400
    with db() as c:
        cur = c.execute('INSERT INTO customers(name,phone,address) VALUES(?,?,?)', (name, d.get('phone', ''), d.get('address', '')))
    return jsonify(id=cur.lastrowid)
@app.put('/api/customers/<int:i>')
def edit_customer(i):
    d = request.json; name = (d.get('name') or '').strip()
    if not name: return jsonify(error='name_required'), 400
    with db() as c:
        if not c.execute('SELECT 1 FROM customers WHERE id=?', (i,)).fetchone(): return jsonify(error='invalid_backup'), 404
        snap_customer(c, i, 'customer_edit')   # edit pehla na jaana details nu backup
        c.execute('UPDATE customers SET name=?, phone=?, address=? WHERE id=?', (name, d.get('phone', ''), d.get('address', ''), i))
    return jsonify(ok=1)
@app.delete('/api/customers/<int:i>')
def del_customer(i):
    try: make_backup('_delete')   # delete pehla backup
    except Exception: return jsonify(error='backup_failed'), 500
    with db() as c:
        snap_customer(c, i, 'customer_delete')
        for r in c.execute('SELECT photo FROM txns WHERE customer_id=? AND photo IS NOT NULL', (i,)):
            try: os.remove(os.path.join(UP, r['photo']))
            except OSError: pass
        c.execute('DELETE FROM customers WHERE id=?', (i,))
    return jsonify(ok=1)

@app.get('/api/customers/<int:i>/txns')
def txns(i):
    with db() as c:
        rows = c.execute('SELECT * FROM txns WHERE customer_id=? ORDER BY date DESC, id DESC', (i,)).fetchall()
    return jsonify([dict(r) for r in rows])
@app.post('/api/customers/<int:i>/txns')
def add_txn(i):
    f = request.form; t = f.get('type')
    try: amt = float(f.get('amount'))
    except (TypeError, ValueError): return jsonify(error='amount_invalid'), 400
    if t not in ('debit', 'credit') or amt <= 0: return jsonify(error='amount_invalid'), 400
    mode = f.get('mode') if f.get('mode') in MODES else 'cash'
    photo = None; p = request.files.get('photo')
    if p and p.filename:
        photo = uuid.uuid4().hex + os.path.splitext(p.filename)[1].lower()[:6]; p.save(os.path.join(UP, photo))
    with db() as c:
        c.execute('INSERT INTO txns(customer_id,type,amount,note,date,photo,mode) VALUES(?,?,?,?,?,?,?)',
                  (i, t, amt, f.get('note', ''), f.get('date') or time.strftime('%Y-%m-%d'), photo, mode))
        snap_customer(c, i, 'txn_add', f'{t} {amt:g}')   # aa customer nu backup
    return jsonify(ok=1)
@app.put('/api/txns/<int:i>')
def edit_txn(i):
    f = request.form; t = f.get('type')
    try: amt = float(f.get('amount'))
    except (TypeError, ValueError): return jsonify(error='amount_invalid'), 400
    if t not in ('debit', 'credit') or amt <= 0: return jsonify(error='amount_invalid'), 400
    with db() as c:
        r = c.execute('SELECT * FROM txns WHERE id=?', (i,)).fetchone()
        if not r: return jsonify(error='invalid_backup'), 404
        mode = f.get('mode') if f.get('mode') in MODES else (r['mode'] or 'cash')
        snap_customer(c, r['customer_id'], 'txn_edit', f"{r['type']} {r['amount']:g}")   # edit pehla na jaana data nu backup
        photo = r['photo']; p = request.files.get('photo')
        if p and p.filename:
            photo = uuid.uuid4().hex + os.path.splitext(p.filename)[1].lower()[:6]; p.save(os.path.join(UP, photo))
            if r['photo']:
                try: os.remove(os.path.join(UP, r['photo']))
                except OSError: pass
        c.execute('UPDATE txns SET type=?, amount=?, note=?, date=?, photo=?, mode=? WHERE id=?',
                  (t, amt, f.get('note', ''), f.get('date') or r['date'], photo, mode, i))
    return jsonify(ok=1)
@app.delete('/api/txns/<int:i>')
def del_txn(i):
    try: make_backup('_delete')   # delete pehla backup
    except Exception: return jsonify(error='backup_failed'), 500
    with db() as c:
        r = c.execute('SELECT * FROM txns WHERE id=?', (i,)).fetchone()
        if r: snap_customer(c, r['customer_id'], 'txn_delete', f"{r['type']} {r['amount']:g}")
        if r and r['photo']:
            try: os.remove(os.path.join(UP, r['photo']))
            except OSError: pass
        c.execute('DELETE FROM txns WHERE id=?', (i,))
    return jsonify(ok=1)

def make_backup(label=''):
    base = time.strftime('khata_backup_%Y%m%d_%H%M%S') + label; name = base + '.zip'; k = 1
    while os.path.exists(os.path.join(BK, name)): k += 1; name = f'{base}_{k}.zip'   # same second ma overwrite na thay
    path = os.path.join(BK, name)
    tmp = os.path.join(DATA, 'snap.db')
    s = sqlite3.connect(DB); d = sqlite3.connect(tmp); s.backup(d); d.close(); s.close()  # safe copy
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(tmp, 'khata.db')
        for f in os.listdir(UP): z.write(os.path.join(UP, f), 'uploads/' + f)
        for f in os.listdir(BKP): z.write(os.path.join(BKP, f), 'backup_photos/' + f)
    os.remove(tmp); return path
def bk_info(n):
    p = os.path.join(BK, n); st = os.stat(p)
    return dict(name=n, kind='delete' if '_delete' in n else 'manual', size=st.st_size, time=time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(st.st_mtime)))
@app.post('/api/backup')
def backup(): p = make_backup(); return jsonify(path=p, **bk_info(os.path.basename(p)))
@app.get('/api/backups')
def backups():
    names = [n for n in os.listdir(BK) if n.startswith('khata_backup_') and n.endswith('.zip')]
    return jsonify([bk_info(n) for n in sorted(names, reverse=True)])
@app.get('/api/backups/<name>')
def backup_download(name): return send_from_directory(BK, name, as_attachment=True)
@app.get('/api/backup-summary')
def backup_summary():
    cid = request.args.get('customer_id', type=int)
    agg = 'COUNT(*) n, COALESCE(SUM(CASE WHEN type=\'debit\' THEN amount END),0) debit, COALESCE(SUM(CASE WHEN type=\'credit\' THEN amount END),0) credit'
    wk = "date(date,'-6 days','weekday 1')"   # week ni Monday
    w, p = ('WHERE customer_id=?', (cid,)) if cid else ('', ())
    and_ = ' AND customer_id=?' if cid else ''
    with db() as c:
        day = c.execute(f"SELECT date period, {agg} FROM txns {w} GROUP BY date ORDER BY date DESC LIMIT 365", p).fetchall()
        week = c.execute(f"SELECT {wk} period, {agg} FROM txns {w} GROUP BY period ORDER BY period DESC LIMIT 52", p).fetchall()
        year = c.execute(f"SELECT strftime('%Y',date) period, {agg} FROM txns {w} GROUP BY period ORDER BY period DESC", p).fetchall()
        cur = {}
        for k, where in (('day', "date=date('now','localtime')"), ('week', f"{wk}=date('now','localtime','-6 days','weekday 1')"),
                         ('year', "strftime('%Y',date)=strftime('%Y','now','localtime')")):
            cur[k] = dict(c.execute(f"SELECT {agg} FROM txns WHERE {where}{and_}", p).fetchone())
    return jsonify(day=[dict(r) for r in day], week=[dict(r) for r in week], year=[dict(r) for r in year], current=cur)

@app.get('/api/backup-day')
def backup_day():
    """Date filter mate: From / To (ek pan khali hoy to chale) vachhe ni badhi entries (customer na naam sathe) + total."""
    fr = request.args.get('from', '') or request.args.get('date', ''); to = request.args.get('to', '') or request.args.get('date', '')
    cid = request.args.get('customer_id', type=int)
    ok = lambda x: re.fullmatch(r'\d{4}-\d{2}-\d{2}', x)
    if (fr and not ok(fr)) or (to and not ok(to)) or not (fr or to): return jsonify(error='invalid_date'), 400
    if fr and to and fr > to: fr, to = to, fr   # ulti date hoy to palti nakhvi
    q = 'SELECT t.id, t.type, t.amount, t.mode, t.note, t.date, cu.name customer FROM txns t JOIN customers cu ON cu.id=t.customer_id WHERE 1=1'
    p = []
    if fr: q += ' AND t.date>=?'; p.append(fr)
    if to: q += ' AND t.date<=?'; p.append(to)
    if cid: q += ' AND t.customer_id=?'; p.append(cid)
    with db() as c: rows = [dict(r) for r in c.execute(q + ' ORDER BY t.date DESC, t.id DESC', p).fetchall()]
    return jsonify(**{'from': fr, 'to': to}, txns=rows, n=len(rows),
                   debit=sum(r['amount'] for r in rows if r['type'] == 'debit'), credit=sum(r['amount'] for r in rows if r['type'] == 'credit'))

# ---- customer-wise backup ----
@app.post('/api/customers/<int:i>/backup')
def cust_backup_now(i):
    with db() as c: b = snap_customer(c, i, 'manual')
    if not b: return jsonify(error='name_required'), 404
    return jsonify(id=b)
@app.get('/api/cust-backup-customers')
def cust_backup_customers():
    """Dropdown mate: hal na customers + delete thaya hoy tena pan (jemna backup che)."""
    with db() as c:
        rows = c.execute('''SELECT cu.id, cu.name, 0 deleted, (SELECT COUNT(*) FROM cust_backups b WHERE b.customer_id=cu.id) backups FROM customers cu
          UNION ALL SELECT b.customer_id, b.customer_name, 1, COUNT(*) FROM cust_backups b
          WHERE b.customer_id NOT IN (SELECT id FROM customers) GROUP BY b.customer_id ORDER BY 2 COLLATE NOCASE''').fetchall()
    return jsonify([dict(r) for r in rows])
@app.get('/api/cust-backups')
def cust_backups():
    cid = request.args.get('customer_id', type=int)
    with db() as c:
        rows = c.execute('SELECT id,customer_id,customer_name,reason,detail,balance,n,created FROM cust_backups WHERE customer_id=? ORDER BY id DESC', (cid,)).fetchall()
    return jsonify([dict(r) for r in rows])
@app.get('/api/cust-backups/<int:i>')
def cust_backup_get(i):
    with db() as c: r = c.execute('SELECT * FROM cust_backups WHERE id=?', (i,)).fetchone()
    if not r: return jsonify(error='invalid_backup'), 404
    d = dict(r); d['data'] = json.loads(d['data']); return jsonify(d)
def pdf_resp(data, fname):
    ascii_name = ''.join(ch if ch.isascii() and (ch.isalnum() or ch in '._-') else '_' for ch in fname)
    return Response(data, mimetype='application/pdf', headers={
        'Content-Disposition': f"attachment; filename={ascii_name}; filename*=UTF-8''{urllib.parse.quote(fname)}"})
def pdf_lang(): return request.args.get('lang', 'gl')

# def desktop_dir():
#     """Windows ma asli Desktop (OneDrive vali pan), nahi to ~/Desktop."""
#     if os.name == 'nt':
#         try:
#             import ctypes; from ctypes import wintypes
#             buf = ctypes.create_unicode_buffer(wintypes.MAX_PATH)
#             ctypes.windll.shell32.SHGetFolderPathW(None, 0x10, None, 0, buf)   # CSIDL_DESKTOPDIRECTORY
#             if buf.value and os.path.isdir(buf.value): return buf.value
#         except Exception: pass
#     p = os.path.join(os.path.expanduser('~'), 'Desktop')
#     return p if os.path.isdir(p) else os.path.expanduser('~')
def desktop_dir():
    """Windows ma asli Desktop (OneDrive vali pan), Ubuntu ma xdg-user-dir DESKTOP athva ~/Desktop."""
    if os.name == 'nt':
        try:
            import ctypes; from ctypes import wintypes
            buf = ctypes.create_unicode_buffer(wintypes.MAX_PATH)
            ctypes.windll.shell32.SHGetFolderPathW(None, 0x10, None, 0, buf)
            if buf.value and os.path.isdir(buf.value): return buf.value
        except Exception: pass
    else:
        try:
            import subprocess
            out = subprocess.check_output(['xdg-user-dir', 'DESKTOP'], text=True).strip()
            if out and os.path.isdir(out): return out
        except Exception: pass
    p = os.path.join(os.path.expanduser('~'), 'Desktop')
    return p if os.path.isdir(p) else os.path.expanduser('~')
def safe_name(s): return ''.join('_' if ch in '\\/:*?"<>|\r\n\t' else ch for ch in s).strip() or 'khata'

def build_pdf(kind, i, lang):
    """-> (pdf bytes, file name). ImportError = fpdf2 nathi, LookupError = record nathi."""
    import pdfgen as g
    day = time.strftime('%Y-%m-%d')
    lang = lang if lang in ('gu', 'gl', 'en') else 'gl'
    pre, allp = {'gu': ('ખાતું', 'ખાતું_બધા_ગ્રાહક'), 'gl': ('khata', 'khata_badha_customer'), 'en': ('statement', 'statement_all_customers')}[lang]   # file nu naam bhasha mujab
    with db() as c:
        if kind == 'backup':      # ek customer, te backup vakhte no hisab
            r = c.execute('SELECT * FROM cust_backups WHERE id=?', (i,)).fetchone()
            if not r: raise LookupError
            d = json.loads(r['data'])
            return g.customer_pdf(FONTS, lang, d['customer'], d['txns'], r['created'][:16], (BKP, UP)), f"{pre}_{r['customer_name']}_{r['created'][:10]}.pdf"
        if kind == 'customer':    # ek customer, atyar no hisab
            cu = c.execute('SELECT * FROM customers WHERE id=?', (i,)).fetchone()
            if not cu: raise LookupError
            tx = [dict(r) for r in c.execute('SELECT * FROM txns WHERE customer_id=? ORDER BY date, id', (i,))]
            return g.customer_pdf(FONTS, lang, dict(cu), tx, None, (UP,)), f"{pre}_{cu['name']}_{day}.pdf"
        # all: badha customer, naam sathe total
        cs = c.execute('SELECT * FROM customers ORDER BY name COLLATE NOCASE').fetchall()
        items = [(dict(cu), [dict(r) for r in c.execute('SELECT * FROM txns WHERE customer_id=? ORDER BY date, id', (cu['id'],))]) for cu in cs]
        return g.all_pdf(FONTS, lang, items, None, (UP,)), f'{allp}_{day}.pdf'

def pdf_error(ex):
    if isinstance(ex, ImportError): return jsonify(error='pdf_missing', detail=str(ex)), 500
    if isinstance(ex, LookupError): return jsonify(error='invalid_backup'), 404
    return jsonify(error='pdf_failed', detail=f'{type(ex).__name__}: {ex}'), 500

@app.post('/api/pdf-save')   # PDF generate kari ne Desktop/KhataDesk PDF folder ma save kare
def pdf_save():
    d = request.json or {}
    try:
        data, fname = build_pdf(d.get('kind'), d.get('id'), d.get('lang', 'gl'))
        folder = os.path.join(desktop_dir(), 'KhataDesk PDF'); os.makedirs(folder, exist_ok=True)
        base, ext = os.path.splitext(safe_name(fname)); path = os.path.join(folder, f"{base}_{time.strftime('%H%M%S')}{ext}"); k = 1
        while os.path.exists(path): k += 1; path = os.path.join(folder, f"{base}_{time.strftime('%H%M%S')}_{k}{ext}")
        with open(path, 'wb') as f: f.write(data)
    except Exception as ex: return pdf_error(ex)
    return jsonify(path=path, folder=folder, name=os.path.basename(path))

@app.get('/api/cust-backups/<int:i>/pdf')
def cust_backup_pdf(i):
    try: data, fname = build_pdf('backup', i, pdf_lang())
    except Exception as ex: return pdf_error(ex)
    return pdf_resp(data, fname)
@app.get('/api/customers/<int:i>/pdf')
def customer_pdf(i):
    try: data, fname = build_pdf('customer', i, pdf_lang())
    except Exception as ex: return pdf_error(ex)
    return pdf_resp(data, fname)
@app.get('/api/all-pdf')
def all_customers_pdf():
    try: data, fname = build_pdf('all', 0, pdf_lang())
    except Exception as ex: return pdf_error(ex)
    return pdf_resp(data, fname)

@app.post('/api/restore')
def restore():
    f = request.files.get('file')
    if not f: return jsonify(error='file_required'), 400
    make_backup()  # restore pehla safety backup
    tmp = os.path.join(DATA, 'restore.zip'); f.save(tmp)
    try:
        with zipfile.ZipFile(tmp) as z:
            if 'khata.db' not in z.namelist(): return jsonify(error='invalid_backup'), 400
            z.extract('khata.db', DATA); shutil.move(os.path.join(DATA, 'khata.db'), DB)
            for n in z.namelist():
                if n.startswith('uploads/') and not n.endswith('/'):
                    open(os.path.join(UP, os.path.basename(n)), 'wb').write(z.read(n))
                if n.startswith('backup_photos/') and not n.endswith('/'):
                    open(os.path.join(BKP, os.path.basename(n)), 'wb').write(z.read(n))
    finally: os.remove(tmp)
    return jsonify(ok=1)

if __name__ == '__main__':
    if not any(f.startswith('khata_backup_' + time.strftime('%Y%m%d')) and '_delete' not in f for f in os.listdir(BK)): make_backup()  # roj no auto backup
    threading.Thread(target=lambda: app.run(port=5055, use_reloader=False), daemon=True).start()
    try:
        import webview; webview.create_window('KhataDesk', 'http://127.0.0.1:5055', width=1100, height=720); webview.start()
    except ImportError:
        import webbrowser; webbrowser.open('http://127.0.0.1:5055')
        try: input('Browser ma khulyu. Band karva Enter dabavo...')
        except (RuntimeError, EOFError): threading.Event().wait()
