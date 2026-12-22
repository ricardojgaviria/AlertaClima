
self.addEventListener("install", (event) => {
  console.log("AlertaClima: Service Worker instalado");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("AlertaClima: Service Worker activo");
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let datos = {
    title: "AlertaClima",
    body: "Hay una nueva alerta meteorológica.",
    url: "./index.html"
  };

  if (event.data) {
    try {
      datos = { ...datos, ...event.data.json() };
    } catch (error) {
      datos.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(datos.title, {
      body: datos.body,
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      data: {
        url: datos.url
      }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = new URL(
    event.notification.data.url || "./index.html",
    self.registration.scope
  ).href;

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((clients) => {
      for (const client of clients) {
        if (client.url === url && "focus" in client) {
          return client.focus();
        }
      }

      return self.clients.openWindow(url);
    })
  );
});
