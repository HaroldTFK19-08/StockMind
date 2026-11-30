import { rutaPrincipalUsuario } from '../../Auth/Utils/roles'

/** Etiquetas legibles para los 8 tipos del contrato. */
export const ETIQUETAS_TIPO = Object.freeze({
    general: 'General',
    rol_asignado: 'Rol asignado',
    ambiente_asignado: 'Ambiente asignado',
    asignacion_creada: 'Asignación creada',
    asignacion_actualizada: 'Asignación actualizada',
    reporte_creado: 'Reporte creado',
    reporte_actualizado: 'Reporte actualizado',
    stock_actualizado: 'Stock actualizado',
})

export const tipoLegible = (tipo) => ETIQUETAS_TIPO[tipo] ?? 'Notificación'

/** Prefijo real del panel del usuario: /admin, /instructor, /aprendiz o /cuentadante. */
export const prefijoRol = (usuario) => {
    const principal = rutaPrincipalUsuario(usuario)
    if (!principal) return ''
    const [, segmento] = principal.split('/')
    return segmento ? `/${segmento}` : ''
}

const unir = (base, ruta) => {
    if (!base) return ruta
    return `${base.replace(/\/+$/, '')}/${ruta.replace(/^\/+/, '')}`
}

/** Acepta ids numéricos o strings y descarta valores vacíos. */
const idValido = (valor) => {
    if (valor === undefined || valor === null || valor === '') return null
    return String(valor)
}

/** Solo se permite navegar dentro del origen de la aplicación. */
export const destinoSeguro = (destino) => {
    if (!destino || typeof destino !== 'string') return null
    try {
        const origen = typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
        const url = new URL(destino, origen)
        if (url.origin !== origen) return null
        return `${url.pathname}${url.search}${url.hash}`
    } catch {
        return null
    }
}

/**
 * Mapa de navegación por tipo. El id sale de `notification.data` (nunca del
 * texto del mensaje). Si no hay id, se navega solo a la ruta base.
 *
 * @param {import('../../types/notificaciones').Notification} notificacion
 * @param {{ usuario?: Object, rutaBase?: string, rutaNotificaciones?: string }} [opciones]
 */
export const rutaDeNotificacion = (notificacion, {
    usuario,
    rutaBase,
    rutaNotificaciones = '/notificaciones',
} = {}) => {
    const datos = notificacion?.data && typeof notificacion.data === 'object' ? notificacion.data : {}
    const base = rutaBase ?? prefijoRol(usuario)

    const enlace = destinoSeguro(datos.link || datos.url || notificacion?.link)
    if (enlace) return enlace

    const asignacionId = idValido(datos.asignacion_id)
    const reporteId = idValido(datos.reporte_id)
    const ambienteId = idValido(datos.ambiente_id)
    const elementoId = idValido(datos.elemento_id)

    switch (notificacion?.tipo) {
        case 'rol_asignado':
            return unir(base, 'perfil')
        case 'asignacion_creada':
        case 'asignacion_actualizada':
            return unir(base, asignacionId ? `asignaciones/${asignacionId}` : 'asignaciones')
        case 'reporte_creado':
        case 'reporte_actualizado':
            return unir(base, reporteId ? `reportes/${reporteId}` : 'reportes')
        case 'ambiente_asignado':
            return unir(base, ambienteId ? `ambientes/${ambienteId}` : 'ambientes')
        case 'stock_actualizado':
            return unir(base, elementoId ? `elementos/${elementoId}` : 'elementos')
        case 'general':
        default:
            return unir(base, rutaNotificaciones)
    }
}
