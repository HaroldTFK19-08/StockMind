import Modal from "../../../Shared/Components/Modals/Modal";
import { OPCIONES_ROL } from "../Hooks/useRoles";

const claseCampo =
    "w-full rounded-xl border border-[#d7e1d3] bg-white px-4 py-2.5 text-sm text-[#081B28] outline-none transition-all duration-200 placeholder:text-[#94a3b8] hover:border-[#b8cbb1] focus:border-[#39A900] focus:ring-4 focus:ring-[#39A900]/10";

// Modal para crear/editar roles según el esquema de la tabla roles.
const ModalRol = ({ abierto, onCerrar, formulario, cambiarCampo, onSubmit, guardando = false, error = "" }) => {
    const editando = Boolean(formulario.rolEditando);

    return (
        <Modal
            abierto={abierto}
            titulo={editando ? "Editar rol" : "Registrar rol"}
            descripcion="Define el rol y su descripción para el sistema."
            onCerrar={onCerrar}
            ancho="max-w-[560px]"
        >
            <form onSubmit={onSubmit} className="space-y-5">
                <section className="rounded-2xl border border-[#edf2f7] bg-[#fbfdfb] p-4 sm:p-5">
                    <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.04em] text-[#2F8F00]">
                        Datos del rol
                    </h3>

                    <div className="space-y-4">
                        {/* Rol: enum único en base de datos */}
                        <div>
                            <label htmlFor="rol-nombre" className="mb-1.5 block text-sm font-semibold text-[#081B28]">
                                Rol
                            </label>
                            <select
                                id="rol-nombre"
                                value={formulario.rol}
                                onChange={(e) => cambiarCampo("rol", e.target.value)}
                                required
                                aria-invalid={Boolean(error)}
                                className={claseCampo}
                            >
                                <option value="">Selecciona un rol</option>
                                {OPCIONES_ROL.map((opcion) => (
                                    <option key={opcion} value={opcion}>{opcion}</option>
                                ))}
                            </select>
                        </div>

                        {/* Descripción del rol */}
                        <div>
                            <label htmlFor="rol-descripcion" className="mb-1.5 block text-sm font-semibold text-[#081B28]">
                                Descripción
                            </label>
                            <textarea
                                id="rol-descripcion"
                                value={formulario.descripcion}
                                onChange={(e) => cambiarCampo("descripcion", e.target.value)}
                                rows={4}
                                required
                                placeholder="Describe las responsabilidades o permisos del rol..."
                                className={`${claseCampo} resize-none`}
                            />
                        </div>
                    </div>
                </section>

                {error && (
                    <p role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b42318]">
                        {error}
                    </p>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-[#edf2f7] pt-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onCerrar}
                        disabled={guardando}
                        className="inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold text-[#64748b] transition-colors hover:bg-[#f3f6f2] hover:text-[#081B28] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={guardando}
                        className="inline-flex items-center justify-center rounded-xl bg-[#2f8f00] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(57,169,0,0.18)] transition-all hover:bg-[#277500] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {guardando ? "Guardando..." : editando ? "Guardar cambios" : "Registrar rol"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default ModalRol;