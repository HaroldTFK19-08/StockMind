import { Plus, Shield } from "lucide-react";

import { mensajeError } from "../../../Core/Services/apiUtils";
import StatCard from "../../../Shared/Components/Cards/StatCard";
import Tarjeta from "../../../Shared/Components/Cards/Tarjeta";
import EstadoVacio from "../../../Shared/Components/Feedback/EstadoVacio";
import ModalEliminar from "../../../Shared/Components/Modals/ModalEliminar";
import ModalRol from "../Components/ModalRol";
import TarjetaRol from "../Components/TarjetaRol";
import { useGestionRoles } from "../Hooks/useRoles";

// Página de administración de roles (CRUD).
const Roles = () => {
    const {
        roles,
        loading,
        error,
        recargar,
        formulario,
        operacion,
        rolAEliminar,
        abrirFormulario,
        cerrarFormulario,
        cambiarCampo,
        guardarRol,
        abrirEliminar,
        cerrarEliminar,
        eliminarSeleccionado,
        eliminarCompletado,
    } = useGestionRoles();

    const renderListado = () => {
        if (loading) {
            return <Tarjeta className="text-center text-sm text-[#64748b]">Cargando roles...</Tarjeta>;
        }

        if (!roles.length) {
            if (error) return null;
            return (
                <EstadoVacio
                    titulo="Todavía no hay roles"
                    descripcion="Crea el primer rol para definir permisos y responsabilidades en el sistema."
                    icono={Shield}
                />
            );
        }

        return (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {roles.map((rol) => (
                    <TarjetaRol key={rol.id} rol={rol} onEditar={abrirFormulario} onEliminar={abrirEliminar} />
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <header className="space-y-1">
                <h1 className="text-2xl font-bold text-[#081B28]">Gestión de roles</h1>
                <p className="text-sm text-[#64748b]">
                    Administra los roles del sistema, su nombre y la descripción asociada.
                </p>
            </header>

            {error && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <p>Error al cargar roles: {mensajeError(error)}</p>
                    <button
                        type="button"
                        onClick={() => void recargar()}
                        disabled={loading}
                        className="rounded-lg border border-red-200 px-3 py-1.5 font-medium hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Reintentando..." : "Reintentar"}
                    </button>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="w-full sm:w-72">
                    <StatCard etiqueta="Total de roles" valor={loading ? "..." : roles.length} icono={Shield} color="verde" />
                </div>
                <button
                    type="button"
                    onClick={() => abrirFormulario()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#39A900] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#2f8f00]"
                >
                    <Plus size={18} />
                    Nuevo rol
                </button>
            </div>

            {renderListado()}

            <ModalRol
                abierto={formulario.abierto}
                onCerrar={cerrarFormulario}
                formulario={formulario}
                cambiarCampo={cambiarCampo}
                onSubmit={guardarRol}
                guardando={operacion.guardando}
                error={operacion.error}
            />

            {rolAEliminar && (
                <ModalEliminar
                    titulo="Eliminar rol"
                    nombre={rolAEliminar.rol}
                    eliminar={eliminarSeleccionado}
                    onEliminado={eliminarCompletado}
                    onCerrar={cerrarEliminar}
                />
            )}
        </div>
    );
};

export default Roles;