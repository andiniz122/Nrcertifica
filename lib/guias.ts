/**
 * Guias de SEO (/guias/[slug]).
 *
 * Cada guia responde uma busca real e leva ao curso correspondente.
 * Regras:
 * - Prazo e situacoes de reciclagem NUNCA sao escritos aqui: use o bloco
 *   { t: 'reciclagem' }, que le de `reciclagem` em lib/seo.ts (texto validado).
 * - Qualquer citacao de item normativo precisa de validacao do responsavel
 *   tecnico antes de publicar. Os itens citados estao listados em `revisar`.
 * - `atualizadoEm` em AAAA-MM-DD; mude quando o conteudo mudar.
 */

export type Bloco =
  | { t: 'p'; texto: string }
  | { t: 'lista'; itens: string[] }
  | { t: 'aviso'; texto: string }
  | { t: 'reciclagem'; rota?: string }

export type Secao = { titulo: string; blocos: Bloco[] }

export type Guia = {
  slug: string
  /** rota do curso em lib/seo.ts para onde o guia leva */
  rotaCurso: string
  titulo: string
  tituloCurto: string
  tituloSeo: string
  descricao: string
  resumo: string
  keywords: string[]
  publicadoEm: string
  atualizadoEm: string
  secoes: Secao[]
  /** Afirmacoes tecnicas/normativas que o responsavel tecnico deve conferir (nao aparece no site). */
  revisar: string[]
}

const HOJE = '2026-12-03'

