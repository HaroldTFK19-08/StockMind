import { beforeEach, describe, expect, it, vi } from 'vitest'

import { apiFetch } from './apiClient'
import {
    contadorNotificaciones,
    eliminarDispositivo,
    eliminarTodosDispositivos,
    enviarPush,
    enviarPushAUsuario,
    enviarPushMultiples,
    listarDispositivos,
    listarNotificaciones,
    marcarLeida,
    marcarTodasLeidas,
    registrarTokenPush,
    estadoPush,
} from './notificacionesService'

vi.mock('./apiClient', () => ({ apiFetch: vi.fn() }))

describe('notificacionesService', () => {
    beforeEach(() => {
        apiFetch.mockReset()
    })

    it('pide la página indicada del listado', async () => {
        apiFetch.mockResolvedValue({ current_page: 2, data: [] })

        await listarNotificaciones(2)

        expect(apiFetch).toHaveBeenCalledWith('/notificaciones', { params: { page: 2 } })
    })

    it('expone un método para cada endpoint del contrato', async () => {
        apiFetch.mockResolvedValue({})

        await contadorNotificaciones()
        await marcarLeida(7)
        await marcarTodasLeidas()
        await registrarTokenPush('fcm')
        await eliminarDispositivo('preview')
        await eliminarTodosDispositivos()
        await estadoPush()
        await enviarPush({ token: 'fcm', titulo: 'Hola', cuerpo: 'Mundo' })
        await enviarPushAUsuario({ user_id: 3, titulo: 'Hola', cuerpo: 'Mundo' })
        await enviarPushMultiples({ tokens: ['a', 'b'], titulo: 'Hola', cuerpo: 'Mundo' })

        expect(apiFetch.mock.calls.map(([ruta, opciones]) => [ruta, opciones?.method])).toEqual([
            ['/notificaciones/contador', undefined],
            ['/notificaciones/7/leida', 'PATCH'],
            ['/notificaciones/leer-todas', 'PATCH'],
            ['/notificaciones/push/registrar', 'POST'],
            ['/notificaciones/push/eliminar', 'DELETE'],
            ['/notificaciones/push/dispositivos', 'DELETE'],
            ['/notificaciones/push/configuracion', undefined],
            ['/notificaciones/push/enviar', 'POST'],
            ['/notificaciones/push/enviar-usuario', 'POST'],
            ['/notificaciones/push/enviar-multiples', 'POST'],
        ])

        expect(apiFetch).toHaveBeenCalledWith('/notificaciones/push/registrar', {
            method: 'POST',
            body: { token: 'fcm' },
        })
        expect(apiFetch).toHaveBeenCalledWith('/notificaciones/push/eliminar', {
            method: 'DELETE',
            body: { token: 'preview' },
        })
    })

    it('devuelve el listado de dispositivos tal cual viene (array directo)', async () => {
        const dispositivos = [{ id: 1, token_preview: 'abc***xyz' }]
        apiFetch.mockResolvedValue(dispositivos)

        await expect(listarDispositivos()).resolves.toEqual(dispositivos)
    })
})
