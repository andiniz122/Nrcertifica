import mongoose, { Schema } from 'mongoose'

// Fila de posts do Instagram. O robô (scripts/instagram-bot.js) só publica
// posts com status "aprovado" e publicarEm no passado. Rascunhos nunca saem:
// o responsável técnico aprova em /admin/instagram antes.
export const STATUS_INSTAGRAM = ['rascunho', 'aprovado', 'publicando', 'publicado', 'erro', 'cancelado'] as const
export type StatusInstagram = (typeof STATUS_INSTAGRAM)[number]

const InstagramPostSchema = new Schema({
  chave:      { type: String, unique: true, sparse: true }, // id estável do seed (ex.: 2026-12-post01)
  titulo:     { type: String, required: true, trim: true },
  legenda:    { type: String, required: true },
  // Caminhos públicos do site (ex.: /instagram/2026-12/post01-slide1.jpg) ou URLs https.
  // 1 imagem = post simples; 2 a 10 = carrossel. A API do Instagram só aceita JPEG.
  imagens:    { type: [String], required: true },
  publicarEm: { type: Date, required: true, index: true },
  status:     { type: String, enum: STATUS_INSTAGRAM, default: 'rascunho', index: true },
  revisaoTecnica: { type: Boolean, default: false }, // tem afirmação normativa
  aprovadoPor: String,
  aprovadoEm:  Date,
  tentativas:  { type: Number, default: 0 },
  erro:        String,
  igMediaId:   String,
  permalink:   String,
  publicadoEm: Date,
  publicandoDesde: Date,
  metricas: {
    alcance:           Number,
    curtidas:          Number,
    comentarios:       Number,
    salvamentos:       Number,
    compartilhamentos: Number,
    atualizadoEm:      Date,
    erro:              String,
  },
  criadoEm:    { type: Date, default: Date.now },
})

export default mongoose.models.InstagramPost || mongoose.model('InstagramPost', InstagramPostSchema)
