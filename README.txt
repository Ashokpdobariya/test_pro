KhataDesk - local Khatabook (Python + React)
LOGIN:    app khole tyare login page aave. Pehlo login: username // milan // password // 12345678 // (badalva: authentication/auth.py ma upar 2 line). Password ma number, akshar, symbol badhu chalse.
SETUP:   (ek j vaar, internet joiye) setup_with_winget.bat double-click karo. WebView2 winget thi install thase, ane Python + libraries aa folder ni andar (runtime\) j aavse - system ma Python install nathi thatu. Desktop par KhataDesk icon banse.
         Pachhi icon athva run.bat thi chalavo. Folder Pendrive ma copy karo to bija Windows PC ma pan Python vagar chalse (WebView2 hovu joiye; na hoy to bija PC par setup_with_winget.bat ek vaar chalavo).
Chalava: icon par double-click (athva run.bat). Linux/Mac: pip install -r requirements.txt && python app.py
Data:    data/khata.db  ane  data/uploads/ (check photos)
Backup:  app ma Backup button -> backups/khata_backup_*.zip (roj pehli vaar auto backup pan bane). Restore button thi pacho lavo.
Tip:     backups folder ne roj Pendrive / Google Drive ma copy karjo.
Delete:  customer ke entry delete karta pehla auto backup bane (backups/*_delete.zip). Bhul thi delete thay to Restore thi pacho lavo.
Bhasha:  app ni upar ni dropdown thi Gujarati / Gujlish / English select karo.
Customer backup: darek entry add/delete ane customer delete vakhte te customer nu backup (data/khata.db ma) aapoaap bane. Customer ni screen ma Backup button athva Backup page ni dropdown thi juo, PDF download karo.
PDF:     Backup page ma - ek customer ni PDF athva "Badha customer ni PDF (naam sathe)". PDF mate: pip install -r requirements.txt (fpdf2 + uharfbuzz), fonts/ folder rakhvo.
Gam/Shahar: static/locations/places.js ma list che. Navo customer ma Address dropdown ma te aave. Navo gam umervo hoy to tya ek line add karo.
Photos: customer backup ma check photos pan save thay (backups/photos/), customer PDF ma pan photos aave. Full backup zip ma backup_photos/ pan hoy.

UBUNTU / LINUX SETUP:
  1. Terminal ma aa folder kholo ane ek j vaar chalavo:
     chmod +x setup_ubuntu.sh && ./setup_ubuntu.sh
  2. Aa script aa folder ni andar j 'venv/' environment banavse, badhi libraries install karse, ane Desktop + App Menu ma 'KhataDesk' icon banavse.
  3. Pachhi Desktop icon par double-click karo athva './run_ubuntu.sh' chalavo.
