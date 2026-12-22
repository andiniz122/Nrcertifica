import { FaqCurso } from '../../../components/FaqCurso'
import { Header } from '../../../components/Header'
import { Footer } from '../../../components/Footer'
import { BotaoComprar } from '../../../components/BotaoComprar'
import { Breadcrumb } from '../../../components/Breadcrumb'
import { JsonLd } from '../../../components/JsonLd'
import { getCurso } from '../../../lib/seo'
import { schemaLandingCurso } from '../../../lib/schemas'
import { getPrecos, precoDe, brl, aplicarPrecoFixo } from '../../../lib/precos'
import { CheckCircle2, Clock, Award, ShieldCheck, Zap, BookOpen, ChevronRight, AlertTriangle } from 'lucide-react'

const CURSO = getCurso('/nr20')

const MODULOS = [
  { id: 1, titulo: 'Inflamáveis e Combustíveis: Características, Propriedades, Perigos e Riscos', desc: 'Definições da NR-20, ponto de fulgor, limites de inflamabilidade, densidade de vapor, riscos à saúde (benzeno) e cenários de acidente: incêndio em poça, flashfire, jato de fogo, explosão e BLEVE.' },
  { id: 2, titulo: 'Controles Coletivos e Individuais e Controle de Fontes de Ignição', desc: 'Hierarquia de controles, contenção, ventilação, detecção de gases, armazenamento, EPI, eletricidade estática, aterramento e áreas classificadas.' },
  { id: 3, titulo: 'Proteção Contra Incêndio com Inflamáveis', desc: 'Métodos de extinção, classes de incêndio, pó químico, espuma, CO₂ e água, uso do extintor portátil e sistemas fixos de proteção.' },
  { id: 4, titulo: 'Procedimentos em Situações de Emergência', desc: 'Plano de resposta a emergências, sequência de resposta, derramamento no posto, vazamento de GLP, primeiros cuidados e comunicação de ocorrências.' },
  { id: 5, titulo: 'Estudo da NR-20', desc: 'Abrangência, classes I, II e III, projeto e prontuário da instalação, análise de riscos, procedimentos, manutenção, capacitação, atualização e contratadas.' },
  { id: 6, titulo: 'Análise Preliminar de Riscos e Permissão para Trabalho', desc: 'APP/APR com exercício resolvido de descarga de caminhão-tanque, matriz de risco, trabalho a quente e ciclo completo da Permissão para Trabalho.' },
]

const CONTEUDO = [
  'Inflamáveis: características, propriedades, perigos e riscos (2,5h)',
  'Controles coletivo e individual para trabalhos com inflamáveis (1,5h)',
  'Fontes de ignição e seu controle (1,5h)',
  'Proteção contra incêndio com inflamáveis (2,5h)',
  'Procedimentos em situações de emergência com inflamáveis (2h)',
  'Estudo da NR-20 (3h)',
  'Análise Preliminar de Perigos/Riscos: conceitos e exercícios práticos (1,5h)',
  'Permissão para Trabalho com Inflamáveis (1,5h)',
]

const TABELA = [
  { atividade: 'Atividade específica, pontual e de curta duração', c1: 'Básico 4h', c2: 'Básico 6h', c3: 'Básico 8h', atende: true },
  { atividade: 'Manutenção e inspeção', c1: 'Intermediário 12h', c2: 'Intermediário 14h', c3: 'Intermediário 16h', atende: true },
  { atividade: 'Operação e atendimento a emergências', c1: 'Intermediário 12h', c2: 'Avançado I 20h', c3: 'Avançado II 32h', atende: false },
]

