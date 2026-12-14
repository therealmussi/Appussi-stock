# Dream Sports Hub — portale dedicato alla suite Dream

Sito **autonomo e autocontenuto**: HTML/CSS/JS puro, zero build, zero dipendenze.
Puoi pubblicarlo così com'è in un repo qualsiasi di GitHub Pages.

## Cos'ha
- Card per tutte le 7 esperienze + Hall of Fame, stile Dream (dark glass, animazioni, mobile-first)
- **Pop-up promozionale** configurabile (annunci in `ANNOUNCEMENTS` dentro `index.html`): chiude con ✕ per la sessione, con "Non mostrarlo più" per sempre (localStorage)
- SEO completo: meta description, Open Graph, `robots.txt`, `sitemap.xml`

## Come pubblicarlo SEPARATO da Appussi
1. Crea un **nuovo repo** vuoto (es. `dream-sports-hub`) su GitHub (la creazione del repo la fai tu, io non posso crearne di nuovi).
2. Copia dentro i 3 file di questa cartella (`index.html`, `robots.txt`, `sitemap.xml`).
3. Nel nuovo repo: **Settings → Pages → Deploy from branch → main / (root)**.
4. In `index.html` imposta `DEPLOY = 'root'` (i link puntano a cartelle sorelle, es. `dream-nba/`) e copia in root anche le build dei giochi, oppure cambia gli `href` in `ANNOUNCEMENTS` verso l'URL assoluto di Appussi (es. `https://therealmussi.github.io/Appussi-stock/dream-nba/`).
5. Per farti trovare su Google: **Google Search Console** → aggiungi la proprietà → invia la `sitemap.xml`. L'indicizzazione richiede da qualche giorno a un paio di settimane.

## Come provarlo SUBITO (senza nuovo repo)
Una volta mergiato, è già online a:
`https://therealmussi.github.io/Appussi-stock/dream-hub/`
(con `DEPLOY = 'sub'` i link ai giochi funzionano subito).
