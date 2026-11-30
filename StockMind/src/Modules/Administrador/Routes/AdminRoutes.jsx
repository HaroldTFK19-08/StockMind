import { Routes, Route, Navigate } from 'react-router-dom'

import PanelLayout from '../../../Shared/Layouts/PanelLayout'
import panelAdmin from '../Data/panelAdmin'

import HomeAdmin from '../Pages/Home'
import Usuarios from '../Pages/Usuarios'
import Centros from '../../Centros/Pages/Centros'
import DetalleCentro from '../../Centros/Pages/DetalleCentro'
import DetalleSede from '../../Sedes/Pages/DetalleSede'
import DetalleAmbiente from '../../Ambientes/Pages/DetalleAmbiente'
import Inventario from '../../Elementos/Pages/Inventario'
import Movimientos from '../../Traslados/Pages/Movimientos'
import GestionReportes from '../../Reportes/Pages/GestionReportes'
import Notificaciones from '../../Notificaciones/Pages/Notificaciones'
import PushAdmin from '../../Notificaciones/Pages/PushAdmin'
import PreferenciasPush from '../../Notificaciones/Pages/PreferenciasPush'
import DetalleEventoNotificacion from '../../Notificaciones/Pages/DetalleEventoNotificacion'
import Perfil from '../../Perfil/Pages/Perfil'
import EditarPerfil from '../../Perfil/Pages/EditarPerfil'
import Categorias from '../../categorias/pages/Categorias'
import Roles from '../../Roles/Pages/Roles'
import Fichas from '../../Fichas/Pages/Fichas'

// Todas las rutas empiezan por /admin
const AdminRoutes = () => {
    return (
        <Routes>
            <Route element={<PanelLayout panel={panelAdmin} />}>
                <Route index element={<Navigate to="/admin/home" replace />} />
                <Route path="home" element={<HomeAdmin />} />
                <Route path="centros" element={<Centros />} />
                <Route path="centros/:id" element={<DetalleCentro />} />
                <Route path="sedes/:id" element={<DetalleSede />} />
                <Route path="ambientes/:id" element={<DetalleAmbiente />} />
                <Route path="inventario" element={<Inventario puedeAgregar />} />
                <Route path="movimientos" element={<Movimientos />} />
                <Route path="reportes" element={<GestionReportes mostrarCentro />} />
                <Route path="usuarios" element={<Usuarios />} />
                <Route path="roles" element={<Roles />} />
                <Route path="fichas" element={<Fichas />} />
                <Route path="notificaciones" element={<Notificaciones />} />
                <Route path="notificaciones/dispositivos" element={<PreferenciasPush />} />
                <Route path="notificaciones/push" element={<PushAdmin />} />
                <Route path="asignaciones/:id" element={<DetalleEventoNotificacion tipo="asignacion" rutaBase="/admin/notificaciones" />} />
                <Route path="reportes/:id" element={<DetalleEventoNotificacion tipo="reporte" rutaBase="/admin/reportes" rutaNotificaciones="/admin/notificaciones" />} />
                <Route path="elementos/:id" element={<DetalleEventoNotificacion tipo="elemento" rutaBase="/admin/inventario" rutaNotificaciones="/admin/notificaciones" />} />
                <Route path="perfil" element={<Perfil rutaEditar="/admin/perfil/editar" />} />
                <Route path="perfil/editar" element={<EditarPerfil rutaPerfil="/admin/perfil" />} />
                <Route path="categorias" element={<Categorias />} />
            </Route>

            <Route path="*" element={<Navigate to="/admin/home" replace />} />
        </Routes>
    )
}

export default AdminRoutes
