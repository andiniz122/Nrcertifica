import Link from 'next/link'
import { FaqCurso } from './FaqCurso'
import { Header } from './Header'
import { Footer } from './Footer'
import { BotaoComprar } from './BotaoComprar'
import { Breadcrumb } from './Breadcrumb'
import { JsonLd } from './JsonLd'
import { getCurso } from '../lib/seo'
import { schemaLandingCurso } from '../lib/schemas'
import { getPrecos, precoDe, brl, aplicarPrecoFixo } from '../lib/precos'
import { CheckCircle2, Clock, Award, ShieldCheck, Zap, BookOpen, ChevronRight, AlertTriangle } from 'lucide-react'

/**
 * Landing dos cursos NR-20 (Iniciação, Básico, Intermediário e Atualização).
 * Prazo e base normativa saem de lib/seo.ts; aqui fica so o texto de venda.
 */

type Nivel = {
  rota: string
  rotulo: string
  heroTexto: string
  conteudo: string[]
  conteudoNota: string
  modulos: { titulo: string; desc: string }[]
  banco: number
  paraQuem: string[]
  escopo: string[]
  cardItens: string[]
}

const PRATICA =
  'A NR-20 prevê também uma parte prática sobre o conhecimento e a utilização dos sistemas de segurança contra incêndio existentes na instalação. Como a norma não prevê essa prática a distância, ela deve ser feita presencialmente pelo empregador, no próprio local de trabalho.'

const M_INTER = [
  { titulo: 'Inflamáveis e Combustíveis: Características, Propriedades, Perigos e Riscos', desc: 'Definições da NR-20, ponto de fulgor, limites de inflamabilidade, densidade de vapor, riscos à saúde (benzeno) e cenários de acidente: incêndio em poça, flashfire, jato de fogo, explosão e BLEVE.' },
  { titulo: 'Controles Coletivos e Individuais e Controle de Fontes de Ignição', desc: 'Hierarquia de controles, contenção, ventilação, detecção de gases, armazenamento, EPI, eletricidade estática, aterramento e áreas classificadas.' },
  { titulo: 'Proteção Contra Incêndio com Inflamáveis', desc: 'Métodos de extinção, classes de incêndio, pó químico, espuma, CO₂ e água, uso do extintor portátil e sistemas fixos de proteção.' },
  { titulo: 'Procedimentos em Situações de Emergência', desc: 'Plano de resposta a emergências, sequência de resposta, derramamento no posto, vazamento de GLP, primeiros cuidados e comunicação de ocorrências.' },
  { titulo: 'Estudo da NR-20', desc: 'Abrangência, classes I, II e III, projeto e prontuário da instalação, análise de riscos, procedimentos, manutenção, capacitação, atualização e contratadas.' },
  { titulo: 'Análise Preliminar de Riscos e Permissão para Trabalho', desc: 'APP/APR com exercício resolvido de descarga de caminhão-tanque, matriz de risco, trabalho a quente e ciclo completo da Permissão para Trabalho.' },
]

