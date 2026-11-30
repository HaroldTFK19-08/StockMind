import { useState } from 'react'
import { Hash, Send, Users } from 'lucide-react'
import { toast } from 'sonner'

import Campo, { claseInput } from '../../../Shared/Components/Forms/Campo'
import Boton from '../../../Shared/Components/UI/Boton'
import MensajeError from '../../../Shared/Components/Feedback/MensajeError'
import { primerErrorPorCampo } from '../../../services/apiClient'
import {
    enviarPush,
    enviarPushAUsuario,
    enviarPushMultiples,
} from '../../../services/notificacionesService'

const PESTANAS = [
    { id: 'token', etiqueta: 'Enviar a token', icono: Send },
    { id: 'usuario', etiqueta: 'Enviar a usuario', icono: Hash },
    { id: 'multiples', etiqueta: 'Varios tokens', icono: Users },
]

const separarTokens = (texto) => texto.split(/[\n,;]+/).map((token) => token.trim()).filter(Boolean)

const parsearData = (texto) => {
    if (!texto.trim()) return {}
    const valor = JSON.parse(texto)
    if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
        throw new Error('El campo data debe ser un objeto JSON.')
    }
    return valor
}

const validarUrl = (url) => !url || url.startsWith('/') || /^https?:\/\//i.test(url)

