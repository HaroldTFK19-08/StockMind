import { AnimatePresence, motion } from "motion/react";
import {
  User,
  UserRound,
  CreditCard,
  Phone,
  Mail,
  Lock,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import RegistroInput from "./RegistroInput";
import useRegistro from "../Hooks/Registro";
import { registroData } from "../Data/RegistroData";
import CampoArchivo from "../../../Shared/Components/Forms/CampoArchivo";

const enfocarPrimerError = (erroresFormulario) => {
  const primerCampo = Object.keys(erroresFormulario)[0];
  if (primerCampo) {
    document.getElementById(primerCampo)?.focus({ preventScroll: true });
  }
};

const crearReglasRegistro = (password) => ({
  nombre_1: {
    required: "El primer nombre es obligatorio",
    minLength: { value: 2, message: "Mínimo 2 caracteres" },
  },
  apellido_1: {
    required: "El primer apellido es obligatorio",
    minLength: { value: 2, message: "Mínimo 2 caracteres" },
  },
  tipo_identidad: {
    required: "Selecciona un tipo de identidad",
  },
  numero_identidad: {
    required: "El número de identidad es obligatorio",
    minLength: { value: 5, message: "Mínimo 5 caracteres" },
  },
  telefono: {
    required: "El teléfono es obligatorio",
    minLength: { value: 7, message: "Teléfono no válido" },
  },
  email: {
    required: "El correo es obligatorio",
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: "Ingresa un correo válido",
    },
  },
  password: {
    required: "La contraseña es obligatoria",
    minLength: { value: 8, message: "Mínimo 8 caracteres" },
  },
  password_confirmation: {
    required: "Confirma tu contraseña",
    validate: (valor) => valor === password || "Las contraseñas no coinciden",
  },
});

// Sección visual del formulario para agrupar campos relacionados.
const SeccionFormulario = ({ titulo, children }) => (
  <section>
    <div className="mb-4 flex items-center gap-3">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#2f8f00]">
        {titulo}
      </h2>
      <div className="h-px flex-1 bg-[#e6ede4]" />
    </div>
    {children}
  </section>
);

// Select de identidad con el mismo estilo visual del formulario.
const SelectIdentidad = ({ register, error, opciones }) => (
  <div className="mb-1 w-full">
    <label
      htmlFor="tipo_identidad"
      className="mb-1.5 block text-sm font-semibold text-slate-700"
    >
      Tipo de identidad
    </label>
    <select
      id="tipo_identidad"
      autoComplete="off"
      aria-invalid={Boolean(error)}
      {...register("tipo_identidad")}
      className={`min-h-12 w-full rounded-xl border bg-slate-50/60 px-4 py-3 text-[15px] text-[#18212f] outline-none transition-all duration-200 focus:bg-white focus:ring-4 focus:ring-[#39A900]/12 ${
        error
          ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
          : "border-slate-300 hover:border-slate-400 focus:border-[#39A900]"
      }`}
    >
      <option value="">Selecciona un tipo</option>
      {opciones.map((tipo) => (
        <option key={tipo.value} value={tipo.value}>
          {tipo.label}
        </option>
      ))}
    </select>
    <div className="min-h-5 px-1 pt-1">
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            key={error.message}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.2 }}
            className="text-xs font-medium text-red-500"
            role="alert"
          >
            {error.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  </div>
);

