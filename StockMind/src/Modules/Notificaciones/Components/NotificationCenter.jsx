import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'

import useAuth from '../../Auth/Hooks/useAuth'
import { fechaRelativa } from '../../../Shared/Utils/fechas'
import {
    notificacionesDe,
    useContadorNotificaciones,
    useMarcarLeida,
    useMarcarTodasLeidas,
    useNotificaciones,
} from '../../../hooks/useNotificaciones'
import { rutaDeNotificacion, tipoLegible } from '../Utils/rutasNotificacion'

/** Campana del header: lista, badge, lectura y navegación por tipo. */
const NotificationCenter = ({ rutaNotificaciones = '/notificaciones' }) => {
    const navigate = useNavigate()
    const { usuario } = useAuth()
    const contenedor = useRef(null)
    const [abierto, setAbierto] = useState(false)

    const consulta = useNotificaciones()
    const contador = useContadorNotificaciones()
    const marcarLeida = useMarcarLeida()
    const marcarTodas = useMarcarTodasLeidas()

    const notificaciones = notificacionesDe(consulta)
    const sinLeer = Number(contador.data ?? notificaciones.filter((item) => !item.leida).length)

    useEffect(() => {
        if (!abierto) return undefined

        const alHacerClic = (evento) => {
            if (!contenedor.current?.contains(evento.target)) setAbierto(false)
        }
        const alPresionar = (evento) => {
            if (evento.key === 'Escape') setAbierto(false)
        }

        document.addEventListener('mousedown', alHacerClic)
        document.addEventListener('keydown', alPresionar)
        return () => {
            document.removeEventListener('mousedown', alHacerClic)
            document.removeEventListener('keydown', alPresionar)
        }
    }, [abierto])

    const abrir = async (notificacion) => {
        if (!notificacion.leida) {
            try {
                await marcarLeida.mutateAsync(notificacion.id)
            } catch (error) {
                toast.error(error.message)
            }
        }

        setAbierto(false)
        navigate(rutaDeNotificacion(notificacion, { usuario, rutaNotificaciones }), {
            state: { notificacion },
        })
    }

    const marcarTodo = async () => {
        try {
            await marcarTodas.mutateAsync()
            toast.success('Todas las notificaciones quedaron marcadas como leídas.')
        } catch (error) {
            toast.error(error.message)
        }
    }

    return (
        <div ref={contenedor} className="relative">
            <button
                type="button"
                aria-label={`Notificaciones${sinLeer ? `, ${sinLeer} sin leer` : ''}`}
                aria-expanded={abierto}
                onClick={() => setAbierto((valor) => !valor)}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#081B28] transition hover:bg-[#F1F7F0] hover:text-[#2F8F00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39A900]"
            >
                <Bell size={21} strokeWidth={1.8} />
                {sinLeer > 0 && (
                    <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#39A900] px-1.5 text-center text-[11px] font-bold leading-5 text-white ring-2 ring-white">
                        {sinLeer > 9 ? '9+' : sinLeer}
                    </span>
                )}
            </button>

            {abierto && (
                <div
                    role="dialog"
                    aria-label="Centro de notificaciones"
                    className="absolute right-0 top-12 z-50 w-[min(92vw,400px)] overflow-hidden rounded-2xl border border-[#e5ece6] bg-white shadow-[0_18px_50px_rgba(8,27,40,0.16)]"
                >
                    <div className="flex items-center justify-between border-b border-[#edf2f7] px-4 py-3">
                        <div>
                            <p className="text-sm font-bold text-[#081B28]">Notificaciones</p>
                            <p className="text-xs text-[#64748b]">
                                {sinLeer > 0 ? `${sinLeer} sin leer` : 'Estás al día'}
                            </p>
                        </div>
                        {sinLeer > 0 && (
                            <button
                                type="button"
                                onClick={marcarTodo}
                                disabled={marcarTodas.isPending}
                                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#2F8F00] hover:bg-[#f0fdf4] disabled:opacity-60"
                            >
                                <CheckCheck size={15} /> Marcar todas
                            </button>
                        )}
                    </div>

                    <div className="max-h-[60vh] overflow-y-auto">
                        {consulta.isLoading ? (
                            <p className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-[#64748b]">
                                <LoaderCircle size={16} className="animate-spin" /> Cargando...
                            </p>
                        ) : notificaciones.length === 0 ? (
                            <p className="px-4 py-8 text-center text-sm text-[#64748b]">
                                No tienes notificaciones por ahora.
                            </p>
                        ) : (
                            <ul className="divide-y divide-[#f1f5f9]">
                                {notificaciones.map((notificacion) => (
                                    <li key={notificacion.id}>
                                        <button
                                            type="button"
                                            onClick={() => abrir(notificacion)}
                                            className={`block w-full px-4 py-3 text-left transition hover:bg-[#f8fbf7] ${notificacion.leida ? '' : 'bg-[#f4fbf1]'}`}
                                        >
                                            <span className="flex items-start gap-2">
                                                {!notificacion.leida && (
                                                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#39A900]" />
                                                )}
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-bold text-[#081B28]">
                                                        {notificacion.titulo}
                                                    </span>
                                                    <span className="mt-0.5 block line-clamp-2 text-xs leading-5 text-[#475569]">
                                                        {notificacion.mensaje}
                                                    </span>
                                                    <span className="mt-1 block text-[11px] text-[#94a3b8]">
                                                        {tipoLegible(notificacion.tipo)} · {fechaRelativa(notificacion.created_at ?? notificacion.fecha)}
                                                    </span>
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {consulta.hasNextPage && (
                            <div className="px-4 py-3 text-center">
                                <button
                                    type="button"
                                    disabled={consulta.isFetchingNextPage}
                                    onClick={() => consulta.fetchNextPage()}
                                    className="text-xs font-semibold text-[#2F8F00] hover:underline disabled:opacity-60"
                                >
                                    {consulta.isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="border-t border-[#edf2f7] px-4 py-2.5 text-center">
                        <Link
                            to={rutaNotificaciones}
                            onClick={() => setAbierto(false)}
                            className="text-xs font-bold text-[#2F8F00] hover:underline"
                        >
                            Ver todas las notificaciones
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )
}

export default NotificationCenter
