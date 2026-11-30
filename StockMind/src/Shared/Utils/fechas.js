const formato = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })

// "2026-09-24" -> "24 sept 2026"
export const formatearFecha = (fecha) => {
    if (typeof fecha !== 'string' || !fecha.trim()) return 'Fecha no disponible'

    const texto = fecha.trim()
    const valor = /^\d{4}-\d{2}-\d{2}$/.test(texto)
        ? new Date(`${texto}T00:00:00`)
        : new Date(texto)

    return Number.isNaN(valor.getTime()) ? 'Fecha no disponible' : formato.format(valor)
}

// Fecha relativa para listados recientes: "hace 5 min", "hace 2 h", etc.
export const fechaRelativa = (fecha) => {
    if (typeof fecha !== 'string' || !fecha.trim()) return 'Fecha no disponible'

    const valor = new Date(fecha.trim())
    if (Number.isNaN(valor.getTime())) return 'Fecha no disponible'

    const minutos = Math.max(0, Math.floor((Date.now() - valor.getTime()) / 60000))
    if (minutos < 1) return 'hace un momento'
    if (minutos < 60) return `hace ${minutos} min`

    const horas = Math.floor(minutos / 60)
    if (horas < 24) return `hace ${horas} h`

    const dias = Math.floor(horas / 24)
    if (dias < 7) return `hace ${dias} d`

    return formatearFecha(fecha)
}

// Fecha de hoy en formato "2026-09-30" (para inputs type="date")
export const fechaHoy = () => new Date().toISOString().slice(0, 10)
