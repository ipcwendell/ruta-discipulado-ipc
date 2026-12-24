# Ruta de Discipulado IPC

Aplicacion web moderna y responsive para que Iglesia Providencia de Cristo ayude a cada persona a identificar su etapa actual en la Ruta de Discipulado IPC y su proximo paso recomendado.

## Funcionalidades

- Diagnóstico de 25 preguntas, con datos de contacto y consentimiento. Con cuentas activadas se vincula al usuario verificado.
- Calculo progresivo por etapa, con puntajes, promedios, porcentajes y preguntas criticas.
- Resultado inmediato con etapa, rol, fortalezas, areas de crecimiento y proximo paso.
- Envio de notificacion al administrador y copia opcional al participante usando Resend.
- Panel administrativo privado con resumen, filtros, busqueda, perfil individual, notas de seguimiento y exportacion CSV.
- Persistencia en Supabase con RLS y autenticacion para administradores.
- Plataforma de formacion con tres series: "Conoce IPC", "En que creemos" y "Compañero de Camino".
- Lecciones audiovisuales, lectura biblica, practica semanal, quiz de dominio y progreso independiente por serie.

## Rutas

- `/`
- `/mi-ruta`, `/mi-ruta/resultado`, `/mi-ruta/lectura`, `/mi-ruta/mision`
- `/dones`
- `/diagnostico`
- `/diagnostico/resultado/[id]`
- `/admin/login`
- `/admin`
- `/admin/videos`
- `/admin/participantes`
- `/admin/participantes/[id]`
- `/formacion`
- `/formacion/cuenta`
- `/formacion/conoce-ipc/[lesson]`
- `/formacion/en-que-creemos/[lesson]`
- `/formacion/companero-de-camino/[lesson]`

## Configuracion

1. Copia `.env.example` a `.env.local`.
2. Crea un proyecto en Supabase.
3. Ejecuta el contenido de `supabase/schema.sql` en el SQL editor de Supabase.
4. Antes de actualizar el panel, ejecuta `supabase/formacion.sql` y autoriza expresamente los UUID de los administradores. Ver [Activar Formación IPC](docs/production/activar-formacion.md).
5. Para la ruta unificada, confirma que ya existen las tablas de diagnóstico originales (`assessments` y `assessment_answers`) y las de dones. Tras `formacion.sql`, aplica [supabase/ruta.sql](supabase/ruta.sql) antes del despliegue. No reasigna registros anteriores por correo ni cambia administradores. No habilites cuentas sobre una instalación vacía o sin las políticas de Formación.
6. Después de `ruta.sql`, ejecuta [seguimiento.sql](supabase/seguimiento.sql) **antes de desplegar**: los quizzes con cuenta usan su función para guardar la aprobación y la solicitud pastoral juntas.
7. Configura el correo de acceso en Supabase. El aviso de seguimiento a `info@ipcwendell.com` requiere `RESEND_API_KEY` y `RESEND_FROM_EMAIL`, independientes del acceso por código. Consulta [activación y prueba de seguimiento](docs/production/activar-formacion.md#seguimiento-pastoral).
8. Completa las variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
FORMATION_ACCOUNTS_ENABLED=true
RESEND_API_KEY=
RESEND_FROM_EMAIL=
ADMIN_NOTIFICATION_EMAIL=
NEXT_PUBLIC_APP_URL=
```

## Desarrollo

```bash
npm install
npm run dev
```

`NEXT_PUBLIC_SUPABASE_URL` debe ser la URL base del proyecto, por ejemplo `https://xxxxx.supabase.co`, sin `/rest/v1` al final.

## Pruebas

Con `npm run dev`, abre [la prueba de participante](http://localhost:3000/prueba) en una pestaña nueva. Usa la cuenta ficticia y el código simulado que verás en pantalla. Las respuestas y avances solo se guardan en esa pestaña, sin usar Supabase, Cloudflare Stream ni enviar correos. Este recorrido no se sirve en producción.

«Modo de prueba» permite reiniciar o saltar a otra serie, la última clase, los dones o el paso pastoral. Usa «Usar respuestas de ejemplo» en los dos cuestionarios y «Prueba: pasar a la lectura» para omitir la maqueta del video. El quiz de cada lección sigue requiriendo 10/10.

Antes de invitar a la iglesia, valida en un entorno con cuentas que la primera visita solicita el diagnóstico una sola vez, una visita posterior vuelve al avance correcto y el panel pastoral recibe la solicitud de contacto. Sin un video publicado, la ruta real ofrece la lectura sin marcar la lección como aprobada.

```bash
npm test
```

Las pruebas cubren la funcion que calcula el resultado y verifican que la clasificacion sea progresiva.
Tambien verifican que cada leccion solo se complete con una puntuacion perfecta de 10/10.

## Despliegue en Vercel

1. Sube el proyecto a un repositorio.
2. Importalo en Vercel como proyecto Next.js.
3. Agrega las mismas variables de entorno.
4. Despliega.

## Edicion de preguntas y reglas

Las etapas, preguntas, valores de respuesta, recomendaciones y preguntas criticas viven en `config/discipleship.ts`. Puedes editar ese archivo para cambiar el cuestionario sin tocar los componentes visuales.

Cada pregunta indica el tipo de respuesta que corresponde a lo que se pregunta:

- `yesNo`: hechos concretos. La pregunta 10 (`membership`) también admite «No estoy seguro» y es la única fuente de la membresía del diagnóstico.
- `frequency`: frecuencia de un hábito. `occasions`: número de veces en el período indicado.
- `knowledge`: conocimiento de la misión y la visión. `readiness`: apoyo que se necesitaría para realizar una tarea.
- `connections`, `interest`, `accompaniment` e `initiative`: vínculos, interés, continuidad del acompañamiento y participación en la creación de un grupo, respectivamente.

El puntaje sigue la escala de 0 a 3. Si cambia el significado de las respuestas, incrementa `diagnosisVersion` en `lib/diagnosisDraft.ts` para que no se interpreten los borradores anteriores con la escala nueva. Los diagnósticos ya enviados conservan su texto y resultado originales.

## Ruta de formacion

El contenido del curso vive en `config/courses.ts`. Cada leccion define:

- Seis escenas audiovisuales con narracion en espanol y videos de stock licenciados por Pexels.
- Una duracion audiovisual minima de cinco minutos.
- Objetivos, lectura biblica y reflexion.
- Cinco preguntas de comprension, con dos puntos cada una.
- Explicaciones para volver a intentar el quiz hasta obtener 10/10.

Los participantes entran por correo con un enlace o un código, según la plantilla de Supabase. Para invitar a la congregación hace falta un remitente SMTP propio. El avance individual se guarda en `formation_progress`. El servidor comprueba la sesión, la publicación de la lección, las anteriores aprobadas y las respuestas del quiz. Los datos de `learning_progress` y las pruebas anónimas no se asignan a cuentas nuevas.

En desarrollo, sin activar las cuentas, la maqueta de stock usa las voces del navegador y guarda el progreso local. En producción, cada etapa tiene una invitación inicial en `config/discipleship.ts`. Todos comienzan por «Una iglesia para las naciones» de Conoce IPC. Sin video publicado, el paso activo abre su guía bíblica. Al publicar se habilita la clase completa, sin adelantar el progreso.

Los videos finales se publican desde `/admin/videos` mediante Cloudflare Stream, sin agregarlos al repositorio. [Configuración y prueba de la primera clase](docs/production/activar-formacion.md).
