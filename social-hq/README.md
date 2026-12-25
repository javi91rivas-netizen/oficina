# SOCIAL HQ — BECARIO MEDIA

MVP 0.3: interfaz editorial local más API compartida en n8n. Todavía no es un reemplazo aceptado de Metricool.

## Decisiones del CEO

- Presupuesto incremental: 0 €.
- Mantener Metricool y los canales actuales intactos hasta superar las pruebas de aceptación y una prueba de publicación controlada; después se requiere autorización expresa del CEO para el cambio.
- No publicar ni aprobar automáticamente contenido sin autorización expresa del CEO.
- Reutilizar únicamente GitHub, n8n y Google Drive existentes; sin nuevas herramientas de pago ni cambios de plan.

## Estado comprobado el 21-12-2026

- La interfaz web mantiene sus borradores locales en el navegador (`localStorage`) y ofrece panel, calendario, biblioteca, cola y flujo de aprobación local. Todavía no consume el CRUD compartido de n8n.
- La workflow `SOCIAL HQ Editorial API` (`DXHHUtEMbI2mPFwo`) está publicada y activa. Los ocho webhooks aparecen activados.
- La API compartida utiliza Header Auth y una Data Table común. Prueba externa real, ejecución n8n **1124**, 21-12-2026 13:12:53–13:12:57 UTC:
  - GET sin credenciales: HTTP 403 (rechazo esperado).
  - GET autenticado: HTTP 200.
  - POST de un borrador temporal: HTTP 200.
  - POST repetido con la misma clave de idempotencia y contenido distinto: HTTP 200, devolvió el registro original sin sobrescribirlo.
  - PUT del borrador: HTTP 200.
  - GET por ID: HTTP 200 y devolvió los valores actualizados.
  - DELETE lógico: HTTP 200 y `archived=true`.
  - El registro temporal de prueba quedó archivado; no se publicó contenido en redes durante esta prueba.
- La misma ejecución confirmó que la credencial OAuth existente puede leer el canal de YouTube. No se muestran ni se modifican secretos.
- La creación y actualización de posts del endpoint principal siguen limitadas a YouTube. Instagram y TikTok no están habilitados en el CRUD de posts.
- Hay una ruta de solo lectura para listar activos de `SOCIAL HQ/05_ASSETS`, con credencial Google Drive ya asignada; falta probarla con un archivo real y comprobar el tratamiento seguro de sus URLs.
- Las rutas de listado y revisión de briefs están presentes. La revisión de un brief no equivale a aprobar un post.
- La idempotencia secuencial está probada; sigue pendiente la protección frente a dos POST concurrentes con la misma clave. La consulta seguida de inserción no garantiza atomicidad.
- El workflow separado de YouTube Publisher continúa inactivo. Ninguna prueba de esta ejecución ha publicado contenido.
- Metricool y los canales existentes no se han alterado.

## Modelo y límites

La API crea y actualiza borradores de YouTube; no proporciona aún un ciclo completo y compartido de aprobación, programación y publicación para las tres plataformas. Los estados de aprobación que aparecen en la interfaz siguen siendo locales. La ruta de revisión de briefs solo cambia el estado del brief.

## Seguridad y criterios de salida

- No incluir API keys, tokens OAuth ni secretos en GitHub Pages, HTML público ni almacenamiento del navegador.
- Mantener OAuth y secretos en el lado servidor y aplicar scopes mínimos.
- CORS no es autenticación; la prueba externa de autorización sí ha confirmado 403 sin clave y 200 con la credencial existente.
- No activar publicación externa hasta verificar por separado permisos, cuotas, formatos, auditoría y recuperación de errores de cada plataforma.
- No cambiar desde Metricool hasta superar las pruebas multicanal y recibir autorización expresa del CEO.

## Trabajo pendiente priorizado

1. Añadir un límite de idempotencia atómico o restricción única que evite duplicados concurrentes.
2. Conectar la interfaz pública al backend mediante una sesión segura de servidor; nunca entregar la clave Header Auth al navegador.
3. Probar la ruta de Drive con un activo de prueba no sensible y resolver la entrega de medios sin URLs firmadas caducadas.
4. Implementar transiciones compartidas y auditables para `draft`, `approved`, `scheduled`, `published` y `failed`, con aprobación humana explícita.
5. Implementar adaptadores independientes para YouTube, Instagram y TikTok, cada uno condicionado a permisos y pruebas de su API oficial.
6. Añadir logs, reintentos seguros, gestión de errores y métricas oficiales por plataforma.
7. Ejecutar la aceptación multicanal. Solo entonces solicitar al CEO autorización para el cambio desde Metricool.

