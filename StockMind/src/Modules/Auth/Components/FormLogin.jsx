import { useState } from 'react'
import { Mail, Lock, LoaderCircle, KeyRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import LoginInput from './LoginInput'
import useLogin from '../Hooks/LoginCampos'
import { loginData } from '../Data/Informacion'
import Modal from '../../../Shared/Components/Modals/Modal'

const LoginFormulario = () => {
    const navigate = useNavigate()
    const [codigoActivacion, setCodigoActivacion] = useState('')
    const {
        register,
        handleSubmit,
        iniciarSesion,
        errors,
        error,
        isSubmitting,
        modalCodigoAbierto,
        confirmarCodigo,
        cerrarModalCodigo,
        errorCodigo,
        enviandoCodigo,
    } = useLogin()

    const enviarCodigo = async (e) => {
        e.preventDefault()
        const rutaPanel = await confirmarCodigo(codigoActivacion)
        if (rutaPanel) {
            setCodigoActivacion('')
            navigate(rutaPanel, { replace: true })
        }
    }

    return (
        <div className="w-full">
            {/* Encabezado del formulario */}
            <div className="mb-8 text-center">
                <img
                    src={loginData.logo.stockmind}
                    alt="StockMind"
                    className="mx-auto mb-5 block w-[150px] object-contain"
                />
                <h1 className="text-[34px] font-bold tracking-[-0.5px] text-[#081B28] sm:text-[38px]">
                    {loginData.titulo}
                </h1>
                <p className="mt-2 text-sm text-[#64748b]">Ingresa tus credenciales para continuar</p>
            </div>

            <form
                onSubmit={handleSubmit(async (datos) => {
                    const rutaPanel = await iniciarSesion(datos)
                    if (rutaPanel) navigate(rutaPanel, { replace: true })
                })}
                className="w-full space-y-1"
            >
                <LoginInput
                    icon={Mail}
                    type="email"
                    name="email"
                    placeholder={loginData.correoPlaceholder}
                    register={register}
                    error={errors.email}
                />

                <LoginInput
                    icon={Lock}
                    type="password"
                    name="password"
                    placeholder={loginData.passwordPlaceholder}
                    register={register}
                    error={errors.password}
                    password
                />

                {error && (
                    <p role="alert" className="mb-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b42318]">
                        {error}
                    </p>
                )}

                <div className="mb-5 pt-1 text-center">
                    <button
                        type="button"
                        className="rounded-md px-2 py-1 text-[13px] font-medium text-gray-500 transition-colors duration-300 hover:bg-[#f3f6f2] hover:text-[#39A900]"
                    >
                        {loginData.olvidarPassword}
                    </button>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-[14px] bg-[#2f8f00] px-5 py-3.5 font-bold text-white shadow-[0_8px_20px_rgba(57,169,0,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#277500] hover:shadow-[0_12px_26px_rgba(57,169,0,0.24)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
                >
                    {isSubmitting ? (
                        <>
                            <LoaderCircle size={18} className="animate-spin" />
                            INICIANDO...
                        </>
                    ) : (
                        loginData.botonLogin
                    )}
                </button>
            </form>

            <p className="mt-5 rounded-xl border border-[#edf2f7] bg-[#fbfdfb] px-4 py-3 text-center text-xs leading-5 text-gray-500">
                {loginData.ayudaAcceso}
            </p>

            {/* Modal de código de activación: aparece cuando el backend lo requiere */}
            <Modal
                abierto={modalCodigoAbierto}
                onCerrar={() => { setCodigoActivacion(''); cerrarModalCodigo() }}
                titulo="Código de activación"
                descripcion="Ingresa el código de 6 dígitos que recibiste por correo para activar tu cuenta."
                ancho="max-w-[480px]"
            >
                <form onSubmit={enviarCodigo} className="space-y-4">
                    <div>
                        <label htmlFor="codigo-activacion" className="mb-1.5 block text-sm font-semibold text-[#081B28]">
                            Código de activación
                        </label>
                        <div className="relative">
                            <KeyRound size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748b]" />
                            <input
                                id="codigo-activacion"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                value={codigoActivacion}
                                onChange={(e) => setCodigoActivacion(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="000000"
                                autoFocus
                                className="w-full rounded-xl border border-[#d7e1d3] bg-white py-3 pl-11 pr-4 text-sm tracking-[0.2em] text-[#081B28] outline-none transition-all focus:border-[#39A900] focus:ring-4 focus:ring-[#39A900]/10"
                            />
                        </div>
                    </div>

                    {errorCodigo && (
                        <p role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b42318]">
                            {errorCodigo}
                        </p>
                    )}

                    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => { setCodigoActivacion(''); cerrarModalCodigo() }}
                            disabled={enviandoCodigo}
                            className="inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-bold text-[#64748b] transition-colors hover:bg-[#f3f6f2] disabled:opacity-60"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={enviandoCodigo || codigoActivacion.length < 6}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2f8f00] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(57,169,0,0.18)] transition-all hover:bg-[#277500] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {enviandoCodigo ? <><LoaderCircle size={16} className="animate-spin" /> Verificando...</> : 'Activar y entrar'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default LoginFormulario
