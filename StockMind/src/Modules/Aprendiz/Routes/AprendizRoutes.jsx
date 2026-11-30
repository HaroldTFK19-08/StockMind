import { Routes, Route, Navigate } from 'react-router-dom'

import PanelLayout from '../../../Shared/Layouts/PanelLayout'
import panelAprendiz from '../Data/panelAprendiz'

// Páginas del módulo Aprendiz
import HomeAprendiz from '../Pages/Home'
// Páginas que viven en otros módulos
import MisElementos from '../../Elementos/Pages/MisElementos'
import MisReportes from '../../Reportes/Pages/MisReportes'
import ReportarDano from '../../Reportes/Pages/ReportarDano'
import Notificaciones from '../../Notificaciones/Pages/Notificaciones'
import PreferenciasPush from '../../Notificaciones/Pages/PreferenciasPush'
import DetalleEventoNotificacion from '../../Notificaciones/Pages/DetalleEventoNotificacion'
import DetalleAmbiente from '../../Ambientes/Pages/DetalleAmbiente'
import Perfil from '../../Perfil/Pages/Perfil'
import EditarPerfil from '../../Perfil/Pages/EditarPerfil'

// Todas las rutas empiezan por /aprendiz
const AprendizRoutes = () => {
    return (
        <Routes>
            <Route element={<PanelLayout panel={panelAprendiz} />}>
                <Route index element={<Navigate to="/aprendiz/home" replace />} />
                <Route path="home" element={<HomeAprendiz />} />
                <Route path="elementos" element={<MisElementos />} />
                <Route path="reportes" element={<MisReportes rutaReportar="/aprendiz/reportes/reportarDano" />} />
                <Route path="reportes/reportarDano" element={<ReportarDano />} />
                <Route path="notificaciones" element={<Notificaciones />} />
                <Route path="notificaciones/dispositivos" element={<PreferenciasPush />} />
                <Route path="asignaciones/:id" element={<DetalleEventoNotificacion tipo="asignacion" rutaBase="/aprendiz/notificaciones" />} />
                <Route path="reportes/:id" element={<DetalleEventoNotificacion tipo="reporte" rutaBase="/aprendiz/reportes" rutaNotificaciones="/aprendiz/notificaciones" />} />
                <Route path="elementos/:id" element={<DetalleEventoNotificacion tipo="elemento" rutaBase="/aprendiz/elementos" rutaNotificaciones="/aprendiz/notificaciones" />} />
                <Route path="ambientes/:id" element={<DetalleAmbiente />} />
                <Route path="perfil" element={<Perfil rutaEditar="/aprendiz/perfil/editar" />} />
                <Route path="perfil/editar" element={<EditarPerfil rutaPerfil="/aprendiz/perfil" />} />
            </Route>

            {/* Cualquier otra ruta de /aprendiz vuelve al inicio */}
            <Route path="*" element={<Navigate to="/aprendiz/home" replace />} />
        </Routes>
    )
}

export default AprendizRoutes
