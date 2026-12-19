# OmniPlay

[Play OmniPlay](https://capshut13.github.io/OmniPlay/) · [Browse all 12 games](https://capshut13.github.io/OmniPlay/games.html) · [Fly in Citrus Drift](https://capshut13.github.io/OmniPlay/arcade/citrus.html)

OmniPlay is an installable browser arcade built with HTML, CSS, JavaScript, Canvas and Web Audio. Each game has a fullscreen control and a shared sound preference. Scores and settings stay in the browser.

## Citrus Drift

<img src="art/citrus.svg" alt="A cat piloting an orange balloon" width="118">

Guide a balloon through a valley of windmills and orange groves. Hold Space, W, ↑ or the playfield to rise. Release to glide down. Each orange earns 10 points. Each storm cloud costs one of three hearts. Stay aloft for 60 seconds to reach sunset.

## Game guide

| Game | Controls |
| --- | --- |
| Tic Tac Toe | Choose your mark and difficulty, then select a square. |
| Whack-a-Mole | Tap moles to clear five timed levels. Gold scores double. |
| Reaction Time | Wait for green, then tap the target. |
| Dino Run | Jump with W, ↑ or Space. Crouch with S or ↓. On touchscreens, tap the sky or hold the lower half. |
| Snake | Steer with arrow keys, WASD or swipes. |
| Towers of Hanoi | Select a source tower and then a destination. Move all eight disks to Tower C. |
| 2048 | Swipe or use arrow keys or WASD to merge matching tiles. |
| Memory Match | Flip two cards at a time to find eight pairs. |
| Brick Breaker | Move the paddle with the pointer, A/D or ←/→. |
| Star Catch | Drag or use ←/→ to catch stars and avoid meteors. |
| Color Echo | Repeat the pattern using the nine pads or keys 1–9. |
| Citrus Drift | Hold to rise, release to descend. |

## Play offline

Open the website while online and allow the first load to finish. Choose **Install OmniPlay** or the browser’s install option. On iOS, use Safari’s **Share** menu and **Add to Home Screen**. Reopen the app online to pick up updates. Localhost and GitHub Pages store scores and settings separately.

## Run locally

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://localhost:8000/). For XAMPP, place the site in `htdocs/omniplay`, start Apache and visit [the local arcade](http://localhost/omniplay/). No build step is required.

## Maintain the site

GitHub Pages serves the root of the main branch. Keep asset links relative to support the project URL. When adding a game, add its card to `games.html`, list its offline files in `service-worker.js`, and increment the cache version. Test keyboard, touch, fullscreen and offline loading before publishing.

Hammersmith One is distributed under the [SIL Open Font License](art/HammersmithOne-OFL.txt). Some game controls also request Ubuntu from Google Fonts when connected.
