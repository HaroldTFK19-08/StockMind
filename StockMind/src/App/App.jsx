import { Toaster } from 'sonner'

import AppRoutes from "../Core/Routes/AppRoutes"
import BotonMindBot from "../Shared/Components/UI/BotonMindBot"
import { AuthProvider } from "../Modules/Auth/Context/AuthContext"
import PushListener from "../components/PushListener"

const App = () => {
    return (
        <AuthProvider>
            <PushListener />
            <div>
                <AppRoutes />
                {/* Botón flotante global de MindBot (se oculta internamente en login/registro/inicio) */}
                <BotonMindBot />
            </div>
            <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
    )
}

export default App
