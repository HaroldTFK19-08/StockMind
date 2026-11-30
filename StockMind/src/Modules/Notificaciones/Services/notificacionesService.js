/**
 * Compatibilidad con imports antiguos del módulo.
 * La implementación única vive en `src/services/notificacionesService.js`.
 */
export {
    contadorNotificaciones as obtenerContadorNotificaciones,
    listarNotificaciones as obtenerNotificaciones,
    marcarLeida as marcarNotificacionLeida,
    marcarTodasLeidas as marcarTodasNotificacionesLeidas,
} from '../../../services/notificacionesService'
