# SOCIAL HQ — Decisión ejecutiva y plan de sustitución de Metricool

**Estado:** aprobado para diseño y desarrollo interno  
**Patrocinador:** CEO, BECARIO MEDIA  
**Responsable ejecutivo:** CTO  
**Presupuesto:** 0 € de gasto incremental  
**Fecha:** 2026-12-19

## 1. Decisión y alcance

BECARIO MEDIA sustituirá Metricool por una solución interna denominada **SOCIAL HQ**. El objetivo es cubrir el flujo editorial de Instagram, TikTok y YouTube sin contratar otra plataforma ni asumir costes recurrentes.

Esta decisión autoriza el diseño y desarrollo de la solución interna. **No autoriza** cancelar o desconectar Metricool, publicar contenido, enviar comunicaciones externas, crear gastos, cambiar credenciales ni activar integraciones de publicación que no hayan sido verificadas.

Metricool se mantiene temporalmente como referencia y puente operativo hasta que SOCIAL HQ supere los criterios de aceptación y el CEO apruebe la transición final.

## 2. Principios de arquitectura

1. Reutilizar el repositorio GitHub de la oficina y los recursos ya conectados.
2. Mantener el frontend estático y de coste incremental cero en GitHub Pages, sujeto a las cuotas y condiciones del plan.
3. Reutilizar la instancia n8n existente para orquestación, colas, validaciones y tareas programadas.
4. Utilizar Google Drive como repositorio de vídeos, imágenes, audios, miniaturas y materiales aprobados.
5. No exponer tokens, secretos ni credenciales en el navegador, el repositorio ni los logs.
6. Diseñar la publicación por adaptadores independientes para cada red. No asumir que una API está disponible hasta comprobar cuenta, permisos, revisión de aplicación, cuotas y políticas.
7. Registrar estados y auditoría de cada acción para evitar publicaciones duplicadas.

## 3. Módulos funcionales

### A. Editorial Calendar
- Vista semanal y mensual.
- Filtros por Instagram, TikTok y YouTube.
- Estados: idea, briefing, producción, revisión, aprobado, programado, publicado, error y cancelado.
- Zona horaria configurable; valor inicial esperado: Europe/London, pendiente de confirmar en implementación.

### B. Content Library
- Enlaces a archivos de Google Drive.
- Metadatos: título, copy, hashtags, formato, duración, idioma, miniatura y campaña.
- Variantes por red sin duplicar el asset original.
- Validación de que el archivo existe y es accesible antes de programarlo.

### C. Approval Desk
- Revisión del vídeo y copy por canal.
- Aprobación explícita antes de que una pieza entre en cola de publicación.
- Registro de quién aprobó y cuándo.
- Los cambios posteriores a la aprobación invalidan la aprobación anterior.

### D. Publishing Queue
- Cola central con fecha y hora.
- Adaptadores separados por plataforma.
- Idempotencia mediante identificador interno de publicación y clave de deduplicación.
- Reintentos controlados y registro de errores.
- Si una API no está disponible o no está autorizada, dejar la pieza en estado «lista para publicación manual» y mostrar instrucciones; no simular una publicación.

### E. Analytics
- Métricas por canal y publicación: visualizaciones, alcance cuando esté disponible, interacciones, likes, comentarios, compartidos, retención y clics.
- Indicar fuente, fecha de actualización y campos no disponibles.
- Comparativas por periodo solo cuando haya datos suficientes.
- Importación CSV/manual como fallback si las APIs no proporcionan métricas.

### F. Operations & Audit
- Registro de ejecuciones n8n, errores, reintentos y cambios de estado.
- Panel de salud de integraciones.
- Alertas internas para bloqueos materiales.
- Exportación de calendario y métricas.

## 4. Arquitectura propuesta

```text
CEO / CMO / equipo
       |
       v
SOCIAL HQ (GitHub Pages: interfaz web)
       |
       +---- Google Drive (assets)
       |
       +---- n8n (API/orquestación/cola)
                  |
                  +---- Instagram / Meta API (si se valida)
                  +---- TikTok Content Posting API (si se valida)
                  +---- YouTube Data API (si se valida)
                  |
                  +---- Registro de estados y métricas
```

