# BECARIO MEDIA HQ — Oficina virtual 3D

Versión web de la oficina 3D de Becario Media. Se ejecuta en el navegador; no requiere instalar Python, Node.js ni ejecutar comandos en el ordenador.

## Abrir localmente
Abre `index.html` desde un servidor web local o desde el sitio publicado. Three.js se carga desde jsDelivr, por lo que el navegador necesita conexión a internet.

## Publicación automática con GitHub Pages

El repositorio se publica con GitHub Actions en cada actualización de `main`. La página web publicada será pública; el código de este repositorio también es público.
1. En GitHub entra en **Settings → Pages**.
2. En **Build and deployment → Source**, selecciona **GitHub Actions**.
3. El workflow `.github/workflows/deploy.yml` publicará la web automáticamente al hacer push a `main`.

El repositorio puede permanecer privado, pero la disponibilidad de GitHub Pages para repositorios privados depende del plan de GitHub. La web publicada en Pages es pública por defecto; no pongas credenciales, tokens ni datos privados en el HTML.

## Conectar n8n
Usa el botón **Conectar n8n** dentro de la oficina y configura un endpoint GET que devuelva JSON con esta forma:

```json
{
  "agents": [
    { "id": "ia-editor", "state": "working", "task": "Preparando el briefing" }
  ],
  "events": [
    { "time": "09:15", "message": "Briefing generado", "status": "success" }
  ]
}
```

Estados admitidos: `working`, `meeting` e `idle`. El endpoint debe permitir CORS desde el dominio publicado. No introduzcas tokens privados en el navegador; utiliza un endpoint/proxy protegido en n8n.

## Nota sobre el modelo 3D
La versión fuente colocaba dos agentes del departamento Consejo en un identificador de sala que no existía en la lista de departamentos 3D. Eso detenía la inicialización de Three.js. Esta versión asigna esos agentes al atrio central y permite que se muevan, evitando ese error.
