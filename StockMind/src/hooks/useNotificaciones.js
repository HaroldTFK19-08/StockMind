import {
    keepPreviousData,
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query'

import {
    contadorNotificaciones,
    listarNotificaciones,
    marcarLeida as marcarLeidaApi,
    marcarTodasLeidas as marcarTodasLeidasApi,
} from '../services/notificacionesService'

export const CLAVES_NOTIFICACIONES = Object.freeze({
    notificaciones: ['notificaciones'],
    contador: ['notificaciones', 'contador'],
    dispositivos: ['notificaciones', 'dispositivos'],
})

const marcarEnCache = (datos, id) => {
    if (!datos?.pages) return datos
    return {
        ...datos,
        pages: datos.pages.map((pagina) => ({
            ...pagina,
            data: (pagina.data ?? []).map((notificacion) => (
                Number(notificacion.id) === Number(id) ? { ...notificacion, leida: true } : notificacion
            )),
        })),
    }
}

const marcarTodasEnCache = (datos) => {
    if (!datos?.pages) return datos
    return {
        ...datos,
        pages: datos.pages.map((pagina) => ({
            ...pagina,
            data: (pagina.data ?? []).map((notificacion) => ({ ...notificacion, leida: true })),
        })),
    }
}

/** Listado paginado con "Cargar más" y conservación de la página anterior. */
export const useNotificaciones = (page = 1) => useInfiniteQuery({
    queryKey: CLAVES_NOTIFICACIONES.notificaciones,
    queryFn: ({ pageParam }) => listarNotificaciones(pageParam),
    initialPageParam: page,
    getNextPageParam: (ultimaPagina) => {
        const actual = Number(ultimaPagina?.current_page ?? 1)
        const ultima = Number(ultimaPagina?.last_page ?? actual)
        return actual < ultima ? actual + 1 : undefined
    },
    placeholderData: keepPreviousData,
})

/** Contador de sin leer; se refresca cada minuto y tras cada mutación. */
export const useContadorNotificaciones = () => useQuery({
    queryKey: CLAVES_NOTIFICACIONES.contador,
    queryFn: contadorNotificaciones,
    refetchInterval: 60000,
    select: (datos) => datos?.sin_leer ?? 0,
})

export const useMarcarLeida = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: marcarLeidaApi,
        onSuccess: (_, id) => {
            queryClient.setQueriesData(
                { queryKey: CLAVES_NOTIFICACIONES.notificaciones },
                (datos) => marcarEnCache(datos, id),
            )
            queryClient.invalidateQueries({ queryKey: CLAVES_NOTIFICACIONES.notificaciones })
            queryClient.invalidateQueries({ queryKey: CLAVES_NOTIFICACIONES.contador })
        },
    })
}

export const useMarcarTodasLeidas = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: marcarTodasLeidasApi,
        onSuccess: () => {
            queryClient.setQueriesData(
                { queryKey: CLAVES_NOTIFICACIONES.notificaciones },
                marcarTodasEnCache,
            )
            queryClient.invalidateQueries({ queryKey: CLAVES_NOTIFICACIONES.notificaciones })
            queryClient.invalidateQueries({ queryKey: CLAVES_NOTIFICACIONES.contador })
        },
    })
}

export const notificacionesDe = (consulta) => consulta?.data?.pages?.flatMap((pagina) => pagina?.data ?? []) ?? []
