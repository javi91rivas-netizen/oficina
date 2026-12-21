# BECARIO MEDIA HQ — Salas de reunión de proyectos

Oficina web 3D alojada en GitHub Pages. No requiere instalar Python, Node.js ni ejecutar comandos en el ordenador.

## Abrir la oficina

- Web publicada: https://javi91rivas-netizen.github.io/oficina/
- Repositorio y código fuente: https://github.com/javi91rivas-netizen/oficina

Three.js se carga desde jsDelivr; el navegador necesita conexión a internet.

## SOCIAL HQ

Panel editorial para Instagram, TikTok y YouTube: [abrir SOCIAL HQ](https://javi91rivas-netizen.github.io/oficina/social-hq/). La interfaz web mantiene sus borradores locales en el navegador. En paralelo, el workflow n8n `SOCIAL HQ Editorial API` ya ofrece una API compartida protegida para CRUD editorial, consulta de activos de Drive y revisión de briefs. La creación y actualización de posts sigue limitada a YouTube; la conexión de la interfaz al backend, la lectura real de activos de Drive y los adaptadores de publicación multicanal siguen pendientes. No se ha autorizado el cambio desde Metricool. Véase [arquitectura y fases](social-hq/README.md).

## Publicación

GitHub Actions publica automáticamente cada cambio en `main` mediante el workflow `.github/workflows/deploy.yml`. El repositorio y la web son públicos.

## Regla de salas

La oficina solo crea salas de reunión para proyectos que tengan un workflow activo en n8n. No crea salas para equipos hipotéticos, workflows desactivados ni tareas programadas pausadas.

**Única sala activa detectada actualmente:**

| Sala | Proyecto / workflow | Participantes visuales |
|---|---|---|
| X Content & Revenue Desk | El Becario de IA — X Content & Revenue Desk | Nora (edición IA), Leo (investigación IA) y Kai (automatización) |

La prospección web LATAM está pausada y no tiene sala. Reel Factory, el radar RSS de IA y la transferencia de audio están inactivos y tampoco tienen sala. Cuando un proyecto vuelva a estar activo, se podrá añadir automáticamente una sala asociada a ese workflow.

Los tres participantes visuales representan el equipo del proyecto, no tres agentes autónomos ya creados en n8n. Los estados y tareas se actualizan desde ejecuciones reales.

## Estado real desde n8n

La oficina consulta automáticamente este endpoint GET cada 15 segundos:

`https://rivas231.app.n8n.cloud/webhook/becario-hq-status`

El endpoint está alojado en n8n y utiliza la credencial de n8n de forma interna. Devuelve únicamente:

- Identificadores de los participantes del proyecto activo y su estado (`working`, `meeting` o `idle`).
- Una descripción breve del último estado del workflow.
- Los últimos eventos de ejecución del proyecto activo: estado, modo y hora.
- Un recuento de workflows activos, ejecuciones en curso, esperas y errores.

No devuelve el contenido de los briefs, los datos completos de las ejecuciones ni credenciales.

La sala es un espacio visual de reunión. No crea citas de calendario, no convoca a personas y no inicia reuniones externas.

## Privacidad y seguridad

La web y el endpoint de estado son públicos. El endpoint no exige credenciales y solo expone metadatos de estado y ejecución; la regla CORS limita los navegadores a la web de GitHub Pages, pero CORS no es un mecanismo de autenticación. No añadas tokens, briefs privados, datos de clientes ni secretos al HTML o a la respuesta pública.
