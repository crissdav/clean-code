// Une las secciones de docs/informe/ y genera informe.pdf con el formato CIUNAS.
// Se ejecuta dentro de Docker, donde están Pandoc, Chromium y WeasyPrint:
//   docker compose run --rm informe
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';

// Las librerías de esta herramienta se instalan solo en la imagen de Docker, no en el proyecto.
const requerirHerramienta = createRequire('/herramientas/package.json');

const CARPETA_INFORME = 'docs/informe';
const ARCHIVO_CARATULA = '00-caratula.md';
const HTML_CARATULA = join(CARPETA_INFORME, '.caratula.html');
const HTML_INFORME = join(CARPETA_INFORME, '.informe.html');
const MARKDOWN_UNIDO = join(CARPETA_INFORME, '.informe.md');
const ESTILO = 'docker/informe/estilo.css';
const PDF_INFORME = 'informe.pdf';
const RUTA_CHROMIUM = '/usr/bin/chromium';
const PAGINAS_MINIMAS = 10;
const PAGINAS_MAXIMAS = 15;

const BLOQUE_MERMAID = /```mermaid\n([\s\S]*?)```/g;
const TITULO_DE_CAPITULO = /^# (\d+)\. /m;
const NUMEROS_ROMANOS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function leerCapitulos() {
  const archivos = readdirSync(CARPETA_INFORME)
    .filter((archivo) => /^\d{2}-.+\.md$/.test(archivo) && archivo !== ARCHIVO_CARATULA)
    .sort();
  return archivos
    .map((archivo) => readFileSync(join(CARPETA_INFORME, archivo), 'utf8'))
    .map((texto) =>
      texto.replace(TITULO_DE_CAPITULO, (_, numero) => `# ${NUMEROS_ROMANOS[numero]}. `),
    )
    .join('\n\n');
}

// Bloque "```{=html}" de Pandoc: el SVG pasa tal cual, sin que Pandoc lo lea como Markdown.
function envolverEnHtml(html) {
  const cerco = '`'.repeat(3);
  return `\n${cerco}{=html}\n${html}\n${cerco}\n`;
}

async function dibujarDiagramas(markdown) {
  const codigos = [...markdown.matchAll(BLOQUE_MERMAID)].map((coincidencia) => coincidencia[1]);
  if (codigos.length === 0) {
    return markdown;
  }
  const puppeteer = requerirHerramienta('puppeteer-core');
  const navegador = await puppeteer.launch({
    executablePath: RUTA_CHROMIUM,
    args: ['--no-sandbox'],
  });
  try {
    const pagina = await navegador.newPage();
    await pagina.addScriptTag({ path: requerirHerramienta.resolve('mermaid/dist/mermaid.min.js') });
    const dibujos = await pagina.evaluate(dibujarEnElNavegador, codigos);
    let indice = 0;
    return markdown.replace(BLOQUE_MERMAID, () =>
      envolverEnHtml(`<figure>${dibujos[indice++]}</figure>`),
    );
  } finally {
    await navegador.close();
  }
}

// Corre dentro de Chromium. Las etiquetas como texto SVG (sin HTML) porque WeasyPrint no dibuja
// los "foreignObject" que Mermaid usa por defecto.
async function dibujarEnElNavegador(codigos) {
  globalThis.mermaid.initialize({
    startOnLoad: false,
    theme: 'neutral',
    htmlLabels: false,
    flowchart: { htmlLabels: false },
  });
  const dibujos = [];
  for (const [posicion, codigo] of codigos.entries()) {
    const { svg } = await globalThis.mermaid.render(`diagrama${posicion}`, codigo);
    dibujos.push(svg);
  }
  return dibujos;
}

function convertirAHtml(markdown) {
  writeFileSync(MARKDOWN_UNIDO, markdown);
  const caratula = execFileSync('pandoc', [join(CARPETA_INFORME, ARCHIVO_CARATULA), '-t', 'html5']);
  writeFileSync(HTML_CARATULA, `<div class="caratula">${caratula}</div>`);
  execFileSync('pandoc', [
    MARKDOWN_UNIDO,
    '--standalone',
    '--section-divs',
    '--toc',
    '--toc-depth=2',
    '--metadata=pagetitle:Informe de investigación',
    '--metadata=toc-title:Índice',
    '--metadata=lang:es',
    `--include-before-body=${HTML_CARATULA}`,
    // Con --css, pandoc ya no agrega su estilo por defecto (ancho máximo de 36em y relleno),
    // que como estilo del documento ganaba a cualquier regla de estilo.css.
    `--css=${relative(CARPETA_INFORME, ESTILO)}`,
    `--output=${HTML_INFORME}`,
  ]);
}

// WeasyPrint se usa desde Python para saber también en qué página empieza la Introducción.
function convertirAPdf() {
  const programa = `
import re, sys, weasyprint
html = open(sys.argv[1], encoding='utf-8').read()
introduccion = re.search(r'<section id="([^"]+)" class="level1"', html).group(1)
documento = weasyprint.HTML(sys.argv[1]).render()
inicio = next(i for i, pagina in enumerate(documento.pages) if introduccion in pagina.anchors)
documento.write_pdf(sys.argv[2])
print(len(documento.pages), len(documento.pages) - inicio)
`;
  const salida = execFileSync('python3', ['-c', programa, HTML_INFORME, PDF_INFORME]);
  const [total, cuerpo] = salida.toString().trim().split(' ').map(Number);
  return { total, cuerpo };
}

function informarPaginas({ total, cuerpo }) {
  console.info(`Listo: ${PDF_INFORME} con ${total} páginas (${cuerpo} desde la Introducción).`);
  if (cuerpo < PAGINAS_MINIMAS || cuerpo > PAGINAS_MAXIMAS) {
    console.info(`La guía del curso pide de ${PAGINAS_MINIMAS} a ${PAGINAS_MAXIMAS} páginas.`);
  }
}

function borrarTemporales() {
  for (const archivo of [HTML_CARATULA, HTML_INFORME, MARKDOWN_UNIDO]) {
    rmSync(archivo, { force: true });
  }
}

try {
  const markdown = await dibujarDiagramas(leerCapitulos());
  convertirAHtml(markdown);
  informarPaginas(convertirAPdf());
} finally {
  borrarTemporales();
}
