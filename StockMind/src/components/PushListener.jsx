import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import useAuth from '../Modules/Auth/Hooks/useAuth'
import { rutaDeNotificacion } from '../Modules/Notificaciones/Utils/rutasNotificacion'
import {
    destinoDeNotificacion,
    registrarRefrescoToken,
    suscribirseMensajesPrimerPlano,
} from '../services/pushService'

/**
 * Puente entre FCM y TanStack Query: el push solo avisa; la fuente de verdad
 * sigue siendo la API interna de notificaciones.
 */
const PushListener = () => {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const { usuario } = useAuth()

    useEffect(() => suscribirseMensajesPrimerPlano((payload) => {
        const titulo = payload?.notification?.title || payload?.data?.titulo || 'StockMind'
        const cuerpo = payload?.notification?.body || payload?.data?.cuerpo || ''

        // Refetch de la campana y del listado: el backend ya creó la notificación interna.
        queryClient.invalidateQueries({ queryKey: ['notificaciones'] })
        queryClient.invalidateQueries({ queryKey: ['notificaciones', 'contador'] })

        const enlace = payload?.fcm_options?.link || payload?.data?.link || payload?.data?.url
        const destino = enlace
            ? destinoDeNotificacion(payload)
            : rutaDeNotificacion(
                { tipo: payload?.data?.tipo, data: payload?.data },
                { usuario },
            )

        toast(titulo, {
            description: cuerpo,
            action: { label: 'Abrir', onClick: () => navigate(destino) },
        })
    }), [navigate, queryClient, usuario])

    useEffect(() => {
        if (!usuario) return undefined

        let activo = true
        let cancelar = null
        registrarRefrescoToken().then((fn) => {
            if (activo) cancelar = fn
            else fn?.()
        }).catch(() => {})

        return () => {
            activo = false
            cancelar?.()
        }
    }, [usuario])

    return null
}

export default PushListener
