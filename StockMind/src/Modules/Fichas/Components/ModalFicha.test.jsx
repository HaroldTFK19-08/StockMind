import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import ModalFicha from './ModalFicha'

const instructores = [{ id: 3, nombre: 'Ana López' }]
const ficha = {
    id: 8,
    teacher_id: 3,
    codigo: '2345678',
    programa: 'Técnico en programación',
    fecha_inicio: '2026-01-10',
    fecha_fin: '2026-12-10',
}

const renderModal = (props = {}) => {
    const guardar = vi.fn().mockResolvedValue({ message: 'Ficha guardada' })
    const onGuardado = vi.fn()
    const onCerrar = vi.fn()

    render(
        <ModalFicha
            ficha={null}
            instructores={instructores}
            guardar={guardar}
            onGuardado={onGuardado}
            onCerrar={onCerrar}
            {...props}
        />,
    )

    return { guardar, onGuardado, onCerrar }
}

const llenarFormulario = (valores = {}) => {
    fireEvent.change(screen.getByLabelText('Código de la ficha'), { target: { value: valores.codigo ?? '2345678' } })
    fireEvent.change(screen.getByLabelText('Programa formativo'), {
        target: { value: valores.programa ?? 'Técnico en programación' },
    })
    fireEvent.change(screen.getByLabelText('Fecha de inicio'), {
        target: { value: valores.fecha_inicio ?? '2026-01-10' },
    })
    fireEvent.change(screen.getByLabelText('Fecha de fin'), {
        target: { value: valores.fecha_fin ?? '2026-12-10' },
    })
}

describe('ModalFicha', () => {
    it('muestra errores y no guarda cuando faltan campos obligatorios', async () => {
        const { guardar } = renderModal()

        fireEvent.click(screen.getByRole('button', { name: 'Crear ficha' }))

        await waitFor(() => {
            expect(screen.getByText('El código de la ficha es obligatorio.')).toBeInTheDocument()
        })
        expect(screen.getByText('El programa formativo es obligatorio.')).toBeInTheDocument()
        expect(guardar).not.toHaveBeenCalled()
    })

    it('rechaza una fecha de fin anterior al inicio', async () => {
        const { guardar } = renderModal()
        llenarFormulario({ fecha_fin: '2026-01-09' })

        fireEvent.click(screen.getByRole('button', { name: 'Crear ficha' }))

        await waitFor(() => {
            expect(screen.getByText(/fecha de fin debe ser igual o posterior/)).toBeInTheDocument()
        })
        expect(guardar).not.toHaveBeenCalled()
    })

    it('envía null en teacher_id cuando no se elige instructor', async () => {
        const { guardar, onGuardado } = renderModal()
        llenarFormulario()

        fireEvent.click(screen.getByRole('button', { name: 'Crear ficha' }))

        await waitFor(() => {
            expect(guardar).toHaveBeenCalledWith({
                teacher_id: null,
                codigo: '2345678',
                programa: 'Técnico en programación',
                fecha_inicio: '2026-01-10',
                fecha_fin: '2026-12-10',
            }, null)
        })
        expect(onGuardado).toHaveBeenCalledWith({ message: 'Ficha guardada' })
    })

    it('precarga los datos al editar y envía el instructor como número', async () => {
        const { guardar } = renderModal({ ficha })

        expect(screen.getByLabelText('Código de la ficha')).toHaveValue('2345678')
        expect(screen.getByLabelText('Instructor responsable (opcional)')).toHaveValue('3')

        fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

        await waitFor(() => {
            expect(guardar).toHaveBeenCalledWith({
                teacher_id: 3,
                codigo: '2345678',
                programa: 'Técnico en programación',
                fecha_inicio: '2026-01-10',
                fecha_fin: '2026-12-10',
            }, ficha)
        })
    })
})