export const NIVEIS: Nivel[] = [
  {
    rota: '/nr20/iniciacao',
    rotulo: 'Iniciação 3h',
    heroTexto:
      'Curso de Iniciação da NR-20 para quem entra na área com inflamáveis sem contato direto com o processo: limpeza, vigilância, loja de conveniência, entregas e apoio. 3 horas, modalidade EAD, sem parte prática, com certificado emitido por Engenheiro responsável técnico.',
    conteudo: [
      'Inflamáveis: características, propriedades, perigos e riscos (1h)',
      'Fontes de ignição e seu controle (0,5h)',
      'Controles coletivo e individual para trabalhos com inflamáveis (0,5h)',
      'Procedimentos básicos em situações de emergência com inflamáveis (1h)',
    ],
    conteudoNota: 'Conteúdo programático do Curso de Iniciação (NR-20, Anexo I)',
    modulos: [
      { titulo: 'Inflamáveis: Características, Perigos e Fontes de Ignição', desc: 'Quem precisa da Iniciação, o que são inflamáveis e combustíveis, como os vapores se comportam, riscos à saúde, fontes de ignição e as regras para quem entra na área.' },
      { titulo: 'Controles Coletivos e Individuais e Procedimentos Básicos de Emergência', desc: 'Sinalização, contenção, detectores, aterramento, EPI, o que fazer em vazamentos e princípios de incêndio, primeiros cuidados e direito de recusa.' },
    ],
    banco: 15,
    paraQuem: [
      'Equipes de limpeza, portaria e vigilância de postos e bases',
      'Atendentes de lojas de conveniência que circulam na pista',
      'Entregadores, motoristas e prestadores que acessam a área',
      'Pessoal administrativo e de apoio que entra na área operacional',
    ],
    escopo: [
      'O curso cobre todo o conteúdo programático do Curso de Iniciação previsto no Anexo I da NR-20 (Portaria SEPRT nº 1.360/2019), com 3 horas. Pelo item 20.12.5, a Iniciação é para quem trabalha em instalações das Classes I, II ou III e entra na área sem contato direto com o processo. A norma não prevê parte prática para este curso.',
      'Quem opera, faz manutenção ou inspeção precisa do Básico, do Intermediário ou dos Avançados. Quem trabalha na instalação e não entra nas áreas recebe apenas informações sobre perigos, riscos e emergências.',
    ],
    cardItens: ['Acesso imediato', '2 módulos + apostilas em PDF', 'Exercícios por módulo + prova final', 'Certificado PDF automático', 'Suporte por e-mail'],
  },
  {
    rota: '/nr20/basico',
    rotulo: 'Básico 8h',
    heroTexto:
      'Parte teórica do Curso Básico da NR-20 para atividades específicas, pontuais e de curta duração em instalações com inflamáveis: perigos, fontes de ignição, combate a incêndio e emergências. 8 horas, modalidade EAD, com certificado emitido por Engenheiro responsável técnico.',
    conteudo: [
      'Inflamáveis: características, propriedades, perigos e riscos (2h)',
      'Controles coletivo e individual para trabalhos com inflamáveis (1,25h)',
      'Fontes de ignição e seu controle (1,25h)',
      'Proteção contra incêndio com inflamáveis (2h)',
      'Procedimentos básicos em situações de emergência com inflamáveis (1,5h)',
    ],
    conteudoNota: 'Conteúdo programático teórico do Curso Básico (NR-20, Anexo I)',
    modulos: M_INTER.slice(0, 4),
    banco: 20,
    paraQuem: [
      'Trabalhadores que fazem tarefas pontuais e de curta duração em áreas com inflamáveis',
      'Prestadores de serviço e terceirizados com atividades específicas na instalação',
      'Motoristas e ajudantes em operações eventuais de carga e descarga',
      'Quem precisa da base para depois complementar para o Intermediário',
    ],
    escopo: [
      'O curso cobre todo o conteúdo programático teórico do Curso Básico previsto no Anexo I da NR-20 (Portaria SEPRT nº 1.360/2019), com 8 horas — a maior carga exigida para o Básico, válida para as Classes I, II e III.',
      PRATICA,
      'Para manutenção, inspeção ou operação de postos, o curso exigido é o Intermediário. Do Básico é possível complementar para o Intermediário com mais 8 horas.',
    ],
    cardItens: ['Acesso imediato', '4 módulos + apostilas em PDF', 'Exercícios por módulo + prova final', 'Certificado PDF automático', 'Suporte por e-mail'],
  },
  {
    rota: '/nr20',
    rotulo: 'Intermediário 16h',
    heroTexto:
      'Parte teórica do Curso Intermediário da NR-20 para frentistas, trabalhadores de postos de combustíveis, manutenção e inspeção: inflamáveis, fontes de ignição, combate a incêndio, emergências, APR e Permissão para Trabalho. 16 horas, modalidade EAD, com certificado emitido por Engenheiro responsável técnico.',
    conteudo: [
      'Inflamáveis: características, propriedades, perigos e riscos (2,5h)',
      'Controles coletivo e individual para trabalhos com inflamáveis (1,5h)',
      'Fontes de ignição e seu controle (1,5h)',
      'Proteção contra incêndio com inflamáveis (2,5h)',
      'Procedimentos em situações de emergência com inflamáveis (2h)',
      'Estudo da NR-20 (3h)',
      'Análise Preliminar de Perigos/Riscos: conceitos e exercícios práticos (1,5h)',
      'Permissão para Trabalho com Inflamáveis (1,5h)',
    ],
    conteudoNota: 'Conteúdo programático teórico do Curso Intermediário (NR-20, Anexo I)',
    modulos: M_INTER,
    banco: 30,
    paraQuem: [
      'Frentistas, gerentes e trocadores de óleo de postos de combustíveis',
      'Profissionais de manutenção e inspeção em instalações com inflamáveis',
      'Trabalhadores de bases de distribuição, transportadoras e centrais de GLP',
      'Técnicos de segurança do trabalho, brigadistas e membros da CIPA',
      'Quem precisa da complementação do Básico para o Intermediário',
    ],
    escopo: [
      'O curso cobre todo o conteúdo programático teórico do Curso Intermediário previsto no Anexo I da NR-20 (Portaria SEPRT nº 1.360/2019), com 16 horas — a maior carga exigida para o Intermediário, válida para instalações das Classes I, II e III.',
      PRATICA,
      'As informações próprias de cada instalação — análise de riscos, procedimentos operacionais e plano de resposta a emergências — devem ser complementadas pela empresa. Não substitui os cursos Avançado I, Avançado II e Específico da NR-20.',
    ],
    cardItens: ['Acesso imediato', '6 módulos + apostilas em PDF', 'Exercícios por módulo + prova final', 'Certificado PDF automático', 'Suporte por e-mail'],
  },
  {
    rota: '/nr20/atualizacao',
    rotulo: 'Atualização 4h',
    heroTexto:
      'Curso de atualização (reciclagem) da NR-20 para quem já concluiu o Básico ou o Intermediário: revisão de inflamáveis, ignição, combate a incêndio, emergências, APR, Permissão para Trabalho e lições de acidentes. 4 horas, modalidade EAD, com certificado emitido por Engenheiro responsável técnico.',
    conteudo: [
      'Revisão: inflamáveis, fontes de ignição, combate a incêndio e emergências (2h)',
      'NR-20 em dia: responsabilidades, gestão de mudanças, APR, Permissão para Trabalho e lições de acidentes (2h)',
    ],
    conteudoNota: 'Curso de atualização de 4 horas (NR-20, Anexo I, Tabela 2)',
    modulos: [
      { titulo: 'Revisão: Inflamáveis, Fontes de Ignição, Incêndio e Emergências', desc: 'Prazos e antecipação da atualização, conceitos essenciais, erros frequentes com ignição e revisão de combate a incêndio e de resposta a emergências.' },
      { titulo: 'NR-20 em Dia: Responsabilidades, APR, Permissão para Trabalho e Lições de Acidentes', desc: 'Exigências centrais da NR-20, gestão de mudanças, revisão de APR e PT e os padrões que se repetem nos acidentes com inflamáveis.' },
    ],
    banco: 15,
    paraQuem: [
      'Quem fez o Básico há quase 3 anos',
      'Frentistas e equipes de postos (Intermediário Classe I) a cada 3 anos',
      'Intermediário nas Classes II e III a cada 2 anos',
      'Quem precisa antecipar a atualização após mudança na instalação ou acidente',
    ],
    escopo: [
      'A Tabela 2 do Anexo I da NR-20 exige atualização de 4 horas: trienal para o Básico, trienal para o Intermediário na Classe I e bienal para o Intermediário nas Classes II e III. Atualização de Avançado I e II não é coberta por este curso.',
      'Pelo item 20.12.9, o conteúdo da atualização é estabelecido pelo empregador. Este curso oferece a revisão teórica completa; a empresa pode complementá-lo com as mudanças da instalação, os acidentes e quase acidentes ocorridos e treinamentos práticos.',
    ],
    cardItens: ['Acesso imediato', '2 módulos + apostilas em PDF', 'Exercícios por módulo + prova final', 'Certificado PDF automático', 'Suporte por e-mail'],
  },
]

