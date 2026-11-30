/**
 * Tipos del contrato de notificaciones (JavaScript + JSDoc).
 * No se introduce TypeScript: estos typedefs alimentan el editor y la documentación.
 *
 * @typedef {'general'
 * | 'rol_asignado'
 * | 'ambiente_asignado'
 * | 'asignacion_creada'
 * | 'asignacion_actualizada'
 * | 'reporte_creado'
 * | 'reporte_actualizado'
 * | 'stock_actualizado'} TipoNotificacion
 */

/**
 * @typedef {Object} Notification
 * @property {number} id
 * @property {number} user_id
 * @property {string} titulo
 * @property {string} mensaje
 * @property {TipoNotificacion} tipo
 * @property {boolean} leida
 * @property {Record<string, unknown> | null} data
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} NotificacionesPaginadas
 * @property {number} current_page
 * @property {Notification[]} data
 * @property {number} last_page
 * @property {number} total
 * @property {number} [from]
 * @property {number} [per_page]
 * @property {number} [to]
 */

/**
 * @typedef {Object} PushDevice
 * @property {number} id
 * @property {string} token_preview
 * @property {string} created_at
 * @property {string} updated_at
 */

/**
 * @typedef {Object} PushResultadoItem
 * @property {string} token_preview
 * @property {string | null} name
 * @property {string | null} error
 */

/**
 * @typedef {Object} PushResultado
 * @property {number} enviados
 * @property {number} fallidos
 * @property {PushResultadoItem[]} resultados
 */

/**
 * @typedef {Object} PushSendPayload
 * @property {string} [token]
 * @property {number | string} [user_id]
 * @property {string[]} [tokens]
 * @property {string} titulo
 * @property {string} cuerpo
 * @property {string} [url]
 * @property {Record<string, unknown>} [data]
 */

/** Unión de tipos permitidos por el backend, para validaciones en la UI. */
export const TIPOS_NOTIFICACION = Object.freeze([
    'general',
    'rol_asignado',
    'ambiente_asignado',
    'asignacion_creada',
    'asignacion_actualizada',
    'reporte_creado',
    'reporte_actualizado',
    'stock_actualizado',
])

export const esTipoNotificacion = (valor) => TIPOS_NOTIFICACION.includes(valor)
