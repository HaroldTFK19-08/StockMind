import { ENDPOINTS, construirRuta } from '../../../Core/Config/endpoints'
import { api } from '../../../Core/Config/api'
import { actualizarConArchivos, crearConArchivos, obtenerTodos, obtenerUno } from '../../../Core/Services/apiUtils'

// Elementos del inventario -> /v1/elementos
// Campos: category_id, environment_id (ambiente) o warehouse_id (almacén), codigo_inventario,
//         nombre, img_elemento (imagen; obligatoria al crear), descripcion, serial, marca, modelo,
//         estado y condicion (ver Data/opcionesElemento.js)
// Cada elemento trae además: category, environment y warehouse

export const obtenerElementos = () => obtenerTodos('/elementos')

// Elementos asignados al aprendiz autenticado.
export const obtenerMisElementos = async () => {
    const elementos = await obtenerTodos(ENDPOINTS.consultas.misElementosAsignados.ruta)

    return elementos.map((elemento) => {
        const condicion = String(elemento.condicion ?? elemento.estado ?? '').toLowerCase()
        let estado = elemento.condicion ?? elemento.estado ?? 'Estado desconocido'
        if (condicion.includes('bueno') || condicion.includes('disponible')) estado = 'Buen estado'
        else if (condicion.includes('repar')) estado = 'En reparación'
        else if (condicion.includes('dañ') || condicion.includes('dan')) estado = 'Dañado'

        return {
            ...elemento,
            tipo: elemento.category?.nombre ?? elemento.tipo ?? 'Elemento',
            categoria: elemento.category?.nombre ?? elemento.categoria ?? 'Elemento',
            placa: elemento.codigo_inventario ?? elemento.placa ?? '—',
            ambiente: elemento.environment?.nombre ?? elemento.ambiente ?? 'Sin ambiente',
            estado,
            asignadoDesde: elemento.asignadoDesde ?? elemento.fecha_asignacion ?? elemento.fecha_prestamo ?? elemento.pivot?.created_at,
        }
    })
}

// El backend todavía no filtra por ambiente, así que se filtra aquí
export const obtenerElementosDeAmbiente = async (ambienteId) => {
    const elementos = await obtenerElementos()
    return elementos.filter((elemento) => elemento.environment_id === Number(ambienteId))
}

export const obtenerElemento = (id) => obtenerUno(`/elementos/${id}`)

// Inventario agrupado por sede / almacén / categoría (misma lógica que el PDF).
export const obtenerInventarioAgrupado = (params = {}) =>
    obtenerTodos(ENDPOINTS.elementos.inventario.ruta, params)

// Historial de movimientos de un elemento por código de inventario.
export const obtenerHistorialElemento = async (codigo) => {
    const respuesta = await api.get(construirRuta(ENDPOINTS.elementos.historial.ruta, { codigo }))
    return respuesta.data
}

export const verPdfElementos = async () => {
    const respuesta = await api.get(ENDPOINTS.elementos.pdfVer.ruta, {
        responseType: 'blob',
        headers: { Accept: 'application/pdf' },
    })
    return respuesta.data
}

export const descargarPdfElementos = async () => {
    const respuesta = await api.get(ENDPOINTS.elementos.pdfDescargar.ruta, {
        responseType: 'blob',
        headers: { Accept: 'application/pdf' },
    })
    return respuesta.data
}

// Se envían como FormData porque llevan la imagen del elemento
export const crearElemento = (elemento) => crearConArchivos('/elementos', elemento)

export const actualizarElemento = (id, elemento) => actualizarConArchivos(`/elementos/${id}`, elemento)

export const eliminarElemento = async (id) => {
    const respuesta = await api.delete(`/elementos/${id}`)
    return respuesta.data
}
