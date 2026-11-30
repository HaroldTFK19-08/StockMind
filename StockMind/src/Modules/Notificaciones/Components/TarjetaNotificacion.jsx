import {
    Bell,
    CalendarDays,
    ClipboardCheck,
    FileBarChart,
    Package,
    UserRoundCog,
    Wrench,
} from 'lucide-react'

import { fechaRelativa, formatearFecha } from '../../../Shared/Utils/fechas'
import { tipoLegible } from '../Utils/rutasNotificacion'

const iconos = {
    general: Bell,
    rol_asignado: UserRoundCog,
    ambiente_asignado: Wrench,
    asignacion_creada: ClipboardCheck,
    asignacion_actualizada: ClipboardCheck,
    reporte_creado: FileBarChart,
    reporte_actualizado: FileBarChart,
    stock_actualizado: Package,
}

const TarjetaNotificacion = ({ notificacion, onAbrir, onMarcarLeida }) => {
    const Icono = iconos[notificacion.tipo] ?? Bell
    const fecha = notificacion.created_at ?? notificacion.fecha
    const abrir = () => (onAbrir ?? onMarcarLeida)?.(notificacion)

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={abrir}
            onKeyDown={(evento) => {
                if (evento.key === 'Enter' || evento.key === ' ') abrir()
            }}
            className={`flex cursor-pointer gap-4 rounded-[20px] border bg-white p-5 transition hover:border-[#39A900]/60 hover:shadow-[0_6px_18px_rgba(57,169,0,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39A900] ${
                notificacion.leida ? 'border-[#f1f5f9]' : 'border-[#39A900]/40 shadow-[0_4px_15px_rgba(57,169,0,0.08)]'
            }`}
        >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#f0fdf4] text-[#39A900]">
                <Icono size={20} />
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[#081B28]">{notificacion.titulo}</h3>
                    {!notificacion.leida && (
                        <span className="rounded-full bg-[#39A900] px-2 py-0.5 text-xs font-semibold text-white">Nueva</span>
                    )}
                </div>
                <p className="mt-1 text-sm leading-6 text-[#475569]">{notificacion.mensaje}</p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#64748b]">
                    <span className="rounded-lg bg-[#f8fbf7] px-2 py-0.5 text-xs font-semibold text-[#2F8F00]">
                        {tipoLegible(notificacion.tipo)}
                    </span>
                    <span className="flex items-center gap-1.5" title={formatearFecha(fecha)}>
                        <CalendarDays size={15} /> {fechaRelativa(fecha)}
                    </span>
                    {!notificacion.leida && (
                        <span className="font-semibold text-[#39A900]">Marcar como leída</span>
                    )}
                </div>
            </div>
        </article>
    )
}

export default TarjetaNotificacion
