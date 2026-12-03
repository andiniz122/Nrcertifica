/**
 * Coloca na fila do Instagram os posts de um arquivo de conteúdo.
 * Uso: node scripts/seed-instagram.js conteudo/instagram/2026-12.json
 * Não duplica: usa o campo "chave". Posts já publicados não são alterados.
 */
const fs = require('fs')
const mongoose = require('mongoose')
require('dotenv').config({ path: '.env.local' })

async function main() {
  const arq = process.argv[2]
  if (!arq) throw new Error('Informe o arquivo JSON')
  const posts = JSON.parse(fs.readFileSync(arq, 'utf8'))
  await mongoose.connect(process.env.MONGODB_URI)
  const col = mongoose.connection.collection('instagramposts')
  for (const p of posts) {
    const doc = { ...p, publicarEm: new Date(p.publicarEm), tentativas: 0 }
    if (doc.status === 'aprovado') doc.aprovadoEm = new Date()
    const r = await col.updateOne(
      { chave: p.chave, status: { $nin: ['publicando', 'publicado'] } },
      { $set: doc, $setOnInsert: { criadoEm: new Date() } },
      { upsert: true },
    ).catch((e) => (e.code === 11000 ? { skipped: true } : Promise.reject(e)))
    console.log(p.chave, r.skipped ? 'já publicado, mantido' : r.upsertedCount ? 'criado' : 'atualizado')
  }
  await mongoose.disconnect()
}
main().catch((e) => { console.error(e); process.exit(1) })
