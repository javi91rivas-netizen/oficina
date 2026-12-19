# BECARIO MEDIA HQ — Oficina virtual 3D

Versión web de la oficina 3D de Becario Media. Se ejecuta en el navegador; no requiere instalar Python, Node.js ni ejecutar comandos en el ordenador.

## Abrir la oficina

- Web publicada: https://javi91rivas-netizen.github.io/oficina/
- Repositorio y código fuente: https://github.com/javi91rivas-netizen/oficina

Three.js se carga desde jsDelivr; el navegador necesita conexión a internet.

## Publicación

GitHub Actions publica automáticamente cada cambio en `main` mediante el workflow `.github/workflows/deploy.yml`. El repositorio y la web son públicos.

## Estado real desde n8n

La oficina consulta automáticamente este endpoint GET cada 15 segundos:

`https://rivas231.app.n8n.cloud/webhook/becario-hq-status`

El endpoint está alojado en n8n y utiliza la credencial de n8n de forma interna. Devuelve únicamente:

- Identificadores de los puestos de la oficina y su estado (`working`, `meeting` o `idle`).
- Una descripción breve del último estado de cada workflow conectado.
- Los últimos eventos de ejecución: nombre del workflow, estado, modo y hora.
- Un recuento de workflows activos, ejecuciones en curso, esperas y errores.

No devuelve el contenido de los briefs, los datos completos de las ejecuciones ni credenciales.

### Mapeo actual

| Departamento / puestos | Workflow de n8n | Situación observada |
|---|---|---|
| Editora IA, Investigación IA y Automatización | El Becario de IA — X Content & Revenue Desk | Activo; ejecución programada diaria a las 08:30 (Europe/Madrid). |
| Producción audiovisual y Control de calidad | El Becario de IA — Reel Factory (HeyGen + Shotstack) | Inactivo; flujo manual con aprobaciones. |
| Analista | El Becario de IA — Radar de Noticias IA (RSS) | Inactivo. |
| Voz y sonido | Muse Video 2 - Transferir audio a Drive | Inactivo. |
| Business Development y Prospección | Tarea de ChatGPT «Prospección web LATAM» | Pausada tras un rebote y falta de verificación del remitente; última ejecución investigó Natural Artesanías (Colombia), sin envío. |
| Resto de puestos | Sin workflow asociado | Se muestran disponibles, sin simular trabajo. |

**Importante:** los 18 personajes son puestos visuales de la oficina, no 18 agentes autónomos ya creados en n8n. En la instancia conectada no hay objetos Agent guardados; el panel refleja los workflows y ejecuciones reales que sí existen. Para que otros departamentos realicen trabajo real hay que construir, probar y activar sus workflows específicos.

La oficina no publica contenidos ni envía correos desde el navegador. La tarea externa «Prospección web LATAM» permanece pausada por una incidencia de entrega e identidad remitente; su estado se refleja para Sara y Adrián, pero no se ejecuta desde la oficina. El botón de reunión permanece desactivado porque no hay un calendario conectado.

### Privacidad y seguridad

La web y el endpoint de estado son públicos. El endpoint no exige credenciales y solo expone metadatos de estado y ejecución; la regla CORS limita los navegadores a la web de GitHub Pages, pero CORS no es un mecanismo de autenticación. No añadas tokens, briefs privados, datos de clientes ni secretos al HTML o a la respuesta pública.

## Nota sobre el modelo 3D

La versión fuente colocaba dos agentes del departamento Consejo en un identificador de sala que no existía en la lista de departamentos 3D. Esta versión asigna esos agentes al atrio central para evitar que la inicialización de Three.js falle.
