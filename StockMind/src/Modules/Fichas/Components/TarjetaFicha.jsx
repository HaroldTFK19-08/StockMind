import { CalendarDays, Eye, GraduationCap, Pencil, Trash2, UserRound } from 'lucide-react'

import Tarjeta from '../../../Shared/Components/Cards/Tarjeta'
import { formatearFecha } from '../../../Shared/Utils/fechas'

const TarjetaFicha = ({ ficha, onVer, onEditar, onEliminar }) => (
    <Tarjeta className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#39A900]/10 text-[#2F8F00]">
                    <GraduationCap size={20} />
                </span>
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#39A900]">Ficha #{ficha.id}</p>
                    <h2 className="truncate text-lg font-bold text-[#081B28]">{ficha.codigo}</h2>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
                <button
                    type="button"
                    onClick={() => onVer(ficha)}
                    aria-label={`Ver detalle de la ficha ${ficha.codigo}`}
                    className="rounded-lg p-2 text-[#475569] transition-colors hover:bg-gray-100 hover:text-[#081B28]"
                >
                    <Eye size={17} />
                </button>
                <button
                    type="button"
                    onClick={() => onEditar(ficha)}
                    aria-label={`Editar ficha ${ficha.codigo}`}
                    className="rounded-lg p-2 text-[#475569] transition-colors hover:bg-gray-100 hover:text-[#081B28]"
                >
                    <Pencil size={17} />
                </button>
                <button
                    type="button"
                    onClick={() => onEliminar(ficha)}
                    aria-label={`Eliminar ficha ${ficha.codigo}`}
                    className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50"
                >
                    <Trash2 size={17} />
                </button>
            </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#64748b]">{ficha.programa}</p>

        <div className="mt-4 space-y-2 border-t border-[#edf2f7] pt-4 text-sm text-[#475569]">
            <p className="flex items-center gap-2">
                <UserRound size={16} className="shrink-0 text-[#39A900]" />
                <span className="truncate">{ficha.instructorNombre || 'Sin instructor asignado'}</span>
            </p>
            <p className="flex items-center gap-2">
                <CalendarDays size={16} className="shrink-0 text-[#39A900]" />
                <span>
                    {formatearFecha(ficha.fecha_inicio)} — {formatearFecha(ficha.fecha_fin)}
                </span>
            </p>
        </div>
    </Tarjeta>
)

export default TarjetaFicha
