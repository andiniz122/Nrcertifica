import mongoose, { Schema } from 'mongoose'

// Histórico do robô do Instagram, mostrado em /admin/instagram.
// Só eventos (publicação, erro, pausa, token); ciclos sem nada a fazer não entram.
// Apagado sozinho depois de 180 dias.
const InstagramLogSchema = new Schema({
  em:       { type: Date, default: Date.now, index: { expires: 180 * 24 * 3600 } },
  nivel:    { type: String, enum: ['ok', 'erro', 'info'], default: 'info' },
  evento:   { type: String, required: true },
  mensagem: String,
  postId:   String,
  titulo:   String,
})

export default mongoose.models.InstagramLog || mongoose.model('InstagramLog', InstagramLogSchema)
