# CV

- `cv.html` : source du CV (format A4, une page). Modifier le texte ici.
- `photo.jpg` : photo utilisée ; `photo-alt.png` : l'autre photo de l'ancien CV.
- Le PDF publié sur le site est `public/cv-tefy.pdf`.

## Régénérer le PDF (PowerShell, depuis la racine du projet)

    & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf="$PWD\public\cv-tefy.pdf" "file:///$($PWD -replace '\\','/')/cv/cv.html"
