import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { eliminarToken, guardarToken } from '../Core/Auth/token'
import { apiFetch } from './apiClient'

vi.mock('sonner', () => ({
    toast: { error: vi.fn(), success: vi.fn() },
}))

describe('apiClient', () => {
    beforeEach(() => {
        guardarToken('sanctum-de-prueba')
        vi.stubGlobal('fetch', vi.fn())
    })

    afterEach(() => {
        eliminarToken()
        vi.unstubAllGlobals()
    })

    it('serializa los query params y conserva el prefijo /v1', async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({ current_page: 1 }),
        })

        await apiFetch('/notificaciones', { params: { page: 3 } })

        expect(fetch.mock.calls[0][0]).toContain('/v1/notificaciones?page=3')
    })

    it('expone fieldErrors y el mensaje del backend en un 422', async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: false,
            status: 422,
            json: async () => ({
                message: 'Datos inválidos',
                errors: { titulo: ['El título es obligatorio.'] },
            }),
        })

        await expect(apiFetch('/notificaciones/push/enviar', {
            method: 'POST',
            body: {},
        })).rejects.toMatchObject({
            status: 422,
            message: 'Datos inválidos',
            fieldErrors: { titulo: ['El título es obligatorio.'] },
        })
    })

    it('muestra un toast específico ante un 403', async () => {
        const { toast } = await import('sonner')
        vi.mocked(fetch).mockResolvedValue({
            ok: false,
            status: 403,
            json: async () => ({ message: 'Prohibido' }),
        })

        await expect(apiFetch('/notificaciones/push/configuracion')).rejects.toMatchObject({ status: 403 })
        expect(toast.error).toHaveBeenCalledWith('Sin permisos para esta acción')
    })
})
