import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { erroresDeCampos, mensajeError } from '../../../Core/Services/apiUtils'
import useAuth from './useAuth'
import { rutaPrincipalUsuario } from '../Utils/roles'

// Detecta si el backend pide código de activación (primer acceso tras aprobación).
const requiereCodigoActivacion = (err) => {
    const status = err?.response?.status
    const mensaje = String(err?.response?.data?.message ?? '').toLowerCase()
    const errores = err?.response?.data?.errors ?? {}
    return (
        (status === 403 && (mensaje.includes('códig') || mensaje.includes('codig') || mensaje.includes('activ'))) ||
        Boolean(errores.codigo)
    )
}

const useLogin = () => {
    const {
        register,
        handleSubmit,
        setError,
        clearErrors,
        formState: { errors, isSubmitting },
    } = useForm({
        mode: 'onTouched',
        defaultValues: {
            email: '',
            password: '',
            codigo: '',
        },
    })

    const { iniciarSesion: autenticar, cerrarSesion, error: errorSesion, limpiarError } = useAuth()
    const [errorGeneral, setErrorGeneral] = useState('')
    const [modalCodigoAbierto, setModalCodigoAbierto] = useState(false)
    const [credencialesPendientes, setCredencialesPendientes] = useState(null)
    const [errorCodigo, setErrorCodigo] = useState('')
    const [enviandoCodigo, setEnviandoCodigo] = useState(false)

    const iniciarSesion = async (credenciales) => {
        clearErrors()
        limpiarError()
        setErrorGeneral('')

        try {
            const { codigo, ...credencialesBase } = credenciales
            const datos = codigo ? { ...credencialesBase, codigo: String(codigo).trim() } : credencialesBase
            const usuario = await autenticar(datos)
            const ruta = rutaPrincipalUsuario(usuario)
            if (!ruta) {
                await cerrarSesion()
                setErrorGeneral('Tu cuenta no tiene un rol habilitado para acceder a la plataforma.')
                return null
            }
            return ruta
        } catch (err) {
            const erroresServidor = erroresDeCampos(err)

            // Si el backend solicita código de activación, abrimos modal.
            if (requiereCodigoActivacion(err)) {
                const { codigo: _codigo, ...base } = credenciales
                setCredencialesPendientes(base)
                setErrorCodigo(err.response?.data?.errors?.codigo?.[0] ?? '')
                setModalCodigoAbierto(true)
                return null
            }

            Object.entries(erroresServidor).forEach(([campo, mensaje]) => {
                setError(campo, { type: 'server', message: mensaje })
            })
            if (Object.keys(erroresServidor).length === 0) {
                const mensajeServidor = err.response?.status === 403 ? err.response.data?.message : null
                setErrorGeneral(
                    typeof mensajeServidor === 'string' && mensajeServidor.trim()
                        ? mensajeServidor
                        : mensajeError(err),
                )
            }
            return null
        }
    }

    // Reintenta el login enviando el código de activación desde el modal.
    const confirmarCodigo = async (codigo) => {
        if (!credencialesPendientes) return null
        setErrorCodigo('')
        setEnviandoCodigo(true)

        try {
            const usuario = await autenticar({
                ...credencialesPendientes,
                codigo: String(codigo).trim(),
            })
            const ruta = rutaPrincipalUsuario(usuario)
            if (!ruta) {
                await cerrarSesion()
                setErrorCodigo('Tu cuenta no tiene un rol habilitado para acceder a la plataforma.')
                return null
            }
            setModalCodigoAbierto(false)
            setCredencialesPendientes(null)
            return ruta
        } catch (err) {
            const mensaje = err.response?.data?.errors?.codigo?.[0]
                ?? (typeof err.response?.data?.message === 'string' ? err.response.data.message : null)
                ?? mensajeError(err)
            setErrorCodigo(mensaje)
            return null
        } finally {
            setEnviandoCodigo(false)
        }
    }

    const cerrarModalCodigo = () => {
        if (enviandoCodigo) return
        setModalCodigoAbierto(false)
        setErrorCodigo('')
        setCredencialesPendientes(null)
    }

    return {
        register,
        handleSubmit,
        iniciarSesion,
        errors,
        error: errorGeneral || errorSesion,
        isSubmitting,
        modalCodigoAbierto,
        confirmarCodigo,
        cerrarModalCodigo,
        errorCodigo,
        enviandoCodigo,
    }
}

export default useLogin
