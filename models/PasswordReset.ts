import mongoose, { Schema, Document } from 'mongoose'

/**
 * Link de uso unico para criar senha.
 *
 * A colecao ja existia: o gerar-link-senha.cjs (na VPS) grava nela com estes
 * mesmos nomes de campo. Nao renomear, senao os links gerados por la param.
 */
export interface IPasswordReset extends Document {
  userId: mongoose.Types.ObjectId
  tokenHash: string
  criadoEm: Date
  expiraEm: Date
  usadoEm: Date | null
  motivo?: string
}

const PasswordResetSchema = new Schema<IPasswordReset>({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  tokenHash: { type: String, required: true, index: true },
  criadoEm:  { type: Date, required: true },
  expiraEm:  { type: Date, required: true },
  usadoEm:   { type: Date, default: null },
  motivo:    String,
}, { collection: 'password_resets', versionKey: false })

PasswordResetSchema.index({ userId: 1, criadoEm: -1 })

export default (mongoose.models.PasswordReset as mongoose.Model<IPasswordReset>) ||
  mongoose.model<IPasswordReset>('PasswordReset', PasswordResetSchema)
