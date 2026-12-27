# Writing a lesson

A chapter is one file, `site/kurs/<chapter>.js`. Add its name to `AVSNITT` in `site/avsnitt.js` and it shows up on the path. There is no build step: save, reload, play it.

```js
{ id:'tempo', namn:'Win a tempo', ikon:'tempo',
  in:'…',      // what the coach says first, 70 characters at most
  regel:'…',   // the one thing to remember, said last
  kan:'…',     // "Now you can …", said on the path when the lesson is done
  steg:[ … eight to ten steps … ] }
```

Moves are written from square to square: `g1f3`, `e7e8q`. `fen` is the position before anything happens, and the board turns so that the learner sits at the bottom. Arrows: `e2e4` is the learner's idea, `e2e4!` the opponent's threat, `e2e4+` the answer.

## Steps

| `t` | What the learner does | Fields |
| --- | --- | --- |
| `visa` | Watches one idea and plays the key move | `fen`, `takt:[{s, drag?, pilar?, rutor?}]` |
| `drag` | Finds the move, one to four in a row | `fen`, `s`, `rad:[own, reply, own …]`, `ok`, `aven:[equally good moves]` |
| `tryck` | Taps the right squares | `fen`, `s`, `rutor:[…]`, `ok` |
| `val` | Picks an answer | `fen`, `s`, `val:[…]`, `r:0`, `ok` |
| `finns` | Decides whether there is anything here at all | `fen`, `ja:true, rad, ok` or `ja:false, forsok, mot:[…], varfor` |
| `spela` | Plays on against the engine to a goal | `fen`, `s`, `mal:'matt' \| 'vinst' \| 'halla' \| 'forvandla'`, `drag`, `niva`, `ok` |

Any step with moves can also say what happens after a wrong one: `fel:{'h2h3':'…'}` is what the coach says, `felSvar:{'h2h3':'g7f6'}` plays the reply that punishes it, and `nastan:['h2h3']` means the move was fine but not the one you're looking for.

A chapter ends with `prov:{steg:[…]}`: ten `drag` and `finns` steps, each with `ur:'<lesson id>'` so that the right lesson opens again after a miss.

## What makes a good one

1. The idea happens on the board, and the learner plays the move that matters.
2. They point out what makes it work.
3. They do it alone, with other pieces, on another part of the board.
4. One position looks right and isn't. They get to see why.
5. The last steps come from real games, with no hint about what to look for.

Every sentence should be false in some other position. If you can paste it anywhere, it is too general.

## Check it

```bash
node skript/kolla-kurs.mjs hot --lektion losa-pjaser
```

This plays every line, and asks the engine whether your move is best and whether you forgot one that is just as good. It also checks that every piece named in the text stands where you say it does. Leave out `--lektion` to check a whole chapter.

With [Stockfish](https://stockfishchess.org/download/) installed it goes a lot faster, and the answers are better:

```bash
STOCKFISH=$(which stockfish) node skript/kolla-kurs.mjs hot
```

`node skript/rita.mjs "<fen>"` prints a position and what the engine thinks of it.

## Swedish words in the code

Identifiers and file names are Swedish, without the dots and rings: `varfor` is *varför*. These come up the most:

| Swedish | English |
| --- | --- |
| `lektion` | lesson |
| `avsnitt` | chapter |
| `steg` | step |
| `drag` | move |
| `spela` | play |
| `granska` | review |
| `parti` | game |
| `motor` | engine |
| `varfor` | why |
| `rost` | voice |
| `brade` | board |
| `framsteg` | progress |
