# Contribute

Bug reports, lessons, translations and code are all welcome.

**Found something wrong in a review?** Open an issue with the link to the game, the move, what the coach said and what you think is right. Those are the most useful ones.

**Want to change something?**

1. Fork the repository, then `npm install` and `npm start`.
2. Make the change. The files in `site/` are what the browser runs, so a reload is enough.
3. Run `npm test`. It takes about a minute and needs no keys.
4. Open a pull request that says what changed and how you tried it. Add a screenshot if it can be seen.

For anything big, open an issue first so we don't do the same work twice.

## Good to know

- No build step, no framework. New dependencies need a good reason.
- The engine decides what is true. A sentence from the coach has to hold in the position, and be one a beginner understands.
- One idea per screen. No help texts to explain a button.
- Names in the code are Swedish. [The glossary](docs/lessons.md#swedish-words-in-the-code) has the common ones. English names are fine in new files.
- [How to write a lesson](docs/lessons.md).

By contributing you agree that your work is released under the [same licence](LICENSE).
