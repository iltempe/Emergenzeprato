// Service worker EmergenzePrato — gestione notifiche Web Push.
const SITE = "https://www.emergenzeprato.it/";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = { title: "EmergenzePrato", body: "", url: SITE, tag: "emergenze" };
  try {
    if (event.data) data = Object.assign(data, event.data.json());
  } catch (_e) {
    if (event.data) data.body = event.data.text();
  }
  const sev = data.severity || "";
  const prefix = sev === "critico" ? "🔴 " : sev === "allerta" ? "🟠 " : "";
  const options = {
    body: data.body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: data.tag,
    renotify: true,
    data: { url: data.url || SITE },
  };
  event.waitUntil(self.registration.showNotification(prefix + data.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || SITE;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (w.url && w.url.startsWith(SITE) && "focus" in w) return w.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
