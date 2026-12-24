# Activar Formación IPC

## Seguimiento pastoral

1. Antes de desplegar esta versión, comprueba que se aplicaron `supabase/formacion.sql` y `supabase/ruta.sql`. En SQL Editor ejecuta [seguimiento.sql](../../supabase/seguimiento.sql) completo. Crea la bandeja y la función `complete_ipc_quiz`, necesaria para guardar los quizzes aprobados. Las solicitudes anteriores vinculadas a un diagnóstico con consentimiento se importan sin aviso retroactivo.
2. En Vercel configura `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (remitente verificado de IPC) y `NEXT_PUBLIC_APP_URL` (URL pública HTTPS) y despliega. El correo de acceso de Supabase es independiente. El aviso a `info@ipcwendell.com` incluye nombre, teléfono, lección y enlace al panel; el motivo y el comentario se leen solo en la bandeja administrativa.
3. En desarrollo usa `/prueba` → **Modo de prueba** → **Primera lección**. Aprueba el quiz eligiendo preguntas o desacuerdo y abre **Ver bandeja de prueba** en la misma pestaña. No se envían correos. En producción prueba con una cuenta autorizada; confirma que el mensaje llegó a la bandeja de IPC y que la lección siguiente se desbloqueó.
4. En `/admin/seguimiento` el administrador puede asignar por nombre al líder responsable, marcar **Contactado** y **Resuelto**. El nombre no otorga acceso ni envía avisos adicionales. **Pendiente** quita la asignación. Si el aviso falla, la solicitud y la nota siguen guardadas. Revisa el remitente y la clave, actualiza la bandeja y usa **Reintentar envío**. «Aviso enviado» indica aceptación por Resend, no recepción en el buzón.

## Antes de habilitar inscripciones

1. Abre el proyecto de la Ruta en Supabase. Confirma que esté activo y que **Connect** muestre la misma URL que `NEXT_PUBLIC_SUPABASE_URL` en la Mac y en Vercel. La URL debe ser del proyecto, no del panel ni de una conexión de Postgres. Comprueba que las dos claves de Supabase correspondan a ese proyecto. No compartas claves por chat ni las subas a GitHub.
2. Mantén cerrado el registro público durante la preparación. Haz una copia de seguridad. En la base existente, conserva los diagnósticos y las notas: no reinicies la base. El archivo `supabase/schema.sql` incluye dones y progreso antiguo, **no** reconstruye por sí solo las tablas históricas de diagnóstico.
3. En **Authentication → Users**, identifica por correo a cada administrador ya autorizado y copia su **User UID**. Para el panel se necesita una cuenta confirmada con contraseña. Comprueba que ningún trigger anterior asigne permisos administrativos a todos los usuarios nuevos.
4. En **SQL Editor**, revisa [formacion.sql](../../supabase/formacion.sql) después del esquema existente. Crea las tablas de formación y restringe el acceso a los diagnósticos, respuestas, perfiles y notas. En la base original, quita el disparador `on_auth_user_created` de `auth.users` solo si llama a `public.handle_new_user_profile()`: este creaba administradores automáticamente. Los perfiles existentes se conservan. La tabla histórica `profiles` solo admite administradores; los participantes usan `auth.users` y `formation_progress`. El panel actualizado deniega el acceso sin esta migración, incluso si las cuentas de participantes están desactivadas.
5. Sin abrir el registro todavía, agrega esta sentencia **antes de** `commit;` en la migración por cada administrador que ya verificaste, sustituyendo el texto entre comillas por su UUID. Ejecuta el bloque completo como una sola transacción para conservar el acceso. Nunca agregues indiscriminadamente a todos los usuarios o perfiles.

```sql
insert into public.formation_admins (user_id)
values ('UUID-DEL-ADMINISTRADOR')
on conflict do nothing;
```

Este permiso habilita el panel y los videos. Para acceder a los diagnósticos y notas, las políticas históricas también exigen el perfil administrativo anterior (`public.is_admin()`). No lo asignes a alumnos o colaboradores que solo deban grabar. Verifica el ingreso a `/admin/login` y el acceso a los registros anteriores antes de invitar participantes. Revisa políticas, vistas y funciones adicionales del proyecto que no estén en el esquema del repositorio.

## Configurar los servicios

- **Supabase Auth:** activa Email y la confirmación de correo. Antes de invitar a la iglesia configura [SMTP](https://supabase.com/docs/guides/auth/auth-smtp): el servicio predeterminado limita los destinatarios al equipo del proyecto. Nunca agregues participantes al equipo para recibir mensajes.
- **Retorno del enlace:** usa la raíz de la app como **Site URL** (en pruebas, `http://localhost:3000`). En **Redirect URLs** permite `/formacion/cuenta` para retomar la última serie y `/formacion/cuenta?curso=...` para cada serie elegida explícitamente, con la URL completa del sitio. El enlace debe abrirse en el navegador y dispositivo donde se pidió. Si Supabase devuelve al inicio, la app continúa el ingreso desde ahí. [Redirecciones](https://supabase.com/docs/guides/auth/redirect-urls).
- **Acceso por código:** la app también acepta un código sin cambiar de navegador. Tras configurar SMTP, incluye `Tu código de acceso a Formación IPC es {{ .Token }}` en las dos plantillas: **Confirm sign up** (primera visita) y **Magic link or OTP** (visitas siguientes). [Enlace o código](https://supabase.com/docs/guides/auth/auth-email-passwordless).
- **Google Workspace:** en Supabase, **Authentication → Emails → SMTP Settings**, usa el nombre Formación IPC, el buzón de envío como remitente y usuario, `smtp.gmail.com` y puerto `587` ([STARTTLS](https://developers.google.com/workspace/gmail/imap/imap-smtp)). Usa solo una [contraseña de aplicación](https://support.google.com/accounts/answer/185833?hl=es) de un buzón autorizado, nunca la contraseña de Google. Ingrésala directamente en Supabase, no en este proyecto. Si el buzón es un alias o Workspace no permite contraseñas de aplicación, usa otro remitente aprobado. Haz una prueba de entrega a un destinatario ajeno al equipo antes de invitar a la iglesia.
- **Plantillas:** después de conectar SMTP, instala [Confirm sign up](../../supabase/templates/confirm-signup.html) con el asunto «Confirma tu correo para comenzar en Formación IPC» y [Magic link or OTP](../../supabase/templates/magic-link.html) con «Tu acceso a Formación IPC». Usa el código o el enlace, no ambos para un mismo ingreso.
- **Cloudflare Stream:** revisa el costo y la capacidad antes de habilitar el servicio. Usa un token limitado a esa cuenta con permiso de edición de Stream. El host de reproducción se obtiene automáticamente; opcionalmente se puede indicar sin https ni ruta. En el administrador, **Verificar conexión** consulta la biblioteca sin subir ni publicar videos; la primera carga comprueba el permiso de escritura. [Cargas directas](https://developers.cloudflare.com/stream/uploading-videos/direct-creator-uploads/) y [reproducción firmada](https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/).

Configura los valores en `.env.local` para pruebas y en Vercel para el despliegue. Las variables de Stream y la clave de servicio de Supabase son solo para el servidor. No uses el prefijo `NEXT_PUBLIC_` para ellas.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=clave-publica
SUPABASE_SERVICE_ROLE_KEY=clave-privada
CLOUDFLARE_ACCOUNT_ID=id-de-la-cuenta
CLOUDFLARE_STREAM_TOKEN=token-privado
# Opcional: CLOUDFLARE_STREAM_HOST=customer-tu-codigo.cloudflarestream.com
FORMATION_ACCOUNTS_ENABLED=true
```

Reinicia el servidor local o despliega en Vercel con estos valores. Solo después de verificar los permisos, permite nuevas inscripciones en Supabase Auth. El interruptor de la aplicación no sustituye la configuración de registro de Supabase. En desarrollo con `FORMATION_ACCOUNTS_ENABLED=false`, el panel permite revisar archivos locales sin subirlos, la cuenta no envía códigos y las clases usan la maqueta. En producción sin activar, no se publica la maqueta.

## Primera clase y prueba de aceptación

Para el equipo de grabación: descarga **Guion** junto a cada lección o genera el paquete completo con `node --import tsx scripts/recording-pack.ts`. Comparte solo [el ZIP de guiones](./Guiones-Formacion-IPC.zip). El equipo de grabación no necesita permiso de administrador.

1. Entra a `/admin/videos`, elige **Conoce IPC → Una iglesia para las naciones → Subir video**. Selecciona un MP4 de 5 a 60 minutos, hasta 5 GB. Recomendado: horizontal 16:9, 1080p, H.264 y audio AAC. Revisa el audio, la lectura y la imagen. Pulsa **Subir borrador** y deja abierta la ventana hasta finalizar la transferencia.
2. Puedes cerrar el editor durante el procesamiento. Vuelve a **Revisar**, reproduce el borrador procesado y pulsa **Publicar**. La lección queda disponible sin volver a desplegar. Publica las clases en orden: para entrar a una se requieren las anteriores aprobadas, incluso las de las series previas.
3. En una ventana privada, pulsa **Comenzar mi camino**. Usa un correo distinto al del administrador. Ingresa el código y completa el diagnóstico. En las cinco etapas, **Comenzar mi formación** debe abrir «Una iglesia para las naciones» de **Conoce IPC**. Antes de publicar, verifica que abre la guía bíblica sin adelantar el progreso. Al publicar, vuelve a entrar en Mi ruta: debe abrir la clase completa. Comprueba que el alumno no acceda a los datos de `/admin` ni de `/admin/videos`.
4. Reproduce más de diez segundos, pausa y entra con el mismo correo en otro dispositivo. Verifica que el video se retome. Llega al final, confirma la lectura, prueba un error y luego completa el quiz con 10/10. La clase siguiente solo se abre si ya está publicada.
5. Para actualizar un video, usa **Reemplazar**. El anterior sigue visible hasta publicar el nuevo. Se conservan las aprobaciones; los avances parciales del video anterior no se transfieren al nuevo. Para retirar un publicado sin otro borrador, abre **Ver publicado → Retirar de la serie** y confirma. No se borran archivos de Stream: revisa periódicamente las versiones sin uso y el almacenamiento. Los enlaces firmados emitidos antes de retirar un video pueden funcionar hasta dos horas.
