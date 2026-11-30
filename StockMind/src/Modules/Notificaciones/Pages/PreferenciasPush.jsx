import { ArrowLeft, ShieldAlert } from 'lucide-react'

import Tarjeta from '../../../Shared/Components/Cards/Tarjeta'
import Boton from '../../../Shared/Components/UI/Boton'
import InterruptorPush from '../../../components/InterruptorPush'
import TablaDispositivosPush from '../Components/TablaDispositivosPush'
import useAuth from '../../Auth/Hooks/useAuth'
import { prefijoRol } from '../Utils/rutasNotificacion'

/** Configuración push del usuario: permiso, activación y sus dispositivos. */
const PreferenciasPush = () => {
    const { usuario } = useAuth()
    const prefijo = prefijoRol(usuario)
    const permisoDenegado = typeof Notification !== 'undefined' && Notification.permission === 'denied'

    return (
        <section className="mx-auto max-w-[980px] space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#081B28]">Notificaciones push</h1>
                    <p className="text-sm text-[#64748b]">
                        Activa los avisos del navegador y administra los dispositivos registrados.
                    </p>
                </div>
                <Boton to={`${prefijo}/notificaciones`} variante="secundario" icono={ArrowLeft}>
                    Notificaciones
                </Boton>
            </header>

            <Tarjeta titulo="Activación">
                <InterruptorPush />
                <p className="mt-2 text-xs leading-5 text-[#64748b]">
                    El permiso se solicita solo cuando actives el interruptor. El token FCM se guarda
                    únicamente en memoria y se registra en el backend.
                </p>
                {permisoDenegado && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-3 text-sm text-[#b91c1c]">
                        <ShieldAlert size={17} className="mt-0.5 shrink-0" />
                        El navegador tiene bloqueadas las notificaciones. Habilita el permiso para
                        este sitio desde la barra de direcciones y vuelve a activarlas.
                    </p>
                )}
            </Tarjeta>

            <Tarjeta titulo="Mis dispositivos registrados">
                <TablaDispositivosPush />
            </Tarjeta>
        </section>
    )
}

export default PreferenciasPush
