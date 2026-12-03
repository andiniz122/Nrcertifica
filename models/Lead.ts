import mongoose, { Schema } from 'mongoose'

// Lead captado pelo pop-up de cupom nas páginas de curso.
const LeadSchema = new Schema({
  nome:       { type: String, required: true, trim: true },
  whatsapp:   { type: String, required: true, index: true }, // só dígitos, com 55
  curso_slug: String,
  pagina:     String,
  cupom:      String,
  cupomValidoAte: Date,
  origem:     { type: String, default: 'popup_cupom' },
  atribuicao: { type: Schema.Types.Mixed, default: undefined },
  criadoEm:   { type: Date, default: Date.now, index: true },
})

export default mongoose.models.Lead || mongoose.model('Lead', LeadSchema)
