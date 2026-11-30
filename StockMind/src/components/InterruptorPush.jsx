import usePushNotifications from '../hooks/usePushNotifications'
import Interruptor from '../Modules/Perfil/Components/Interruptor'

/** Activa/desactiva FCM desde una acción explícita del usuario. */
const InterruptorPush = () => {
    const { activo, cargando, activar, desactivar } = usePushNotifications()

    const alCambiar = () => {
        if (cargando) return
        if (activo) desactivar()
        else activar()
    }

    return <Interruptor etiqueta="Notificaciones push" activo={activo} onCambiar={alCambiar} />
}

export default InterruptorPush
