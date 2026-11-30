import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { House, LogIn, CircleHelp, ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";

import Sena from "../../../assets/SENAblanco.svg";

// Panel lateral informativo del registro (desktop/tablet).
// Fijo, sin scroll, con identidad visual StockMind/SENA.
const PanelRegistro = () => {
  const navigate = useNavigate();

  return (
    <aside className="relative hidden min-[540px]:flex min-[540px]:w-[42%] overflow-hidden bg-[linear-gradient(160deg,#248000_0%,#39A900_45%,#2f8f00_100%)] text-white">
      {/* Decoración */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-[#b7ff8a]/12 blur-3xl" />

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="absolute left-6 top-6 z-20 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-sm font-medium text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/18"
      >
        <ArrowLeft size={16} />
        <span>Volver</span>
      </button>

      <motion.div
        initial={{ opacity: 0, x: -14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
        className="relative z-10 flex h-full w-full flex-col justify-between px-7 pb-8 pt-20 xl:px-10 xl:pb-10"
      >
        {/* Marca */}
        <div className="inline-flex w-fit items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12">
            <img src={Sena} alt="Logo SENA" className="h-7 w-7 object-contain" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">Plataforma SENA</p>
            <p className="text-base font-bold leading-tight tracking-[-0.02em]">StockMind</p>
          </div>
        </div>

        {/* Mensaje central */}
        <div className="my-auto py-8">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/90">
            <Sparkles size={14} />
            Comienza en minutos
          </p>
          <h2 className="max-w-[360px] text-3xl font-bold leading-[1.15] tracking-[-0.03em] xl:text-[40px]">
            Crea tu cuenta
            <span className="block text-white/90">y gestiona con claridad</span>
          </h2>
          <p className="mt-4 max-w-[340px] text-sm leading-7 text-white/85">
            Administra inventario, movimientos y reportes desde una sola plataforma moderna y segura.
          </p>

          <div className="mt-7 flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <ShieldCheck size={19} />
            </span>
            <div>
              <p className="text-sm font-semibold">Tus datos protegidos</p>
              <p className="mt-0.5 text-xs leading-5 text-white/78">La información se usa únicamente para crear tu acceso.</p>
            </div>
          </div>
        </div>

        {/* Accesos rápidos */}
        <nav>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/60">Accesos rápidos</p>
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link to="/" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-sm font-medium text-white/90 transition-all duration-200 hover:bg-white/15 hover:text-white">
                <House size={15} />
                <span>Inicio</span>
              </Link>
            </li>
            <li>
              <Link to="/login" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-sm font-medium text-white/90 transition-all duration-200 hover:bg-white/15 hover:text-white">
                <LogIn size={15} />
                <span>Iniciar sesión</span>
              </Link>
            </li>
            <li>
              <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-sm font-medium text-white/90 transition-all duration-200 hover:bg-white/15 hover:text-white">
                <CircleHelp size={15} />
                <span>Ayuda</span>
              </button>
            </li>
          </ul>
        </nav>
      </motion.div>
    </aside>
  );
};

export default PanelRegistro;
