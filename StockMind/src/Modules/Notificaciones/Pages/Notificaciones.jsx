import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BellOff, CheckCheck, Send, Smartphone } from 'lucide-react'
import { toast } from 'sonner'

import SearchBar from '../../../Shared/Forms/SearchBar'
import FiltroChips from '../../../Shared/Components/UI/FiltroChips'
import EstadoVacio from '../../../Shared/Components/Feedback/EstadoVacio'
import MensajeError from '../../../Shared/Components/Feedback/MensajeError'
import Boton from '../../../Shared/Components/UI/Boton'
import { incluyeTexto } from '../../../Shared/Utils/texto'
import useAuth from '../../Auth/Hooks/useAuth'
import { usuarioTieneRol } from '../../Auth/Utils/roles'
import {
    notificacionesDe,
    useContadorNotificaciones,
    useMarcarLeida,
    useMarcarTodasLeidas,
    useNotificaciones,
} from '../../../hooks/useNotificaciones'
import { prefijoRol, rutaDeNotificacion } from '../Utils/rutasNotificacion'

import TarjetaNotificacion from '../Components/TarjetaNotificacion'

/**
 * Centro de notificaciones interno. Los pushes solo avisan: después de
 * recibirlos se refetcha esta lista, que es la fuente de verdad.
 */
const Notificaciones = () => {
    const navigate = useNavigate()
    const { usuario } = useAuth()
    const esAdmin = usuarioTieneRol(usuario, 'admin')
    const prefijo = prefijoRol(usuario)

    const consulta = useNotificaciones()
    const contador = useContadorNotificaciones()
    const marcarLeida = useMarcarLeida()
    const marcarTodas = useMarcarTodasLeidas()

    const [busqueda, setBusqueda] = useState('')
    const [filtro, setFiltro] = useState('Todas')

    const notificaciones = notificacionesDe(consulta)
    const sinLeer = Number(contador.data ?? notificaciones.filter((n) => !n.leida).length)

    const visibles = notificaciones.filter((n) => {
        const coincideFiltro = filtro === 'Todas' || !n.leida
        const coincideTexto = incluyeTexto(`${n.titulo} ${n.mensaje}`, busqueda)
        return coincideFiltro && coincideTexto
    })

    const abrir = async (notificacion) => {
        if (!notificacion.leida) {
            try {
                await marcarLeida.mutateAsync(notificacion.id)
            } catch (error) {
                toast.error(error.message)
            }
        }

        navigate(rutaDeNotificacion(notificacion, { usuario }), {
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

    if (consulta.isError) {
        return <MensajeError>{consulta.error.message}</MensajeError>
    }

    return (
        <section className="mx-auto max-w-[860px]">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#64748b]">
                    {sinLeer > 0 ? `Tienes ${sinLeer} notificaciones sin leer.` : 'Estás al día.'}
                </p>
                <div className="flex flex-wrap gap-3">
                    {sinLeer > 0 && (
                        <Boton
                            variante="secundario"
                            icono={CheckCheck}
                            disabled={marcarTodas.isPending}
                            onClick={marcarTodo}
                        >
                            Marcar todas como leídas
                        </Boton>
                    )}
                    <Boton
                        variante="secundario"
                        icono={Smartphone}
                        to={`${prefijo}/notificaciones/dispositivos`}
                    >
                        Mis dispositivos push
                    </Boton>
                    {esAdmin && (
                        <Boton to={`${prefijo}/notificaciones/push`} icono={Send}>
                            Enviar notificación push
                        </Boton>
                    )}
                </div>
            </div>

            <SearchBar
                placeholder="Buscar notificaciones..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
            />

            <FiltroChips
                opciones={['Todas', 'Sin leer']}
                valor={filtro}
                onCambiar={setFiltro}
                conteos={{ Todas: notificaciones.length, 'Sin leer': sinLeer }}
            />

            {consulta.isLoading ? (
                <p className="py-8 text-center text-sm text-[#64748b]">Cargando notificaciones...</p>
            ) : visibles.length > 0 ? (
                <div className="space-y-4">
                    {visibles.map((notificacion) => (
                        <TarjetaNotificacion
                            key={notificacion.id}
                            notificacion={notificacion}
                            onAbrir={abrir}
                            onMarcarLeida={abrir}
                        />
                    ))}

                    {consulta.hasNextPage && (
                        <div className="text-center">
                            <Boton
                                variante="secundario"
                                disabled={consulta.isFetchingNextPage}
                                onClick={() => consulta.fetchNextPage()}
                            >
                                {consulta.isFetchingNextPage ? 'Cargando...' : 'Cargar más'}
                            </Boton>
                        </div>
                    )}
                </div>
            ) : (
                <EstadoVacio
                    icono={BellOff}
                    titulo="No hay notificaciones"
                    descripcion="Cuando pase algo con tus elementos o reportes, te avisaremos aquí."
                />
            )}
        </section>
    )
}

export default Notificaciones
