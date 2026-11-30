import { ArrowLeft } from 'lucide-react'

import Tarjeta from '../../../Shared/Components/Cards/Tarjeta'
import MensajeError from '../../../Shared/Components/Feedback/MensajeError'
import Boton from '../../../Shared/Components/UI/Boton'
import useAuth from '../../Auth/Hooks/useAuth'
import { usuarioTieneRol } from '../../Auth/Utils/roles'
import { useEstadoPush } from '../../../hooks/useDispositivosPush'
import { prefijoRol } from '../Utils/rutasNotificacion'
import FormularioEnvioPush from '../Components/FormularioEnvioPush'
import TablaDispositivosPush from '../Components/TablaDispositivosPush'

const valorLegible = (valor) => {
    if (typeof valor === 'boolean') return valor ? 'Sí' : 'No'
    if (valor === null || valor === undefined || valor === '') return '—'
    return String(valor)
}

/** Panel de administración de FCM. No sustituye al centro de notificaciones interno. */
const PushAdmin = () => {
    const { usuario } = useAuth()
    const esAdmin = usuarioTieneRol(usuario, 'admin')
    const prefijo = prefijoRol(usuario)
    const consulta = useEstadoPush(esAdmin)

    if (!esAdmin) {
        return <MensajeError>Solo un administrador puede enviar notificaciones push.</MensajeError>
    }

    const configuracion = consulta.data ?? {}
    const detalles = Object.entries(configuracion).filter(
        ([, valor]) => valor === null || ['string', 'number', 'boolean'].includes(typeof valor),
    )

    return (
        <section className="mx-auto max-w-[980px] space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#081B28]">Enviar notificación push</h1>
                    <p className="text-sm text-[#64748b]">
                        Gestiona tokens FCM y envía avisos al navegador mediante Firebase Cloud Messaging.
                    </p>
                </div>
                <Boton to={`${prefijo}/notificaciones`} variante="secundario" icono={ArrowLeft}>
                    Notificaciones internas
                </Boton>
            </header>

            {consulta.isError && <MensajeError>{consulta.error.message}</MensajeError>}

            <Tarjeta titulo="Estado de configuración" accion={
                <Boton variante="texto" onClick={() => consulta.refetch()}>Actualizar</Boton>
            }>
                {consulta.isLoading ? (
                    <p className="text-sm text-[#64748b]">Consultando configuración...</p>
                ) : detalles.length ? (
                    <dl className="grid gap-3 sm:grid-cols-2">
                        {detalles.map(([clave, valor]) => (
                            <div key={clave} className="rounded-xl bg-[#f8fbf7] px-4 py-3">
                                <dt className="text-xs uppercase tracking-wide text-[#64748b]">{clave}</dt>
                                <dd className="mt-1 text-sm font-semibold text-[#081B28]">{valorLegible(valor)}</dd>
                            </div>
                        ))}
                    </dl>
                ) : (
                    <p className="text-sm text-[#64748b]">El backend no devolvió detalles de configuración.</p>
                )}
            </Tarjeta>

            <Tarjeta titulo="Enviar notificación">
                <FormularioEnvioPush />
            </Tarjeta>

            <Tarjeta titulo="Mis dispositivos">
                <TablaDispositivosPush />
            </Tarjeta>
        </section>
    )
}

export default PushAdmin
