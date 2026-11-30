import { GraduationCap, Plus, UserRoundCheck } from 'lucide-react'

import StatCard from '../../../Shared/Components/Cards/StatCard'
import Cargando from '../../../Shared/Components/Feedback/Cargando'
import EstadoVacio from '../../../Shared/Components/Feedback/EstadoVacio'
import MensajeError from '../../../Shared/Components/Feedback/MensajeError'
import MensajeExito from '../../../Shared/Components/Feedback/MensajeExito'
import ModalEliminar from '../../../Shared/Components/Modals/ModalEliminar'
import Boton from '../../../Shared/Components/UI/Boton'
import ModalDetalleFicha from '../Components/ModalDetalleFicha'
import ModalFicha from '../Components/ModalFicha'
import TarjetaFicha from '../Components/TarjetaFicha'
import useFichas from '../Hooks/useFichas'
import { tieneInstructor } from '../Utils/fichas'

const Fichas = () => {
    const {
        fichas,
        instructores,
        cargando,
        error,
        formulario,
        fichaEnDetalle,
        fichaAEliminar,
        mensaje,
        abrirNueva,
        abrirEditar,
        abrirDetalle,
        abrirEliminar,
        cerrarFormulario,
        cerrarDetalle,
        cerrarEliminar,
        guardar,
        eliminar,
        alTerminar,
    } = useFichas()

    if (cargando) return <Cargando texto="Cargando fichas..." />

    const conInstructor = fichas.filter(tieneInstructor).length

    return (
        <section className="space-y-6">
            {mensaje && <MensajeExito>{mensaje}</MensajeExito>}
            {error && <MensajeError>{error}</MensajeError>}

            <header className="space-y-1">
                <h1 className="text-2xl font-bold text-[#081B28]">Gestión de fichas</h1>
                <p className="text-sm text-[#64748b]">
                    Administra las fichas de formación, su programa, instructor y fechas de formación.
                </p>
            </header>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard etiqueta="Total de fichas" valor={fichas.length} icono={GraduationCap} />
                <StatCard etiqueta="Con instructor" valor={conInstructor} icono={UserRoundCheck} color="azul" />
                <StatCard
                    etiqueta="Sin instructor"
                    valor={fichas.length - conInstructor}
                    icono={GraduationCap}
                    color="ambar"
                />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-[#081B28]">Fichas registradas</h2>
                    <p className="text-sm text-[#64748b]">
                        Consulta el detalle, edita o elimina una ficha desde cada tarjeta.
                    </p>
                </div>
                <Boton icono={Plus} onClick={abrirNueva}>Nueva ficha</Boton>
            </div>

            {fichas.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {fichas.map((ficha) => (
                        <TarjetaFicha
                            key={ficha.id}
                            ficha={ficha}
                            onVer={abrirDetalle}
                            onEditar={abrirEditar}
                            onEliminar={abrirEliminar}
                        />
                    ))}
                </div>
            ) : (
                <EstadoVacio
                    titulo="Todavía no hay fichas"
                    descripcion="Crea la primera ficha con el botón «Nueva ficha» para registrar un programa formativo."
                    icono={GraduationCap}
                />
            )}

            {formulario !== null && (
                <ModalFicha
                    ficha={formulario}
                    instructores={instructores}
                    guardar={guardar}
                    onGuardado={alTerminar}
                    onCerrar={cerrarFormulario}
                />
            )}

            {fichaEnDetalle && (
                <ModalDetalleFicha
                    ficha={fichaEnDetalle}
                    instructores={instructores}
                    onCerrar={cerrarDetalle}
                />
            )}

            {fichaAEliminar && (
                <ModalEliminar
                    titulo="Eliminar ficha"
                    nombre={fichaAEliminar.codigo}
                    eliminar={eliminar}
                    onEliminado={alTerminar}
                    onCerrar={cerrarEliminar}
                />
            )}
        </section>
    )
}

export default Fichas
