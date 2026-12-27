# For coding agents

Think First: a chess course and game review. Plain HTML and ES modules, no build step.

- `npm start` runs it on <http://localhost:4000>. `npm test` takes about a minute, needs no keys and must pass.
- `site/` runs in the browser. `server/start.mjs` is the server on a computer, `server/worker.js` the same on Cloudflare. `node skript/bygg-ut.mjs webb` builds the version without a server into `ut/`, where `site/webb.js` answers instead.
- Reviews: `site/partier.js` gets the game and the engine's scores, `site/bedom.js` turns them into marks and sentences, `site/granskning.js` shows them.
- Games are read in `site/kallor.js` and `site/omvandla.js`. Add a new chess site there.
- The course is in `site/kurs/`. Read `docs/lessons.md` before changing it, and run the check it describes.
- Names are Swedish. The glossary is in `docs/lessons.md`. Comments and everything the player sees are English.
- Progress is saved under `tankforst1` in localStorage. Add fields in `blank()` in `site/lager.js`, never rename them: people would lose their progress.
- Never put a real player's name or games in the repository. `prov/demo.mjs` has made-up ones.
