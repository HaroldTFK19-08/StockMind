import Campo, { claseInput } from '../../../Shared/Components/Forms/Campo'
import PieFormulario from '../../../Shared/Components/Forms/PieFormulario'
import Modal from '../../../Shared/Components/Modals/Modal'
import useFormularioFicha from '../Hooks/useFormularioFicha'
import { LIMITES_FICHA } from '../Utils/fichas'

const ModalFicha = ({ ficha, instructores, guardar, onGuardado, onCerrar }) => {
    const editando = Boolean(ficha)
    const formulario = useFormularioFicha({ ficha, guardar, onGuardado })
    const { valores, cambiar, errores, enviar } = formulario

    return (
        <Modal
            abierto
            titulo={editando ? 'Editar ficha' : 'Nueva ficha'}
            descripcion="Registra el código, el programa formativo y el periodo de formación."
            onCerrar={onCerrar}
            ancho="max-w-[650px]"
        >
            <form onSubmit={enviar} className="space-y-5">
                <section className="rounded-2xl border border-[#edf2f7] bg-[#fbfdfb] p-4 sm:p-5">
                    <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.04em] text-[#2F8F00]">
                        Datos de la ficha
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Campo etiqueta="Código de la ficha" htmlFor="ficha-codigo" error={errores.codigo}>
                            <input
                                id="ficha-codigo"
                                name="codigo"
                                value={valores.codigo}
                                onChange={cambiar}
                                maxLength={LIMITES_FICHA.codigo}
                                placeholder="Ej: 2345678"
                                className={claseInput}
                            />
                        </Campo>

                        <Campo etiqueta="Programa formativo" htmlFor="ficha-programa" error={errores.programa}>
                            <input
                                id="ficha-programa"
                                name="programa"
                                value={valores.programa}
                                onChange={cambiar}
                                maxLength={LIMITES_FICHA.programa}
                                placeholder="Ej: Técnico en programación de software"
                                className={claseInput}
                            />
                        </Campo>

                        <Campo
                            etiqueta="Instructor responsable (opcional)"
                            htmlFor="ficha-teacher"
                            error={errores.teacher_id}
                            className="sm:col-span-2"
                        >
                            <select
                                id="ficha-teacher"
                                name="teacher_id"
                                value={valores.teacher_id}
                                onChange={cambiar}
                                className={claseInput}
                            >
                                <option value="">Sin instructor asignado</option>
                                {instructores.map((instructor) => (
                                    <option key={instructor.id} value={instructor.id}>
                                        {instructor.nombre}
                                    </option>
                                ))}
                            </select>
                        </Campo>
                    </div>
                </section>

                <section className="rounded-2xl border border-[#edf2f7] bg-white p-4 sm:p-5">
                    <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.04em] text-[#2F8F00]">
                        Periodo de formación
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Campo etiqueta="Fecha de inicio" htmlFor="ficha-inicio" error={errores.fecha_inicio}>
                            <input
                                id="ficha-inicio"
                                name="fecha_inicio"
                                type="date"
                                value={valores.fecha_inicio}
                                onChange={cambiar}
                                className={claseInput}
                            />
                        </Campo>

                        <Campo etiqueta="Fecha de fin" htmlFor="ficha-fin" error={errores.fecha_fin}>
                            <input
                                id="ficha-fin"
                                name="fecha_fin"
                                type="date"
                                value={valores.fecha_fin}
                                onChange={cambiar}
                                className={claseInput}
                            />
                        </Campo>
                    </div>
                </section>

                <PieFormulario
                    formulario={formulario}
                    onCancelar={onCerrar}
                    textoGuardar={editando ? 'Guardar cambios' : 'Crear ficha'}
                />
            </form>
        </Modal>
    )
}

export default ModalFicha
