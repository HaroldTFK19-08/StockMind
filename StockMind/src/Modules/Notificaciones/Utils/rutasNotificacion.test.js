import { describe, expect, it } from 'vitest'

import { rutaDeNotificacion, tipoLegible } from './rutasNotificacion'

const opciones = { rutaBase: '/admin' }

describe('rutaDeNotificacion', () => {
    it('usa el prefijo del panel para cada tipo', () => {
        expect(rutaDeNotificacion({ tipo: 'rol_asignado', data: {} }, opciones)).toBe('/admin/perfil')
        expect(rutaDeNotificacion({ tipo: 'general', data: {} }, opciones)).toBe('/admin/notificaciones')
    })

    it('incluye el id del evento cuando viene en data', () => {
        expect(rutaDeNotificacion({ tipo: 'asignacion_creada', data: { asignacion_id: 12 } }, opciones)).toBe('/admin/asignaciones/12')
        expect(rutaDeNotificacion({ tipo: 'reporte_actualizado', data: { reporte_id: 8 } }, opciones)).toBe('/admin/reportes/8')
        expect(rutaDeNotificacion({ tipo: 'ambiente_asignado', data: { ambiente_id: 4 } }, opciones)).toBe('/admin/ambientes/4')
        expect(rutaDeNotificacion({ tipo: 'stock_actualizado', data: { elemento_id: 9 } }, opciones)).toBe('/admin/elementos/9')
    })

    it('navega a la ruta base si no hay id', () => {
        expect(rutaDeNotificacion({ tipo: 'asignacion_creada', data: {} }, opciones)).toBe('/admin/asignaciones')
        expect(rutaDeNotificacion({ tipo: 'stock_actualizado', data: {} }, opciones)).toBe('/admin/elementos')
    })

    it('respeta links internos y descarta externos', () => {
        expect(rutaDeNotificacion({
            tipo: 'general',
            data: { link: '/admin/reportes?estado=abierto' },
        }, opciones)).toBe('/admin/reportes?estado=abierto')

        expect(rutaDeNotificacion({
            tipo: 'general',
            data: { link: 'https://externo.example.com' },
        }, opciones)).toBe('/admin/notificaciones')
    })
})

describe('tipoLegible', () => {
    it('traduce los tipos del backend', () => {
        expect(tipoLegible('rol_asignado')).toBe('Rol asignado')
        expect(tipoLegible('stock_actualizado')).toBe('Stock actualizado')
        expect(tipoLegible('desconocido')).toBe('Notificación')
    })
})
