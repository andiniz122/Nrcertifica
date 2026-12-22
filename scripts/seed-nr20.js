/**
 * Seed: cria ou atualiza os cursos NR-20 no MongoDB, PRESERVANDO o _id.
 *
 *   nr20-iniciacao      Iniciação 3h (sem parte prática)
 *   nr20-basico         Básico 8h (parte teórica)
 *   nr20-intermediario  Intermediário 16h (parte teórica)
 *   nr20-atualizacao    Atualização 4h (Básico e Intermediário)
 *
 * Uso:
 *   node scripts/seed-nr20.js                       -> grava os 4 com ativo:false (nao vende)
 *   node scripts/seed-nr20.js --ativar              -> grava os 4 com ativo:true
 *   node scripts/seed-nr20.js --ativar --precos     -> tambem sobrescreve os precos com os daqui
 *   node scripts/seed-nr20.js --ativar nr20-basico  -> so o(s) slug(s) informado(s)
 *
 * Sem --precos, o preco so e gravado quando o curso e criado: assim um preco
 * alterado no painel admin nao volta ao valor do codigo a cada seed.
 * Pode rodar quantas vezes quiser: matriculas e certificados que referenciam
 * curso_id continuam validos.
 */
const mongoose = require('mongoose')
require('dotenv').config({ path: '.env.local' })

const ATIVAR = process.argv.includes('--ativar')
const PRECOS = process.argv.includes('--precos')
const SO = process.argv.slice(2).filter(a => !a.startsWith('--'))

const TITULO = 'NR-20 — Segurança e Saúde no Trabalho com Inflamáveis e Combustíveis'
const PRATICA = 'A parte prática sobre os sistemas de segurança contra incêndio da instalação é realizada presencialmente pelo empregador.'

const CURSOS = [
  {
    slug: 'nr20-iniciacao',
    dados: require('../public/data/nr20-iniciacao.json'),
    titulo: `${TITULO} (Curso de Iniciação)`,
    subtitulo: 'Para quem entra na área com inflamáveis sem contato direto com o processo',
    descricao: 'Curso de Iniciação da NR-20 (Portaria SEPRT 1.360/2019, Anexo I), 3 horas EAD, para trabalhadores que adentram a área de inflamáveis sem contato direto com o processo (item 20.12.5). Sem parte prática prevista na norma.',
    carga_horaria: '3h',
    validade_anos: 0,
    validade_texto: 'Curso de Iniciação da NR-20 (3h), Anexo I. A NR-20 não fixa periodicidade de atualização para a Iniciação; nova capacitação é exigida conforme a análise de riscos e a mudança de atividade.',
    preco: 69,
    conteudo_programatico: [
      'Inflamáveis: características, propriedades, perigos e riscos (1h)',
      'Fontes de ignição e seu controle (0,5h)',
      'Controles coletivo e individual para trabalhos com inflamáveis (0,5h)',
      'Procedimentos básicos em situações de emergência com inflamáveis (1h)',
    ],
  },
  {
    slug: 'nr20-basico',
    dados: require('../public/data/nr20-basico.json'),
    titulo: `${TITULO} (Curso Básico)`,
    subtitulo: 'Parte teórica do Curso Básico (8h) — atividades específicas, pontuais e de curta duração',
    descricao: `Parte teórica do Curso Básico da NR-20 (Portaria SEPRT 1.360/2019, Anexo I), 8 horas EAD, carga que atende as Classes I, II e III. ${PRATICA}`,
    carga_horaria: '8h',
    validade_anos: 3,
    validade_texto: `Parte teórica do Curso Básico da NR-20 (8h). Atualização trienal (NR-20, Anexo I, Tabela 2). ${PRATICA}`,
    preco: 97,
    conteudo_programatico: [
      'Inflamáveis: características, propriedades, perigos e riscos (2h)',
      'Controles coletivo e individual para trabalhos com inflamáveis (1,25h)',
      'Fontes de ignição e seu controle (1,25h)',
      'Proteção contra incêndio com inflamáveis (2h)',
      'Procedimentos básicos em situações de emergência com inflamáveis (1,5h)',
    ],
  },
  {
    slug: 'nr20-intermediario',
    dados: require('../public/data/nr20.json'),
    titulo: `${TITULO} (Curso Intermediário)`,
    subtitulo: 'Parte teórica do Curso Intermediário (16h) — atende Classes I, II e III',
    descricao: `Parte teórica do Curso Intermediário da NR-20 (Portaria SEPRT 1.360/2019, Anexo I), 16 horas EAD. ${PRATICA}`,
    carga_horaria: '16h',
    validade_anos: 2,
    validade_texto: `Parte teórica do Curso Intermediário da NR-20 (16h). Atualização trienal em instalações Classe I e bienal nas Classes II e III (NR-20, Anexo I, Tabela 2). ${PRATICA}`,
    preco: 119,
    conteudo_programatico: [
      'Inflamáveis: características, propriedades, perigos e riscos (2,5h)',
      'Controles coletivo e individual para trabalhos com inflamáveis (1,5h)',
      'Fontes de ignição e seu controle (1,5h)',
      'Proteção contra incêndio com inflamáveis (2,5h)',
      'Procedimentos em situações de emergência com inflamáveis (2h)',
      'Estudo da NR-20 (3h)',
      'Análise Preliminar de Perigos/Riscos: conceitos e exercícios práticos (1,5h)',
      'Permissão para Trabalho com Inflamáveis (1,5h)',
    ],
  },
  {
    slug: 'nr20-atualizacao',
    dados: require('../public/data/nr20-atualizacao.json'),
    titulo: `${TITULO} (Curso de Atualização)`,
    subtitulo: 'Atualização de 4h para quem já fez o Básico ou o Intermediário',
    descricao: 'Curso de atualização da NR-20 (Anexo I, Tabela 2), 4 horas EAD, com revisão teórica para trabalhadores que já concluíram o Curso Básico ou o Intermediário. O conteúdo da atualização é estabelecido pelo empregador (item 20.12.9), que pode complementá-lo com as informações da instalação.',
    carga_horaria: '4h',
    validade_anos: 2,
    validade_texto: 'Curso de atualização da NR-20 (4h), Anexo I, Tabela 2. Próxima atualização: em 3 anos para o Básico e para o Intermediário Classe I; em 2 anos para o Intermediário Classes II e III. Antecipar nos casos do item 20.12.9.1.',
    preco: 69,
    conteudo_programatico: [
      'Revisão: inflamáveis, fontes de ignição, combate a incêndio e emergências (2h)',
      'NR-20 em dia: responsabilidades, gestão de mudanças, APR, Permissão para Trabalho e lições de acidentes (2h)',
    ],
  },
]

