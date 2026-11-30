import { toast } from 'sonner'

import { eliminarToken, obtenerToken } from '../Core/Auth/token'

/**
 * Cliente HTTP único para /v1. Usa fetch (disponible en todos los navegadores
 * modernos) y centraliza las respuestas de error del contrato Laravel.
 */

/** @type {null | (() => void)} */
let limpiarPushAlCerrarSesion = null

/** El módulo push registra aquí la limpieza de su token en memoria. */
export const registrarLimpiezaPush = (funcion) => {
    limpiarPushAlCerrarSesion = funcion
}

export const rutaBaseApi = () => {
    const configurada = (
        import.meta.env.VITE_API_URL || import.meta.env.VITE_API_PROYECT_STOCKMIND || ''
    ).replace(/\/+$/, '')

    if (!configurada) return ''
    return configurada.endsWith('/v1') ? configurada : `${configurada}/v1`
}

export const urlApi = (ruta) => `${rutaBaseApi()}${String(ruta).startsWith('/') ? ruta : `/${ruta}`}`

const construirUrl = (ruta, params = {}) => {
    const origen = typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
    const url = new URL(urlApi(ruta), origen)

    Object.entries(params).forEach(([clave, valor]) => {
        if (valor !== undefined && valor !== null && valor !== '') {
            url.searchParams.set(clave, String(valor))
        }
    })

    return url.toString()
}

/** Convierte `errors` de Laravel a un mapa plano de mensajes por campo. */
export const primerErrorPorCampo = (errores = {}) => Object.entries(errores).reduce((resultado, [campo, mensajes]) => {
    resultado[campo] = Array.isArray(mensajes) ? mensajes[0] : String(mensajes)
    return resultado
}, {})

export class ApiError extends Error {
    constructor(mensaje, { status = 0, fieldErrors = {}, data = null } = {}) {
        super(mensaje)
        this.name = 'ApiError'
        this.status = status
        this.fieldErrors = fieldErrors
        // `errors` se mantiene por compatibilidad con el contrato del backend.
        this.errors = fieldErrors
        this.data = data
    }
}

const mensajeDeError = (datos, status, ruta) => {
    if (status === 401) return 'Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.'
    if (status === 403) return 'Sin permisos para esta acción'
    if (status === 422) return datos?.message || 'Revisa los campos indicados.'
    if ((status === 500 || status === 502) && String(ruta).includes('/push/')) {
        return 'Firebase no está disponible'
    }
    if (typeof datos?.message === 'string' && datos.message.trim()) return datos.message
    if (status === 429) return 'Se hicieron demasiadas peticiones. Espera un momento e intenta de nuevo.'
    if (status >= 500) return 'El servidor no está disponible. Intenta de nuevo más tarde.'
    return 'Ocurrió un error inesperado.'
}

const procesarError = (respuesta, datos, ruta) => {
    const status = respuesta.status

    if (status === 401) {
        eliminarToken()
        limpiarPushAlCerrarSesion?.()
        if (typeof window !== 'undefined') {
            // AuthContext escucha este evento, limpia la sesión y navega a /login.
            window.dispatchEvent(new CustomEvent('stockmind:unauthorized', {
                detail: { redirigir: true, ruta: '/login' },
            }))
        }
    }

    if (status === 403) toast.error('Sin permisos para esta acción')

    return new ApiError(mensajeDeError(datos, status, ruta), {
        status,
        fieldErrors: datos?.errors ?? {},
        data: datos,
    })
}

/**
 * @param {string} ruta
 * @param {Object} [opciones]
 * @returns {Promise<any>} cuerpo JSON de la respuesta
 */
export const apiFetch = async (ruta, {
    method = 'GET',
    params,
    body,
    headers = {},
    ...opciones
} = {}) => {
    const token = obtenerToken()
    let respuesta

    try {
        respuesta = await fetch(construirUrl(ruta, params), {
            method,
            ...opciones,
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...headers,
            },
            ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        })
    } catch {
        throw new ApiError('El servidor no está disponible. Intenta de nuevo más tarde.')
    }

    let datos = null
    try {
        datos = await respuesta.json()
    } catch {
        datos = null
    }

    if (!respuesta.ok) throw procesarError(respuesta, datos, ruta)
    return datos
}

export const apiClient = {
    get: (ruta, opciones = {}) => apiFetch(ruta, { ...opciones, method: 'GET' }),
    post: (ruta, body, opciones = {}) => apiFetch(ruta, { ...opciones, method: 'POST', body }),
    patch: (ruta, body, opciones = {}) => apiFetch(ruta, { ...opciones, method: 'PATCH', body }),
    put: (ruta, body, opciones = {}) => apiFetch(ruta, { ...opciones, method: 'PUT', body }),
    delete: (ruta, body, opciones = {}) => apiFetch(ruta, { ...opciones, method: 'DELETE', ...(body !== undefined ? { body } : {}) }),
}

export default apiClient
