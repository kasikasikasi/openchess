<div align="center">

<img src="docs/hero.webp" alt="Four screens: the learning path, a lesson with a red arrow showing the threat, a game review, and a different move being tried on the board" width="100%">

# Think First

**Learn chess from your own games.** A free review of every game you play on chess.com, Lichess or PlayStrategy, a course where you play every idea, and a Roman coach who talks you through it.

### [Try it in your browser](https://kasikasikasi.github.io/openchess/)

Nothing to install and no account. Type your username, or open the example game.

[What you get](#what-you-get) · [Run it yourself](#run-it-yourself) · [Your data](#your-data) · [Put it on your phone](#put-it-on-your-phone) · [Contribute](CONTRIBUTING.md)

</div>

<img align="right" src="docs/demo.webp" alt="A username is typed, a game is reviewed, and a different move is tried on the board" width="260">

## Why

Most reviews tell you which move was best. They rarely tell you why yours wasn't.

Here you can find out by playing. Drag any piece in any position of your game, and the engine answers with its best move. Keep going until you see what goes wrong, then step back.

The coach keeps it short: a line or two per move, with arrows on the board. Stockfish and plain rules decide what the coach says, so there is no AI guessing at your chess.

The course has 68 lessons and 11 tests. There are no films in it. You make the moves.

<br clear="right">

## Run it yourself

On your own computer you also get statistics from every game you have played, the same progress on all your devices, and a coach you can ask questions.

You need [Node.js](https://nodejs.org) 22.15 or later.

```bash
npm install
```

```bash
npm start
```

Open <http://localhost:4000> and type your chess.com, Lichess or PlayStrategy username. That's it. Your latest ten games come in, the engine goes through them, and new ones show up while the app is open.

## What you get

| | In the browser | Run it yourself | + your Claude |
| --- | :---: | :---: | :---: |
| Your games from chess.com, Lichess or PlayStrategy, reviewed on their own | ✓ | ✓ | ✓ |
| Try your own moves in a review, and the engine plays back | ✓ | ✓ | ✓ |
| Review any game you paste in | ✓ | ✓ | ✓ |
| 68 lessons and 11 tests, all played on the board | ✓ | ✓ | ✓ |
| Play against the coach and six opponents, 600 to 1800 | ✓ | ✓ | ✓ |
| Named openings to look at and play through | ✓ | ✓ | ✓ |
| Statistics | latest games | every game | every game |
| The same progress on phone and computer | | ✓ | ✓ |
| Ask the coach about any move | | | ✓ |

<table>
<tr>
<td width="25%"><img src="docs/lesson.webp" alt="A lesson"></td>
<td width="25%"><img src="docs/openings.webp" alt="The openings page"></td>
<td width="25%"><img src="docs/review.webp" alt="A game review"></td>
<td width="25%"><img src="docs/play.webp" alt="Choosing an opponent"></td>
</tr>
<tr>
<td><b>Learn.</b> You make the move. The coach says why, with arrows.</td>
<td><b>Openings.</b> Tick them off as you learn them.</td>
<td><b>Review.</b> Every move gets a mark and a reason.</td>
<td><b>Play.</b> The coach can stop you before a big mistake.</td>
</tr>
</table>

### Ask the coach

Tap the question mark in a review and ask: *why not take the pawn?* Claude gets the position, the engine's best lines and the last moves. If you ask about a move the engine hasn't looked at, Claude is told to try it on the engine before it answers. The answer comes in the coach's bubble, with the squares marked on the board.

Sign in once on your computer, or use an API key:

```bash
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

You can also paste a key on the first screen or in the settings. Questions are billed to your own Anthropic account. The app uses the newest Opus on your account, which may require 30-day data retention. Set `CLAUDE_MODEL` to pick another model.

### Give the coach a voice

Without setup, your phone or browser reads the text aloud. With an [ElevenLabs](https://elevenlabs.io) key and a voice you like, the coach gets a real one. Each sentence is bought once and then saved.

All settings are in [`.env.example`](.env.example). Copy it to `.env`.

## Your data

**In the browser** everything stays in that browser. There is no server behind the page. If you clear the site's data, your progress is gone.

**When you run it yourself** your progress, your games and any key you paste in the app are in the `data/` folder on your computer, or in your own Cloudflare account if you put the app there.

There is no account and no tracking in either.

- **chess.com, Lichess or PlayStrategy** gets your username when the app fetches your games from its public API.
- **Anthropic** gets the position, the moves and your question, only when you ask one.
- **ElevenLabs** gets the sentence to read, only if you added a key.

A key you paste in the app is stored on the server and never sent back to the browser. Without a password the app only answers on the computer it runs on.

## Put it on your phone

**On your home network.** Set a password, start it, and open your computer's address on the phone:

```bash
PASSWORD="something long" npm start
```

This is plain http, so only do it on a network you trust.

**On the internet, with Cloudflare.** The same code runs as a Worker. Log in, publish, then set your password:

```bash
npx wrangler login
```

```bash
npm run deploy
```

```bash
npx wrangler secret put PASSWORD -c server/wrangler.jsonc
```

Until the password is set, nobody gets in. Then open the address on your phone and add it to the home screen. It works as an app, and the course works offline.

## How it is built

Plain HTML and JavaScript modules, no build step and one dependency, the Anthropic SDK. Identifiers and file names in the code are Swedish, while the comments and the texts are English. There is a [short glossary](docs/lessons.md#swedish-words-in-the-code).

```
site/      the app: the path, lessons, board, reviews. The course is in site/kurs/
server/    your games, the engine and your progress. start.mjs runs it on your computer, worker.js on Cloudflare
skript/    checks the course against the engine
prov/      npm test
```

The browser version is the same `site/` folder, built with `node skript/bygg-ut.mjs webb`. `site/webb.js` answers instead of the server.

The engine decides what is true. The marks and the coach's explanations come from Stockfish and plain rules, so they work without any AI.

- **Change the course:** [docs/lessons.md](docs/lessons.md).
- **Change your picture:** `site/avatar.js`.
- **Run the tests:** `npm test` starts the app against a made-up chess.com, Lichess, PlayStrategy and Claude, so it costs nothing.

## Credits

Built on [Stockfish](https://stockfishchess.org) through [Stockfish.js](https://github.com/nmrugg/stockfish.js), [chess.js](https://github.com/jhlywa/chess.js), and the open puzzles, games and opening names from [Lichess](https://lichess.org). Details in [NOTICE.md](NOTICE.md).

The screenshots show made-up players with famous old games.

Not affiliated with or endorsed by Chess.com, Lichess or PlayStrategy.

## License

[GPL-3.0-or-later](LICENSE)
