# IA Wrapped

Tu año con la IA, contado como una historia a pantalla completa. Importas el archivo que te da tu asistente y la web calcula el resumen **en tu propio navegador**: tus conversaciones no se suben a ningún sitio.

> **Estado: historia completa con datos inventados (0.2.0).** Las 11 pantallas, con las cifras calculadas de verdad. Todavía no se puede importar nada.

## Por dónde empezar
1. [Propuesta y decisiones](docs/producto/PROPUESTA.md)
2. [Guion de pantallas y dirección visual](docs/diseno/GUION-VISUAL.md)
3. [Qué se importa y qué se puede calcular](docs/datos/QUE-SE-IMPORTA.md)

## Carpetas
| Carpeta | Para qué |
|---|---|
| `docs/` | Lo que se decide antes de programar |
| `src/importadores/` | Leer el archivo de cada IA y pasarlo a un formato común |
| `src/calculo/` | Sacar las cifras del año a partir del formato común |
| `src/historia/` | Las pantallas tipo historia y su movimiento |
| `src/compartir/` | Crear la imagen final para compartir |
| `public/` | Iconos, tipografías e imagen de portada |
| `test/datos-inventados/` | Exportaciones falsas para probar |
| `.claude/skills/` | Skills revisadas: movimiento, diseño y publicación |

## Probarlo en un ordenador
1. Instala [Node.js](https://nodejs.org) 22 o superior.
2. `npm install` descarga las piezas; solo la primera vez.
3. `npm run dev` lo pone en marcha y te da una dirección para abrir en el navegador.

Pruebas: `npm test` (cálculo) y `npm run qa` (pantallas y gestos; necesita Playwright).

## Regla número uno
Este repositorio es público. **Ningún chat real entra aquí**, ni siquiera para probar. Tus exportaciones se guardan fuera de esta carpeta.
