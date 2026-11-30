# KhataDesk PDF: ek customer nu ane badha customer nu (naam sathe). Gujarati text mate fpdf2 + uharfbuzz (text shaping).
import os, io, datetime
from fpdf import FPDF

L = {  # [gujarati, gujlish, english]
 'title_cust': ('ગ્રાહક હિસાબ', 'Customer hisab', 'Customer Statement'),
 'title_all': ('બધા ગ્રાહકોનો હિસાબ', 'Badha customer no hisab', 'All Customers Summary'),
 'time': ('સમય', 'Samay', 'Time'),
 'phone': ('મોબાઇલ', 'Mobile', 'Mobile'),
 'address': ('સરનામું', 'Address', 'Address'),
 'date': ('તારીખ', 'Date', 'Date'),
 'note': ('નોંધ', 'Note', 'Note'),
 'mode': ('રીત', 'Rit', 'Mode'),
 'cash': ('કેશ', 'Cash', 'Cash'),
 'cheque': ('ચેક', 'Cheque', 'Cheque'),
 'gpay': ('GPay', 'GPay', 'GPay'),
 'debit': ('ડેબિટ (ઉધાર)', 'Debit (Udhar)', 'Debit'),
 'credit': ('ક્રેડિટ (જમા)', 'Credit (Jama)', 'Credit'),
 'total': ('કુલ', 'Kul', 'Total'),
 'balance': ('બાકી', 'Baki', 'Balance'),
 'name': ('નામ', 'Naam', 'Name'),
 'get': ('લેવાના', 'leva na', 'to receive'),
 'give': ('આપવાના', 'aapva na', 'to give'),
 'noentry': ('કોઈ એન્ટ્રી નથી', 'Koi entry nathi', 'No entries'),
 'customers': ('ગ્રાહકો', 'Customers', 'Customers'),
 'tget': ('કુલ લેવાના', 'Kul leva na', 'Total to receive'),
 'tgive': ('કુલ આપવાના', 'Kul aapva na', 'Total to give'),
 'photos': ('ફોટા', 'Photo', 'Photos'),
 'details': ('ગ્રાહક મુજબ વિગત', 'Customer mujab vigat', 'Customer-wise details'),
}
RED, GREEN, GREY, INK, HEAD = (179, 38, 30), (11, 122, 90), (100, 114, 127), (20, 32, 43), (232, 237, 242)

def fd(s):
    s = str(s or '')
    return s[8:10] + '-' + s[5:7] + '-' + s[:4] + s[10:] if len(s) >= 10 and s[4] == '-' and s[7] == '-' else s   # 2026-11-23 -> 23-11-2026

def money(x):
    x = round(float(x), 2); neg = x < 0; x = abs(x)
    s = f'{x:.2f}'; ip, fp = s.split('.')
    if len(ip) > 3:  # Indian grouping 1,23,456
        h, t = ip[:-3], ip[-3:]; parts = []
        while len(h) > 2: parts.insert(0, h[-2:]); h = h[:-2]
        if h: parts.insert(0, h)
        ip = ','.join(parts + [t])
    return ('-' if neg else '') + '₹' + ip + ('' if fp == '00' else '.' + fp)

