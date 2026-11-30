import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { eliminarToken, guardarToken } from '../Core/Auth/token'
import { apiFetch, mensajeErrorPush } from './pushService'

vi.mock('../firebase/firebaseConfig', () => ({
    obtenerMessaging: vi.fn(),
    registrarServiceWorker: vi.fn(),
    VAPID_KEY: 'vapid-public-de-prueba',
}))

describe('mensajeErrorPush', () => {
    it('usa mensajes concretos para los estados del backend', () => {
        expect(mensajeErrorPush({}, 403)).toBe('Sin permisos')
        expect(mensajeErrorPush({}, 500)).toBe('Firebase no está disponible')
        expect(mensajeErrorPush({}, 502)).toBe('Firebase no está disponible')
        expect(mensajeErrorPush({ message: 'Token inválido' }, 422)).toBe('Token inválido')
    })
})

describe('apiFetch', () => {
    beforeEach(() => {
        guardarToken('sanctum-de-prueba')
        vi.stubGlobal('fetch', vi.fn())
    })

    afterEach(() => {
        eliminarToken()
        vi.unstubAllGlobals()
    })

    it('envía Bearer, Content-Type y el body JSON', async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            status: 201,
            json: async () => ({ message: 'Registrado' }),
        })

        const respuesta = await apiFetch('/notificaciones/push/registrar', {
            method: 'POST',
            body: { token: 'fcm-token' },
        })

        expect(respuesta).toEqual({ message: 'Registrado' })
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('/v1/notificaciones/push/registrar'),
            expect.objectContaining({
                method: 'POST',
                headers: expect.objectContaining({
                    Authorization: 'Bearer sanctum-de-prueba',
                    'Content-Type': 'application/json',
                }),
                body: JSON.stringify({ token: 'fcm-token' }),
            }),
        )
    })

    it('expone los errores por campo del 422', async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: false,
            status: 422,
            json: async () => ({
                message: 'Datos inválidos',
                errors: { token: ['El token es obligatorio.'] },
            }),
        })

        await expect(apiFetch('/notificaciones/push/registrar', {
            method: 'POST',
            body: {},
        })).rejects.toMatchObject({
            status: 422,
            message: 'Datos inválidos',
            errors: { token: ['El token es obligatorio.'] },
        })
    })

    it('cierra la sesión ante un 401', async () => {
        const evento = vi.spyOn(window, 'dispatchEvent')
        vi.mocked(fetch).mockResolvedValue({
            ok: false,
            status: 401,
            json: async () => ({ message: 'No autorizado' }),
        })

        await expect(apiFetch('/notificaciones/push/dispositivos')).rejects.toMatchObject({ status: 401 })
        expect(evento).toHaveBeenCalledWith(expect.any(Event))
        expect(evento.mock.calls[0][0].type).toBe('stockmind:unauthorized')
    })
})