const TABELA = [
  { atividade: 'Entra na área sem contato direto com o processo', c1: 'Iniciação 3h', c2: 'Iniciação 3h', c3: 'Iniciação 3h' },
  { atividade: 'Atividade específica, pontual e de curta duração', c1: 'Básico 4h', c2: 'Básico 6h', c3: 'Básico 8h' },
  { atividade: 'Manutenção e inspeção', c1: 'Intermediário 12h', c2: 'Intermediário 14h', c3: 'Intermediário 16h' },
  { atividade: 'Operação e atendimento a emergências', c1: 'Intermediário 12h', c2: 'Avançado I 20h', c3: 'Avançado II 32h' },
]

function SeletorNivel({ atual }: { atual: string }) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {NIVEIS.map(n => (
        <Link
          key={n.rota}
          href={n.rota}
          className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
            n.rota === atual ? 'bg-white text-brand-dark border-white' : 'border-white/30 text-white/80 hover:border-white hover:text-white'
          }`}
        >
          {n.rotulo}
        </Link>
      ))}
    </div>
  )
}

export async function LandingNR20({ rota }: { rota: string }) {
  const CURSO = getCurso(rota)
  const nivel = NIVEIS.find(n => n.rota === rota)
  if (!nivel) throw new Error(`Nivel NR-20 nao configurado: ${rota}`)
  const PRECO = precoDe(await getPrecos(), CURSO.slugBanco, CURSO.preco)
  const curso = {
    slug: CURSO.slugBanco as string,
    titulo: CURSO.nome,
    nr: CURSO.nr,
    carga_horaria: CURSO.cargaHoraria,
    preco: PRECO,
  }
  const card = <CardCompra curso={curso} rotulo={`Curso NR-20 ${nivel.rotulo}`} itens={nivel.cardItens} />

  return (
    <>
      <JsonLd data={aplicarPrecoFixo(schemaLandingCurso(CURSO.rota), PRECO)} />
      <Header />
      <main>
        <Breadcrumb
          itens={[
            { nome: 'Início', href: '/' },
            { nome: 'Cursos', href: '/cursos' },
            ...(rota === '/nr20' ? [] : [{ nome: 'NR-20', href: '/nr20' }]),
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
              <SeletorNivel atual={rota} />
              <p className="text-gray-300 mb-6">{nivel.heroTexto}</p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-300 mb-8">
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-brand-red" /> {CURSO.cargaHoras} horas</span>
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-brand-red" /> CREA 254516/MG</span>
                <span className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-brand-red" /> Acesso imediato</span>
              </div>
              <div className="md:hidden">{card}</div>
            </div>
            <div className="hidden md:block">{card}</div>
          </div>
        </section>

        {/* ── O QUE VOCÊ VAI APRENDER ── */}
        <section className="py-16 px-4 bg-brand-light">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-2 text-center">O que você vai aprender</h2>
            <p className="text-center text-sm text-gray-500 mb-8">{nivel.conteudoNota}</p>
            <div className="grid md:grid-cols-2 gap-4">
              {nivel.conteudo.map(item => (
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
            <h2 className="font-display text-2xl font-bold text-brand-dark mb-8 text-center">Estrutura do curso</h2>
            <div className="space-y-4">
              {nivel.modulos.map((m, i) => (
                <div key={m.titulo} className="card flex items-start gap-4">
                  <div className="w-10 h-10 bg-brand-red rounded-xl flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-brand-red font-semibold mb-0.5">Módulo {i + 1}</p>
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
                    Questões sorteadas de um banco de {nivel.banco}, cobrindo todos os módulos. Nota mínima: 70% (7 acertos).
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
              Pela NR-20 (item 20.12 e Tabela 1 do Anexo I), o curso depende da classe da instalação e da sua atividade.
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
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" /> <span><Link href="/nr20/iniciacao" className="text-brand-red underline">Iniciação 3h</Link>, <Link href="/nr20/basico" className="text-brand-red underline">Básico 8h</Link> e <Link href="/nr20" className="text-brand-red underline">Intermediário 16h</Link> têm a maior carga de cada nível e valem para qualquer classe.</span></li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" /> Frentistas e operadores de postos de combustíveis (Classe I, operação) fazem o Intermediário.</li>
              <li className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" /> <span>Já fez o Básico ou o Intermediário? A <Link href="/nr20/atualizacao" className="text-brand-red underline">atualização de 4h</Link> é a cada 3 anos (2 anos no Intermediário das Classes II e III).</span></li>
              <li className="flex gap-2"><AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> Operação nas Classes II e III exige os cursos Avançado I ou II, que não são oferecidos aqui.</li>
            </ul>
          </div>
        </section>

        {/* ── PARA QUEM É ── */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10 items-start">
            <div>
              <h2 className="font-display text-2xl font-bold text-brand-dark mb-6">Para quem é este curso?</h2>
              <ul className="space-y-3">
                {nivel.paraQuem.map(item => (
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
              {nivel.escopo.map(p => <p key={p}>{p}</p>)}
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

function CardCompra({ curso, rotulo, itens }: { curso: any; rotulo: string; itens: string[] }) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 text-brand-dark">
      <div className="text-center mb-6">
        <p className="text-gray-500 text-sm mb-1">{rotulo}</p>
        <p className="font-display text-4xl font-bold text-brand-dark">R$ {brl(curso.preco)}</p>
        <p className="text-gray-400 text-sm mt-1">ou em até 3x no cartão</p>
      </div>
      <ul className="space-y-2 mb-6">
        {itens.map(item => (
          <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" /> {item}
          </li>
        ))}
      </ul>
      <BotaoComprar curso={curso} className="btn-primary w-full justify-center text-base py-3.5" />
      <p className="text-center text-xs text-gray-400 mt-3">Pix · Boleto · Cartão de crédito</p>
    </div>
  )
}