class Doc(FPDF):
    def __init__(self, fonts, lang, title):
        super().__init__('P', 'mm', 'A4')
        self.li = {'gu': 0, 'gl': 1, 'en': 2}.get(lang, 1); self.ttl = title
        for fam, base in (('N', 'NotoSans'), ('G', 'NotoSansGujarati')):
            self.add_font(fam, '', os.path.join(fonts, base + '-Regular.ttf'))
            self.add_font(fam, 'B', os.path.join(fonts, base + '-Bold.ttf'))
        try: self.set_text_shaping(True)   # uharfbuzz hoy to Gujarati barabar (conjuncts)
        except Exception: pass
        self.set_fallback_fonts(['G'])
        self.set_auto_page_break(True, 16); self.set_margins(14, 14, 14); self.alias_nb_pages()
        self.set_title(title); self.set_author('KhataDesk'); self.add_page()
    def t(self, k): return L[k][self.li]
    def font(self, style='', size=10):
        # fallback (Gujarati) font vaparya pachi next cell ma ank bagde che - etle darek vakhte font reset kariye
        self.set_font('G', style, size); self.set_font('N', style, size)
    def footer(self):
        self.set_y(-11); self.font('', 8); self.set_text_color(*GREY)
        self.cell(0, 5, f'© KhataDesk  ·  Created by Khush Dobariya  ·  {self.ttl}  ·  {self.page_no()}/{{nb}}', align='C')
    def fit(self, text, w):
        text = str(text or '')
        if self.get_string_width(text) <= w - 2: return text
        while text and self.get_string_width(text + '…') > w - 2: text = text[:-1]
        return text + '…'
    def row(self, cols, vals, h=7, bold=False, fill=None, colors=None):
        self.font('B' if bold else '', 10)
        if fill: self.set_fill_color(*fill)
        self.set_draw_color(216, 222, 228)
        for i, ((w, al), v) in enumerate(zip(cols, vals)):
            self.font('B' if bold else '', 10)   # darek cell pehla font reset
            self.set_text_color(*((colors or {}).get(i) or INK))
            self.cell(w, h, self.fit(v, w), border='B', align=al, fill=bool(fill))
        self.ln(h)
    def need(self, h):
        if self.get_y() + h > self.h - 18: self.add_page()

def _bal_text(d, b):
    return money(abs(b)) + ('  ' + d.t('get') if b > 0 else '  ' + d.t('give') if b < 0 else '')

def _customer_block(d, c, txns, big=True):
    d.need(40)
    d.font('B', 16 if big else 13); d.set_text_color(*INK); d.cell(0, 9, c['name'], new_x='LMARGIN', new_y='NEXT')
    d.font('', 10); d.set_text_color(*GREY)
    info = '   ·   '.join(x for x in ((d.t('phone') + ': ' + c['phone']) if c.get('phone') else '', (d.t('address') + ': ' + c['address']) if c.get('address') else '') if x)
    if info: d.cell(0, 6, info, new_x='LMARGIN', new_y='NEXT')
    d.ln(2)
    cols = [(24, 'L'), (22, 'L'), (56, 'L'), (40, 'R'), (40, 'R')]
    def head(): d.row(cols, [d.t('date'), d.t('mode'), d.t('note'), d.t('debit'), d.t('credit')], bold=True, fill=HEAD)
    head(); dr = cr = 0
    if not txns:
        d.font('', 10); d.set_text_color(*GREY); d.cell(0, 8, d.t('noentry'), new_x='LMARGIN', new_y='NEXT')
    for t in txns:
        if d.get_y() + 7 > d.h - 18: d.add_page(); head()
        isd = t['type'] == 'debit'; dr += t['amount'] if isd else 0; cr += 0 if isd else t['amount']
        d.row(cols, [fd(t['date']), d.t(t.get('mode') if t.get('mode') in ('cash', 'cheque', 'gpay') else 'cash'), t['note'], money(t['amount']) if isd else '', '' if isd else money(t['amount'])], colors={3: RED, 4: GREEN})
    d.need(18)
    d.row(cols, [d.t('total'), '', '', money(dr), money(cr)], bold=True, colors={3: RED, 4: GREEN})
    b = dr - cr; d.ln(2); d.font('B', 12); d.set_text_color(*(RED if b > 0 else GREEN if b < 0 else INK))
    d.cell(0, 8, f"{d.t('balance')}: {_bal_text(d, b)}", align='R', new_x='LMARGIN', new_y='NEXT')
    return b


