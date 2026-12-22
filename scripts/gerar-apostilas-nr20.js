/**
 * Gera as apostilas em PDF dos cursos NR-20 e (opcionalmente) cadastra cada
 * uma como material do modulo no AVA.
 *
 * Uso:
 *   node scripts/gerar-apostilas-nr20.js                          # gera os PDFs dos 4 cursos
 *   node scripts/gerar-apostilas-nr20.js --registrar              # gera e cadastra no MongoDB
 *   node scripts/gerar-apostilas-nr20.js --registrar nr20-basico  # so o(s) slug(s) informado(s)
 *
 * Rode depois de `node scripts/seed-nr20.js`: o cadastro precisa dos cursos no banco.
 * Textos: conteudo/nr20 (Intermediario; o Basico usa os modulos 1 a 4 com os
 * ajustes de AJUSTES_BASICO), conteudo/nr20-iniciacao e conteudo/nr20-atualizacao.
 * Os PDFs saem em public/uploads/materiais/<slug>/<modulo>/. Rodar de novo
 * sobrescreve os arquivos e atualiza o registro existente em vez de duplicar.
 */
const fs = require('fs')
const path = require('path')
const puppeteer = require('puppeteer')
require('dotenv').config({ path: '.env.local' })

const RAIZ = path.join(__dirname, '..')
const PRATICA = 'A parte prática do curso é presencial, com os sistemas de segurança contra incêndio da instalação.<br>'

// O Basico reaproveita os modulos 1 a 4 do Intermediario: so mudam a carga
// horaria de cada modulo e as frases que citam o Intermediario ou o modulo 5.
const AJUSTES_BASICO = {
  1: [['Carga horária do módulo: 2,5 horas.', 'Carga horária do módulo: 2 horas.']],
  2: [['Carga horária do módulo: 3 horas.', 'Carga horária do módulo: 2,5 horas.']],
  3: [
    ['Carga horária do módulo: 2,5 horas.', 'Carga horária do módulo: 2 horas.'],
    ['toda a parte teórica do Curso Intermediário.', 'toda a parte teórica do Curso Básico.'],
  ],
  4: [
    ['Carga horária do módulo: 2 horas.', 'Carga horária do módulo: 1,5 hora.'],
    [', como você verá no Módulo 5.', '.'],
  ],
}

const CURSOS = [
  { slug: 'nr20-iniciacao', json: 'nr20-iniciacao.json', pasta: 'nr20-iniciacao', aviso: '' },
  { slug: 'nr20-basico', json: 'nr20-basico.json', pasta: 'nr20', aviso: PRATICA, ajustes: AJUSTES_BASICO },
  // prefixo 'nr20': mesmo nome de arquivo da primeira versao, para nao duplicar o material ja cadastrado
  { slug: 'nr20-intermediario', json: 'nr20.json', pasta: 'nr20', aviso: PRATICA, prefixo: 'nr20' },
  { slug: 'nr20-atualizacao', json: 'nr20-atualizacao.json', pasta: 'nr20-atualizacao', aviso: '' },
]

const logo = 'data:image/png;base64,' +
  fs.readFileSync(path.join(RAIZ, 'public', 'nrcertifica-horizontal.png')).toString('base64')

const CSS = `
  @page { size: A4; margin: 22mm 18mm 20mm 18mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1f2937; font-size: 10.5pt; line-height: 1.55; margin: 0; }
  .capa { border-bottom: 4px solid #dc2626; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-end; }
  .capa img { height: 38px; }
  .capa .curso { text-align: right; font-size: 9pt; color: #6b7280; }
  .capa .curso strong { display: block; color: #0f172a; font-size: 10.5pt; }
  h1 { font-size: 18pt; color: #0f172a; margin: 0 0 10px; line-height: 1.25; }
  h2 { font-size: 13pt; color: #dc2626; margin: 22px 0 8px; page-break-after: avoid; }
  h3 { font-size: 11pt; color: #0f172a; margin: 14px 0 6px; page-break-after: avoid; }
  p { margin: 0 0 8px; text-align: justify; }
  .lead { background: #f1f5f9; border-radius: 6px; padding: 10px 14px; color: #334155; }
  ul, ol { margin: 0 0 10px; padding-left: 20px; }
  li { margin-bottom: 3px; }
  .box, .alerta { border-radius: 6px; padding: 10px 14px; margin: 12px 0; page-break-inside: avoid; }
  .box { background: #eff6ff; border-left: 4px solid #2563eb; }
  .alerta { background: #fef2f2; border-left: 4px solid #dc2626; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0 14px; font-size: 9.5pt; page-break-inside: avoid; }
  th { background: #0f172a; color: #fff; text-align: left; padding: 6px 8px; }
  td { border-bottom: 1px solid #e5e7eb; padding: 6px 8px; vertical-align: top; }
  tr:nth-child(even) td { background: #f9fafb; }
  .rodape-final { margin-top: 26px; padding-top: 10px; border-top: 1px solid #e5e7eb; font-size: 8.5pt; color: #6b7280; }
`