// Panel derecho del registro: único panel con scroll (oculto).
const PanelFormularioRegistro = () => {
  const {
    register,
    handleSubmit,
    watch,
    registrarUsuario,
    errors,
    isSubmitting,
    mensaje,
  } = useRegistro();

  const password = watch("password");
  const reglas = crearReglasRegistro(password);
  const fotoPerfilInput = register("foto_perfil", { onChange: undefined });
  const fotoPerfil = watch("foto_perfil")?.[0];
  const registroTipoIdentidad = register("tipo_identidad", reglas.tipo_identidad);

  return (
    <section className="w-full overflow-y-auto bg-white px-6 py-8 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:px-8 sm:py-10 min-[540px]:w-[58%] lg:px-10 xl:px-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
        className="mx-auto w-full max-w-[660px]"
      >
        {/* Encabezado */}
        <header className="mb-8">
          <img src={registroData.logo} alt="Logo StockMind" className="mb-5 h-10 w-auto object-contain sm:h-11" />
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#39A900]">Registro</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#18212f] sm:text-[34px]">
            {registroData.titulo}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#64748b]">
            Completa tus datos para comenzar a usar StockMind.
          </p>
        </header>

        <form
          onSubmit={handleSubmit(registrarUsuario, enfocarPrimerError)}
          noValidate
          className="space-y-7"
        >
          {mensaje && (
            <p role="status" className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-sm text-[#166534]">
              {mensaje}
            </p>
          )}
          {errors.root?.server && (
            <p role="alert" className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b42318]">
              {errors.root.server.message}
            </p>
          )}

          <SeccionFormulario titulo="Perfil">
            <CampoArchivo
              id="foto_perfil"
              name={fotoPerfilInput.name}
              accept="image/jpeg,image/png,image/webp"
              onChange={fotoPerfilInput.onChange}
              onBlur={fotoPerfilInput.onBlur}
              inputRef={fotoPerfilInput.ref}
              archivo={fotoPerfil}
              titulo="Foto de perfil (opcional)"
              placeholder="Selecciona una imagen desde tu dispositivo"
              textoAyuda="JPG, PNG o WEBP."
              compacto
            />
          </SeccionFormulario>

          <SeccionFormulario titulo="Datos personales">
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <RegistroInput icon={User} name="nombre_1" label="Primer nombre" placeholder="Tu primer nombre" register={register} error={errors.nombre_1} autoComplete="given-name" rules={reglas.nombre_1} />
              <RegistroInput icon={User} name="nombre_2" label="Segundo nombre" placeholder="Opcional" register={register} error={errors.nombre_2} autoComplete="additional-name" />
            </div>
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <RegistroInput icon={UserRound} name="apellido_1" label="Primer apellido" placeholder="Tu primer apellido" register={register} error={errors.apellido_1} autoComplete="family-name" rules={reglas.apellido_1} />
              <RegistroInput icon={UserRound} name="apellido_2" label="Segundo apellido" placeholder="Opcional" register={register} error={errors.apellido_2} autoComplete="off" />
            </div>
          </SeccionFormulario>

          <SeccionFormulario titulo="Identificación y contacto">
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-[0.72fr_1.28fr]">
              <SelectIdentidad register={() => registroTipoIdentidad} error={errors.tipo_identidad} opciones={registroData.tiposIdentidad} />
              <RegistroInput icon={CreditCard} name="numero_identidad" label="Número de identidad" placeholder="Ej. 1023456789" register={register} error={errors.numero_identidad} autoComplete="off" rules={reglas.numero_identidad} />
            </div>
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <RegistroInput icon={Phone} name="telefono" type="tel" label="Teléfono" placeholder="Ej. 300 123 4567" register={register} error={errors.telefono} autoComplete="tel" rules={reglas.telefono} />
              <RegistroInput icon={Mail} name="email" type="email" label="Correo electrónico" placeholder="nombre@correo.com" register={register} error={errors.email} autoComplete="username" rules={reglas.email} />
            </div>
          </SeccionFormulario>

          <SeccionFormulario titulo="Seguridad">
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <RegistroInput icon={Lock} name="password" type="password" label="Contraseña" placeholder="Mínimo 8 caracteres" register={register} error={errors.password} autoComplete="new-password" password rules={reglas.password} />
              <RegistroInput icon={Lock} name="password_confirmation" type="password" label="Repetir contraseña" placeholder="Confirma tu contraseña" register={register} error={errors.password_confirmation} autoComplete="new-password" password rules={reglas.password_confirmation} />
            </div>
          </SeccionFormulario>

          <div className="flex flex-col items-center gap-4 border-t border-[#edf2ec] pt-6">
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#39A900] px-8 text-sm font-bold tracking-wide text-white shadow-[0_10px_24px_rgba(57,169,0,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2f8f00] hover:shadow-[0_14px_28px_rgba(57,169,0,0.28)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 sm:w-auto sm:min-w-[240px]"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  <span>Creando cuenta...</span>
                </>
              ) : (
                <>
                  Crear cuenta
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="text-center text-sm text-[#64748b]">
              ¿Ya tienes cuenta?{" "}
              <Link to="/login" className="font-semibold text-[#2f8f00] transition-colors hover:text-[#39A900] hover:underline">
                Inicia sesión
              </Link>
            </p>
          </div>
        </form>
      </motion.div>
    </section>
  );
};

export default PanelFormularioRegistro;