El frontend no contendrá secretos. n8n actuará como capa de integración con credenciales almacenadas en su gestor de credenciales. El mecanismo de persistencia de metadatos debe elegirse tras inspeccionar los recursos actuales: preferir una base de datos o tabla ya disponible en la instancia; no introducir servicios de pago. Si no existe almacenamiento persistente adecuado, usar inicialmente un repositorio de datos controlado por n8n con backups y control de concurrencia, sin guardar tokens.

## 5. Fases de entrega

| Fase | Entregable | Responsable | Criterio de salida |
|---|---|---|---|
| 0. Inventario | Auditoría del repositorio, n8n, Drive y APIs | CTO + CISO | Dependencias y permisos documentados |
| 1. MVP editorial | Calendario, biblioteca, estados y aprobaciones | CPO + CMO | Flujo editorial completo sin publicación |
| 2. Orquestación | API interna n8n, cola, idempotencia y logs | CTO | Pruebas repetibles y sin duplicados |
| 3. Adaptadores | Integración por red | CTO | Pruebas con permisos reales y sin publicar hasta autorización |
| 4. Analytics | Métricas y panel de rendimiento | CPO + CMO | Datos trazables con fecha y fuente |
| 5. Migración | Importación de calendario y activos | COO + CMO | Conciliación con el calendario existente |
| 6. Sustitución | Retirada operativa de Metricool | CEO | Aprobación final explícita del CEO |

## 6. Riesgos y controles

- **APIs y permisos:** las tres redes tienen requisitos diferentes. No se garantiza publicación automática hasta validar las cuentas y permisos.
- **Coste cero:** se limita el gasto incremental a 0 €. El uso de GitHub Actions, APIs y n8n puede estar sujeto a cuotas, límites o recursos ya contratados; el CFO debe verificarlo antes de escalar.
- **Seguridad:** secretos solo en n8n; permisos mínimos; nunca tokens en GitHub Pages ni en el repositorio.
- **Duplicados:** clave idempotente por canal, contenido y ventana de publicación.
- **Disponibilidad:** si n8n o una API falla, conservar la pieza en cola y mostrar el error; no marcarla como publicada.
- **Transición:** mantener Metricool hasta completar pruebas y aprobación de retirada.

## 7. Criterios de aceptación del MVP

- Crear, editar y filtrar publicaciones por canal y estado.
- Adjuntar assets de Drive y validar su disponibilidad.
- Aprobar o rechazar una publicación y conservar auditoría.
- Ver calendario en zona horaria configurada.
- Consultar el estado de la cola y errores.
- Exportar el calendario.
- No publicar ni enviar nada desde el MVP editorial.
- No requerir un nuevo servicio de pago ni almacenar secretos en el frontend.

## 8. Próximas acciones

1. **CTO — P0:** inspeccionar el contenido real del repositorio `javi91rivas-netizen/oficina` y localizar la implementación de oficina/SOCIAL HQ existente para ampliar, no duplicar.
2. **CTO — P0:** inventariar workflows n8n relacionados con contenido, Drive, Metricool y redes sociales; identificar los que pueden reutilizarse.
3. **CISO — P0:** comprobar qué conexiones y permisos existen para Drive, Meta, TikTok y YouTube, sin cambiar credenciales.
4. **CPO/CMO — P1:** cerrar el modelo de datos editorial y las vistas del MVP.
5. **CFO — P1:** documentar cuotas gratuitas y coste incremental real de GitHub, n8n, Drive y APIs.
6. **COO — P1:** preparar migración y conciliación del calendario actual, sin modificar ni cancelar programaciones en Metricool.

## 9. Registro de decisiones

- [x] Reemplazar Metricool por SOCIAL HQ interno.
- [x] Presupuesto incremental objetivo: 0 €.
- [x] Reutilizar GitHub, n8n y Google Drive existentes cuando sea viable.
- [ ] Aprobar publicación automática por cada red tras validar API y permisos.
- [ ] Aprobar migración definitiva y retirada de Metricool.
