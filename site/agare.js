// Whose app this is. Here it is whoever runs it: you enter the chess.com name and the keys in the app (egen.js).
// HEMMA: addresses where the app stays in the phone and sends a logged out user to the login. On your own computer none of it is needed.
// WEBB: the page runs without a server (webb.js).
export const WEBB=!!globalThis.document?.querySelector?.('meta[name=webb]'),REPO='https://github.com/kasikasikasi/think-first';
export const AGARE={cc:'',namn:'',egen:true},HEMMA=/^(?!localhost$|127\.0\.0\.1$)/;