export const GUIAS: Guia[] = [
  // ─────────────────────────────── NR-10 ───────────────────────────────
  {
    slug: 'nr-10-quem-precisa',
    rotaCurso: '/nr10',
    titulo: 'NR-10: quem precisa fazer o curso, validade e como tirar o certificado',
    tituloCurto: 'NR-10: quem precisa',
    tituloSeo: 'NR-10: Quem Precisa Fazer o Curso, Validade e Reciclagem',
    descricao:
      'Entenda quem é obrigado a fazer o treinamento NR-10, a diferença entre profissional qualificado, habilitado, capacitado e autorizado, e de quanto em quanto tempo fazer a reciclagem.',
    resumo:
      'A NR-10 trata da segurança em instalações e serviços em eletricidade. Veja quem precisa do treinamento, o que ele cobre e quando renovar.',
    keywords: ['quem precisa fazer nr 10', 'nr 10 validade', 'nr 10 obrigatório', 'nr 10 profissional autorizado', 'curso nr 10'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'O que é a NR-10',
        blocos: [
          {
            t: 'p',
            texto:
              'A NR-10 é a Norma Regulamentadora que estabelece as medidas de controle e os sistemas preventivos para garantir a segurança e a saúde de quem trabalha, direta ou indiretamente, com instalações elétricas e serviços com eletricidade. Ela vale para as fases de geração, transmissão, distribuição e consumo, incluindo projeto, construção, montagem, operação e manutenção.',
          },
        ],
      },
      {
        titulo: 'Quem precisa fazer o treinamento NR-10',
        blocos: [
          {
            t: 'p',
            texto:
              'Precisa do treinamento todo trabalhador que intervém em instalações elétricas, energizadas ou não, ou que trabalha nas proximidades delas. Na prática, isso inclui:',
          },
          {
            t: 'lista',
            itens: [
              'Eletricistas de manutenção predial, industrial e residencial.',
              'Técnicos e engenheiros que executam ou supervisionam serviços em instalações elétricas.',
              'Profissionais de manutenção que operam painéis, quadros e equipamentos elétricos.',
              'Quem trabalha perto de instalações elétricas, mesmo sem mexer nelas diretamente.',
            ],
          },
          {
            t: 'p',
            texto:
              'Para atuar, o trabalhador precisa ser **autorizado** pela empresa. A norma separa quatro situações: o profissional **qualificado** (com curso específico na área elétrica reconhecido pelo sistema oficial de ensino), o **habilitado** (qualificado e com registro no conselho de classe), o **capacitado** (treinado sob orientação e responsabilidade de um profissional habilitado e autorizado) e o **autorizado** (qualificado ou capacitado, ou habilitado, com anuência formal da empresa).',
          },
          {
            t: 'aviso',
            texto:
              'O curso NR-10 não substitui a formação técnica em elétrica. Ele é o treinamento de segurança exigido de quem já atua com eletricidade ou vai atuar.',
          },
        ],
      },
      {
        titulo: 'O que o curso NR-10 Básico cobre',
        blocos: [
          {
            t: 'p',
            texto: 'O curso básico tem carga horária de 40 horas. Na NR Certifica, ele é dividido em quatro módulos:',
          },
          {
            t: 'lista',
            itens: [
              'Legislação, riscos elétricos e efeitos da corrente no corpo humano.',
              'Medidas de controle, aterramento e proteções coletivas.',
              'EPI, desenergização e trabalho em instalações energizadas.',
              'Primeiros socorros, prevenção e combate a incêndio e responsabilidades.',
            ],
          },
          {
            t: 'p',
            texto:
              'Quem vai trabalhar no Sistema Elétrico de Potência (geração, transmissão e distribuição) precisa também do curso complementar. Veja a [diferença entre NR-10 e NR-10 SEP](/guias/diferenca-nr-10-e-nr-10-sep).',
          },
        ],
      },
      {
        titulo: 'Validade e reciclagem da NR-10',
        blocos: [{ t: 'reciclagem' }],
      },
      {
        titulo: 'Como tirar o certificado NR-10 online',
        blocos: [
          {
            t: 'p',
            texto:
              'No [curso NR-10 online](/nr10) você estuda no seu ritmo, faz a prova final e, se aprovado, recebe o certificado em PDF na hora, com código de validação que qualquer empresa pode conferir em [nrcertifica.com.br/validar](/validar). Empresas podem [matricular a equipe em lote](/empresas).',
          },
        ],
      },
    ],
    revisar: [
      'Definição de escopo da NR-10 (item 10.1.1/10.1.2): todas as fases, inclusive consumo.',
      'Definições de qualificado, habilitado, capacitado e autorizado (itens 10.8.1 a 10.8.4).',
      'ATENÇÃO: nova redação da NR-10 (Portaria MTE 737/2026) entra em vigor em 01/06/2027, segundo o Guia Trabalhista. Vale revisar este guia e o curso antes dessa data.',
      'ATENÇÃO lib/seo.ts: reciclagem NR-10 cita item 10.8.8; a reciclagem bienal está no 10.8.8.2.',
      'Carga horária de 40h do curso básico (Anexo III).',
      'Frase "precisa do treinamento todo trabalhador que intervém... ou trabalha nas proximidades".',
    ],
  },

  // ────────────────────── Emissão de certificado NR ──────────────────────
  {
    slug: 'certificado-nr-10-eletricista-quem-pode-emitir',
    rotaCurso: '/nr10',
    titulo: 'Certificado NR-10 para eletricista: quem pode emitir e o que ele precisa ter',
    tituloCurto: 'Quem emite o certificado NR',
    tituloSeo: 'Empresa que Emite Certificado NR-10 para Eletricista: Como Funciona',
    descricao:
      'Quem pode emitir o certificado NR-10 do eletricista, o que a NR-01 exige que conste nele, se o curso online vale e como a empresa confere a autenticidade.',
    resumo:
      'Procurando uma empresa que emita o certificado NR para eletricista? Veja quem pode emitir, o que o certificado precisa ter para ser aceito e como conferir se ele é verdadeiro.',
    keywords: [
      'empresa que emite certificado nr',
      'emissão de nr para eletricista',
      'certificado nr 10 eletricista',
      'certificado nr online',
      'quem pode emitir certificado nr 10',
    ],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'Quem pode emitir o certificado NR',
        blocos: [
          {
            t: 'p',
            texto:
              'Pela NR-01, quem deve promover a capacitação e o treinamento dos trabalhadores é o **empregador**. Ele pode dar o treinamento com equipe própria ou contratar uma empresa de treinamento. Em qualquer caso, o certificado é emitido depois que o trabalhador **conclui o treinamento** e, no caso da NR Certifica, é **aprovado na prova final**.',
          },
          {
            t: 'aviso',
            texto:
              'Desconfie de quem oferece "emissão de NR" sem curso e sem prova. Um certificado sem o treinamento por trás não protege o trabalhador nem a empresa em uma fiscalização ou acidente.',
          },
        ],
      },
      {
        titulo: 'O que o certificado precisa ter',
        blocos: [
          { t: 'p', texto: 'A NR-01 lista o que deve constar no certificado de capacitação:' },
          {
            t: 'lista',
            itens: [
              'Nome e assinatura do trabalhador.',
              'Conteúdo programático.',
              'Carga horária (no NR-10 Básico, mínimo de 40 horas).',
              'Data e local de realização do treinamento.',
              'Nome e qualificação dos instrutores.',
              'Assinatura do responsável técnico do treinamento.',
            ],
          },
          { t: 'p', texto: 'O certificado deve ser entregue ao trabalhador, e a empresa deve arquivar uma cópia.' },
        ],
      },
      {
        titulo: 'Curso NR online vale?',
        blocos: [
          {
            t: 'p',
            texto:
              'Sim. A NR-01 permite treinamentos na modalidade **a distância ou semipresencial**, desde que atendidos os requisitos do seu Anexo II, como projeto pedagógico com responsável técnico, avaliação e ambiente virtual de aprendizagem. O conteúdo prático só pode ser a distância quando a NR específica prevê isso.',
          },
        ],
      },
      {
        titulo: 'Trocou de empresa: o certificado continua valendo?',
        blocos: [
          {
            t: 'p',
            texto:
              'A nova empresa pode **avaliar** os treinamentos que o trabalhador já fez e **convalidá-los ou complementá-los**, considerando as atividades, o conteúdo e a carga horária cumpridos, e se o treinamento está dentro do prazo da NR. A decisão é da nova empresa, que continua responsável por emitir a certificação.',
          },
          { t: 'reciclagem' },
        ],
      },
      {
        titulo: 'Como conferir se um certificado é verdadeiro',
        blocos: [
          {
            t: 'p',
            texto:
              'Todo certificado da NR Certifica tem um código único. Qualquer empresa pode conferir em [nrcertifica.com.br/validar](/validar) o nome do aluno, o curso, a carga horária e a data. Os certificados saem sob responsabilidade técnica do engenheiro Anderson Bicalho Diniz (CREA 254516/MG).',
          },
          {
            t: 'p',
            texto:
              'Para o eletricista, o caminho é o [curso NR-10 online](/nr10): 40 horas, prova final e certificado em PDF na hora da aprovação. Quem atua no sistema elétrico de potência precisa também do [NR-10 SEP](/nr10sep). Empresas podem [matricular a equipe em lote](/empresas).',
          },
        ],
      },
    ],
    revisar: [
      'NR-01 1.7.1: empregador promove a capacitação.',
      'NR-01 1.7.1.1: campos do certificado (nome e assinatura do trabalhador, conteúdo, carga horária, data, local, instrutores, assinatura do responsável técnico). Confirmar se o certificado da NR Certifica traz todos, em especial local, instrutores e assinatura do trabalhador.',
      'NR-01 1.7.5: certificado disponibilizado ao trabalhador e cópia arquivada.',
      'NR-01 1.7.11 e 1.7.11.1: EAD/semipresencial conforme Anexo II; prático a distância só se a NR específica prevê. Requisitos do Anexo II citados vieram de resumo, não do texto literal.',
      'NR-01 1.7.9 / 1.7.10: aproveitamento entre organizações (convalidar ou complementar).',
      'Conferir o que /validar mostra de fato (nome, curso, carga horária, data).',
      'Numeração dos itens da NR-01 inferida de fonte secundária (Guia Trabalhista); conferir no texto oficial.',
    ],
  },

  // ───────────────────────────── NR-10 SEP ─────────────────────────────
  {
    slug: 'diferenca-nr-10-e-nr-10-sep',
    rotaCurso: '/nr10sep',
    titulo: 'Diferença entre NR-10 Básico e NR-10 SEP: qual curso você precisa',
    tituloCurto: 'NR-10 x NR-10 SEP',
    tituloSeo: 'Diferença entre NR-10 e NR-10 SEP: Qual Curso Fazer',
    descricao:
      'NR-10 Básico ou NR-10 SEP? Entenda o que é o Sistema Elétrico de Potência, quem precisa do curso complementar e por que o SEP exige o básico antes.',
    resumo:
      'O NR-10 SEP é o curso complementar para quem trabalha em geração, transmissão e distribuição de energia. Veja quando ele é exigido e como fica a sequência de cursos.',
    keywords: ['diferença nr 10 e nr 10 sep', 'nr 10 sep o que é', 'quem precisa de nr 10 sep', 'curso sep', 'nr 10 complementar'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'O que é o SEP',
        blocos: [
          {
            t: 'p',
            texto:
              'SEP é o **Sistema Elétrico de Potência**: o conjunto das instalações e equipamentos destinados à geração, transmissão e distribuição de energia elétrica, até a medição. É o ambiente das usinas, subestações e redes das concessionárias, onde as tensões e as energias envolvidas são muito maiores do que em uma instalação predial.',
          },
        ],
      },
      {
        titulo: 'NR-10 Básico x NR-10 SEP',
        blocos: [
          {
            t: 'lista',
            itens: [
              '**NR-10 Básico (40h):** obrigatório para quem trabalha com instalações elétricas em geral, como manutenção predial e industrial.',
              '**NR-10 SEP (40h):** curso complementar, exigido de quem atua no Sistema Elétrico de Potência ou nas proximidades dele.',
              'O SEP **não substitui** o básico. Quem vai trabalhar no SEP precisa ter feito o básico com aproveitamento antes.',
            ],
          },
          {
            t: 'p',
            texto:
              'Na prática: o eletricista de uma fábrica ou de um condomínio precisa do [NR-10 Básico](/nr10). O eletricista de linha viva, o operador de subestação e as equipes de construção e manutenção de redes de distribuição precisam do básico **e** do [NR-10 SEP](/nr10sep).',
          },
        ],
      },
      {
        titulo: 'O que o curso NR-10 SEP cobre',
        blocos: [
          {
            t: 'lista',
            itens: [
              'Fundamentos e terminologia dos sistemas elétricos de potência.',
              'Proteções, manobras e equipamentos em SEP.',
              'Linhas de transmissão e distribuição: trabalho em altura e em proximidade.',
              'Gestão de riscos, procedimentos operacionais e responsabilidades.',
            ],
          },
        ],
      },
      {
        titulo: 'Reciclagem do NR-10 SEP',
        blocos: [{ t: 'reciclagem' }],
      },
    ],
    revisar: [
      'Definição de SEP (glossário da NR-10): geração, transmissão e distribuição "até a medição, inclusive".',
      'Curso complementar SEP com 40h e pré-requisito do curso básico com aproveitamento (Anexo III).',
      'Exemplos de funções que precisam do SEP (linha viva, subestação, redes de distribuição).',
    ],
  },

  // ─────────────────────────────── NR-35 ───────────────────────────────
  {
    slug: 'nr-35-trabalho-em-altura-quem-precisa',
    rotaCurso: '/nr35',
    titulo: 'NR-35: o que é trabalho em altura, quem precisa do curso e validade',
    tituloCurto: 'NR-35: quem precisa',
    tituloSeo: 'NR-35 Trabalho em Altura: Quem Precisa do Curso e Validade',
    descricao:
      'A partir de que altura vale a NR-35, quem precisa do treinamento, o que ele cobre, carga horária e de quanto em quanto tempo fazer a reciclagem.',
    resumo:
      'A NR-35 é a norma de trabalho em altura e uma das mais procuradas no Brasil. Veja quando ela se aplica, quem precisa do treinamento e quando renovar.',
    keywords: ['nr 35 o que é', 'nr 35 a partir de quantos metros', 'quem precisa de nr 35', 'nr 35 validade', 'curso nr 35'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'O que é trabalho em altura',
        blocos: [
          {
            t: 'p',
            texto:
              'Pela NR-35, é considerado trabalho em altura **toda atividade executada acima de 2,0 m (dois metros) do nível inferior, onde haja risco de queda**. Não importa a profissão: se a atividade se encaixa nessa definição, a norma se aplica.',
          },
        ],
      },
      {
        titulo: 'Quem precisa do treinamento NR-35',
        blocos: [
          { t: 'p', texto: 'Precisa do treinamento todo trabalhador que vai executar atividades em altura. Exemplos comuns:' },
          {
            t: 'lista',
            itens: [
              'Pedreiros, serventes, carpinteiros e armadores em obras.',
              'Eletricistas que trabalham em postes, escadas, telhados e estruturas elevadas.',
              'Técnicos de manutenção de telhados, fachadas, ar-condicionado e antenas.',
              'Pintores, instaladores de fachada e montadores de andaime.',
            ],
          },
          {
            t: 'p',
            texto:
              'Além do treinamento, o trabalhador só é considerado **autorizado** quando, já capacitado, tem o estado de saúde avaliado e é considerado apto para trabalho em altura.',
          },
        ],
      },
      {
        titulo: 'Carga horária e conteúdo do curso',
        blocos: [
          {
            t: 'p',
            texto:
              'O treinamento inicial tem carga horária mínima de **8 horas** e cobre normas e regulamentos, análise de risco, riscos potenciais e medidas de prevenção, sistemas e equipamentos de proteção coletiva e individual, acidentes típicos, e condutas em situações de emergência, incluindo noções de resgate e primeiros socorros.',
          },
          {
            t: 'aviso',
            texto:
              'Pela NR-35, o trabalhador capacitado é aquele aprovado em treinamento teórico e prático. O curso online cobre a parte teórica; a parte prática e a autorização ficam com a empresa.',
          },
        ],
      },
      {
        titulo: 'Validade e reciclagem da NR-35',
        blocos: [{ t: 'reciclagem' }],
      },
      {
        titulo: 'Como fazer o curso NR-35 online',
        blocos: [
          {
            t: 'p',
            texto:
              'O [curso NR-35 online](/nr35) tem 8 horas, prova final e certificado em PDF liberado na hora da aprovação. Para equipes, veja os [planos para empresas](/empresas).',
          },
        ],
      },
    ],
    revisar: [
      'Definição de trabalho em altura: acima de 2,0 m do nível inferior com risco de queda (redação 2022, item 35.2.1).',
      'Treinamento inicial mínimo de 8h e conteúdo (item 35.4.2.1); periódico a cada 2 anos com 8h (35.4.2.2).',
      'Capacitado = aprovado em treinamento teórico e prático; autorizado = capacitado + saúde avaliada (35.4.1.1 / 35.4.2).',
      'ATENÇÃO lib/seo.ts: a reciclagem NR-35 cita item 35.3.3 (numeração antiga). Na redação 2022 (Portaria MTP 4.218) o periódico é 35.4.2.2, e as situações listadas (mudança de empresa etc.) não aparecem mais no texto atual. Atualizar no seo.ts.',
    ],
  },

  // ─────────────────────────────── NR-18 ───────────────────────────────
  {
    slug: 'nr-18-o-que-e-quem-precisa',
    rotaCurso: '/nr18',
    titulo: 'NR-18: o que é, quem precisa do treinamento e o que ele cobre',
    tituloCurto: 'NR-18: o que é',
    tituloSeo: 'NR-18: O Que É, Quem Precisa do Treinamento e Reciclagem',
    descricao:
      'O que a NR-18 exige na construção civil, quem precisa do treinamento, o que ele cobre e quando é preciso fazer de novo.',
    resumo:
      'A NR-18 é a norma de segurança e saúde no trabalho na indústria da construção. Veja quem precisa do treinamento e o que ele aborda.',
    keywords: ['nr 18 o que é', 'nr 18 construção civil', 'treinamento nr 18', 'nr 18 quem precisa', 'curso nr 18'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'O que é a NR-18',
        blocos: [
          {
            t: 'p',
            texto:
              'A NR-18 estabelece as diretrizes de segurança e saúde no trabalho na **indústria da construção**: obras de construção, demolição, reforma e manutenção. Ela organiza o canteiro de obras, define as áreas de vivência e trata dos riscos típicos da obra, como queda, soterramento, choque elétrico e movimentação de cargas.',
          },
        ],
      },
      {
        titulo: 'Quem precisa do treinamento NR-18',
        blocos: [
          {
            t: 'p',
            texto:
              'Os trabalhadores da construção devem receber treinamento sobre os riscos e as medidas de prevenção do canteiro antes de começar as atividades. Isso vale para pedreiros, serventes, carpinteiros, armadores, eletricistas de obra, encarregados e demais funções que atuam na obra.',
          },
        ],
      },
      {
        titulo: 'O que o curso NR-18 cobre',
        blocos: [
          {
            t: 'lista',
            itens: [
              'Legislação, PGR do canteiro, responsabilidades e capacitação.',
              'Canteiro de obras: áreas de vivência, organização, instalações elétricas provisórias e prevenção de incêndio.',
              'Etapas da obra, máquinas, ferramentas e movimentação de cargas.',
              'Proteção contra quedas, andaimes, EPI, saúde e emergências.',
            ],
          },
          {
            t: 'aviso',
            texto:
              'Atividades específicas na obra têm normas próprias. Quem trabalha acima de 2 m precisa também da [NR-35](/guias/nr-35-trabalho-em-altura-quem-precisa), e quem mexe com instalações elétricas, da [NR-10](/guias/nr-10-quem-precisa).',
          },
        ],
      },
      {
        titulo: 'Periodicidade do treinamento NR-18',
        blocos: [{ t: 'reciclagem' }],
      },
    ],
    revisar: [
      'Escopo da NR-18: construção, demolição, reforma e manutenção (item 18.1/18.2).',
      'Treinamento antes do início das atividades (item 18.14) e quais funções citar.',
      'NÃO CONFIRMADO: não consegui ler o item 18.14 nem o Anexo I da NR-18 em fonte aberta. Periodicidade e situações vêm de lib/seo.ts; confirmar com o texto vigente.',
    ],
  },

  // ─────────────────────────────── NR-20 ───────────────────────────────
  {
    slug: 'nr-20-qual-curso-fazer',
    rotaCurso: '/nr20',
    titulo: 'NR-20: qual curso fazer (Iniciação, Básico, Intermediário ou Avançado) e de quanto em quanto tempo renovar',
    tituloCurto: 'NR-20: qual curso fazer',
    tituloSeo: 'NR-20: Qual Curso Fazer, Classes I, II e III e Atualização',
    publicadoEm: '2026-12-17',
    atualizadoEm: '2026-12-22',
    descricao:
      'Entenda como a NR-20 define o curso de cada trabalhador pela classe da instalação e pela atividade, qual curso o frentista precisa e de quanto em quanto tempo fazer a atualização.',
    resumo:
      'A NR-20 trata do trabalho com inflamáveis e combustíveis. O curso exigido depende da classe da instalação e do que o trabalhador faz. Veja a tabela e o prazo de atualização.',
    keywords: ['qual curso nr 20 fazer', 'nr 20 frentista', 'nr 20 classe 1', 'nr 20 intermediário', 'nr 20 validade', 'curso nr 20'],
    secoes: [
      {
        titulo: 'O que é a NR-20',
        blocos: [
          {
            t: 'p',
            texto:
              'A NR-20 é a norma de **segurança e saúde no trabalho com inflamáveis e combustíveis**. Ela vale para a extração, produção, armazenamento, transferência, manuseio e manipulação desses produtos: postos de combustíveis, bases de distribuição, engarrafadoras de GLP, refinarias, usinas de etanol e indústrias que armazenam inflamáveis.',
          },
        ],
      },
      {
        titulo: 'As classes de instalação',
        blocos: [
          {
            t: 'lista',
            itens: [
              '**Classe I:** postos de serviço e distribuição canalizada de gás até 18 kgf/cm², ou armazenamento acima de 10 m³ até 5.000 m³ de líquidos (gases: acima de 2 t até 60 t).',
              '**Classe II:** engarrafadoras de gases inflamáveis, transporte dutoviário, ou armazenamento acima de 5.000 m³ até 50.000 m³ de líquidos (gases: acima de 60 t até 600 t).',
              '**Classe III:** refinarias, processamento de gás natural, petroquímicas e usinas de etanol, ou armazenamento acima de 50.000 m³ de líquidos (gases: acima de 600 t).',
            ],
          },
        ],
      },
      {
        titulo: 'Qual curso cada trabalhador precisa',
        blocos: [
          {
            t: 'lista',
            itens: [
              '**Atividade específica, pontual e de curta duração:** Básico (4h na Classe I, 6h na II, 8h na III).',
              '**Manutenção e inspeção:** Intermediário (12h na Classe I, 14h na II, 16h na III).',
              '**Operação e atendimento a emergências:** Intermediário 12h na Classe I, Avançado I 20h na Classe II e Avançado II 32h na Classe III.',
              '**Segurança e saúde no trabalho (SESMT):** Específico (14h na Classe II, 16h na III).',
              '**Entra na área sem contato direto com o processo:** Iniciação (3h).',
            ],
          },
          {
            t: 'p',
            texto:
              'O **frentista** de posto opera a instalação (Classe I), por isso precisa do **[Intermediário](/nr20)**. O curso de 16h atende qualquer classe para manutenção e inspeção e já inclui todo o conteúdo do Básico. Também há o [Básico de 8h](/nr20/basico), a [Iniciação de 3h](/nr20/iniciacao) e a [atualização de 4h](/nr20/atualizacao).',
          },
          {
            t: 'aviso',
            texto:
              'Os cursos Básico, Intermediário e Avançados têm uma **parte prática** sobre os sistemas de combate a incêndio da instalação. Ela é presencial e fica a cargo do empregador; o curso online cobre a parte teórica.',
          },
        ],
      },
      {
        titulo: 'De quanto em quanto tempo renovar',
        blocos: [{ t: 'reciclagem' }],
      },
    ],
    revisar: [
      'Classes I, II e III (item 20.4 e Tabela 1 do Anexo I) e regra de que a atividade prevalece, conferidas na redação da Portaria SEPRT 1.360/2019 (gov.br).',
      'Tabela de cursos por classe e atividade e cargas horárias (Anexo I, Tabela 1).',
      'Afirmação de que o frentista (operação, Classe I) precisa do Intermediário 12h.',
      'Critério do curso de Iniciação: item 20.12.5 (entra na área sem contato direto com o processo); 20.12.4 para quem só recebe informações. Conferido no texto do gov.br em 2026-12-22.',
      'Parte prática presencial: NR-01 1.7.9.1 permite prática a distância só se a NR específica prever; a NR-20 não prevê.',
    ],
  },

  // ─────────────────────────────── NR-12 ───────────────────────────────
  {
    slug: 'nr-12-treinamento-maquinas',
    rotaCurso: '/nr12',
    titulo: 'NR-12: quem precisa de treinamento para operar máquinas e equipamentos',
    tituloCurto: 'NR-12: treinamento',
    tituloSeo: 'NR-12: Quem Precisa de Treinamento em Máquinas e Equipamentos',
    descricao:
      'Quem precisa da capacitação NR-12, quando ela deve acontecer, o que o curso cobre e em que situações refazer o treinamento.',
    resumo:
      'A NR-12 trata da segurança no trabalho em máquinas e equipamentos. Veja quem precisa ser capacitado e quando a capacitação deve ser refeita.',
    keywords: ['nr 12 o que é', 'treinamento nr 12', 'quem precisa de nr 12', 'nr 12 reciclagem', 'curso nr 12'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'O que é a NR-12',
        blocos: [
          {
            t: 'p',
            texto:
              'A NR-12 define as medidas de proteção para garantir a segurança e a saúde de quem trabalha com máquinas e equipamentos, em todas as fases: projeto, fabricação, importação, comercialização, instalação, operação, manutenção e desativação.',
          },
        ],
      },
      {
        titulo: 'Quem precisa da capacitação NR-12',
        blocos: [
          {
            t: 'p',
            texto:
              'A operação, a manutenção, a inspeção e as demais intervenções em máquinas e equipamentos devem ser feitas por trabalhadores habilitados, qualificados ou capacitados, **e autorizados** para isso. A capacitação deve acontecer **antes** de o trabalhador assumir a função, ser providenciada pela empresa, sem custo para ele e durante a jornada de trabalho.',
          },
          {
            t: 'lista',
            itens: [
              'Operadores de máquinas na indústria: prensas, injetoras, tornos, serras, dobradeiras e similares.',
              'Mecânicos e eletricistas de manutenção de máquinas.',
              'Encarregados e supervisores de produção.',
            ],
          },
        ],
      },
      {
        titulo: 'O que o curso NR-12 cobre',
        blocos: [
          {
            t: 'lista',
            itens: [
              'Fundamentos da NR-12 e avaliação de risco.',
              'Dispositivos de proteção, distâncias de segurança e paradas de emergência.',
              'Instalação, manutenção, modos de operação e procedimentos.',
              'EPI, capacitação, sinalização e responsabilidades legais.',
            ],
          },
          {
            t: 'aviso',
            texto:
              'A NR-12 deixa a carga horária mínima a cargo do empregador e diz que a capacitação vale para o empregador que a realizou. Por isso, o curso online funciona como a parte teórica do programa da empresa, que completa com a parte prática na máquina que o trabalhador vai operar.',
          },
        ],
      },
      {
        titulo: 'A NR-12 tem reciclagem?',
        blocos: [{ t: 'reciclagem' }],
      },
    ],
    revisar: [
      'Escopo da NR-12: todas as fases, de projeto a desativação (item 12.1.1).',
      'Intervenções por habilitados, qualificados ou capacitados, e autorizados (item 12.16.1).',
      'Capacitação antes da função, sem ônus, na jornada, carga horária definida pelo empregador (12.16.3).',
      'Capacitação vale para o empregador que a realizou (12.16.6) e reciclagem por modificações significativas (12.16.8).',
    ],
  },

  // ─────────────────────────────── NR-06 ───────────────────────────────
  {
    slug: 'nr-06-epi-deveres-empresa-trabalhador',
    rotaCurso: '/nr06',
    titulo: 'NR-06: deveres da empresa e do trabalhador com o EPI',
    tituloCurto: 'NR-06: deveres com o EPI',
    tituloSeo: 'NR-06 EPI: Deveres da Empresa e do Trabalhador, CA e Treinamento',
    descricao:
      'O que a NR-06 exige da empresa e do trabalhador sobre o EPI: fornecimento gratuito, Certificado de Aprovação, treinamento, uso, guarda e conservação.',
    resumo:
      'A NR-06 é a norma dos Equipamentos de Proteção Individual. Veja quem faz o quê, o que é o CA e por que o treinamento de EPI é obrigatório.',
    keywords: ['nr 06 o que é', 'nr 6 epi obrigações', 'responsabilidade do empregador epi', 'certificado de aprovação epi', 'curso nr 06'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'O que é EPI',
        blocos: [
          {
            t: 'p',
            texto:
              'EPI é todo dispositivo ou produto de uso individual usado pelo trabalhador para se proteger de riscos que podem ameaçar sua segurança e saúde no trabalho. Capacete, luvas, óculos, protetor auricular, calçado de segurança e cinto paraquedista são exemplos.',
          },
          {
            t: 'p',
            texto:
              'Todo EPI vendido no Brasil precisa ter o **CA (Certificado de Aprovação)**, emitido pelo órgão nacional de segurança e saúde no trabalho. Sem CA válido, o equipamento não serve para cumprir a norma.',
          },
        ],
      },
      {
        titulo: 'Deveres da empresa',
        blocos: [
          {
            t: 'lista',
            itens: [
              'Fornecer o EPI **gratuitamente**, adequado ao risco e em perfeito estado.',
              'Exigir o uso.',
              'Orientar e **treinar** o trabalhador sobre uso adequado, guarda e conservação.',
              'Substituir imediatamente o EPI danificado ou extraviado.',
              'Cuidar da higienização e da manutenção periódica, quando aplicável.',
              'Registrar o fornecimento ao trabalhador, em livro, ficha ou sistema eletrônico.',
            ],
          },
        ],
      },
      {
        titulo: 'Deveres do trabalhador',
        blocos: [
          {
            t: 'lista',
            itens: [
              'Usar o EPI apenas para a finalidade a que se destina.',
              'Responsabilizar-se pela limpeza, guarda e conservação.',
              'Comunicar à empresa qualquer alteração que torne o EPI impróprio para uso.',
              'Cumprir as determinações da empresa sobre o uso adequado.',
            ],
          },
        ],
      },
      {
        titulo: 'Treinamento de EPI: prazo e conteúdo',
        blocos: [
          { t: 'reciclagem' },
          {
            t: 'p',
            texto:
              'O [curso NR-06 online](/nr06), de 4 horas, cobre legislação, tipos de EPI e seleção por risco, uso correto, conservação, higienização e responsabilidades legais. É uma forma prática de cumprir e comprovar a orientação exigida pela norma.',
          },
        ],
      },
    ],
    revisar: [
      'Definição de EPI (item 6.3.1) e CA (glossário e 6.9).',
      'Deveres da organização (6.5.1): o texto cita registro do fornecimento; a menção a livro, ficha ou sistema eletrônico é paráfrase, confirmar.',
      'Deveres do trabalhador (6.6.1) e treinamento "quando as características do EPI requeiram" (6.7.2.1).',
    ],
  },

  // ─────────────────────────── Elétrica Predial ───────────────────────────
  {
    slug: 'como-ser-eletricista-residencial',
    rotaCurso: '/eletrica-predial',
    titulo: 'Como ser eletricista residencial: o que estudar e por onde começar',
    tituloCurto: 'Eletricista residencial',
    tituloSeo: 'Como Ser Eletricista Residencial: O Que Estudar e Por Onde Começar',
    descricao:
      'O caminho para trabalhar com instalações elétricas residenciais: fundamentos, NBR 5410, padrão da concessionária, dimensionamento, aterramento e segurança.',
    resumo:
      'Quer trabalhar com instalações elétricas em casas e prédios? Veja o que estudar, em que ordem, e o que separa um serviço bem feito de um improviso perigoso.',
    keywords: ['como ser eletricista', 'curso eletricista residencial', 'o que estudar para ser eletricista', 'nbr 5410 eletricista', 'curso de elétrica predial'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: '1. Fundamentos de eletricidade',
        blocos: [
          {
            t: 'p',
            texto:
              'Tudo começa por tensão, corrente, resistência e potência, Lei de Ohm, e a diferença entre sistemas monofásico, bifásico e trifásico. Sem essa base, não dá para entender por que um disjuntor desarma ou por que um fio esquenta.',
          },
        ],
      },
      {
        titulo: '2. NBR 5410 e projeto da instalação',
        blocos: [
          {
            t: 'p',
            texto:
              'A **NBR 5410** é a norma brasileira das instalações elétricas de baixa tensão. Ela define a previsão de cargas, a quantidade mínima de tomadas e pontos de iluminação, a divisão de circuitos e os circuitos exclusivos para chuveiro, forno e ar-condicionado.',
          },
        ],
      },
      {
        titulo: '3. Dimensionamento de condutores e proteções',
        blocos: [
          {
            t: 'p',
            texto:
              'Escolher a bitola do fio e o disjuntor certo é o que evita aquecimento e incêndio. Isso envolve capacidade de condução de corrente, queda de tensão e a coordenação entre o condutor e o dispositivo de proteção, além do uso de **DR (dispositivo diferencial residual)** para proteger as pessoas contra choque.',
          },
        ],
      },
      {
        titulo: '4. Aterramento e padrão da concessionária',
        blocos: [
          {
            t: 'p',
            texto:
              'O eletricista precisa entender os esquemas de aterramento, a equipotencialização e como funciona a entrada de energia: ramal, caixa de medição e disjuntor geral, seguindo o padrão da concessionária local.',
          },
        ],
      },
      {
        titulo: '5. Segurança no trabalho',
        blocos: [
          {
            t: 'p',
            texto:
              'Quem trabalha com eletricidade como empregado precisa do treinamento [NR-10](/guias/nr-10-quem-precisa). Mesmo como autônomo, as regras de desenergização, bloqueio e uso de EPI são o que separa um profissional de um acidente.',
          },
          {
            t: 'aviso',
            texto:
              'Projetos elétricos que exigem responsabilidade técnica, laudos e ART são atribuição de profissional legalmente habilitado no conselho de classe.',
          },
        ],
      },
      {
        titulo: 'Por onde começar',
        blocos: [
          {
            t: 'p',
            texto:
              'O [curso de Instalações Elétricas Prediais](/eletrica-predial), de 120 horas, segue exatamente essa ordem: fundamentos, eletrônica básica, entrada de energia, projeto pela NBR 5410, dimensionamento, aterramento e SPDA, iluminação e cargas especiais. Depois, o próximo passo natural é o curso de [Comandos Elétricos](/comandos-eletricos).',
          },
        ],
      },
    ],
    revisar: [
      'Menção à NBR 5410 como norma de instalações de baixa tensão e uso de DR.',
      'Aviso: projetos com responsabilidade técnica, laudos e ART são atribuição de profissional habilitado.',
    ],
  },

  // ─────────────────────────── Comandos Elétricos ───────────────────────────
  {
    slug: 'partida-estrela-triangulo',
    rotaCurso: '/comandos-eletricos',
    titulo: 'Partida estrela-triângulo: como funciona e quando usar',
    tituloCurto: 'Partida estrela-triângulo',
    tituloSeo: 'Partida Estrela-Triângulo: Como Funciona, Diagrama e Quando Usar',
    descricao:
      'Como funciona a partida estrela-triângulo de motores trifásicos, por que ela reduz a corrente de partida, quais contatores usa e quando ela não é indicada.',
    resumo:
      'A partida estrela-triângulo é um dos comandos mais cobrados de quem trabalha com motores. Veja o princípio, os componentes e os cuidados.',
    keywords: ['partida estrela triângulo', 'como funciona estrela triângulo', 'diagrama estrela triângulo', 'comandos elétricos', 'curso de comandos elétricos'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'Para que serve',
        blocos: [
          {
            t: 'p',
            texto:
              'Na partida direta, o motor de indução trifásico pode puxar várias vezes a sua corrente nominal. A partida estrela-triângulo liga o motor em **estrela** durante a aceleração e depois troca para **triângulo**. Em estrela, cada bobina recebe a tensão de fase (√3 vezes menor), e a corrente de partida cai para cerca de **1/3** da partida direta.',
          },
        ],
      },
      {
        titulo: 'O que o motor precisa ter',
        blocos: [
          {
            t: 'lista',
            itens: [
              '**Seis terminais** acessíveis, para permitir as duas ligações.',
              'Tensão de **triângulo igual à tensão da rede**. Exemplo: motor 220/380 V em rede de 220 V.',
              'Partida em vazio ou com carga leve, porque o **conjugado de partida também cai para cerca de 1/3**.',
            ],
          },
        ],
      },
      {
        titulo: 'Componentes do circuito',
        blocos: [
          {
            t: 'lista',
            itens: [
              'Contator principal (K1), que alimenta o início das bobinas.',
              'Contator estrela (K3), que fecha o ponto comum durante a partida.',
              'Contator triângulo (K2), que fecha a ligação em triângulo após a partida.',
              'Relé temporizador estrela-triângulo, que faz a troca no tempo ajustado.',
              'Relé de sobrecarga e fusíveis ou disjuntor-motor para a proteção.',
              '**Intertravamento** elétrico (e, se possível, mecânico) entre estrela e triângulo, para que os dois nunca fechem juntos, o que seria um curto-circuito.',
            ],
          },
        ],
      },
      {
        titulo: 'Quando não usar',
        blocos: [
          {
            t: 'p',
            texto:
              'Se a carga exige muito conjugado na partida, como compressores carregados ou transportadores cheios, o motor pode não acelerar em estrela e o pico de corrente volta na troca para triângulo. Nesses casos, chave compensadora, soft-starter ou inversor de frequência são as alternativas.',
          },
        ],
      },
      {
        titulo: 'Aprenda na prática',
        blocos: [
          {
            t: 'p',
            texto:
              'O [curso de Comandos Elétricos](/comandos-eletricos), de 40 horas, ensina a ler e montar os diagramas de comando e força da partida direta, reversora e estrela-triângulo, além de soft-starter e inversor, com simulador de montagem.',
          },
          {
            t: 'aviso',
            texto: 'Montagem e manutenção de painéis exigem o treinamento [NR-10](/guias/nr-10-quem-precisa) de quem trabalha com eletricidade.',
          },
        ],
      },
    ],
    revisar: [
      'Redução de corrente e conjugado para ~1/3 na ligação estrela.',
      'Nomenclatura K1/K2/K3 (verificar se bate com a usada no curso).',
      'Afirmação de que o curso tem "simulador de montagem".',
    ],
  },

  // ─────────────────────────────── Arduino ───────────────────────────────
  {
    slug: 'arduino-ou-clp',
    rotaCurso: '/arduino',
    titulo: 'Arduino ou CLP: qual usar na automação',
    tituloCurto: 'Arduino ou CLP',
    tituloSeo: 'Arduino ou CLP: Diferenças e Qual Usar na Automação',
    descricao:
      'As diferenças entre Arduino e CLP na automação: robustez, linguagem, custo e onde cada um faz sentido, e por que aprender os dois.',
    resumo:
      'Arduino e CLP resolvem problemas parecidos, mas em ambientes muito diferentes. Veja quando usar cada um e como um ajuda a aprender o outro.',
    keywords: ['arduino ou clp', 'diferença arduino clp', 'arduino na indústria', 'curso arduino automação', 'linguagem ladder'],
    publicadoEm: HOJE,
    atualizadoEm: HOJE,
    secoes: [
      {
        titulo: 'O que cada um é',
        blocos: [
          {
            t: 'p',
            texto:
              'O **Arduino** é uma placa com microcontrolador, programada em C/C++, barata e muito usada para aprender, prototipar e automatizar pequenos projetos. O **CLP (Controlador Lógico Programável)** é um equipamento industrial feito para controlar máquinas e processos, com entradas e saídas robustas e programação em linguagens como **Ladder**.',
          },
        ],
      },
      {
        titulo: 'Principais diferenças',
        blocos: [
          {
            t: 'lista',
            itens: [
              '**Ambiente:** o CLP é feito para o chão de fábrica, com imunidade a ruído elétrico, entradas e saídas em 24 V e montagem em trilho DIN. O Arduino precisa de cuidados extras (isolamento, fonte, proteção) para trabalhar em ambiente industrial.',
              '**Linguagem:** o Arduino usa C/C++. O CLP usa as linguagens da norma IEC 61131-3, principalmente Ladder, que lembra um diagrama de comando elétrico.',
              '**Custo:** o Arduino custa muito menos e é ótimo para aprender e testar ideias.',
              '**Manutenção:** em uma máquina industrial, o técnico de manutenção espera encontrar um CLP, com diagnóstico e peças de reposição padronizadas.',
            ],
          },
        ],
      },
      {
        titulo: 'Qual usar',
        blocos: [
          {
            t: 'p',
            texto:
              'Para aprender lógica, sensores e atuadores, e para projetos de automação residencial, protótipos e pequenas automações, o Arduino é o caminho mais rápido e barato. Para máquinas e processos industriais, o padrão é o CLP. Quem domina os dois entende a lógica no Arduino e aplica no CLP.',
          },
        ],
      },
      {
        titulo: 'Aprenda os dois',
        blocos: [
          {
            t: 'p',
            texto:
              'O [curso de Arduino e Automação](/arduino), de 40 horas, vai da eletrônica digital ao Arduino, passa por sensores e atuadores e termina em CLP e Ladder, mostrando a equivalência com o [comando elétrico convencional](/guias/partida-estrela-triangulo).',
          },
        ],
      },
    ],
    revisar: ['Afirmações técnicas gerais sobre Arduino x CLP (IEC 61131-3, 24 V, trilho DIN).'],
  },
]

export function getGuia(slug: string): Guia | undefined {
  return GUIAS.find((g) => g.slug === slug)
}
