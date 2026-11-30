import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { obtenerFicha } from '../Services/fichasService'
import ModalDetalleFicha from './ModalDetalleFicha'

vi.mock('../Services/fichasService', () => ({ obtenerFicha: vi.fn() }))

const ficha = { id: 8, codigo: '2345678' }
const detalle = {
    id: 8,
    codigo: '2345678',
    teacher_id: 3,
    programa: 'Técnico en programación',
    fecha_inicio: '2026-01-10',
    fecha_fin: '2026-12-10',
}
const instructores = [{ id: 3, nombre: 'Ana López' }]

describe('ModalDetalleFicha', () => {
    beforeEach(() => {
        vi.mocked(obtenerFicha).mockResolvedValue(detalle)
    })

    it('consulta el detalle por id y muestra los campos de la ficha', async () => {
        render(<ModalDetalleFicha ficha={ficha} instructores={instructores} onCerrar={vi.fn()} />)

        await waitFor(() => {
            expect(screen.getByText('Ana López')).toBeInTheDocument()
        })
        expect(obtenerFicha).toHaveBeenCalledWith(8)
        expect(screen.getByText('Técnico en programación')).toBeInTheDocument()
        expect(screen.getByText('2345678')).toBeInTheDocument()
    })

    it('permite reintentar cuando falla la consulta', async () => {
        vi.mocked(obtenerFicha).mockRejectedValueOnce(new Error('sin conexión'))
        render(<ModalDetalleFicha ficha={ficha} instructores={instructores} onCerrar={vi.fn()} />)

        await waitFor(() => {
            expect(screen.getByText(/No se pudo cargar el detalle/)).toBeInTheDocument()
        })

        fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

        await waitFor(() => {
            expect(screen.getByText('Técnico en programación')).toBeInTheDocument()
        })
        expect(obtenerFicha).toHaveBeenCalledTimes(2)
    })
})
