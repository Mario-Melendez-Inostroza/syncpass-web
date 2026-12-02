import type { ReactNode } from 'react';
import { Link, Redirect, Route, Router, Switch } from 'wouter';
import { useHashLocation } from 'wouter/use-hash-location';
import { AuthProvider } from '../auth/AuthContext';
import { Logo } from '../components/atoms/Logo/Logo';
import { useAuth } from '../auth/context';
import { esAsistente } from '../auth/jwt';
import { MyCredentialPage, WorkshopsPage } from '../pages/AttendeePages/AttendeePages';
import { RecoverPage } from '../pages/RecoverPage/RecoverPage';
import { RegisterPage } from '../pages/RegisterPage/RegisterPage';
import { AttendeesPage } from '../pages/AttendeesPage/AttendeesPage';
import { CredentialsPage } from '../pages/CredentialsPage/CredentialsPage';
import { EventFormPage } from '../pages/EventFormPage/EventFormPage';
import { EventPage } from '../pages/EventPage/EventPage';
import { EventsPage } from '../pages/EventsPage/EventsPage';
import { ReportsPage } from '../pages/ReportsPage/ReportsPage';
import { HomePage } from '../pages/HomePage/HomePage';
import { LoginPage } from '../pages/LoginPage/LoginPage';
import { ProjectFormPage } from '../pages/ProjectFormPage/ProjectFormPage';

/** Un id de la dirección solo vale si es un entero positivo; si no, la página no existe. */
function idValido(texto: string | undefined): number | null {
  const id = Number(texto);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Cabecera común a las pantallas del panel: logo, menú y el usuario con su cierre de sesión. */
function Frame({ children }: { children: ReactNode }) {
  const { estado, cerrarSesion } = useAuth();
  const usuario = estado.tipo === 'activa' ? estado.usuario : null;
  const [ruta] = useHashLocation();
  const soloAsistente = usuario ? esAsistente(usuario) : false;
  const secciones = soloAsistente
    ? [
        { href: '/', texto: 'Talleres', activa: ruta === '/' },
        { href: '/credencial', texto: 'Mi credencial', activa: ruta.startsWith('/credencial') },
      ]
    : [
        { href: '/', texto: 'Eventos', activa: ruta === '/' || ruta.startsWith('/eventos') || ruta.startsWith('/proyectos') },
        { href: '/asistentes', texto: 'Asistentes', activa: ruta.startsWith('/asistentes') },
        { href: '/informes', texto: 'Informes', activa: ruta.startsWith('/informes') },
      ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-blue-100 bg-white shadow-[0_8px_24px_-20px_rgba(11,60,160,0.5)] print:hidden dark:border-zinc-800 dark:bg-zinc-900">
        {/* En un teléfono no caben logo, menú y salida en una fila: el menú baja a la segunda. */}
        <div className="mx-auto flex min-h-[76px] max-w-6xl flex-wrap items-center gap-x-8 px-4 pt-2 sm:h-[76px] sm:flex-nowrap sm:pt-0">
            <Link href="/" aria-label="SyncPass, panel del coordinador" className="inline-flex min-h-11 shrink-0 items-center">
              <Logo />
            </Link>
            <nav aria-label="Panel" className="order-last flex w-full items-center gap-1 text-sm sm:order-none sm:w-auto">
              {secciones.map(({ href, texto, activa }) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={activa ? 'page' : undefined}
                  className={`relative inline-flex min-h-11 items-center px-3 font-medium ${
                    activa
                      ? 'font-semibold text-[#0a1445] after:absolute after:inset-x-2 after:bottom-0 sm:after:-bottom-[15px] after:h-[3px] after:rounded-full after:bg-blue-600 dark:text-white'
                      : 'text-slate-600 hover:text-blue-600 dark:text-zinc-300 dark:hover:text-white'
                  }`}
                >
                  {texto}
                </Link>
              ))}
            </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-right leading-tight sm:block">
              <span className="block font-medium text-zinc-800 dark:text-zinc-100">{usuario?.nombre || usuario?.email}</span>
              <span className="block text-xs text-zinc-500 dark:text-zinc-400">{soloAsistente ? 'Asistente' : 'Coordinador'}</span>
            </span>
            <button
              type="button"
              onClick={() => void cerrarSesion()}
              className="min-h-11 rounded-xl border border-blue-200 px-4 font-medium text-blue-700 hover:bg-blue-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 print:max-w-none print:p-0">{children}</main>
    </div>
  );
}

function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Página no encontrada</h1>
      <Link href="/" className="mt-4 inline-block font-medium text-blue-600 dark:text-blue-400">
        Volver a los eventos
      </Link>
    </div>
  );
}

/** Sin sesión se ve el login en cualquier dirección; al entrar se conserva la dirección que se pidió. */
function Routes() {
  const { estado } = useAuth();
  // Sin sesión: la raíz es la página de inicio pública; cualquier otra dirección pide iniciar sesión.
  if (estado.tipo === 'anonimo') {
    return (
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/registro" component={RegisterPage} />
        <Route path="/recuperar" component={RecoverPage} />
        <Route component={LoginPage} />
      </Switch>
    );
  }

  // Asistente: solo ve los talleres y su credencial; el servidor además le niega todo lo del equipo (403).
  if (estado.usuario && esAsistente(estado.usuario)) {
    return (
      <Frame>
        <Switch>
          <Route path="/" component={WorkshopsPage} />
          <Route path="/credencial" component={MyCredentialPage} />
          <Route path="/ingresar">
            <Redirect to="/" replace />
          </Route>
          <Route path="/registro">
            <Redirect to="/" replace />
          </Route>
          <Route component={NotFound} />
        </Switch>
      </Frame>
    );
  }

  return (
    <Frame>
      <Switch>
        <Route path="/" component={EventsPage} />
        {/* Quien acaba de entrar desde "Iniciar sesión" estaba en /ingresar: al panel. */}
        <Route path="/ingresar">
          <Redirect to="/" replace />
        </Route>
        <Route path="/proyectos/nuevo">{() => <ProjectFormPage />}</Route>
        <Route path="/proyectos/:id/editar">
          {(params) => {
            const id = idValido(params.id);
            return id ? <ProjectFormPage key={id} id={id} /> : <NotFound />;
          }}
        </Route>
        <Route path="/proyectos/:id/eventos/nuevo">
          {(params) => {
            const id = idValido(params.id);
            return id ? <EventFormPage key={id} proyectoInicial={id} /> : <NotFound />;
          }}
        </Route>
        <Route path="/asistentes/credenciales" component={CredentialsPage} />
        <Route path="/asistentes" component={AttendeesPage} />
        <Route path="/informes" component={ReportsPage} />
        <Route path="/eventos/:id/editar">
          {(params) => {
            const id = idValido(params.id);
            return id ? <EventFormPage key={id} id={id} /> : <NotFound />;
          }}
        </Route>
        <Route path="/eventos/:id">
          {(params) => {
            const id = Number(params.id);
            return Number.isInteger(id) && id > 0 ? <EventPage key={id} id={id} /> : <NotFound />;
          }}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Frame>
  );
}

export default function App() {
  // Rutas con "#" (p. ej. /#/eventos/12): la web se puede alojar en S3 o en cualquier hosting estático sin
  // reglas de reescritura de direcciones.
  return (
    <Router hook={useHashLocation}>
      <AuthProvider>
        <Routes />
      </AuthProvider>
    </Router>
  );
}
