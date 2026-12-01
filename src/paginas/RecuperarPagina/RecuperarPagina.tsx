import { useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { confirmarRecuperacion, solicitarRecuperacion } from '../../api/endpoints';
import fondoHero from '../../assets/fondo-hero.webp';
import { CLASE_BOTON_PRIMARIO, CLASE_CAMPO } from '../../components/atoms/estilos/estilos';
import { Logo } from '../../components/atoms/Logo/Logo';

/**
 * Recuperar la contraseña en dos pasos: (1) se pide el código al correo; (2) se escribe el código de 6 dígitos y la
 * contraseña nueva. Lo hace el backend con Cognito; esta web nunca contacta a Cognito directamente.
 */
export function RecuperarPagina() {
  const [paso, setPaso] = useState<'correo' | 'codigo' | 'listo'>('correo');
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nueva, setNueva] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function pedirCodigo(evento: FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    if (!email.includes('@')) return setError('Escribe un correo válido.');
    setError(null);
    setEnviando(true);
    try {
      await solicitarRecuperacion(email.trim());
      setPaso('codigo');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar el código.');
    } finally {
      setEnviando(false);
    }
  }

  async function cambiar(evento: FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    if (!/^\d{6}$/.test(codigo.trim())) return setError('El código tiene 6 dígitos.');
    if (nueva.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
    setError(null);
    setEnviando(true);
    try {
      await confirmarRecuperacion({ email: email.trim(), codigo: codigo.trim(), nuevaContrasena: nueva });
      setNueva('');
      setPaso('listo');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cambiar la contraseña.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-[#f4f8ff] bg-cover bg-center p-6"
      style={{ backgroundImage: `url(${fondoHero})` }}
    >
      <form
        onSubmit={paso === 'correo' ? pedirCodigo : cambiar}
        noValidate
        className="flex w-full max-w-md flex-col gap-4 rounded-3xl border border-white bg-white p-8 shadow-[0_30px_70px_-30px_rgba(11,60,160,0.55)]"
      >
        <header className="text-center">
          <h1 className="flex justify-center">
            <Logo tamano="grande" />
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-600">Recuperar mi contraseña</p>
        </header>

        {paso === 'correo' && (
          <>
            <p className="text-sm text-slate-600">Escribe tu correo y te enviaremos un código de 6 dígitos.</p>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Correo
              <input type="email" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={enviando} className={CLASE_CAMPO} />
            </label>
          </>
        )}

        {paso === 'codigo' && (
          <>
            <p role="status" className="text-sm text-slate-600">
              Si el correo existe, enviamos un código. Escríbelo aquí junto con tu contraseña nueva.
            </p>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Código de 6 dígitos
              <input name="codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value)} disabled={enviando} className={CLASE_CAMPO} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Contraseña nueva
              <input type="password" name="nueva" autoComplete="new-password" value={nueva} onChange={(e) => setNueva(e.target.value)} disabled={enviando} className={CLASE_CAMPO} />
              <span className="text-xs font-normal text-slate-500">Mínimo 8 caracteres.</span>
            </label>
          </>
        )}

        {paso === 'listo' && (
          <p role="status" className="text-sm font-medium text-emerald-700">
            Contraseña actualizada. Ya puedes iniciar sesión con la nueva.
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-rose-600">
            {error}
          </p>
        )}

        {paso === 'correo' && (
          <button type="submit" disabled={enviando} className={CLASE_BOTON_PRIMARIO}>
            {enviando ? 'Enviando…' : 'Enviarme el código'}
          </button>
        )}
        {paso === 'codigo' && (
          <button type="submit" disabled={enviando} className={CLASE_BOTON_PRIMARIO}>
            {enviando ? 'Guardando…' : 'Cambiar contraseña'}
          </button>
        )}
        <Link href="/ingresar" className="inline-flex min-h-11 items-center justify-center text-sm font-medium text-blue-600">
          Volver a iniciar sesión
        </Link>
      </form>
    </main>
  );
}
