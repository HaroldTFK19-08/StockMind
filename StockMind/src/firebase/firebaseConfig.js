import { initializeApp } from 'firebase/app'
import { getMessaging, isSupported } from 'firebase/messaging'

// Configuración pública: estas claves son seguras para el navegador.
// La cuenta de servicio de Firebase Admin NUNCA debe llegar a este proyecto.
const configuracion = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY

export const appFirebase = initializeApp(configuracion)

/** Devuelve Messaging solo en navegadores compatibles con FCM Web. */
export const obtenerMessaging = async () => {
    if (!(await isSupported())) return null
    return getMessaging(appFirebase)
}

/** Registra el Service Worker que recibe los mensajes en segundo plano. */
export const registrarServiceWorker = async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null
    return navigator.serviceWorker.register('/firebase-messaging-sw.js')
}

export default appFirebase
