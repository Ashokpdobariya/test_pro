"""KhataDesk authentication: login page + session guard.

USERNAME / PASSWORD BADALVA: niche ni 2 line badlo, file save karo ane app fari chalu karo. Bas.
Password ma akshar, number, symbol (@ # $ % ...), space, ગુજરાતી - badhu chalse.
"""
import os, hmac, secrets, time
from flask import Blueprint, request, jsonify, session, redirect, send_from_directory
from . import settings as S

# =====================  AHI BADLO  =====================
DEFAULT_USERNAME = "milan"
DEFAULT_PASSWORD = "12345678"
# =======================================================

HERE = os.path.dirname(os.path.abspath(__file__))    # login.html ahi che
BOOT = secrets.token_hex(16)    # app chalu thay tyare navo token -> app fari khole to darek vakhte login magse

def verify_credentials(username, password):
    ok_user = hmac.compare_digest((username or '').encode('utf-8'), DEFAULT_USERNAME.encode('utf-8'))
    ok_pw = hmac.compare_digest((password or '').encode('utf-8'), DEFAULT_PASSWORD.encode('utf-8'))
    return ok_user and ok_pw      # banne check (timing thi koi guess na kari shake)

def init_auth(app):
    app.secret_key = secrets.token_hex(32)     # session sign karva mate (app chale tyare navi banse)
    app.config.update(SESSION_COOKIE_NAME='khata_session', SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE='Strict')
    bp = Blueprint('auth', __name__, url_prefix='/auth'); st = dict(fails=0, lock=0.0)

    def logged_in():
        if session.get('boot') != BOOT or not session.get('u'): return False
        if S.IDLE_TIMEOUT_MINUTES and time.time() - session.get('last', 0) > S.IDLE_TIMEOUT_MINUTES * 60:
            session.clear(); return False
        session['last'] = time.time(); return True

    def fail():     # khotu password: gino, vadhare thay to lock
        st['fails'] += 1; time.sleep(0.4)
        if st['fails'] >= S.MAX_FAILED_ATTEMPTS: st.update(fails=0, lock=time.time() + S.LOCK_SECONDS)

    @app.before_request
    def guard():    # login sivay badhu (page, API, photos, static files) band
        if request.path == '/auth/login' or logged_in(): return None
        if request.path.startswith(('/api/', '/uploads/', '/auth/')): return jsonify(error='login_required'), 401
        return redirect('/auth/login')

    @bp.get('/login')
    def login_page():
        if logged_in(): return redirect('/')
        return send_from_directory(HERE, 'login.html')

    @bp.post('/login')
    def login():
        left = st['lock'] - time.time()
        if left > 0: return jsonify(error='locked', detail=f'{int(left) + 1}s'), 429
        d = request.get_json(silent=True) or {}
        if not verify_credentials((d.get('username') or '').strip(), d.get('password') or ''):
            fail(); return jsonify(error='bad_login'), 401
        st.update(fails=0, lock=0.0); session.clear()
        session.update(boot=BOOT, u=1, last=time.time())
        return jsonify(ok=1)

    @bp.post('/logout')
    def logout(): session.clear(); return jsonify(ok=1)

    app.register_blueprint(bp)
