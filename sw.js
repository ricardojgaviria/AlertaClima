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

// Firebase Cloud Messaging
importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDG7U5aOgUBPpyJX3r_BCYv3VqXUVPc3Iw",
  authDomain: "alertaclima-92713.firebaseapp.com",
  projectId: "alertaclima-92713",
  storageBucket: "alertaclima-92713.firebasestorage.app",
  messagingSenderId: "588543142567",
  appId: "1:588543142567:web:be1c9607db727304e94982"
});
const messaging = firebase.messaging();
self.addEventListener("install", (event) => {
  console.log("AlertaClima: Service Worker instalado");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("AlertaClima: Service Worker activo");
  event.waitUntil(self.clients.claim());
});

messaging.onBackgroundMessage((payload) => {
  console.log("AlertaClima: mensaje recibido desde Firebase", payload);

  const datos = payload.data || {};
  const notificacion = payload.notification || {};

  const titulo = datos.title || notificacion.title || "AlertaClima";
  const cuerpo = datos.body || notificacion.body || "Hay una nueva alerta meteorológica.";
  const url = datos.url || "./index.html";

  return self.registration.showNotification(titulo, {
    body: cuerpo,
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    data: {
      url: url
    }
  });
});