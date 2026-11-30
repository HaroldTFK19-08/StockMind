import { describe, expect, it } from 'vitest'

import {
    adaptarFicha,
    adaptarInstructores,
    LIMITES_FICHA,
    nombreInstructor,
    prepararFicha,
    tieneInstructor,
    validarFicha,
    valoresInicialesFicha,
} from './fichas'

const fichaValida = {
    teacher_id: 3,
    codigo: '2345678',
    programa: 'Técnico en programación',
    fecha_inicio: '2026-01-10',
    fecha_fin: '2026-12-10',
}

describe('validarFicha', () => {
    it('acepta una ficha completa con instructor', () => {
        expect(validarFicha(fichaValida)).toEqual({})
    })

    it('acepta una ficha sin instructor porque teacher_id es nullable', () => {
        expect(validarFicha({ ...fichaValida, teacher_id: '' })).toEqual({})
    })

    it('reporta los campos obligatorios', () => {
        const errores = validarFicha({ codigo: '  ', programa: '', fecha_inicio: '', fecha_fin: '' })

        expect(errores).toHaveProperty('codigo')
        expect(errores).toHaveProperty('programa')
        expect(errores).toHaveProperty('fecha_inicio')
        expect(errores).toHaveProperty('fecha_fin')
    })

    it('rechaza una fecha de fin anterior a la de inicio', () => {
        const errores = validarFicha({ ...fichaValida, fecha_fin: '2026-01-09' })

        expect(errores.fecha_fin).toMatch(/posterior/)
    })

    it('respeta los límites de longitud de la migración', () => {
        const errores = validarFicha({
            ...fichaValida,
            codigo: 'c'.repeat(LIMITES_FICHA.codigo + 1),
            programa: 'p'.repeat(LIMITES_FICHA.programa + 1),
        })

        expect(errores).toHaveProperty('codigo')
        expect(errores).toHaveProperty('programa')
    })

    it('rechaza un instructor que no es un id válido', () => {
        expect(validarFicha({ ...fichaValida, teacher_id: 'abc' })).toHaveProperty('teacher_id')
        expect(validarFicha({ ...fichaValida, teacher_id: '0' })).toHaveProperty('teacher_id')
    })
})

describe('prepararFicha', () => {
    it('envía null en teacher_id cuando no se seleccionó instructor', () => {
        expect(prepararFicha({ ...fichaValida, teacher_id: '  ' }))
            .toEqual({ ...fichaValida, teacher_id: null })
    })

    it('normaliza espacios y convierte el id del instructor a número', () => {
        expect(prepararFicha({ ...fichaValida, teacher_id: '3', codigo: '  2345678  ' })).toEqual(fichaValida)
    })
})

describe('adaptarInstructores', () => {
    it('conserva solo usuarios con perfil de instructor', () => {
        const usuarios = [
            { id: 1, nombre_1: 'Ana', apellido_1: 'López', teacher: { id: 7 } },
            { id: 2, nombre_1: 'Luis', apprentice: { id: 4 } },
            { id: 3, nombre_1: 'Sin id', teacher: {} },
        ]

        expect(adaptarInstructores(usuarios)).toEqual([{ id: 7, nombre: 'Ana López' }])
    })

    it('usa el correo como nombre alternativo', () => {
        expect(nombreInstructor({ email: 'instructor@sena.edu.co', teacher: { id: 2 } }))
            .toBe('instructor@sena.edu.co')
    })
})

describe('adaptarFicha', () => {
    it('agrega el nombre del instructor desde la lista', () => {
        const ficha = { id: 9, teacher_id: 7 }
        const instructores = [{ id: 7, nombre: 'Ana López' }]

        expect(adaptarFicha(ficha, instructores).instructorNombre).toBe('Ana López')
    })

    it('deja el nombre vacío cuando la ficha no tiene instructor', () => {
        expect(adaptarFicha({ id: 9 }, []).instructorNombre).toBe('')
    })
})

describe('valoresInicialesFicha', () => {
    it('recorta la fecha ISO para inputs type="date"', () => {
        expect(valoresInicialesFicha({ ...fichaValida, fecha_inicio: '2026-01-10T00:00:00.000Z' }))
            .toMatchObject({ fecha_inicio: '2026-01-10', teacher_id: 3 })
    })

    it('inicia vacío al crear una ficha nueva', () => {
        expect(valoresInicialesFicha(null)).toEqual({
            teacher_id: '',
            codigo: '',
            programa: '',
            fecha_inicio: '',
            fecha_fin: '',
        })
    })
})

describe('tieneInstructor', () => {
    it('detecta tanto teacher_id como la relación teacher', () => {
        expect(tieneInstructor({ teacher_id: 4 })).toBe(true)
        expect(tieneInstructor({ teacher: { id: 2 } })).toBe(true)
        expect(tieneInstructor({ teacher_id: null })).toBe(false)
    })
})
