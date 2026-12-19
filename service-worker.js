const CACHE_NAME = "omniplay-shell-v10";
const APP_FILES = [
  "./",
  "./index.html",
  "./games.html",
  "./style.css",
  "./controls.css",
  "./fullscreen.css",
  "./fullscreen.js",
  "./sound.js",
  "./canvas-size.js",
  "./gamesStyle.css",
  "./joystick.png",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./pwa.js",
  "./swipe.js",
  "./art/HammersmithOne.ttf",
  "./arcade/citrus.html",
  "./arcade/citrus.js",
  "./art/citrus.svg",
  "./arcade/field.js",
  "./arcade/echo.js",
  "./arcade/arcade.css",
  "./arcade/bricks.html",
  "./arcade/stars.html",
  "./arcade/echo.html",
  "./art/bolt-cover.svg",
  "./art/hanoi-cover.svg",
  "./art/memory-cover.svg",
  "./art/merge-cover.svg",
  "./art/mole-cover.svg",
  "./art/mole.svg",
  "./art/runner-cover.svg",
  "./art/runner.svg",
  "./art/snake-cover.svg",
  "./art/tic-cover.svg",
  "./2048/2048.html",
  "./2048/script2048.js",
  "./2048/style2048.css",
  "./dino/dino.html",
  "./dino/dinoScript.js",
  "./dino/dinoStyles.css",
  "./memCard/memory.html",
  "./memCard/scriptMemory.js",
  "./memCard/styleMemory.css",
  "./R T G/reaction.html",
  "./R T G/RTGScript.js",
  "./R T G/reactionStyle.css",
  "./snakeysnake/snake.html",
  "./snakeysnake/snakeScript.js",
  "./snakeysnake/snakesStyle.css",
  "./tictacTOE/tictactoe.html",
  "./tictacTOE/tictactoe.js",
  "./tictacTOE/tictac.css",
  "./towerHanoi/hanoi.html",
  "./towerHanoi/hanoiMain.js",
  "./towerHanoi/hanoiStyle.css",
  "./whackAmole/whackamole.html",
  "./whackAmole/whackScript.js",
  "./whackAmole/whackamoleStyle.css"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES.map(url => new Request(url, { cache: "reload" }))))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("omniplay-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(request).then((networkResponse) => {
        if (networkResponse.ok) {
          const responseCopy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseCopy));
        }
        return networkResponse;
      }).catch(() => {
        if (request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return Response.error();
      });
    })
  );
});