export default async function LandingNR20() {
  const PRECO = precoDe(await getPrecos(), CURSO.slugBanco, CURSO.preco)
  const curso = {
    slug: 'nr20-intermediario',
    titulo: 'NR-20 — Segurança e Saúde no Trabalho com Inflamáveis e Combustíveis (Curso Intermediário)',
    nr: 'NR-20',
    carga_horaria: '16h',
    preco: PRECO,
  }

  return (
    <>
      <JsonLd data={aplicarPrecoFixo(schemaLandingCurso(CURSO.rota), PRECO)} />
      <Header />
      <main>
        <Breadcrumb
          itens={[
            { nome: 'Início', href: '/' },
            { nome: 'Cursos', href: '/cursos' },
            { nome: CURSO.nomeCurto },
          ]}
        />
        {/* ── HERO ── */}
        <section className="bg-brand-dark text-white py-16 px-4">
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="badge bg-brand-red/20 text-brand-red border border-brand-red/30 mb-4">
                🔥 NR-20 — Curso Online com Certificado
              </span>
              <h1 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-4 leading-tight">
                {CURSO.h1 ?? CURSO.nome}
              </h1>
              <p className="text-gray-300 mb-6">
                Parte teórica do Curso Intermediário da NR-20 para frentistas, trabalhadores de postos de
                combustíveis, manutenção e inspeção: inflamáveis, fontes de ignição, combate a incêndio,
                emergências, APR e Permissão para Trabalho. 16 horas, modalidade EAD, com certificado emitido
                por Engenheiro responsável técnico.
              </p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-300 mb-8">
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-brand-red" /> 16 horas</span>
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-brand-red" /> CREA 254516/MG</span>
                <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-brand-red" /> Acesso imediato</span>
              </div>
              <div className="md:hidden">
                <CardCompra curso={curso} />
              </div>
            </div>
            <div className="hidden md:block">
              <CardCompra curso={curso} />
            </div>
          </div>
        </section>

        {/* ── O QUE VOCÊ VAI APRENDER ── */}
        <section className="py-16 px-4 bg-brand-light">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-2 text-center">
              O que você vai aprender
            </h2>
            <p className="text-center text-sm text-gray-500 mb-8">Conteúdo programático teórico do Curso Intermediário (NR-20, Anexo I)</p>
            <div className="grid md:grid-cols-2 gap-4">
              {CONTEUDO.map(item => (
                <div key={item} className="flex items-start gap-3 bg-white rounded-xl p-4 shadow-sm">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── MÓDULOS ── */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-8 text-center">
              Estrutura do curso
            </h2>
            <div className="space-y-4">
              {MODULOS.map(m => (
                <div key={m.id} className="card flex items-start gap-4">
                  <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-brand-red font-semibold mb-0.5">Módulo {m.id}</p>
                    <h3 className="font-semibold text-brand-dark mb-1">{m.titulo}</h3>
                    <p className="text-gray-500 text-sm">{m.desc}</p>
                  </div>
                </div>
              ))}
              <div className="card flex items-start gap-4 border-brand-red border-2">
                <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center flex-shrink-0">
                  <Award className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-brand-red font-semibold mb-0.5">Avaliação Final</p>
                  <h3 className="font-semibold text-brand-dark mb-1">Prova Final — 10 questões</h3>
                  <p className="text-gray-500 text-sm">
                    Questões sorteadas de um banco de 30, cobrindo os 6 módulos. Nota mínima: 70% (7 acertos).
                    Até 3 tentativas. Ao ser aprovado, o certificado é gerado automaticamente em PDF.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── QUAL CURSO VOCÊ PRECISA ── */}
        <section className="py-16 px-4 bg-brand-light">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-2 text-center">Qual curso da NR-20 você precisa?</h2>
            <p className="text-center text-sm text-gray-500 mb-8">
              Pela Tabela 1 do Anexo I da NR-20, o curso depende da classe da instalação e da sua atividade.
            </p>
            <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-brand-dark text-white">
                  <tr>
                    <th className="text-left p-3">Atividade</th>
                    <th className="text-left p-3">Classe I</th>
                    <th className="text-left p-3">Classe II</th>
                    <th className="text-left p-3">Classe III</th>
                  </tr>
                </thead>
                <tbody>
                  {TABELA.map(l => (
                    <tr key={l.atividade} className="border-t border-gray-100">
                      <td className="p-3 font-medium text-brand-dark">{l.atividade}</td>
                      <td className="p-3 text-gray-600">{l.c1}</td>
                      <td className="p-3 text-gray-600">{l.c2}</td>
                      <td className="p-3 text-gray-600">{l.c3}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-gray-600">
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" /> Este curso de 16h cobre a teoria do Intermediário em qualquer classe e todo o conteúdo do Básico.</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" /> Frentistas e operadores de postos de combustíveis (Classe I, operação) fazem o Intermediário.</li>
              <li className="flex gap-2"><AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> Operação nas Classes II e III exige os cursos Avançado I ou II, que não são este curso.</li>
            </ul>
          </div>
        </section>

        {/* ── PARA QUEM É ── */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10 items-start">
            <div>
              <h2 className="font-display text-2xl font-bold text-brand-dark mb-6">Para quem é este curso?</h2>
              <ul className="space-y-3">
                {[
                  'Frentistas, gerentes e trocadores de óleo de postos de combustíveis',
                  'Profissionais de manutenção e inspeção em instalações com inflamáveis',
                  'Trabalhadores de bases de distribuição, transportadoras e centrais de GLP',
                  'Técnicos de segurança do trabalho, brigadistas e membros da CIPA',
                  'Quem precisa da atualização ou da complementação do Básico para o Intermediário',
                ].map(item => (
                  <li key={item} className="flex items-center gap-3 text-gray-700">
                    <ChevronRight className="w-4 h-4 text-brand-red flex-shrink-0" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-brand-dark mb-6">Certificado válido</h2>
              <div className="bg-brand-dark text-white rounded-2xl p-6">
                <p className="text-sm text-gray-300 mb-4">
                  Certificado emitido com base legal na Constituição Federal/88 (Art. 206° e 209°),
                  Lei 9.394/96, Decreto 5.154/2004 e Norma CNE 04/99 — MEC (Artigo 7° § 3°).
                </p>
                <p className="text-sm font-semibold text-brand-red">Anderson Bicalho Diniz</p>
                <p className="text-xs text-gray-400">Engenheiro Eletricista · Engenheiro de Segurança do Trabalho</p>
                <p className="text-xs text-gray-400">AEC Serviços Especializados LTDA · CREA 254516/MG</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── ESCOPO ── */}
        <section className="py-12 px-4 bg-brand-light">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-4">O que este treinamento cobre</h2>
            <div className="space-y-3 text-sm text-gray-600">
              <p>
                O curso cobre todo o conteúdo programático <strong>teórico</strong> do Curso Intermediário previsto
                no Anexo I da NR-20 (Portaria SEPRT nº 1.360/2019), com 16 horas — a maior carga exigida para o
                Intermediário, válida para instalações das Classes I, II e III.
              </p>
              <p>
                A NR-20 prevê também uma <strong>parte prática</strong> sobre o conhecimento e a utilização dos sistemas
                de segurança contra incêndio existentes na instalação. Como a norma não prevê essa prática a distância,
                ela deve ser feita <strong>presencialmente pelo empregador</strong>, no próprio local de trabalho.
              </p>
              <p>
                As informações próprias de cada instalação — análise de riscos, procedimentos operacionais e plano de
                resposta a emergências — devem ser complementadas pela empresa. Não substitui os cursos Avançado I,
                Avançado II e Específico da NR-20.
              </p>
            </div>
          </div>
        </section>

        <FaqCurso curso={CURSO} />

        {/* ── CTA FINAL ── */}
        <section className="py-16 px-4 bg-brand-red text-white text-center">
          <h2 className="font-display text-3xl font-bold mb-4">Garanta sua vaga agora</h2>
          <p className="text-white/80 mb-8">Acesso imediato após o pagamento. Comece hoje mesmo.</p>
          <BotaoComprar curso={curso} className="bg-white text-brand-red font-bold px-8 py-4 rounded-xl hover:bg-red-50 transition-colors inline-flex items-center gap-2 text-lg" />
        </section>
      </main>
      <Footer />
    </>
  )
}

function CardCompra({ curso }: { curso: any }) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 text-brand-dark">
      <div className="text-center mb-6">
        <p className="text-gray-500 text-sm mb-1">Curso NR-20 Intermediário — 16h</p>
        <p className="font-display text-4xl font-bold text-brand-dark">R$ {brl(curso.preco)}</p>
        <p className="text-gray-400 text-sm mt-1">ou em até 3x no cartão</p>
      </div>
      <ul className="space-y-2 mb-6">
        {['Acesso imediato', '6 módulos + apostilas em PDF', 'Exercícios por módulo + prova final', 'Certificado PDF automático', 'Suporte por e-mail'].map(item => (
          <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" /> {item}
          </li>
        ))}
      </ul>
      <BotaoComprar curso={curso} className="btn-primary w-full justify-center text-base py-3.5" />
      <p className="text-center text-xs text-gray-400 mt-3">
        Pix · Boleto · Cartão de crédito
      </p>
    </div>
  )
}
