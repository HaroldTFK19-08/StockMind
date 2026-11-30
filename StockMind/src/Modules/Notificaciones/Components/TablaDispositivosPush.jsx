import { Smartphone, Trash2 } from 'lucide-react'

import Boton from '../../../Shared/Components/UI/Boton'
import { formatearFecha } from '../../../Shared/Utils/fechas'
import usePushNotifications from '../../../hooks/usePushNotifications'

/** Dispositivos FCM del usuario autenticado; el backend ya enmascara el token. */
const TablaDispositivosPush = () => {
    const { dispositivos, cargando, error, eliminar, eliminarTodo } = usePushNotifications()

    return (
        <div className="space-y-4">
            {error && <p className="text-sm text-[#dc2626]">{error}</p>}

            <div className="flex justify-end">
                <Boton
                    variante="peligro"
                    icono={Trash2}
                    disabled={dispositivos.length === 0 || cargando}
                    onClick={eliminarTodo}
                >
                    Eliminar todos
                </Boton>
            </div>

            {dispositivos.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#dfe8e1] p-6 text-center text-sm text-[#64748b]">
                    No tienes dispositivos push registrados.
                </p>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9efea]">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#f8fbf7] text-xs uppercase tracking-wide text-[#64748b]">
                            <tr>
                                <th className="px-4 py-3">Token</th>
                                <th className="px-4 py-3">Registrado</th>
                                <th className="px-4 py-3">Actualizado</th>
                                <th className="px-4 py-3 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#edf2f7]">
                            {dispositivos.map((dispositivo) => (
                                <tr key={dispositivo.id}>
                                    <td className="px-4 py-3 font-mono text-xs text-[#081B28]">
                                        <span className="inline-flex items-center gap-2">
                                            <Smartphone size={14} className="text-[#39A900]" />
                                            {dispositivo.token_preview}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-[#475569]">
                                        {formatearFecha(dispositivo.created_at)}
                                    </td>
                                    <td className="px-4 py-3 text-[#475569]">
                                        {formatearFecha(dispositivo.updated_at)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Boton
                                            variante="peligro"
                                            icono={Trash2}
                                            disabled={cargando}
                                            aria-label={`Eliminar dispositivo ${dispositivo.token_preview}`}
                                            onClick={() => eliminar(dispositivo.token_preview)}
                                        >
                                            Eliminar
                                        </Boton>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default TablaDispositivosPush
