import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '../../../../lib/db'
import Order from '../../../../models/Order'
import Enrollment from '../../../../models/Enrollment'
import Course from '../../../../models/Course'
import { registrarUsoCupom } from '../../../../lib/cupom'
import User from '../../../../models/User'
import { enviarCompraMeta } from '../../../../lib/metaCapi'
import { MercadoPagoConfig, Payment } from 'mercadopago'

const mp = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN! })

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    console.log('[WEBHOOK MP]', JSON.stringify(body))

    // Só processa notificações de pagamento
    if (body.type !== 'payment') {
      return NextResponse.json({ ok: true })
    }

    const paymentId = body.data?.id
    if (!paymentId) return NextResponse.json({ ok: true })

    await connectDB()

    // Busca detalhes do pagamento no MP
    const payment = new Payment(mp)
    const mpPayment = await payment.get({ id: paymentId })

    const orderId = mpPayment.external_reference
    if (!orderId) return NextResponse.json({ ok: true })

    // Lote corporativo: quem trata e /api/webhook/mp-empresa. Sem este guard o
    // Order.findById() receberia "LOTE:<id>" e lancaria CastError.
    if (orderId.startsWith('LOTE:')) return NextResponse.json({ ok: true })

    const order = await Order.findById(orderId)
    if (!order) return NextResponse.json({ ok: true })

    // Idempotência: ignora se já processou
    if (order.status === 'aprovado') return NextResponse.json({ ok: true })

    // Salva payload para auditoria
    await Order.findByIdAndUpdate(orderId, {
      'pagamento.payment_id': String(paymentId),
      'pagamento.metodo': mpPayment.payment_type_id,
      'pagamento.status_gateway': mpPayment.status,
      'pagamento.payload': mpPayment,
      atualizadoEm: new Date(),
    })

    // Processa pagamento aprovado
    if (mpPayment.status === 'approved') {
      // Confere o valor pago contra o total do pedido. Sem isto, uma preference
      // adulterada liberaria a matricula por qualquer valor.
      const pagoCentavos = Math.round((mpPayment.transaction_amount ?? 0) * 100)
      const esperadoCentavos = Math.round((order.total ?? 0) * 100)
      if (pagoCentavos < esperadoCentavos - 1) {
        console.error(
          `[WEBHOOK MP] VALOR DIVERGENTE no pedido ${orderId}: ` +
            `pago R$ ${(pagoCentavos / 100).toFixed(2)}, ` +
            `esperado R$ ${(esperadoCentavos / 100).toFixed(2)}. Matricula nao criada.`
        )
        await Order.findByIdAndUpdate(orderId, { status: 'pendente', valor_divergente: true })
        return NextResponse.json({ ok: true })
      }

      await Order.findByIdAndUpdate(orderId, { status: 'aprovado' })

      // Consome o cupom somente apos pagamento aprovado. Falha aqui nunca
      // pode impedir a matricula de quem ja pagou.
      try {
        const cupomPago = (mpPayment.metadata as any)?.cupom
        if (cupomPago) await registrarUsoCupom(String(cupomPago))
      } catch (e) {
        console.error('[WEBHOOK MP] Falha ao registrar uso do cupom:', e)
      }

      // Cria matrícula para cada curso comprado
      for (const item of order.itens) {
        // So a matricula ATIVA impede criar outra. Sem este filtro, o aluno
        // que compra a reciclagem PAGA e nao recebe acesso: o webhook acha a
        // matricula antiga concluida e nao cria a nova.
        const jaMatriculado = await Enrollment.findOne({
          usuario_id: order.usuario_id,
          curso_id: item.curso_id,
          status: 'ativo',
        })

        if (!jaMatriculado) {
          await Enrollment.create({
            usuario_id: order.usuario_id,
            curso_id: item.curso_id,
            order_id: order._id,
            status: 'ativo',
          })
        }
      }

      console.log(`[WEBHOOK MP] Pedido ${orderId} aprovado. Matrículas criadas.`)

      // Conversão no servidor (Meta CAPI). Falha aqui nunca afeta a matrícula.
      try {
        const u = (await User.findById(order.usuario_id).select('email telefone').lean()) as any
        const toque = (order as any).atribuicao?.last?.fbclid
          ? (order as any).atribuicao.last
          : (order as any).atribuicao?.first
        await enviarCompraMeta({
          orderId: String(order._id),
          total: order.total,
          slugs: order.itens.map((i: any) => i.slug).filter(Boolean),
          email: u?.email,
          telefone: u?.telefone,
          fbclid: toque?.fbclid,
          fbclidTs: toque?.ts,
        })
      } catch (e) {
        console.error('[WEBHOOK MP] Falha ao enviar conversão Meta:', e)
      }
    } else if (['cancelled', 'rejected'].includes(mpPayment.status!)) {
      await Order.findByIdAndUpdate(orderId, { status: 'cancelado' })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[WEBHOOK MP] Erro:', error)
    // Retorna 200 para o MP não retentar em erros de lógica
    return NextResponse.json({ ok: true })
  }
}
