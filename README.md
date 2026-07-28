# Ruta de Discipulado IPC

Aplicacion web moderna y responsive para que Iglesia Providencia de Cristo ayude a cada persona a identificar su etapa actual en la Ruta de Discipulado IPC y su proximo paso recomendado.

## Funcionalidades

- Diagnostico publico en espanol con datos basicos, consentimiento y 25 preguntas configurables.
- Calculo progresivo por etapa, con puntajes, promedios, porcentajes y preguntas criticas.
- Resultado inmediato con etapa, rol, fortalezas, areas de crecimiento y proximo paso.
- Envio de notificacion al administrador y copia opcional al participante usando Resend.
- Panel administrativo privado con resumen, filtros, busqueda, perfil individual, notas de seguimiento y exportacion CSV.
- Persistencia en Supabase con RLS y autenticacion para administradores.

## Rutas

- `/`
- `/diagnostico`
- `/diagnostico/resultado/[id]`
- `/admin/login`
- `/admin`
- `/admin/participantes`
- `/admin/participantes/[id]`

## Configuracion

1. Copia `.env.example` a `.env.local`.
2. Crea un proyecto en Supabase.
3. Ejecuta el contenido de `supabase/schema.sql` en el SQL editor de Supabase.
4. Crea un usuario administrador en Supabase Auth. El trigger creara su perfil.
5. Configura Resend y valida el dominio remitente.
6. Completa las variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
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

```bash
npm test
```

Las pruebas cubren la funcion que calcula el resultado y verifican que la clasificacion sea progresiva.

## Despliegue en Vercel

1. Sube el proyecto a un repositorio.
2. Importalo en Vercel como proyecto Next.js.
3. Agrega las mismas variables de entorno.
4. Despliega.

## Edicion de preguntas y reglas

Las etapas, preguntas, valores de respuesta, recomendaciones y preguntas criticas viven en `config/discipleship.ts`. Puedes editar ese archivo para cambiar el cuestionario sin tocar los componentes visuales.

Cada pregunta puede usar uno de estos tipos:

- `yesNo`: para pasos concretos, como completar membresia o haber tenido una entrevista pastoral.
- `frequency`: para habitos o practicas repetidas.
- `readiness`: para capacidades que pueden estar en desarrollo.

Todas las respuestas se normalizan internamente en una escala de 0 a 3 para que el puntaje por etapa sea comparable y la clasificacion progresiva siga funcionando.
