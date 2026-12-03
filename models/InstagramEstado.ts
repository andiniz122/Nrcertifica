import mongoose, { Schema } from 'mongoose'

// Estado do robô do Instagram (documento único, _id "principal"):
// último sinal de vida, pausa e a última checagem da conta/token.
const InstagramEstadoSchema = new Schema({
  _id:          { type: String },
  ultimoSinal:  Date,
  pausado:      { type: Boolean, default: false },
  pausadoPor:   String,
  tokenOk:      Boolean,
  tokenErro:    String,
  verificadoEm: Date,
  conta: {
    username:   String,
    seguidores: Number,
    posts:      Number,
  },
  metricasEm:   Date,
})

export default mongoose.models.InstagramEstado || mongoose.model('InstagramEstado', InstagramEstadoSchema)
