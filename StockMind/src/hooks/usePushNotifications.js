import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'

import useAuth from '../Modules/Auth/Hooks/useAuth'
import {
    desvincularDispositivoPush,
    limpiarTokenFcm,
    obtenerToken,
    solicitarPermiso,
    tokenFcmActual,
} from '../services/pushService'
import {
    useDispositivosPush,
    useEliminarDispositivo,
    useEliminarTodosDispositivos,
    useRegistrarDispositivo,
} from './useDispositivosPush'
import { CLAVES_NOTIFICACIONES } from './useNotificaciones'

/** Estado y acciones push para el usuario autenticado. No pide permiso solo. */
export const usePushNotifications = () => {
    const { usuario } = useAuth()
    const queryClient = useQueryClient()
    const [manualActivo, setManualActivo] = useState(null)
    const [error, setError] = useState('')

    const consulta = useDispositivosPush(Boolean(usuario))
    const registrar = useRegistrarDispositivo()
    const eliminarMutacion = useEliminarDispositivo()
    const eliminarTodosMutacion = useEliminarTodosDispositivos()
    const dispositivos = consulta.data ?? []
    const cargando = consulta.isLoading
        || registrar.isPending
        || eliminarMutacion.isPending
        || eliminarTodosMutacion.isPending
    const permisoConcedido = typeof Notification !== 'undefined' && Notification.permission === 'granted'
    const activo = manualActivo ?? (permisoConcedido && Boolean(tokenFcmActual() || dispositivos.length))

    const recargarDispositivos = useCallback(async () => {
        if (!usuario) return []
        const respuesta = await consulta.refetch()
        return respuesta.data ?? []
    }, [consulta, usuario])

    const fallo = (err, prefijo) => {
        const mensaje = err?.message || 'No se pudo completar la acción.'
        setError(`${prefijo}: ${mensaje}`)
        toast.error(mensaje)
        return false
    }

    const activar = async () => {
        setError('')
        try {
            const permitido = await solicitarPermiso()
            if (!permitido) {
                const mensaje = 'Permiso de notificaciones denegado en el navegador. Actívalo desde la configuración del sitio.'
                setManualActivo(false)
                setError(mensaje)
                toast.error(mensaje)
                return false
            }

            const token = await obtenerToken()
            if (!token) throw new Error('No se pudo generar el token FCM.')

            await registrar.mutateAsync(token)
            setManualActivo(true)
            await recargarDispositivos()
            toast.success('Notificaciones push activadas.')
            return true
        } catch (err) {
            return fallo(err, 'No se pudieron activar las notificaciones')
        }
    }

    const desactivar = async () => {
        setError('')
        try {
            await desvincularDispositivoPush()
            limpiarTokenFcm()
            queryClient.invalidateQueries({ queryKey: CLAVES_NOTIFICACIONES.dispositivos })
            setManualActivo(false)
            toast.success('Notificaciones push desactivadas.')
            return true
        } catch (err) {
            return fallo(err, 'No se pudieron desactivar las notificaciones')
        }
    }

    const eliminar = async (token) => {
        setError('')
        try {
            await eliminarMutacion.mutateAsync(token)
            if (tokenFcmActual() === token) limpiarTokenFcm()
            await recargarDispositivos()
            toast.success('Dispositivo eliminado.')
            return true
        } catch (err) {
            return fallo(err, 'No se pudo eliminar el dispositivo')
        }
    }

    const eliminarTodo = async () => {
        setError('')
        try {
            await eliminarTodosMutacion.mutateAsync()
            limpiarTokenFcm()
            await recargarDispositivos()
            setManualActivo(false)
            toast.success('Todos los dispositivos fueron eliminados.')
            return true
        } catch (err) {
            return fallo(err, 'No se pudieron eliminar los dispositivos')
        }
    }

    return {
        activo,
        cargando,
        dispositivos,
        error,
        activar,
        desactivar,
        eliminar,
        eliminarTodo,
        recargarDispositivos,
    }
}

export default usePushNotifications
