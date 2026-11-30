import PanelRegistro from "../Components/PanelRegistro";
import PanelFormularioRegistro from "../Components/PanelFormularioRegistro";

// Página de registro (módulo Auth).
// Layout a pantalla completa: panel izquierdo fijo y panel derecho con scroll oculto.
const Register = () => {
  return (
    <main className="relative flex h-[100dvh] items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#eef5e8_0%,#f7faf5_45%,#edf4ea_100%)] p-3 sm:p-5 lg:p-6">
      {/* Decoración de fondo */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#39A900]/12 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-96 w-96 rounded-full bg-[#8AFD5D]/10 blur-3xl" />

      <div className="relative flex h-full min-h-0 w-full max-w-[1180px] overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.12)]">
        <PanelRegistro />
        <PanelFormularioRegistro />
      </div>
    </main>
  );
};

export default Register;
