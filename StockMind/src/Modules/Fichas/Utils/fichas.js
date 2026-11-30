// Reglas y adaptaciones puras del módulo Fichas.
// Al no depender de React ni de la API, se pueden probar de forma aislada.

export const LIMITES_FICHA = Object.freeze({ codigo: 15, programa: 150 })

const texto = (valor) => String(valor ?? '').trim()
const fecha = (valor) => texto(valor).slice(0, 10)
const esIdValido = (valor) => {
    if (!valor) return false
    const id = Number(valor)
    return Number.isInteger(id) && id > 0
}

/** Nombre legible de un instructor a partir del usuario relacionado. */
export const nombreInstructor = (usuario) => {
    const nombreCompleto = [
        usuario?.nombre_1,
        usuario?.nombre_2,
        usuario?.apellido_1,
        usuario?.apellido_2,
    ].filter(Boolean).join(' ')

    return nombreCompleto || texto(usuario?.email) || `Instructor #${usuario?.teacher?.id ?? usuario?.id ?? ''}`
}

/** De la lista de usuarios, conserva solo los que tienen perfil de instructor. */
export const adaptarInstructores = (usuarios = []) => usuarios
    .filter((usuario) => usuario?.teacher)
    .map((usuario) => ({ id: usuario.teacher.id, nombre: nombreInstructor(usuario) }))
    .filter((instructor) => esIdValido(instructor.id))

/** Enriquece una ficha con el nombre del instructor para mostrarlo en la UI. */
export const adaptarFicha = (ficha, instructores = []) => {
    const id = ficha?.teacher_id ?? ficha?.teacher?.id
    const instructor = instructores.find((registro) => Number(registro.id) === Number(id))
    const nombreDelApi = [
        ficha?.teacher?.user?.nombre_1,
        ficha?.teacher?.user?.apellido_1,
    ].filter(Boolean).join(' ')

    return {
        ...ficha,
        instructorNombre: instructor?.nombre ?? nombreDelApi,
    }
}

/** Valores iniciales del formulario, tanto para alta como para edición. */
export const valoresInicialesFicha = (ficha) => ({
    teacher_id: ficha?.teacher_id ?? ficha?.teacher?.id ?? '',
    codigo: ficha?.codigo ?? '',
    programa: ficha?.programa ?? '',
    fecha_inicio: fecha(ficha?.fecha_inicio),
    fecha_fin: fecha(ficha?.fecha_fin),
})

/** Convierte los valores del formulario al payload que espera la API. */
export const prepararFicha = (valores = {}) => ({
    teacher_id: texto(valores.teacher_id) === '' ? null : Number(valores.teacher_id),
    codigo: texto(valores.codigo),
    programa: texto(valores.programa),
    fecha_inicio: fecha(valores.fecha_inicio),
    fecha_fin: fecha(valores.fecha_fin),
})

/**
 * Validación local: complementa las reglas del backend (422) para dar
 * feedback inmediato sin esperar una petición.
 */
export const validarFicha = (valores = {}) => {
    const errores = {}
    const codigo = texto(valores.codigo)
    const programa = texto(valores.programa)
    const inicio = fecha(valores.fecha_inicio)
    const fin = fecha(valores.fecha_fin)
    const teacherId = texto(valores.teacher_id)

    if (!codigo) errores.codigo = 'El código de la ficha es obligatorio.'
    else if (codigo.length > LIMITES_FICHA.codigo) {
        errores.codigo = `El código no puede superar los ${LIMITES_FICHA.codigo} caracteres.`
    }

    if (!programa) errores.programa = 'El programa formativo es obligatorio.'
    else if (programa.length > LIMITES_FICHA.programa) {
        errores.programa = `El programa no puede superar los ${LIMITES_FICHA.programa} caracteres.`
    }

    if (!inicio) errores.fecha_inicio = 'La fecha de inicio es obligatoria.'

    if (!fin) errores.fecha_fin = 'La fecha de fin es obligatoria.'
    else if (inicio && fin < inicio) {
        errores.fecha_fin = 'La fecha de fin debe ser igual o posterior a la fecha de inicio.'
    }

    if (teacherId && !esIdValido(teacherId)) errores.teacher_id = 'Selecciona un instructor válido.'

    return errores
}

/** Indica si la ficha tiene instructor asignado (para los contadores). */
export const tieneInstructor = (ficha) => esIdValido(ficha?.teacher_id ?? ficha?.teacher?.id)
