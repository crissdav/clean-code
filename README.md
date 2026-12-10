# AgroTienda · Código limpio y estándares de codificación

Miniproducto del **Tema 3** de la Unidad IV del curso _Diseño Detallado de Software_
(IS040603, UNAS, 2026-II). Implementa el CRUD de productos de una tienda
agropecuaria con un backend en **Node.js + Express** y un frontend en **React**,
ambos en **TypeScript**, siguiendo la [guía de estilo del equipo](GUIA_ESTILO.md)
y usando los [templates de código por capa](plantillas/README.md).

## Requisitos

- Node.js 22.13 o superior (se recomienda Node 24 LTS). Usa el módulo `node:sqlite`
  incluido en Node, así que no hace falta instalar ninguna base de datos.
- Git y VS Code con las extensiones ESLint y Prettier.

## Instalación y ejecución

```bash
git clone <URL-del-repositorio>
cd agrotienda
npm install
npm run dev --workspace backend     # terminal 1: API en http://localhost:3000/api/productos
npm run dev --workspace frontend    # terminal 2: app en http://localhost:5173
```

La base de datos `backend/agrotienda.db` se crea sola la primera vez. Node puede
mostrar el aviso `ExperimentalWarning: SQLite`; es normal y no afecta.

## Verificar que el código cumple la guía

```bash
npm run verificar         # Prettier + ESLint + TypeScript + jscpd + 38 pruebas
npm run medir-casos       # violaciones, función más larga y duplicación, antes y después
npm run duplicados-caso2  # jscpd encuentra la duplicación que ESLint no ve
```

## Estructura

```
backend/src/
  api/        controladorProducto.ts, manejadorDeErrores.ts  (adaptador HTTP)
  negocio/    producto.ts, servicioProducto.ts, errores.ts    (reglas del negocio)
  datos/      repositorioProducto.ts (SQLite)                 (acceso a datos)
frontend/src/
  componentes/  TablaProductos, FormularioProducto, AlertaReposicion, Campo  (presentación)
  servicios/    apiProductos.ts (cliente HTTP), useProductos.ts (estado)
plantillas/     templates de código para cada capa y para pruebas
casos_refactorizacion/
  caso1_nombres/        nombres ambiguos y números mágicos
  caso2_duplicacion/    lógica copiada en tres funciones
  caso3_funcion_larga/  función de 34 líneas con SQL inseguro
docs/           guion del video tutorial
GUIA_ESTILO.md  estándares del equipo y cómo se verifican
eslint.config.js, .prettierrc.json, .jscpd.json   reglas de la guía hechas configuración
```

## Equipo

| Integrante                        | Área                                             |
| --------------------------------- | ------------------------------------------------ |
| Dávila Isidro, Cristopher Leandro | Guía de estilo y verificación (coordinación)     |
| Lopez González, Lourdes Xiomara   | Investigación y casos de refactorización         |
| Guevara Cuchilla, Juan Alfredo    | Capa de negocio y API (backend)                  |
| Diaz Guzman, Nicole Geraldine     | Capa de datos (backend)                          |
| Vasquez Serafin, Nicol Angely     | Capa de presentación (React) y edición del video |
