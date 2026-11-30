import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
    eliminarDispositivo as eliminarDispositivoApi,
    eliminarTodosDispositivos as eliminarTodosApi,
    estadoPush as estadoPushApi,
    listarDispositivos,
    registrarTokenPush,
} from '../services/notificacionesService'
import { CLAVES_NOTIFICACIONES } from './useNotificaciones'

const invalidarDispositivos = (queryClient) => {
    queryClient.invalidateQueries({ queryKey: CLAVES_NOTIFICACIONES.dispositivos })
}

/** Dispositivos FCM del usuario autenticado (token enmascarado). */
export const useDispositivosPush = (enabled = true) => useQuery({
    queryKey: CLAVES_NOTIFICACIONES.dispositivos,
    queryFn: listarDispositivos,
    enabled,
})

export const useRegistrarDispositivo = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: registrarTokenPush,
        onSuccess: () => invalidarDispositivos(queryClient),
    })
}

export const useEliminarDispositivo = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: eliminarDispositivoApi,
        onSuccess: () => invalidarDispositivos(queryClient),
    })
}

export const useEliminarTodosDispositivos = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: eliminarTodosApi,
        onSuccess: () => invalidarDispositivos(queryClient),
    })
}

/** Configuración FCM: solo se pide si el usuario es administrador. */
export const useEstadoPush = (enabled = true) => useQuery({
    queryKey: ['notificaciones', 'push', 'configuracion'],
    queryFn: estadoPushApi,
    enabled,
    retry: false,
})
