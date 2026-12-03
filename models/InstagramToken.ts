import mongoose, { Schema } from 'mongoose'

// Token do Instagram renovado automaticamente (login do Instagram: o token
// dura 60 dias e o robô renova toda semana). Documento único: _id "principal".
const InstagramTokenSchema = new Schema({
  _id:        { type: String },
  token:      { type: String, required: true },
  renovadoEm: { type: Date, required: true },
  expiraEm:   Date,
})

export default mongoose.models.InstagramToken || mongoose.model('InstagramToken', InstagramTokenSchema)
