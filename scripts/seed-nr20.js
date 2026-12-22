/**
 * Seed: cria ou atualiza o curso NR-20 (Intermediário, parte teórica) no MongoDB, PRESERVANDO o _id.
 *
 * Uso:
 *   node scripts/seed-nr20.js           -> grava com ativo:false (nao vende)
 *   node scripts/seed-nr20.js --ativar  -> grava com ativo:true
 *
 * Pode rodar quantas vezes quiser: atualiza o mesmo documento, entao
 * matriculas e certificados que referenciam curso_id continuam validos.
 */
const mongoose = require('mongoose')
require('dotenv').config({ path: '.env.local' })

const questoesNR20 = require('../public/data/nr20.json')
const ATIVAR = process.argv.includes('--ativar')

const SLUG = 'nr20-intermediario'

const dados = {
  slug: SLUG,
  titulo: 'NR-20 — Segurança e Saúde no Trabalho com Inflamáveis e Combustíveis (Curso Intermediário)',
  subtitulo: 'Parte teórica do Curso Intermediário (16h) — atende Classes I, II e III',
  descricao: 'Parte teórica do Curso Intermediário da NR-20 (Portaria SEPRT 1.360/2019, Anexo I), 16 horas EAD. A parte prática sobre os sistemas de segurança contra incêndio da instalação é presencial e de responsabilidade do empregador.',
  nr: 'NR-20',
  carga_horaria: '16h',
  validade_anos: 2,
  validade_texto: 'Parte teórica do Curso Intermediário da NR-20 (16h). Atualização trienal em instalações Classe I e bienal nas Classes II e III (NR-20, Anexo I, Tabela 2). A parte prática sobre os sistemas de segurança contra incêndio da instalação é realizada presencialmente pelo empregador.',
  preco: 97,
  imagem: '/cursos/nr20.jpg',
  modulos: questoesNR20.modulos,
  prova_final: questoesNR20.prova_final,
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
}

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI ausente em .env.local')
  if (!Array.isArray(dados.modulos) || !dados.modulos.length) throw new Error('nr20.json sem modulos')
  if (!dados.prova_final) throw new Error('nr20.json sem prova_final')

  await mongoose.connect(process.env.MONGODB_URI)
  const col = mongoose.connection.db.collection('courses')

  const antes = await col.findOne({ slug: SLUG }, { projection: { _id: 1, ativo: 1 } })
  console.log('antes :', antes ? `${antes._id} | ativo=${antes.ativo}` : 'nao existe (sera criado)')

  const r = await col.updateOne(
    { slug: SLUG },
    { $set: { ...dados, ativo: ATIVAR } },
    { upsert: true }
  )

  const depois = await col.findOne({ slug: SLUG }, { projection: { _id: 1, ativo: 1, modulos: 1 } })
  console.log('depois:', `${depois._id} | ativo=${depois.ativo} | modulos=${depois.modulos.length}`)
  console.log('matched/modified/upserted:', r.matchedCount, r.modifiedCount, r.upsertedCount)

  if (antes && String(antes._id) !== String(depois._id)) throw new Error('_id MUDOU — investigar')
  const total = await col.countDocuments({ slug: SLUG })
  if (total !== 1) throw new Error(`esperado 1 documento ${SLUG}, encontrado ${total}`)
  console.log('OK: 1 documento, _id estavel')
}

seed()
  .then(() => mongoose.disconnect())
  .catch(async (e) => { console.error('ERRO:', e.message); await mongoose.disconnect(); process.exit(1) })
