"""Username / password badalva mate (app band hoy tyare pan chale; bhulai gayo hoy to pan):
    python authentication/set_login.py
"""
import os, sys, getpass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from authentication import settings as S
from authentication.auth import set_credentials, check_pw

user = input(f'Navu username [{S.DEFAULT_USERNAME}]: ').strip() or S.DEFAULT_USERNAME
pw = getpass.getpass('Navo password (type karta dekhase nahi): ')
if check_pw(pw): sys.exit(f'Password ochha ma ochha {S.MIN_PASSWORD_LENGTH} akshar no hovo joye.')
if pw != getpass.getpass('Password fari lakho: '): sys.exit('Banne password sarkha nathi.')
set_credentials(ROOT, user, pw)
print('Thai gayu. Have aa username/password thi login karo.')
