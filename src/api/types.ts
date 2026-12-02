/**
 * Contrato con el backend (fs2-api, rama syncpass-integrado). Los nombres de campo deben coincidir con el JSON
 * del servidor; es el mismo contrato que usa la app Android.
 */

/** Todas las respuestas correctas llegan envueltas así. */
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message?: string | null;
  timestamp?: string;
}

/** Cuerpo de los errores: lo produce el GlobalExceptionHandler del backend. */
export interface BackendError {
  error?: string;
  mensaje?: string;
  status?: number;
  detalles?: Record<string, string>;
}

export interface Tokens {
  accessToken?: string | null;
  idToken?: string | null;
  refreshToken?: string | null;
  expiresIn?: number | null;
}

export interface Project {
  id: number;
  titulo: string;
  descripcion: string | null;
  areaTematica: string;
  unidadVecinal: string;
  fechaInicio: string;
  fechaTermino: string | null;
  estado: 'PLANIFICADO' | 'EN_CURSO' | 'CERRADO';
  actualizadoEn: string;
}

export interface EventData {
  id: number;
  proyectoId: number;
  nombre: string;
  fechaHoraProgramada: string;
  cuposMaximos: number | null;
  /** Mínimo de asistentes para dar por cumplido el quórum; null si el evento no define uno. */
  quorumMinimo: number | null;
  recinto: string | null;
  latitud: number | null;
  longitud: number | null;
  radioMetros: number;
  actualizadoEn: string;
}

/** Sin datos personales: solo código sintético y tipo (caso §3.2 y §5.1). */
export interface Attendee {
  id: number;
  codigo: string;
  tipo: 'ESTUDIANTE' | 'VECINO' | 'DOCENTE';
  estadoInscripcion: 'INSCRITO' | 'SIN_INSCRIPCION';
  actualizadoEn: string;
}

export interface Catalog {
  servidorEn: string;
  proyectos: Project[];
  eventos: EventData[];
  asistentes: Attendee[];
}

/** Quórum y satisfacción de un evento. Los promedios son null mientras no haya encuestas. */
export interface EventSummary {
  eventoId: number;
  nombre: string;
  cuposMaximos: number | null;
  /** Mínimo de asistentes para dar por cumplido el quórum; null si el evento no define uno. */
  quorumMinimo: number | null;
  /** true si los marcados alcanzan el mínimo; null si el evento no define mínimo. */
  quorumCumplido: boolean | null;
  totalMarcados: number;
  validas: number;
  fueraDeRadio: number;
  sinUbicacion: number;
  encuestasRecibidas: number;
  satisfaccionPromedio: number | null;
  utilidadPromedio: number | null;
  primeraMarcacion: string | null;
  ultimaMarcacion: string | null;
}

/** Lo que se envía para crear o editar un proyecto (caso §3.2). El estado es opcional: por defecto PLANIFICADO. */
export interface ProjectInput {
  titulo: string;
  descripcion: string | null;
  areaTematica: string;
  unidadVecinal: string;
  fechaInicio: string;
  fechaTermino: string | null;
  estado: Project['estado'];
}

/** Lo que se envía para crear o editar un evento. Latitud y longitud van juntas o ninguna. */
export interface EventInput {
  proyectoId: number;
  nombre: string;
  fechaHoraProgramada: string;
  cuposMaximos: number | null;
  /** Mínimo de asistentes para dar por cumplido el quórum; null si el evento no define uno. */
  quorumMinimo: number | null;
  recinto: string | null;
  latitud: number | null;
  longitud: number | null;
  radioMetros: number;
}

/** Una fila del reporte de asistencia. Sin quién registró, coordenadas ni comentarios (caso §5.1). */
export interface AttendanceRow {
  codigo: string;
  tipo: Attendee['tipo'];
  estadoInscripcion: Attendee['estadoInscripcion'];
  marcadoEn: string;
  estadoValidacion: 'VALIDA' | 'FUERA_DE_RADIO' | 'SIN_UBICACION';
  distanciaMetros: number | null;
  satisfaccion: number | null;
  utilidad: number | null;
}

/** Una fila de la lista de asistentes. Sin datos personales: solo código, tipo e inscripción (caso §3.2 y §5.1). */
export interface AttendeeRow {
  id: number;
  codigo: string;
  tipo: Attendee['tipo'];
  estadoInscripcion: Attendee['estadoInscripcion'];
  /** En cuántos eventos fue marcado. */
  totalAsistencias: number;
  /** true si lo dio de alta un monitor en terreno desde la app. */
  creadoEnTerreno: boolean;
}

/** Mi perfil de asistente: código sintético, tipo y el id que lleva el QR. */
export interface MyProfile {
  id: number;
  codigo: string;
  tipo: Attendee['tipo'];
  qr: string;
}

/** Un taller visto por el asistente: cupos que quedan y si ya está inscrito. */
export interface Workshop {
  id: number;
  nombre: string;
  proyecto: string;
  fechaHoraProgramada: string;
  recinto: string | null;
  cuposMaximos: number | null;
  inscritos: number;
  cuposDisponibles: number | null;
  inscrito: boolean;
}

export interface AttendeeSignupInput {
  email: string;
  password: string;
  tipo: Attendee['tipo'];
}

export interface AttendeeCreate {
  tipo: Attendee['tipo'];
  estadoInscripcion: Attendee['estadoInscripcion'];
  cantidad: number;
}

export interface AttendeeEdit {
  tipo: Attendee['tipo'];
  estadoInscripcion: Attendee['estadoInscripcion'];
}

/** Un comentario de una encuesta. Sin código del asistente: no debe poder atribuirse a una persona. */
export interface Comment {
  satisfaccion: number;
  utilidad: number;
  comentario: string;
  enviadaEn: string;
}

export interface EventReport {
  eventoId: number;
  nombre: string;
  fechaHoraProgramada: string;
  cuposMaximos: number | null;
  quorumMinimo: number | null;
  quorumCumplido: boolean | null;
  totalMarcados: number;
  validas: number;
  fueraDeRadio: number;
  sinUbicacion: number;
  encuestasRecibidas: number;
  /** Encuestas sobre marcados, de 0 a 1; null si nadie marcó. */
  tasaRespuesta: number | null;
  satisfaccionPromedio: number | null;
  utilidadPromedio: number | null;
  comentarios: Comment[];
}

export interface ReportTotals {
  eventos: number;
  eventosConQuorumMinimo: number;
  eventosQuorumCumplido: number;
  totalMarcados: number;
  /** Personas distintas que asistieron a al menos un evento. */
  asistentesUnicos: number;
  encuestasRecibidas: number;
  tasaRespuesta: number | null;
  satisfaccionPromedio: number | null;
  utilidadPromedio: number | null;
}

export interface ProjectReport {
  proyecto: Project;
  eventos: EventReport[];
  totales: ReportTotals;
}

export interface Report {
  generadoEn: string;
  proyectos: ProjectReport[];
  totales: ReportTotals;
}
