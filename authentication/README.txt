KhataDesk - LOGIN (authentication folder)
=========================================

LOGIN
  Username : admin
  Password : Khata@123

USERNAME / PASSWORD KEVI RITE BADALVA
  1) authentication/auth.py file khololo (Notepad ma chalse).
  2) Upar "AHI BADLO" vali jagya ma aa 2 line chhe:
         DEFAULT_USERNAME = "admin"
         DEFAULT_PASSWORD = "Khata@123"
     "" ni andar navu username / password lakho.
  3) File save karo ane app fari chalu karo. Have navu login chalse. Biju kai karvanu nathi.

  Password ma akshar, number, symbol (@ # $ % & * ...), space, ગુજરાતી - badhu chalse.
  (Quote " ni andar " pote lakhvu hoy to pehla backslash lagavo: \"  - baki badhu seedhu lakhi shakay.)

LOGIN SHU KARE CHE
  * App khole tyare pehla login page aave che. Username/password vagar kai khulatu nathi
    (customers, entries, photos, backup, PDF - badhu band).
  * App band kari ne fari khole to farithi login magse.
  * Khotu password 5 vaar nakho to 30 second mate lock thai jay che.
  * Left side ma "Logout" button thi koi pan vakhte logout thai shakay.

settings.py ma badli shakay
  MAX_FAILED_ATTEMPTS / LOCK_SECONDS : khota prayas ane lock no samay
  IDLE_TIMEOUT_MINUTES               : aatla minute kai na karo to auto-logout (0 = band)

FILES
  auth.py       - username/password (upar) + login logic
  login.html    - login page
  settings.py   - lock / auto-logout limits

NOTE
  Password aa file ma plain text ma che, etle aa folder / project koi ne share na karo.
  Exe banavo (build_exe.bat) to username/password badalva pachhi exe fari banavvo padse.
