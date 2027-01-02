<h1 align="center">Landlord Arena</h1>

<p align="center">Play Dou Dizhu against two computer opponents in a standalone HTML file, a PWA or the Android build.</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/landlord-arena/releases/tag/v1.0.0">Get v1.0.0</a> &nbsp;·&nbsp; <a href="rules.js">Rules</a> &nbsp;·&nbsp; <a href="tests/rules.test.js">Match tests</a> &nbsp;·&nbsp; <a href="README.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/readme/plane.svg" width="100%" alt="Two consecutive triplets of threes and fours travel with a seven and an eight.">
</p>

## Choose a build

The [release](https://github.com/xuyuanbao666/landlord-arena/releases/tag/v1.0.0) includes a standalone HTML file for desktop browsers, a test-signed Android APK, a web ZIP and checksums. The Android build targets Android 6.0 and later. A different test certificate can prevent an in-place update.

Open `landlord-arena-play.html` directly for a local game. A hosted PWA needs HTTPS or a supported local origin. Let it finish caching before going offline. There is no online matchmaking or real-money play.

## A first hand

Each player gets 17 cards. You bid first, from 0 to 3, and the landlord takes the three remaining cards. Match the previous combination and length with a stronger play, or pass. Two passes return control to the last player who played.

The illustrated hand is `333 444 + 7 8`. Two consecutive triplets form the body of a plane and the two singles are its wings. Twos and jokers cannot be part of a sequence. Bombs, rockets and spring bonuses can double the stakes. Scores sum to zero.

## Test locally

Use Node.js 18 or newer for tests. Python 3 can serve the files for PWA testing.

```sh
npm test
python -m http.server 8080 --bind 127.0.0.1
```

Open <http://127.0.0.1:8080/>. The [tests](tests/rules.test.js) enumerate plays from sampled 12-card hands and simulate 100 full matches. [rules.js](rules.js) holds the game logic. [game.js](game.js) manages turns, hints and scoring.