/** Formulario de envío FCM: reutiliza el backend, no crea notificaciones internas. */
const FormularioEnvioPush = () => {
    const [pestana, setPestana] = useState('token')
    const [token, setToken] = useState('')
    const [userId, setUserId] = useState('')
    const [tokens, setTokens] = useState('')
    const [titulo, setTitulo] = useState('')
    const [cuerpo, setCuerpo] = useState('')
    const [url, setUrl] = useState('')
    const [dataTexto, setDataTexto] = useState('')
    const [errores, setErrores] = useState({})
    const [enviando, setEnviando] = useState(false)
    const [resultado, setResultado] = useState(null)

    const validar = () => {
        const locales = {}
        if (!titulo.trim()) locales.titulo = 'El título es obligatorio.'
        else if (titulo.trim().length > 150) locales.titulo = 'El título no puede superar 150 caracteres.'
        if (!cuerpo.trim()) locales.cuerpo = 'El cuerpo es obligatorio.'
        else if (cuerpo.trim().length > 500) locales.cuerpo = 'El cuerpo no puede superar 500 caracteres.'
        if (!validarUrl(url.trim())) locales.url = 'Usa una ruta /ruta o una URL http(s).'

        if (pestana === 'token' && !token.trim()) locales.token = 'Ingresa un token FCM.'
        if (pestana === 'usuario' && !/^\d+$/.test(userId.trim())) {
            locales.user_id = 'Ingresa un id de usuario numérico.'
        }
        if (pestana === 'multiples' && separarTokens(tokens).length === 0) {
            locales.tokens = 'Ingresa al menos un token (uno por línea o separado por comas).'
        }

        try {
            parsearData(dataTexto)
        } catch (error) {
            locales.data = error.message
        }

        return locales
    }

    const enviar = async () => {
        const locales = validar()
        setErrores(locales)
        if (Object.keys(locales).length) return

        setEnviando(true)
        setResultado(null)
        try {
            const comun = {
                titulo: titulo.trim(),
                cuerpo: cuerpo.trim(),
                ...(url.trim() ? { url: url.trim() } : {}),
                data: parsearData(dataTexto),
            }

            let respuesta
            if (pestana === 'token') respuesta = await enviarPush({ ...comun, token: token.trim() })
            if (pestana === 'usuario') respuesta = await enviarPushAUsuario({ ...comun, user_id: Number(userId) })
            if (pestana === 'multiples') respuesta = await enviarPushMultiples({ ...comun, tokens: separarTokens(tokens) })

            setResultado(respuesta?.data ?? { enviados: 1, fallidos: 0, resultados: [] })
            toast.success(respuesta?.message || 'Notificación enviada.')
        } catch (error) {
            setErrores({
                ...primerErrorPorCampo(error.fieldErrors),
                general: error.message,
            })
            toast.error(error.message)
        } finally {
            setEnviando(false)
        }
    }

    const enviados = resultado?.enviados ?? (resultado?.name ? 1 : 0)
    const fallidos = resultado?.fallidos ?? 0

    return (
        <form className="space-y-5" onSubmit={(evento) => evento.preventDefault()}>
            {errores.general && <MensajeError>{errores.general}</MensajeError>}

            <div className="flex flex-wrap gap-2 border-b border-[#edf2f7] pb-3">
                {PESTANAS.map(({ id, etiqueta, icono: Icono }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => { setPestana(id); setErrores({}) }}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                            pestana === id
                                ? 'bg-[#2F8F00] text-white shadow-[0_6px_16px_rgba(57,169,0,0.18)]'
                                : 'bg-[#f6f9f6] text-[#475569] hover:bg-[#edf5eb]'
                        }`}
                    >
                        <Icono size={15} /> {etiqueta}
                    </button>
                ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                {pestana === 'token' && (
                    <Campo etiqueta="Token FCM" htmlFor="push-token" error={errores.token} className="sm:col-span-2">
                        <input
                            id="push-token"
                            value={token}
                            onChange={(evento) => setToken(evento.target.value)}
                            placeholder="Token de un dispositivo"
                            className={claseInput}
                        />
                    </Campo>
                )}

                {pestana === 'usuario' && (
                    <Campo etiqueta="ID de usuario" htmlFor="push-usuario" error={errores.user_id} className="sm:col-span-2">
                        <input
                            id="push-usuario"
                            value={userId}
                            onChange={(evento) => setUserId(evento.target.value)}
                            placeholder="Ej: 18"
                            inputMode="numeric"
                            className={claseInput}
                        />
                    </Campo>
                )}

                {pestana === 'multiples' && (
                    <Campo
                        etiqueta="Varios tokens (uno por línea)"
                        htmlFor="push-tokens"
                        error={errores.tokens}
                        className="sm:col-span-2"
                    >
                        <textarea
                            id="push-tokens"
                            value={tokens}
                            onChange={(evento) => setTokens(evento.target.value)}
                            rows={3}
                            placeholder="Primer token&#10;Segundo token"
                            className={claseInput}
                        />
                    </Campo>
                )}

                <Campo etiqueta="Título" htmlFor="push-titulo" error={errores.titulo}>
                    <input
                        id="push-titulo"
                        value={titulo}
                        onChange={(evento) => setTitulo(evento.target.value)}
                        placeholder="Ej: Nueva asignación"
                        maxLength={150}
                        className={claseInput}
                    />
                </Campo>

                <Campo etiqueta="URL al pulsar (opcional)" htmlFor="push-url" error={errores.url}>
                    <input
                        id="push-url"
                        value={url}
                        onChange={(evento) => setUrl(evento.target.value)}
                        placeholder="/admin/reportes"
                        className={claseInput}
                    />
                </Campo>

                <Campo etiqueta="Cuerpo" htmlFor="push-cuerpo" error={errores.cuerpo} className="sm:col-span-2">
                    <textarea
                        id="push-cuerpo"
                        value={cuerpo}
                        onChange={(evento) => setCuerpo(evento.target.value)}
                        rows={3}
                        maxLength={500}
                        placeholder="Mensaje que verá el usuario en el navegador"
                        className={claseInput}
                    />
                </Campo>

                <Campo
                    etiqueta="Data adicional (JSON opcional)"
                    htmlFor="push-data"
                    error={errores.data}
                    className="sm:col-span-2"
                >
                    <textarea
                        id="push-data"
                        value={dataTexto}
                        onChange={(evento) => setDataTexto(evento.target.value)}
                        rows={3}
                        placeholder='{"reporte_id": 12, "link": "/admin/reportes"}'
                        className={claseInput}
                    />
                </Campo>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#edf2f7] pt-5">
                <Boton icono={Send} disabled={enviando} onClick={enviar}>
                    {enviando ? 'Enviando...' : 'Enviar'}
                </Boton>
            </div>

            {resultado && (
                <div className="rounded-2xl border border-[#dcebd8] bg-[#f8fbf7] p-4">
                    <p className="text-sm font-bold text-[#081B28]">Resultado del envío</p>
                    <div className="mt-2 flex gap-4 text-sm">
                        <span className="text-[#2F8F00]">Enviados: <strong>{enviados}</strong></span>
                        <span className="text-[#dc2626]">Fallidos: <strong>{fallidos}</strong></span>
                    </div>

                    {Array.isArray(resultado.resultados) && resultado.resultados.length > 0 && (
                        <div className="mt-4 overflow-x-auto rounded-xl border border-[#e5ece6] bg-white">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-[#f8fbf7] text-[#64748b]">
                                    <tr>
                                        <th className="px-3 py-2">Token</th>
                                        <th className="px-3 py-2">Nombre</th>
                                        <th className="px-3 py-2">Error</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#edf2f7]">
                                    {resultado.resultados.map((item, indice) => (
                                        <tr key={`${item.token_preview}-${indice}`}>
                                            <td className="px-3 py-2 font-mono">{item.token_preview ?? '—'}</td>
                                            <td className="px-3 py-2">{item.name ?? '—'}</td>
                                            <td className="px-3 py-2 text-[#dc2626]">{item.error ?? '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </form>
    )
}

export default FormularioEnvioPush
