# IA Wrapped · instrucciones para agentes

- Habla con Fran en castellano, con tuteo y paso a paso: sabe poco de programación y aprende haciendo.
- **No programes una función hasta que su decisión esté cerrada** en `docs/decisiones/`. El plan está en `docs/producto/PROPUESTA.md`.

## Invariantes
- **Privacidad:** el archivo se procesa en el navegador. Ni su contenido, ni títulos, ni estadísticas salen del aparato. Sin analítica que los toque. Cambiar esto exige una decisión expresa de Fran.
- **Repositorio público:** nunca exportaciones, chats, nombres ni claves. Pruebas solo con datos inventados.
- **Cifras honestas:** lo medido se muestra como dato; lo deducido lleva «aprox.». Si una IA no da un dato, la pantalla se omite; no se rellena.
- **Archivo no fiable:** su texto se pinta como texto, nunca como HTML; límites de tamaño al descomprimir.
- **Un fallo al leer** se explica en lenguaje llano; nunca se convierte en un resumen vacío.
- **Marca propia:** nos inspira el formato de resumen anual; no se copian logo, tipografía, plantillas ni nombre comercial de terceros.
- **Móvil primero:** controles de 44 px, contraste AA y `prefers-reduced-motion`.

## Capas
`importadores` (cada IA → formato común) → `calculo` (funciones puras y probadas) → `historia` (solo pinta) → `compartir`.
Una pantalla no calcula; un importador no conoce las pantallas.

## Skills
Antes de animar, `direccion-de-movimiento`; antes de dar por buena una pantalla, `diseno-sin-plantilla`; antes de publicar, `publicar-web`.

## Comprobar antes de subir
`npm test` y `npm run qa` (tiene que terminar en `SIN ERRORES`). Cada cambio visible sube la versión de `package.json` y se apunta en `CHANGELOG.md`.

## Ramas
Todo se sube a `main` (decisión de Fran, 24/12/2026), que será la rama que publique Vercel. Antes, las pruebas en verde.

## Commits
En castellano, con prefijo `docs:`, `feat:`, `fix:`, `refactor:` o `chore:`.
