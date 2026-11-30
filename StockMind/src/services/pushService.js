import { getToken, onMessage, onRegistered } from 'firebase/messaging'

import { obtenerMessaging, registrarServiceWorker, VAPID_KEY } from '../firebase/firebaseConfig'
import {
    apiFetch,
    registrarLimpiezaPush,
    rutaBaseApi,
    urlApi,
} from './apiClient'
import {
    eliminarDispositivo as eliminarDispositivoApi,
    eliminarTodosDispositivos,
    estadoPush,
    enviarPush as enviarPushApi,
    enviarPushAUsuario as enviarPushAUsuarioApi,
    enviarPushMultiples as enviarPushMultiplesApi,
    listarDispositivos as listarDispositivosApi,
    registrarTokenPush,
} from './notificacionesService'

/**
 * @typedef {Object} PushDevice
 * @property {number} id
 * @property {string} token_preview
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} PushSendPayload
 * @property {string} [token]
 * @property {number|string} [user_id]
 * @property {string[]} [tokens]
 * @property {string} titulo
 * @property {string} cuerpo
 * @property {string} [url]
 * @property {Record<string, unknown>} [data]
 */

/**
 * @typedef {Object} PushResult
 * @property {string} message
 * @property {Object} data
 * @property {string} [data.name]
 * @property {number} [data.enviados]
 * @property {number} [data.fallidos]
 * @property {Array<{token_preview: string, name?: string, error?: string}>} [data.resultados]
 */

// Re-export del cliente único para los consumidores existentes del módulo.
export { apiFetch, rutaBaseApi, urlApi }

// El token FCM vive solo en memoria: nunca se guarda en localStorage/sessionStorage.
let tokenFcmEnMemoria = null
let cancelarRefresco = null
let cancelarPrimerPlano = null
let inicializandoPrimerPlano = false
const receptores = new Set()
const mensajesRecientes = new Set()

registrarLimpiezaPush(() => {
    tokenFcmEnMemoria = null
})

/** Traduce los estados de error del backend a mensajes seguros para la UI. */
export const mensajeErrorPush = (datos, status) => {
    if (status === 401) return 'Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.'
    if (status === 403) return 'Sin permisos'
    if (status === 422) return datos?.message || 'Revisa los campos indicados.'
    if (status === 500 || status === 502) return 'Firebase no está disponible'
    if (typeof datos?.message === 'string' && datos.message.trim()) return datos.message
    return 'Ocurrió un error inesperado.'
}

/** Solicita el permiso del navegador. Nunca se llama automáticamente al cargar la app. */
export const solicitarPermiso = async () => {
    if (typeof Notification === 'undefined') return false

    const mensajeria = await obtenerMessaging()
    if (!mensajeria) return false

    await registrarServiceWorker()

    if (Notification.permission === 'granted') return true
    if (Notification.permission === 'denied') return false

    const permiso = await Notification.requestPermission()
    return permiso === 'granted'
}

/** Obtiene el token FCM y lo mantiene solo en memoria. */
export const obtenerToken = async () => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return null

    const mensajeria = await obtenerMessaging()
    if (!mensajeria) return null
    if (!VAPID_KEY) throw new Error('Falta VITE_FIREBASE_VAPID_KEY en el archivo .env')

    const registro = await registrarServiceWorker()
    const token = await getToken(mensajeria, {
        vapidKey: VAPID_KEY,
        ...(registro ? { serviceWorkerRegistration: registro } : {}),
    })

    tokenFcmEnMemoria = token
    return token
}

export const tokenFcmActual = () => tokenFcmEnMemoria

export const limpiarTokenFcm = () => {
    tokenFcmEnMemoria = null
}

// Aliases delgados al servicio único: el contrato vive en notificacionesService.
export const registrarTokenEnBackend = registrarTokenPush
export const listarDispositivos = listarDispositivosApi
export const eliminarDispositivo = eliminarDispositivoApi
export const eliminarTodos = eliminarTodosDispositivos
export const obtenerEstadoPush = estadoPush
export const enviarPush = enviarPushApi
export const enviarPushAUsuario = enviarPushAUsuarioApi
export const enviarPushMultiples = enviarPushMultiplesApi

/**
 * Tras el login, solo registra si el usuario ya había concedido el permiso.
 * No muestra ningún prompt: eso ocurre únicamente desde el interruptor.
 */
export const sincronizarTokenTrasLogin = async () => {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return null
    const token = await obtenerToken()
    if (!token) return null
    await registrarTokenEnBackend(token)
    return token
}

/** Desvincula el dispositivo en el backend y limpia el token en memoria. */
export const desvincularDispositivoPush = async () => {
    const token = tokenFcmEnMemoria
    tokenFcmEnMemoria = null
    if (!token) return null
    return eliminarDispositivo(token)
}

/** Mantiene el token del backend actualizado cuando Firebase lo rota. */
export const registrarRefrescoToken = async () => {
    if (cancelarRefresco) return cancelarRefresco

    const mensajeria = await obtenerMessaging()
    if (!mensajeria) return () => {}

    // Firebase v13 renombró onTokenRefresh a onRegistered.
    cancelarRefresco = onRegistered(mensajeria, async () => {
        try {
            const anterior = tokenFcmEnMemoria
            const token = await obtenerToken()
            if (token && token !== anterior) await registrarTokenEnBackend(token)
        } catch {
            // Un refresco fallido no debe interrumpir la sesión del usuario.
        }
    })

    const suscripcion = cancelarRefresco
    return () => {
        suscripcion()
        if (cancelarRefresco === suscripcion) cancelarRefresco = null
    }
}

/** Ruta interna del payload FCM, limitada al origen de la aplicación. */
export const destinoDeNotificacion = (payload) => {
    const destino = payload?.fcm_options?.link
        || payload?.data?.link
        || payload?.data?.url
        || payload?.notification?.click_action
        || '/'

    try {
        const url = new URL(destino, window.location.origin)
        if (url.origin !== window.location.origin) return '/'
        return `${url.pathname}${url.search}${url.hash}`
    } catch {
        return '/'
    }
}

/**
 * Suscripción única a mensajes en primer plano. Varios componentes pueden
 * escuchar sin duplicar el handler de Firebase ni los avisos visuales.
 */
export const suscribirseMensajesPrimerPlano = (receptor) => {
    receptores.add(receptor)

    if (!cancelarPrimerPlano && !inicializandoPrimerPlano) {
        inicializandoPrimerPlano = true
        obtenerMessaging()
            .then((mensajeria) => {
                if (!mensajeria || cancelarPrimerPlano) return
                cancelarPrimerPlano = onMessage(mensajeria, (payload) => {
                    const id = payload?.messageId || payload?.data?.id
                        || `${payload?.notification?.title ?? ''}-${payload?.notification?.body ?? ''}`

                    if (mensajesRecientes.has(id)) return
                    mensajesRecientes.add(id)
                    if (mensajesRecientes.size > 20) {
                        mensajesRecientes.delete(mensajesRecientes.values().next().value)
                    }

                    receptores.forEach((escuchar) => escuchar(payload))
                })
            })
            .catch(() => {
                // Navegador sin soporte: los mensajes en segundo plano siguen activos.
            })
            .finally(() => {
                inicializandoPrimerPlano = false
            })
    }

    return () => {
        receptores.delete(receptor)
        if (receptores.size === 0 && cancelarPrimerPlano) {
            cancelarPrimerPlano()
            cancelarPrimerPlano = null
        }
    }
}
