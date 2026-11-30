import { ArrowLeftRight, Building2, FileBarChart, GraduationCap, LayoutDashboard, Layers, Package, Send, Shield, Users } from 'lucide-react'

const panelAdmin = {
    enlaces: [
        { id: 1, titulo: 'Inicio', ruta: '/admin/home', icono: LayoutDashboard },
        { id: 2, titulo: 'Centros', ruta: '/admin/centros', icono: Building2 },
        { id: 3, titulo: 'Inventario', ruta: '/admin/inventario', icono: Package },
        { id: 4, titulo: 'Categorías', ruta: '/admin/categorias', icono: Layers },
        { id: 5, titulo: 'Movimientos', ruta: '/admin/movimientos', icono: ArrowLeftRight },
        { id: 6, titulo: 'Reportes', ruta: '/admin/reportes', icono: FileBarChart },
        { id: 7, titulo: 'Usuarios', ruta: '/admin/usuarios', icono: Users },
        { id: 8, titulo: 'Roles', ruta: '/admin/roles', icono: Shield },
        { id: 9, titulo: 'Fichas', ruta: '/admin/fichas', icono: GraduationCap },
        { id: 10, titulo: 'Notificaciones push', ruta: '/admin/notificaciones/push', icono: Send },
    ],
    rutaPerfil: '/admin/perfil',
    rutaNotificaciones: '/admin/notificaciones',
    titulosExtra: {
        '/admin/sedes': 'Detalle de la sede',
        '/admin/ambientes': 'Detalle del ambiente',
        '/admin/perfil': 'Mi perfil',
        '/admin/perfil/editar': 'Editar datos',
        '/admin/notificaciones': 'Notificaciones',
        '/admin/notificaciones/dispositivos': 'Mis dispositivos push',
        '/admin/notificaciones/push': 'Enviar notificación push',
    },
}

export default panelAdmin
