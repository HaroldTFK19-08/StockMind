import { ENDPOINTS, construirRuta } from '../Core/Config/endpoints'
import { apiFetch } from './apiClient'

/**
 * Un método por endpoint del contrato `/v1/notificaciones`.
 * Todas las peticiones pasan por apiClient (Bearer, 401/403/422 comunes).
 */

const RUTAS = ENDPOINTS.notificaciones

/** @param {number} [page] @returns {Promise<import('../types/notificaciones').NotificacionesPaginadas>} */
export const listarNotificaciones = (page = 1, params = {}) => apiFetch(RUTAS.listar.ruta, {
    params: { page, ...params },
})

/** @returns {Promise<{ sin_leer: number }>} */
export const contadorNotificaciones = () => apiFetch(RUTAS.contador.ruta)

/** @param {number} id @returns {Promise<{ message: string, data: import('../types/notificaciones').Notification }>} */
export const marcarLeida = (id) => apiFetch(
    construirRuta(RUTAS.marcarLeida.ruta, { notificacion: id }),
    { method: 'PATCH' },
)

/** @returns {Promise<{ message: string, cantidad: number }>} */
export const marcarTodasLeidas = () => apiFetch(RUTAS.marcarTodas.ruta, { method: 'PATCH' })

/** @param {string} token @returns {Promise<{ message: string, data: { id: number, token_preview: string } }>} */
export const registrarTokenPush = (token) => apiFetch(RUTAS.pushRegistrar.ruta, {
    method: 'POST',
    body: { token },
})

/** @returns {Promise<import('../types/notificaciones').PushDevice[]>} */
export const listarDispositivos = async () => {
    const respuesta = await apiFetch(RUTAS.pushDispositivos.ruta)
    // El contrato devuelve el array directo; se acepta `data` por tolerancia.
    return Array.isArray(respuesta) ? respuesta : respuesta?.data ?? []
}

/** @param {string} token @returns {Promise<{ message: string }>} */
export const eliminarDispositivo = (token) => apiFetch(RUTAS.pushEliminar.ruta, {
    method: 'DELETE',
    body: { token },
})

/** @returns {Promise<{ message: string, cantidad: number }>} */
export const eliminarTodosDispositivos = () => apiFetch(RUTAS.pushEliminarTodos.ruta, { method: 'DELETE' })

/** @returns {Promise<{ valido: boolean, project_id: string }>} */
export const estadoPush = async () => {
    const respuesta = await apiFetch(RUTAS.pushConfiguracion.ruta)
    if (respuesta?.data && typeof respuesta.data === 'object' && !Array.isArray(respuesta.data)) {
        return respuesta.data
    }
    return respuesta ?? {}
}

/** @param {import('../types/notificaciones').PushSendPayload} payload */
export const enviarPush = (payload) => apiFetch(RUTAS.pushEnviar.ruta, { method: 'POST', body: payload })

/** @param {import('../types/notificaciones').PushSendPayload} payload */
export const enviarPushAUsuario = (payload) => apiFetch(RUTAS.pushEnviarUsuario.ruta, { method: 'POST', body: payload })

/** @param {import('../types/notificaciones').PushSendPayload} payload */
export const enviarPushMultiples = (payload) => apiFetch(RUTAS.pushEnviarMultiples.ruta, { method: 'POST', body: payload })