function montarHtml(curso, cfg, modulo, corpo) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${CSS}</style></head><body>
  <div class="capa">
    <img src="${logo}" alt="NR Certifica">
    <div class="curso"><strong>${curso.curso.replace(' - ', ' — ')}</strong>Apostila do Módulo ${modulo.id} de ${curso.modulos.length} · ${curso.carga_horaria}</div>
  </div>
  ${corpo}
  <div class="rodape-final">
    Material didático de apoio. Não substitui a leitura do texto oficial da NR-20 e das demais normas citadas,
    nem os procedimentos, a análise de riscos e o plano de resposta a emergências da sua instalação.
    ${cfg.aviso}
    Responsável técnico: Anderson Bicalho Diniz — Engenheiro de Segurança do Trabalho — CREA 254516/MG.
  </div>
  </body></html>`
}

function lerCorpo(cfg, modulo) {
  let corpo = fs.readFileSync(path.join(RAIZ, 'conteudo', cfg.pasta, `modulo-${modulo.id}.html`), 'utf-8')
  for (const [de, para] of (cfg.ajustes?.[modulo.id] ?? [])) {
    if (!corpo.includes(de)) throw new Error(`${cfg.slug} modulo ${modulo.id}: trecho nao encontrado para ajuste: "${de}"`)
    corpo = corpo.replace(de, para)
  }
  return corpo
}

const rodapePdf = `<div style="font-size:7.5pt;color:#9ca3af;width:100%;padding:0 18mm;display:flex;justify-content:space-between;font-family:Arial,sans-serif">
  <span>NR Certifica · www.nrcertifica.com.br</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`

async function gerarPdfs(browser, cfg) {
  const curso = require(path.join(RAIZ, 'public', 'data', cfg.json))
  const saida = path.join(RAIZ, 'public', 'uploads', 'materiais', cfg.slug)
  const gerados = []
  for (const modulo of curso.modulos) {
    const corpo = lerCorpo(cfg, modulo)
    const dir = path.join(saida, String(modulo.id))
    fs.mkdirSync(dir, { recursive: true })
    const nome = `apostila-${cfg.prefixo ?? cfg.slug}-modulo-${modulo.id}.pdf`
    const arquivo = path.join(dir, nome)

    const page = await browser.newPage()
    await page.setContent(montarHtml(curso, cfg, modulo, corpo), { waitUntil: 'load' })
    await page.pdf({
      path: arquivo,
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: rodapePdf,
      margin: { top: '22mm', bottom: '20mm', left: '18mm', right: '18mm' },
    })
    await page.close()

    const tamanho = fs.statSync(arquivo).size
    gerados.push({ modulo, url: `/uploads/materiais/${cfg.slug}/${modulo.id}/${nome}`, tamanho })
    console.log(`gerado: ${path.relative(RAIZ, arquivo)} (${(tamanho / 1024).toFixed(0)} KB)`)
  }
  return gerados
}

async function registrar(db, slug, gerados) {
  const doc = await db.collection('courses').findOne({ slug })
  if (!doc) throw new Error(`Curso "${slug}" nao encontrado. Rode antes: node scripts/seed-nr20.js`)

  for (const { modulo, url, tamanho } of gerados) {
    const titulo = `Apostila — Módulo ${modulo.id}: ${modulo.titulo}`
    await db.collection('materials').updateOne(
      { curso_id: doc._id, modulo_id: modulo.id, url },
      {
        $set: { titulo, tipo: 'pdf', tamanho, ordem: 0, ativo: true },
        $setOnInsert: { curso_id: doc._id, modulo_id: modulo.id, url, criadoEm: new Date() },
      },
      { upsert: true },
    )
    console.log(`registrado: ${slug} modulo ${modulo.id}`)
  }
}

async function main() {
  const so = process.argv.slice(2).filter(a => !a.startsWith('--'))
  const alvo = so.length ? CURSOS.filter(c => so.includes(c.slug)) : CURSOS
  if (so.length && alvo.length !== so.length) throw new Error(`slug desconhecido. Validos: ${CURSOS.map(c => c.slug).join(', ')}`)

  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  })
  const porCurso = []
  try {
    for (const cfg of alvo) porCurso.push([cfg.slug, await gerarPdfs(browser, cfg)])
  } finally {
    await browser.close()
  }

  if (process.argv.includes('--registrar')) {
    const mongoose = require('mongoose')
    await mongoose.connect(process.env.MONGODB_URI)
    try {
      for (const [slug, gerados] of porCurso) await registrar(mongoose.connection.db, slug, gerados)
    } finally {
      await mongoose.disconnect()
    }
  }
  console.log('✅ Apostilas NR-20 prontas.')
}

main().catch(e => { console.error(e); process.exit(1) })
