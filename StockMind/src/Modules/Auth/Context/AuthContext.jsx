import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { eliminarToken, guardarToken, obtenerToken } from '../../../Core/Auth/token'
import { queryClient } from '../../../Core/Config/queryClient'
import { mensajeError } from '../../../Core/Services/apiUtils'
import {
    desvincularDispositivoPush,
    limpiarTokenFcm,
    sincronizarTokenTrasLogin,
} from '../../../services/pushService'
import AuthContext from './AuthContextValue'
import {
    cerrarSesion as cerrarSesionApi,
    iniciarSesion as iniciarSesionApi,
    obtenerUsuarioActual,
    registrarUsuario,
    verificarCodigoAcceso,
} from '../Services/AuthService'

const AuthProvider = ({ children }) => {
    const navigate = useNavigate()
    const [usuario, setUsuario] = useState(null)
    const [cargando, setCargando] = useState(() => Boolean(obtenerToken()))
    const [error, setError] = useState('')

    useEffect(() => {
        let vigente = true

        const validarSesion = async () => {
            if (!obtenerToken()) return

            try {
                const perfil = await obtenerUsuarioActual()
                if (vigente) setUsuario(perfil)

                // Tras recargar la página, recuperamos el token FCM en memoria sin preguntar.
                try {
                    await sincronizarTokenTrasLogin()
                } catch {
                    // La sesión sigue siendo válida aunque FCM no esté disponible.
                }
            } catch (err) {
                if (err.response?.status === 401) eliminarToken()
                if (vigente) setError(mensajeError(err))
            } finally {
                if (vigente) setCargando(false)
            }

        }

        const alExpirarSesion = () => {
            limpiarTokenFcm()
            queryClient.clear()
            setUsuario(null)
            setCargando(false)
            setError('Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.')
            navigate('/login', { replace: true })
        }

        window.addEventListener('stockmind:unauthorized', alExpirarSesion)
        validarSesion()

        return () => {
            vigente = false
            window.removeEventListener('stockmind:unauthorized', alExpirarSesion)
        }
    }, [navigate])

    const iniciarSesionUsuario = async (credenciales) => {
        setError('')
        const respuesta = await iniciarSesionApi(credenciales)
        if (!respuesta?.token || !respuesta?.usuario) {
            throw new Error('El servidor no devolvió los datos de sesión esperados.')
        }

        guardarToken(respuesta.token)
        setUsuario(respuesta.usuario)

        // Si el navegador ya tiene permiso, registramos el dispositivo sin volver a preguntar.
        try {
            await sincronizarTokenTrasLogin()
        } catch {
            // El login no debe fallar si FCM no está disponible.
        }

        return respuesta.usuario
    }

    const registrarCuenta = (datos) => registrarUsuario(datos)

    // Valida el código de activación recibido por correo tras la aprobación del
    // registro. No crea sesión: después se llama a iniciarSesion (o se envía el
    // código directamente en /auth/login, que lo consume).
    const verificarCodigo = (datos) => verificarCodigoAcceso(datos)

    const cerrarSesionUsuario = async () => {
        try {
            // Se hace antes de /auth/logout para que el Bearer siga siendo válido.
            await desvincularDispositivoPush()
        } catch {
            // No bloqueamos el cierre de sesión si el backend no puede borrar el token.
        } finally {
            limpiarTokenFcm()
        }

        try {
            if (obtenerToken()) await cerrarSesionApi()
            setError('')
        } catch (err) {
            setError(mensajeError(err))
        } finally {
            eliminarToken()
            queryClient.clear()
            setUsuario(null)
        }
    }

    const limpiarError = () => setError('')
    const actualizarUsuarioSesion = (datos) => {
        setUsuario((actual) => actual ? { ...actual, ...datos } : actual)
    }

    return (
        <AuthContext.Provider
            value={{
                usuario,
                cargando,
                error,
                iniciarSesion: iniciarSesionUsuario,
                registrarCuenta,
                verificarCodigo,
                cerrarSesion: cerrarSesionUsuario,
                limpiarError,
                actualizarUsuarioSesion,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export { AuthProvider }
