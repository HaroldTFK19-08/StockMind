import { useState } from 'react'

import { useFormulario } from '../../../Shared/Hooks/useFormulario'
import { prepararFicha, validarFicha, valoresInicialesFicha } from '../Utils/fichas'

/**
 * Formulario de ficha con validación local previa al envío.
 * Los errores que devuelve Laravel (422) se combinan con los locales.
 */
export const useFormularioFicha = ({ ficha, guardar, onGuardado }) => {
    const [erroresLocales, setErroresLocales] = useState({})

    const formulario = useFormulario(
        valoresInicialesFicha(ficha),
        (valores) => guardar(prepararFicha(valores), ficha),
        onGuardado,
    )

    const cambiar = (evento) => {
        setErroresLocales((actuales) => {
            if (!actuales[evento.target.name]) return actuales
            const siguientes = { ...actuales }
            delete siguientes[evento.target.name]
            return siguientes
        })
        formulario.cambiar(evento)
    }

    const enviar = (evento) => {
        evento.preventDefault()
        const errores = validarFicha(formulario.valores)
        setErroresLocales(errores)
        if (Object.keys(errores).length) return

        return formulario.enviar(evento)
    }

    return {
        ...formulario,
        cambiar,
        enviar,
        errores: { ...formulario.errores, ...erroresLocales },
    }
}

export default useFormularioFicha
