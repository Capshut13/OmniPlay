const appScript = document.currentScript;
const appRoot = new URL("./", appScript.src);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(new URL("service-worker.js", appRoot), {
      scope: appRoot.pathname
    }).catch((error) => {
      console.error("OmniPlay could not enable offline support:", error);
    });
  });
}

let installPromptEvent;
const installButton = document.querySelector("[data-install-app]");
const installHelp = document.querySelector("[data-install-help]");

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPromptEvent = event;
  if (installButton) installButton.hidden = false;
});

if (installButton) {
  installButton.addEventListener("click", async () => {
    if (!installPromptEvent) {
      if (installHelp) installHelp.hidden = false;
      return;
    }

    installPromptEvent.prompt();
    const { outcome } = await installPromptEvent.userChoice;
    installPromptEvent = null;
    if (outcome === "accepted") installButton.hidden = true;
  });
}

window.addEventListener("appinstalled", () => {
  if (installButton) installButton.hidden = true;
  if (installHelp) installHelp.hidden = true;
});