async function seedUm(col, c) {
  const { slug, dados, preco, ...resto } = c
  if (!Array.isArray(dados.modulos) || !dados.modulos.length) throw new Error(`${slug}: json sem modulos`)
  if (!dados.prova_final) throw new Error(`${slug}: json sem prova_final`)

  const doc = {
    ...resto,
    slug,
    nr: 'NR-20',
    imagem: '/cursos/nr20.jpg',
    modulos: dados.modulos,
    prova_final: dados.prova_final,
    ativo: ATIVAR,
  }

  const antes = await col.findOne({ slug }, { projection: { _id: 1, ativo: 1, preco: 1 } })
  const r = await col.updateOne(
    { slug },
    PRECOS ? { $set: { ...doc, preco } } : { $set: doc, $setOnInsert: { preco } },
    { upsert: true },
  )
  const depois = await col.findOne({ slug }, { projection: { _id: 1, ativo: 1, preco: 1, modulos: 1 } })
  console.log(`${slug.padEnd(20)} ${depois._id} | ativo=${depois.ativo} | R$ ${depois.preco} | modulos=${depois.modulos.length} | ${antes ? 'atualizado' : 'criado'} (${r.modifiedCount}/${r.upsertedCount})`)

  if (antes && String(antes._id) !== String(depois._id)) throw new Error(`${slug}: _id MUDOU — investigar`)
  const total = await col.countDocuments({ slug })
  if (total !== 1) throw new Error(`esperado 1 documento ${slug}, encontrado ${total}`)
}

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI ausente em .env.local')
  const alvo = SO.length ? CURSOS.filter(c => SO.includes(c.slug)) : CURSOS
  if (SO.length && alvo.length !== SO.length) throw new Error(`slug desconhecido. Validos: ${CURSOS.map(c => c.slug).join(', ')}`)

  await mongoose.connect(process.env.MONGODB_URI)
  const col = mongoose.connection.db.collection('courses')
  for (const c of alvo) await seedUm(col, c)
  console.log('OK')
}

seed()
  .then(() => mongoose.disconnect())
  .catch(async (e) => { console.error('ERRO:', e.message); await mongoose.disconnect(); process.exit(1) })