def _photos(d, txns, dirs, inline=False):
    """Entries na photos (check photo) PDF ma, 2 kolam ma."""
    try: from PIL import Image
    except ImportError: return
    items = []
    for t in txns:
        for base in dirs:
            fp = os.path.join(base, t['photo']) if t.get('photo') else None
            if fp and os.path.exists(fp): items.append((t, fp)); break
    if not items: return
    if inline: d.need(90); d.ln(3); d.font('B', 11)
    else: d.add_page(); d.font('B', 14)
    d.set_text_color(*INK); d.cell(0, 9, d.t('photos'), new_x='LMARGIN', new_y='NEXT'); d.ln(2)
    W, H, ROW = 88, 68, 80; col = 0; y = d.get_y()
    for t, fp in items:
        try:
            im = Image.open(fp); im = im.convert('RGB'); im.thumbnail((1000, 1000)); buf = io.BytesIO(); im.save(buf, 'JPEG', quality=80); buf.seek(0)
        except Exception: continue
        if col == 0 and y + ROW > d.h - 18: d.add_page(); y = d.get_y()
        iw, ih = im.size; k = min(W / iw, H / ih); w, h = iw * k, ih * k; x = 14 + col * (W + 6)
        d.image(buf, x=x, y=y, w=w, h=h)
        d.set_xy(x, y + h + 1); d.font('', 9); d.set_text_color(*(RED if t['type'] == 'debit' else GREEN))
        d.cell(W, 5, d.fit(f"{fd(t['date'])}  ·  {money(t['amount'])}" + (f"  ·  {t['note']}" if t.get('note') else ''), W))
        col += 1
        if col == 2: col = 0; y += ROW

def customer_pdf(fonts, lang, cust, txns, stamp=None, photo_dirs=()):
    d = Doc(fonts, lang, cust['name']); stamp = stamp or datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    d.font('', 9); d.set_text_color(*GREY); d.cell(0, 5, f"{d.t('title_cust')}  ·  {d.t('time')}: {stamp}", new_x='LMARGIN', new_y='NEXT'); d.ln(3)
    _customer_block(d, cust, txns)
    _photos(d, txns, photo_dirs)
    return bytes(d.output())

def all_pdf(fonts, lang, items, stamp=None, photo_dirs=()):
    """items: [(customer_dict, [txn_dict...]), ...]"""
    d = Doc(fonts, lang, L['title_all'][d_i(lang)]); stamp = stamp or datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    d.font('B', 17); d.set_text_color(*INK); d.cell(0, 10, d.t('title_all'), new_x='LMARGIN', new_y='NEXT')
    d.font('', 9); d.set_text_color(*GREY); d.cell(0, 5, f"{d.t('time')}: {stamp}   ·   {d.t('customers')}: {len(items)}", new_x='LMARGIN', new_y='NEXT'); d.ln(3)
    cols = [(10, 'L'), (60, 'L'), (30, 'L'), (28, 'R'), (28, 'R'), (26, 'R')]
    def head(): d.row(cols, ['#', d.t('name'), d.t('phone'), d.t('debit').split(' (')[0], d.t('credit').split(' (')[0], d.t('balance')], bold=True, fill=HEAD)
    head(); TD = TC = get = give = 0
    for n, (c, tx) in enumerate(items, 1):
        dr = sum(t['amount'] for t in tx if t['type'] == 'debit'); cr = sum(t['amount'] for t in tx if t['type'] == 'credit'); b = dr - cr
        TD += dr; TC += cr; get += max(b, 0); give += max(-b, 0)
        if d.get_y() + 7 > d.h - 18: d.add_page(); head()
        d.row(cols, [n, c['name'], c.get('phone') or '', money(dr), money(cr), money(abs(b))], colors={3: RED, 4: GREEN, 5: RED if b > 0 else GREEN if b < 0 else INK})
    d.need(30); d.row(cols, ['', d.t('total'), '', money(TD), money(TC), ''], bold=True, colors={3: RED, 4: GREEN})
    d.ln(3); d.font('B', 11)
    d.set_text_color(*RED); d.cell(0, 7, f"{d.t('tget')}: {money(get)}", align='R', new_x='LMARGIN', new_y='NEXT')
    d.set_text_color(*GREEN); d.cell(0, 7, f"{d.t('tgive')}: {money(give)}", align='R', new_x='LMARGIN', new_y='NEXT')
    d.add_page(); d.font('B', 15); d.set_text_color(*INK); d.cell(0, 9, d.t('details'), new_x='LMARGIN', new_y='NEXT'); d.ln(2)
    for c, tx in items:
        d.need(50); _customer_block(d, c, tx, big=False); _photos(d, tx, photo_dirs, inline=True); d.ln(8)
    return bytes(d.output())

def d_i(lang): return {'gu': 0, 'gl': 1, 'en': 2}.get(lang, 1)
