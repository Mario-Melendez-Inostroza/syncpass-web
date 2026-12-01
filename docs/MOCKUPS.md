# Mockups de la web

Capturas del panel **desplegado** (Vercel) del 1-dic-2026, sesión de **coordinador**, con los datos de demostración. Son vistas reales de la
versión implementada, no diseños previos. Se tomaron en solo lectura: no se creó, editó ni eliminó nada.

El correo que aparece (`docente.demo@example.com`) y los códigos (`DEMO-001`…) son ficticios. En «Eventos» se ve el evento de prueba
«HOLA HOLA HOLA», que no es parte de la demostración.

## Vistas implementadas y su captura

| Vista | Ruta | Estado | Captura |
|---|---|---|---|
| Eventos (inicio del coordinador) | `#/` | Implementada | [02-eventos.jpg](mockups/02-eventos.jpg) |
| Evento: asistencia, quórum, ubicación, satisfacción, «Quién asistió» | `#/eventos/:id` | Implementada | [05-evento-quorum.jpg](mockups/05-evento-quorum.jpg) (parte superior) |
| Editar evento | `#/eventos/:id/editar` | Implementada | [06-editar-evento.jpg](mockups/06-editar-evento.jpg) |
| Nuevo evento | `#/proyectos/:id/eventos/nuevo` | Implementada | [08-evento-nuevo.jpg](mockups/08-evento-nuevo.jpg) |
| Nuevo proyecto (y editar proyecto) | `#/proyectos/nuevo`, `#/proyectos/:id/editar` | Implementada | [07-proyecto-nuevo.jpg](mockups/07-proyecto-nuevo.jpg) |
| Asistentes | `#/asistentes` | Implementada | [03-asistentes.jpg](mockups/03-asistentes.jpg) |
| Credenciales QR | `#/asistentes/credenciales` | Implementada | [04-credenciales-qr.jpg](mockups/04-credenciales-qr.jpg) |
| Informe de impacto | `#/informes` | Implementada | [01-informes.jpg](mockups/01-informes.jpg) |
| Inicio, ingreso, registro y recuperar contraseña | `#/`, `#/ingresar`, `#/registro`, `#/recuperar` | Implementadas | **Falta captura** (hay que cerrar sesión) |
| Portal del asistente (talleres y credencial) | `#/`, `#/credencial` | Implementadas | **Falta captura** (necesita una cuenta de asistente) |

## Qué no está en las capturas

- Cada captura muestra solo la parte superior de la página (la ventana del navegador es baja); el contenido sigue más abajo.
- El detalle «Quién asistió» abierto no quedó capturado (se despliega con el botón «Ver quién asistió»).
- Vista móvil y modo oscuro: no capturados.

## Backlog (no implementado)

Gráficos en el informe de impacto y horas de participación por estudiante.
