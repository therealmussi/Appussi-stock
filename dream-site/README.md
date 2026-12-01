# Dream Hall of Fame

Sito statico (nessun backend) che mostra le migliori carriere completate della suite **Dream Sports**:
Dream NBA, Dream NHL, Dream LNH, Dream MLB e Dream NFL.

- `index.html` — pagina dark mobile-first che carica `hof.json` via `fetch`, con filtri per gioco e link alle 5 app.
- `hof.json` — dati della Hall of Fame.

## Formato delle entry di `hof.json`

```json
{
  "game": "nba",
  "name": "Nome del giocatore",
  "verdict": "Etichetta del verdetto di fine carriera",
  "score": 912,
  "rings": 4,
  "mvp": 2,
  "seasons": 18,
  "teams": ["BOS", "LAL"]
}
```

| Campo     | Tipo     | Note                                                          |
| --------- | -------- | ------------------------------------------------------------- |
| `game`    | string   | Uno tra `nba`, `nhl`, `lnh`, `mlb`, `nfl`                     |
| `name`    | string   | Nome del giocatore (max ~24 caratteri, come nel gioco)        |
| `verdict` | string   | Verdetto di fine carriera (dalla Bacheca/Palmarès)            |
| `score`   | number   | Career Score mostrato a fine carriera                         |
| `rings`   | number   | Titoli vinti (0 se nessuno)                                   |
| `mvp`     | number   | MVP vinti (0 se nessuno)                                      |
| `seasons` | number   | Numero di stagioni giocate                                    |
| `teams`   | string[] | ID delle franchigie vestite, in ordine (es. `["MTL", "VGK"]`) |

## Come aggiungere una carriera

1. Completa una carriera in una delle 5 app e copia il riepilogo con il bottone **Copia risultato** nella schermata di fine carriera.
2. Apri una Pull Request che aggiunge (o aggiorna) una entry in `hof.json`, rispettando il formato sopra e l'ordine per `score` decrescente dentro ciascun gioco.
3. Una entry per carriera: usa `name` identico a quello del salvataggio.

Le voci attualmente presenti marcate `Esempio/Example/Exemple` sono dimostrative e verranno rimosse
man mano che arrivano carriere reali.

## Note tecniche

- Nessun backend: GitHub Pages serve i file così come sono. Il `fetch` di `hof.json` richiede che la pagina
  sia servita via HTTP(S) (con `file://` il browser blocca la richiesta).
- Sviluppato da Matteo Mussillon — parte di [Appussi-stock](https://therealmussi.github.io/Appussi-stock/).
