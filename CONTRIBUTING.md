# Cómo contribuir a FitSelva Gym

Esta guía explica cómo trabajamos en el repositorio: ramas, commits, pull requests y revisión.
Las reglas del código están en la [guía de estilo](GUIA_ESTILO.md) y las tareas de cada uno en el
[tablero](docs/TABLERO.md).

Dos reglas por encima de todo:

1. **Nadie sube el trabajo de otro.** Cada commit lo hace su autor desde su propia cuenta de
   GitHub, porque el curso evalúa el aporte individual en el historial.
2. **Nadie entrega lo que no entiende.** Si usas texto o código que no escribiste, reescríbelo
   hasta poder explicarlo en la exposición.

## 1. Preparar tu PC (una sola vez)

```bash
git clone <URL-del-repositorio>
cd clean-code
git config user.name "Tu Nombre"          # el nombre con el que aparecerás en el historial
git config user.email "tu-correo@ejemplo.com"  # el mismo correo de tu cuenta de GitHub
docker compose up --build                  # comprueba que todo levanta
```

Si el correo no coincide con el de tu cuenta de GitHub, tus commits no se contarán como tuyos.

## 2. Flujo de una tarea

```bash
git switch main
git pull                                   # parte siempre de main actualizado
git switch -c nombre/tarea                 # ejemplo: nicole/t09-reglas-socio
# ... trabajas y haces commits pequeños ...
docker compose run --rm calidad            # debe pasar en verde antes de subir
git push -u origin nombre/tarea
```

Luego abre un **pull request a `main`** en GitHub y asigna a tu revisor (sección 5).

### Nombre de la rama

`nombre/tarea`, en minúsculas y sin tildes: tu primer nombre y el código de la tarea del tablero
con dos o tres palabras.

| Bien                        | Mal             |
| --------------------------- | --------------- |
| `leandro/t03-contributing`  | `cambios`       |
| `nicol/t12-pantalla-socios` | `Nicol/T12`     |
| `lourdes/t05-marco-teorico` | `lourdes-marco` |

### Marcar la tarea en el tablero

Al empezar, cambia ⬜ por 🟡 en [docs/TABLERO.md](docs/TABLERO.md); al terminar, por ✅. Ese
cambio va en un commit de tu rama, junto con tu trabajo.

## 3. Commits

Formato: `tipo: qué hace el cambio`, en español, en imperativo y en minúsculas (regla R-G01).

| Tipo       | Cuándo                                   | Ejemplo                                         |
| ---------- | ---------------------------------------- | ----------------------------------------------- |
| `feat`     | Algo nuevo que el usuario ve o usa       | `feat: muestra los días que faltan para vencer` |
| `fix`      | Corrige un error                         | `fix: rechaza fechas de inicio futuras`         |
| `refactor` | Mejora el código sin cambiar lo que hace | `refactor: extrae calcularVencimiento (R-D01)`  |
| `test`     | Agrega o corrige pruebas                 | `test: prueba el plan trimestral`               |
| `docs`     | Informe, guion, tablero, README          | `docs: redacta el marco teórico`                |
| `chore`    | Mantenimiento sin efecto en el código    | `chore: actualiza dependencias`                 |
| `build`    | Docker, scripts de construcción          | `build: agrega el script que genera el PDF`     |
| `ci`       | GitHub Actions                           | `ci: ejecuta la verificación en pull requests`  |

- Un commit = un cambio con sentido propio. Mejor cinco commits pequeños que uno enorme.
- En un `refactor`, cita la regla de la guía que aplicas: `(R-E01)`, `(R-D01)`.
- No escribas "cambios", "arreglos" o "avance": di **qué** cambió.

## 4. Antes de subir

```bash
docker compose run --rm calidad   # o, sin Docker: npm run verificar
```

Ejecuta Prettier, ESLint, TypeScript, jscpd y las pruebas. Si falla, se corrige antes de hacer
push. Para corregir solo el formato: `npm run formato:corregir`.

## 5. Pull request y revisión cruzada

Nadie sube directo a `main`: todo entra por pull request con **una aprobación** y **GitHub
Actions en verde** (regla R-G02). GitHub no lo impide, porque el repositorio es privado y no tiene
protección de ramas: es un acuerdo del equipo y cada uno es responsable de cumplirlo. Si GitHub
Actions marca en rojo un pull request, no se une hasta corregirlo.

Cada pull request lo revisa la persona que sigue en la rueda:

| Autor del pull request | Lo revisa |
| ---------------------- | --------- |
| Leandro                | Lourdes   |
| Lourdes                | Juan      |
| Juan                   | Nicole    |
| Nicole                 | Nicol     |
| Nicol                  | Leandro   |

**El autor**, en la descripción del pull request, pone:

- Qué tarea cierra (`T09`) y qué cambió, en dos o tres líneas.
- Cómo probarlo, si aplica (qué pantalla abrir o qué orden ejecutar).

**El revisor**:

- Usa la [lista de revisión](GUIA_ESTILO.md#9-lista-de-revisión-de-código-para-el-revisor) de la
  guía de estilo.
- Comenta en las líneas concretas y pide cambios si algo no cumple la guía. El formato no se
  discute: lo decide Prettier (R-F02).
- Aprueba cuando todo está bien. Intenta revisar en menos de 48 horas.

**El autor** hace el merge después de la aprobación con **Create a merge commit** (no _Squash_),
para que se conserven sus commits en el historial. Luego borra su rama.

## 6. Si algo sale mal

| Problema                                      | Qué hacer                                                                              |
| --------------------------------------------- | -------------------------------------------------------------------------------------- |
| `main` cambió mientras trabajabas             | `git switch main && git pull && git switch tu-rama && git merge main`                  |
| Conflicto al hacer merge                      | Resuélvelo en VS Code, ejecuta la verificación y haz commit                            |
| GitHub Actions falla en tu pull request       | Abre el detalle en la pestaña _Checks_, corrige en tu rama y vuelve a subir            |
| Hiciste commit en `main` por error (sin push) | `git switch -c nombre/tarea` y luego `git switch main && git reset --hard origin/main` |
| No entiendes algo del código o de la guía     | Pregunta en el grupo antes de cambiarlo                                                |
