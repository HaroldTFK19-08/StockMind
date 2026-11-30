import { useState } from 'react'

import { useCarga } from '../../../Shared/Hooks/useCarga'
import { obtenerUsuarios } from '../../Usuarios/Services/usuariosService'
import { actualizarFicha, crearFicha, eliminarFicha, obtenerFichas } from '../Services/fichasService'
import { adaptarFicha, adaptarInstructores } from '../Utils/fichas'

const MENSAJE_POR_DEFECTO = 'Operación completada correctamente.'

const cargarDatos = async () => {
    const [fichas, usuarios] = await Promise.all([obtenerFichas(), obtenerUsuarios()])
    const instructores = adaptarInstructores(usuarios)

    return {
        fichas: fichas.map((ficha) => adaptarFicha(ficha, instructores)),
        instructores,
    }
}

/**
 * Orquesta la gestión de fichas en administración.
 * Las escrituras apuntan a rutas protegidas por role:admin en el backend.
 */
export const useFichas = () => {
    const { datos, cargando, error, recargar } = useCarga(cargarDatos)
    const [formulario, setFormulario] = useState(null) // null | { ficha }
    const [fichaEnDetalle, setFichaEnDetalle] = useState(null)
    const [fichaAEliminar, setFichaAEliminar] = useState(null)
    const [mensaje, setMensaje] = useState('')

    const notificar = (respuesta) => {
        setMensaje(respuesta?.message ?? MENSAJE_POR_DEFECTO)
        recargar()
    }

    const alTerminar = (respuesta) => {
        setFormulario(null)
        setFichaAEliminar(null)
        notificar(respuesta)
    }

    const abrir = (setear, ficha = null) => {
        setMensaje('')
        setear(ficha)
    }

    const guardar = (valores, ficha) => (
        ficha ? actualizarFicha(ficha.id, valores) : crearFicha(valores)
    )

    const eliminar = () => eliminarFicha(fichaAEliminar.id)

    return {
        fichas: datos?.fichas ?? [],
        instructores: datos?.instructores ?? [],
        cargando,
        error,
        formulario,
        fichaEnDetalle,
        fichaAEliminar,
        mensaje,
        abrirNueva: () => abrir(setFormulario),
        abrirEditar: (ficha) => abrir(setFormulario, ficha),
        abrirDetalle: (ficha) => abrir(setFichaEnDetalle, ficha),
        abrirEliminar: (ficha) => abrir(setFichaAEliminar, ficha),
        cerrarFormulario: () => setFormulario(null),
        cerrarDetalle: () => setFichaEnDetalle(null),
        cerrarEliminar: () => setFichaAEliminar(null),
        guardar,
        eliminar,
        alTerminar,
    }
}

export default useFichas
