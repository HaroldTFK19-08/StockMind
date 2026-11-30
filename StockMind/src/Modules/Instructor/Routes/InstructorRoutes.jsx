import { Routes, Route, Navigate } from 'react-router-dom'

import PanelLayout from '../../../Shared/Layouts/PanelLayout'
import panelInstructor from '../Data/panelInstructor'

import HomeInstructor from '../Pages/Home'
import Ambientes from '../../Ambientes/Pages/Ambientes'
import DetalleAmbiente from '../../Ambientes/Pages/DetalleAmbiente'
import GestionReportes from '../../Reportes/Pages/GestionReportes'
import Notificaciones from '../../Notificaciones/Pages/Notificaciones'
import PreferenciasPush from '../../Notificaciones/Pages/PreferenciasPush'
import DetalleEventoNotificacion from '../../Notificaciones/Pages/DetalleEventoNotificacion'
import Perfil from '../../Perfil/Pages/Perfil'
import EditarPerfil from '../../Perfil/Pages/EditarPerfil'

// Todas las rutas empiezan por /instructor
const InstructorRoutes = () => {
    return (
        <Routes>
            <Route element={<PanelLayout panel={panelInstructor} />}>
                <Route index element={<Navigate to="/instructor/home" replace />} />
                <Route path="home" element={<HomeInstructor />} />
                <Route path="ambientes" element={<Ambientes rutaBase="/instructor/ambientes" />} />
                <Route path="ambientes/:id" element={<DetalleAmbiente puedeReportar />} />
                <Route path="reportes" element={<GestionReportes puedeCambiarEstado />} />
                <Route path="notificaciones" element={<Notificaciones />} />
                <Route path="notificaciones/dispositivos" element={<PreferenciasPush />} />
                <Route path="asignaciones/:id" element={<DetalleEventoNotificacion tipo="asignacion" rutaBase="/instructor/notificaciones" />} />
                <Route path="reportes/:id" element={<DetalleEventoNotificacion tipo="reporte" rutaBase="/instructor/reportes" rutaNotificaciones="/instructor/notificaciones" />} />
                <Route path="elementos/:id" element={<DetalleEventoNotificacion tipo="elemento" rutaBase="/instructor/notificaciones" rutaNotificaciones="/instructor/notificaciones" />} />
                <Route path="perfil" element={<Perfil rutaEditar="/instructor/perfil/editar" />} />
                <Route path="perfil/editar" element={<EditarPerfil rutaPerfil="/instructor/perfil" />} />
            </Route>

            <Route path="*" element={<Navigate to="/instructor/home" replace />} />
        </Routes>
    )
}

export default InstructorRoutes
