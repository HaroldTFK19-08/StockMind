import { CircleAlert } from 'lucide-react'

import Boton from '../../../Shared/Components/UI/Boton'
import Modal from '../../../Shared/Components/Modals/Modal'
import { useCarga } from '../../../Shared/Hooks/useCarga'
import { formatearFecha } from '../../../Shared/Utils/fechas'
import { obtenerFicha } from '../Services/fichasService'
import { adaptarFicha } from '../Utils/fichas'

const DetalleCampo = ({ etiqueta, children, className = '' }) => (
    <div className={className}>
        <dt className="text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">{etiqueta}</dt>
        <dd className="mt-1 text-sm font-medium text-[#081B28]">{children}</dd>
    </div>
)

/** Detalle de una ficha leído desde GET /fichas/{ficha}. */
const ModalDetalleFicha = ({ ficha, instructores, onCerrar }) => {
    const { datos, cargando, error, recargar } = useCarga(() => obtenerFicha(ficha.id))
    const detalle = datos ? adaptarFicha(datos, instructores) : null

    return (
        <Modal
            abierto
            titulo={`Ficha ${ficha.codigo}`}
            descripcion="Información registrada en el sistema."
            onCerrar={onCerrar}
            ancho="max-w-[560px]"
        >
            {cargando && <p className="py-6 text-center text-sm text-[#64748b]">Cargando detalle...</p>}

            {error && (
                <div role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4">
                    <p className="flex items-center gap-2 text-sm text-[#b42318]">
                        <CircleAlert size={16} aria-hidden="true" />
                        No se pudo cargar el detalle: {error}
                    </p>
                    <Boton variante="secundario" className="mt-3" onClick={recargar}>Reintentar</Boton>
                </div>
            )}

            {detalle && (
                <>
                    <dl className="grid gap-5 sm:grid-cols-2">
                        <DetalleCampo etiqueta="Código">{detalle.codigo}</DetalleCampo>
                        <DetalleCampo etiqueta="Instructor">
                            {detalle.instructorNombre || 'Sin instructor asignado'}
                        </DetalleCampo>
                        <DetalleCampo etiqueta="Programa formativo" className="sm:col-span-2">
                            {detalle.programa}
                        </DetalleCampo>
                        <DetalleCampo etiqueta="Fecha de inicio">
                            {formatearFecha(detalle.fecha_inicio)}
                        </DetalleCampo>
                        <DetalleCampo etiqueta="Fecha de fin">
                            {formatearFecha(detalle.fecha_fin)}
                        </DetalleCampo>
                    </dl>

                    <div className="mt-6 flex justify-end border-t border-[#edf2f7] pt-5">
                        <Boton variante="secundario" onClick={onCerrar}>Cerrar</Boton>
                    </div>
                </>
            )}
        </Modal>
    )
}

export default ModalDetalleFicha
