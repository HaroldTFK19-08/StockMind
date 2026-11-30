import { ArrowLeft, Bell } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import Boton from '../../../Shared/Components/UI/Boton'
import EstadoVacio from '../../../Shared/Components/Feedback/EstadoVacio'
import Tarjeta from '../../../Shared/Components/Cards/Tarjeta'
import { formatearFecha } from '../../../Shared/Utils/fechas'
import { tipoLegible } from '../Utils/rutasNotificacion'

const TITULOS = {
    asignacion: 'Asignación relacionada',
    reporte: 'Reporte relacionado',
    elemento: 'Elemento relacionado',
    ambiente: 'Ambiente relacionado',
}

const CLAVES_OCULTAS = new Set(['link', 'url', 'tipo', 'notificacion_id', 'id'])

/** Detalle rápido del evento que disparó la notificación. */
const DetalleEventoNotificacion = ({ tipo, rutaBase, rutaNotificaciones }) => {
    const { id } = useParams()
    const location = useLocation()
    const navigate = useNavigate()
    const notificacion = location.state?.notificacion
    const datos = notificacion?.data && typeof notificacion.data === 'object' ? notificacion.data : {}
    const campos = Object.entries(datos).filter(([clave]) => !CLAVES_OCULTAS.has(clave))

    if (!notificacion) {
        return (
            <EstadoVacio
                icono={Bell}
                titulo={TITULOS[tipo] ?? 'Detalle de la notificación'}
                descripcion="Abre este registro desde la notificación para ver el contexto completo, o consulta el listado actualizado."
            >
                <Boton variante="secundario" onClick={() => navigate(rutaBase ?? rutaNotificaciones)}>
                    Ir al listado
                </Boton>
            </EstadoVacio>
        )
    }

    const legible = (valor) => {
        if (valor === null || valor === undefined) return '—'
        if (typeof valor === 'object') return JSON.stringify(valor)
        return String(valor)
    }

    return (
        <section className="mx-auto max-w-[760px] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#39A900]">
                        {tipoLegible(notificacion.tipo)} · #{id}
                    </p>
                    <h1 className="text-2xl font-bold text-[#081B28]">{notificacion.titulo}</h1>
                </div>
                <Boton variante="secundario" icono={ArrowLeft} onClick={() => navigate(-1)}>
                    Volver
                </Boton>
            </div>

            <Tarjeta titulo={TITULOS[tipo] ?? 'Detalle'}>
                <p className="text-sm leading-6 text-[#475569]">{notificacion.mensaje}</p>
                <p className="mt-2 text-xs text-[#94a3b8]">
                    {formatearFecha(notificacion.created_at ?? notificacion.fecha)}
                </p>

                {campos.length > 0 && (
                    <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                        {campos.map(([clave, valor]) => (
                            <div key={clave} className="rounded-xl bg-[#f8fbf7] p-3">
                                <dt className="text-xs uppercase tracking-wide text-[#64748b]">{clave}</dt>
                                <dd className="mt-1 break-words text-sm font-semibold text-[#081B28]">
                                    {legible(valor)}
                                </dd>
                            </div>
                        ))}
                    </dl>
                )}

                <div className="mt-6 border-t border-[#edf2f7] pt-4">
                    <Boton to={rutaBase ?? rutaNotificaciones} variante="texto">
                        Ver registro actualizado en el listado
                    </Boton>
                </div>
            </Tarjeta>
        </section>
    )
}

export default DetalleEventoNotificacion
