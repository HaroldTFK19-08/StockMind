/* global importScripts, firebase, clients */

// Plantilla del Service Worker. Los valores se sustituyen en build/dev por
// scripts/generate-firebase-sw.mjs usando las variables VITE_FIREBASE_*.
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js')

firebase.initializeApp({
    apiKey: '__VITE_FIREBASE_API_KEY__',
    authDomain: '__VITE_FIREBASE_AUTH_DOMAIN__',
    projectId: '__VITE_FIREBASE_PROJECT_ID__',
    storageBucket: '__VITE_FIREBASE_STORAGE_BUCKET__',
    messagingSenderId: '__VITE_FIREBASE_MESSAGING_SENDER_ID__',
    appId: '__VITE_FIREBASE_APP_ID__',
})

const messaging = firebase.messaging()

/** Evita mostrar dos veces el mismo aviso (FCM puede reintentar la entrega). */
const yaNotificada = async (tag) => (await self.registration.getNotifications({ tag })).length > 0

messaging.onBackgroundMessage(async (payload) => {
    const datos = payload?.data ?? {}
    const notificacion = payload?.notification ?? {}
    const titulo = notificacion.title || datos.titulo || 'StockMind'
    const cuerpo = notificacion.body || datos.cuerpo || ''
    const tag = String(datos.notificacion_id || datos.id || datos.tag || titulo)

    if (await yaNotificada(tag)) return

    // FCM entrega el destino del notification click en fcm_options.link.
    const destino = payload?.fcm_options?.link
        || datos.link
        || datos.url
        || notificacion.click_action
        || '/'
    await self.registration.showNotification(titulo, {
        body: cuerpo,
        icon: notificacion.icon || '/favicon.svg',
        badge: '/favicon.svg',
        tag,
        renotify: false,
        data: { url: destino, ...datos },
    })
})

self.addEventListener('notificationclick', (evento) => {
    evento.notification.close()

    const destino = evento.notification.data?.url || '/'
    const urlAbsoluta = new URL(destino, self.location.origin).href

    evento.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ventanas) => {
            const abierta = ventanas.find(
                (ventana) => new URL(ventana.url).origin === self.location.origin && 'focus' in ventana,
            )

            if (abierta) {
                abierta.navigate(urlAbsoluta)
                return abierta.focus()
            }

            return clients.openWindow ? clients.openWindow(urlAbsoluta) : undefined
        }),
    )
})
