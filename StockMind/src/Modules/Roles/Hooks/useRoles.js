import { useState } from "react";
import { mensajeError } from "../../../Core/Services/apiUtils";
import useCrudApi from "../../../Shared/Hooks/useCrudApi";
import { actualizarRol, crearRol, eliminarRol, obtenerRoles } from "../Services/rolesService";

const FORMULARIO_INICIAL = {
    abierto: false,
    rolEditando: null,
    rol: "",
    descripcion: "",
};

const OPERACION_INICIAL = { guardando: false, error: "" };

// Opciones permitidas en UI (se excluye Administrador por seguridad).
export const OPCIONES_ROL = ["Aprendiz", "Instructor", "Cuenta-dante"];

const esRolAdmin = (rol) => String(rol?.rol ?? rol ?? "").toLowerCase().includes("admin");

export const useRoles = () =>
    useCrudApi({
        listar: obtenerRoles,
        crear: crearRol,
        actualizar: actualizarRol,
        eliminar: eliminarRol,
    });

export const useGestionRoles = () => {
    const { data, loading, error, recargar, crear, actualizar, eliminar } = useRoles();
    // No exponer el rol Administrador en la UI.
    const roles = (data ?? []).filter((rol) => !esRolAdmin(rol));
    const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
    const [operacion, setOperacion] = useState(OPERACION_INICIAL);
    const [rolAEliminar, setRolAEliminar] = useState(null);

    const limpiarFormulario = () => {
        setFormulario(FORMULARIO_INICIAL);
        setOperacion(OPERACION_INICIAL);
    };

    const abrirFormulario = (rol = null) => {
        setOperacion(OPERACION_INICIAL);
        setFormulario({
            abierto: true,
            rolEditando: rol,
            rol: rol?.rol ?? "",
            descripcion: rol?.descripcion ?? "",
        });
    };

    const cerrarFormulario = () => {
        if (operacion.guardando) return;
        limpiarFormulario();
    };

    const cambiarCampo = (campo, valor) => {
        setFormulario((actual) => ({ ...actual, [campo]: valor }));
        if (operacion.error) setOperacion((actual) => ({ ...actual, error: "" }));
    };

    const guardarRol = async (evento) => {
        evento.preventDefault();

        const rol = formulario.rol.trim();
        const descripcion = formulario.descripcion.trim();

        if (!rol) return setOperacion({ guardando: false, error: "Selecciona un rol." });
        if (esRolAdmin(rol)) return setOperacion({ guardando: false, error: "No tienes permisos para gestionar el rol Administrador." });
        if (!descripcion) return setOperacion({ guardando: false, error: "La descripción es obligatoria." });

        setOperacion({ guardando: true, error: "" });

        try {
            const payload = { rol, descripcion };
            if (formulario.rolEditando) await actualizar(formulario.rolEditando.id, payload);
            else await crear(payload);

            await recargar();
            limpiarFormulario();
        } catch (err) {
            setOperacion({ guardando: false, error: mensajeError(err) });
        }
    };

    const eliminarSeleccionado = async () => {
        if (!rolAEliminar) return;
        await eliminar(rolAEliminar.id);
    };

    const eliminarCompletado = async () => {
        setRolAEliminar(null);
        await recargar();
    };

    return {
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
        abrirEliminar: setRolAEliminar,
        cerrarEliminar: () => setRolAEliminar(null),
        eliminarSeleccionado,
        eliminarCompletado,
    };
};