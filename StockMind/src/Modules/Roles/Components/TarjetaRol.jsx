import { Pencil, Shield, Trash2 } from "lucide-react";
import Tarjeta from "../../../Shared/Components/Cards/Tarjeta";

// Tarjeta visual para un rol del sistema.
const TarjetaRol = ({ rol, onEditar, onEliminar }) => (
    <Tarjeta className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#39A900]/10 text-[#2F8F00]">
                    <Shield size={20} />
                </span>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#39A900]">Rol #{rol.id}</p>
                    <h2 className="text-lg font-bold text-[#081B28]">{rol.rol}</h2>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
                <button
                    type="button"
                    onClick={() => onEditar(rol)}
                    aria-label={`Editar rol ${rol.rol}`}
                    className="rounded-lg p-2 text-[#475569] transition-colors hover:bg-gray-100 hover:text-[#081B28]"
                >
                    <Pencil size={17} />
                </button>
                <button
                    type="button"
                    onClick={() => onEliminar(rol)}
                    aria-label={`Eliminar rol ${rol.rol}`}
                    className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50"
                >
                    <Trash2 size={17} />
                </button>
            </div>
        </div>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-[#64748b]">
            {rol.descripcion || "Sin descripción"}
        </p>
    </Tarjeta>
);

export default TarjetaRol;