export interface TrailStep {
  title: string;
  content: string;
}

export interface Trail {
  id: string;
  modulo: string;
  steps: TrailStep[];
}

export const trails: Trail[] = [
  {
    id: 'ideacao',
    modulo: 'Ideação',
    steps: [
      {
        title: 'Conceito',
        content: 'O Value Proposition Design foca em entender profundamente o cliente antes de criar a solução. O objetivo é garantir que você esteja construindo algo que as pessoas realmente querem, atacando dores reais ou criando ganhos significativos.',
      },
      {
        title: 'Caso Real',
        content: 'Nubank. A oferta de valor não era "um cartão roxo", mas sim atacar a dor das tarifas abusivas, filas de agências e burocracia dos grandes bancos. O resultado foi uma adoção em massa porque resolvia uma frustração latente.',
      },
      {
        title: 'Reflexão',
        content: 'Você está descrevendo o que o seu produto faz ou o problema que ele resolve? Se o seu produto deixasse de existir amanhã, que dor o cliente voltaria a sentir?',
      },
      {
        title: 'Checklist',
        content: '- O problema está descrito do ponto de vista do cliente.\n- Os cenários apresentam dados ou tendências reais, não achismos.\n- A oferta de valor é clara e pode ser explicada em 10 segundos.',
      },
      {
        title: 'Ir além',
        content: '- Livro: "Value Proposition Design" (Osterwalder)\n- Artigo: "Jobs to be Done" (Clayton Christensen)',
      }
    ]
  },
  {
    id: 'ideario',
    modulo: 'Ideário Estratégico',
    steps: [
      {
        title: 'Conceito',
        content: 'Comece pelo Porquê (Golden Circle). A missão descreve o propósito de existir da organização, a visão é o destino desejado, e os valores são os comportamentos inegociáveis. As metas transformam a visão em algo mensurável.',
      },
      {
        title: 'Caso Real',
        content: 'Patagonia. A empresa é conhecida por valores que custam dinheiro, como reparar roupas antigas em vez de vender novas, ou veicular anúncios pedindo para os clientes não comprarem suas jaquetas se não precisarem. Isso gera uma lealdade inabalável.',
      },
      {
        title: 'Reflexão',
        content: 'Seus valores são apenas clichês (ex: "honestidade" que é obrigação) ou são princípios que você manteria mesmo se custassem receita?',
      },
      {
        title: 'Checklist',
        content: '- A missão foca no impacto, não no produto.\n- A visão tem prazo e é verificável.\n- Os valores orientam decisões difíceis.\n- Há 3 a 5 metas claras.',
      },
      {
        title: 'Ir além',
        content: '- Livro: "Comece pelo Porquê" (Simon Sinek)\n- Framework: OKRs (Objetivos e Resultados-Chave)',
      }
    ]
  },
  {
    id: 'swot',
    modulo: 'Avaliação Estratégica',
    steps: [
      {
        title: 'Conceito',
        content: 'A matriz FOFA (SWOT) avalia o ambiente interno (Forças e Fraquezas) e externo (Oportunidades e Ameaças). O cruzamento TOWS é o que gera estratégias acionáveis para usar forças e mitigar fraquezas.',
      },
      {
        title: 'Caso Real',
        content: 'Magazine Luiza. A empresa transformou sua rede de lojas físicas (uma aparente fraqueza na era do e-commerce) em um diferencial logístico (Força) para entregas super rápidas, aproveitando a oportunidade do crescimento do varejo online.',
      },
      {
        title: 'Reflexão',
        content: 'Você está confundindo pré-requisito com Força? Entregar no prazo não é força, é o mínimo. Sua força é algo que os concorrentes têm dificuldade em copiar?',
      },
      {
        title: 'Checklist',
        content: '- Fatores internos são realmente controláveis.\n- Fatores externos são de fato do mercado/ambiente.\n- O cruzamento gerou estratégias claras (ex: usar Força X para capturar Oportunidade Y).',
      },
      {
        title: 'Ir além',
        content: '- Conceito: Matriz TOWS (Heinz Weihrich)\n- Artigo: "The New Dynamics of Strategy" (HBR)',
      }
    ]
  },
  {
    id: 'inovacao',
    modulo: 'Gestão da Inovação',
    steps: [
      {
        title: 'Conceito',
        content: 'A inovação não é só criar produtos revolucionários. O Manual de Oslo a divide em Produto, Processo, Marketing e Organizacional. Os Três Horizontes ajudam a balancear o foco entre o hoje (H1), o amanhã (H2) e o futuro (H3).',
      },
      {
        title: 'Caso Real',
        content: 'Amazon. Opera o H1 focando na eficiência do e-commerce atual, o H2 expandindo para novos mercados (ex: AWS no início), e o H3 com apostas como lojas físicas sem caixa (Amazon Go) ou drones de entrega.',
      },
      {
        title: 'Reflexão',
        content: 'A sua empresa foca 100% no Horizonte 1 apagando incêndios? Como você aloca tempo e recursos para pensar no H2 e H3?',
      },
      {
        title: 'Checklist',
        content: '- O tipo de inovação principal está bem definido.\n- Existe clareza sobre o que é H1 (sustentar) vs H2 (crescer).\n- Há pelo menos uma aposta de H3 (reinventar).',
      },
      {
        title: 'Ir além',
        content: '- Manual de Oslo (OCDE)\n- Artigo: "The Three Horizons of Growth" (McKinsey)',
      }
    ]
  },
  {
    id: 'gerenciais',
    modulo: 'Estrutura de Gestão',
    steps: [
      {
        title: 'Conceito',
        content: 'No gcanvas, o modelo de negócio é organizado em seis gestões: mercadológica, da produção, de pessoas, da tecnologia, socioambiental e financeira. Dentro delas ficam os blocos do Business Model Canvas (BMC), que descreve como a empresa cria, entrega e captura valor. Aqui você escreve a síntese de cada gestão; os capítulos do Planejamento aprofundam cada uma. As partes formam um sistema: mudar o cliente exige revisar canais, relacionamento e receitas.',
      },
      {
        title: 'Caso Real',
        content: 'Airbnb. A grande sacada não foi apenas o site (canal), mas mudar o bloco de "Recursos-Chave" (não possuir os imóveis) e focar em "Parcerias-Chave" (os anfitriões), revolucionando a estrutura de custos da hotelaria.',
      },
      {
        title: 'Reflexão',
        content: 'Os seus "Segmentos de Clientes" são específicos? Se você disser que seu produto é "para todos", seu modelo de negócio provavelmente será genérico e ineficiente.',
      },
      {
        title: 'Checklist',
        content: '- As seis gestões têm pelo menos uma resposta.\n- As respostas são coerentes entre si (ex.: canais de luxo para um cliente de alta renda).\n- A gestão socioambiental cita também o impacto negativo.\n- Você sabe qual capítulo do Planejamento aprofunda cada gestão.',
      },
      {
        title: 'Ir além',
        content: '- Livro: "Business Model Generation" (Alexander Osterwalder)',
      }
    ]
  },
  {
    id: 'kpi',
    modulo: 'Indicadores-chave',
    steps: [
      {
        title: 'Conceito',
        content: 'No quadro, quatro números resumem o negócio: investimento inicial, custos e margem, faturamento esperado e a métrica principal. A métrica principal é acionável: muda conforme o que a equipe faz e mostra se o negócio está funcionando. Métricas de vaidade, como total de downloads, sobem sempre e não ajudam a decidir. Ponto de equilíbrio e prazo de retorno são calculados no Plano financeiro.',
      },
      {
        title: 'Caso Real',
        content: 'Slack. Eles descobriram que se um time trocasse 2.000 mensagens, a chance de retenção a longo prazo disparava. Essa métrica acionável se tornou o foco de toda a equipe de produto.',
      },
      {
        title: 'Reflexão',
        content: 'Suas métricas ajudam a tomar decisões ou apenas ficam bonitas em um relatório? Você conhece a sua margem de contribuição unitária?',
      },
      {
        title: 'Checklist',
        content: '- O investimento inicial usa preços de cotação.\n- Os custos fixos e variáveis estão separados, e a margem é positiva.\n- O faturamento esperado diz de onde vêm as vendas.\n- A métrica principal é acionável e tem meta para 12 meses.',
      },
      {
        title: 'Ir além',
        content: '- Conceito: Unit Economics, LTV e CAC\n- Artigo: "Do Things that Don\'t Scale" (Paul Graham)',
      }
    ]
  },
  {
    id: 'canvas',
    modulo: 'Síntese do Negócio',
    steps: [
      {
        title: 'Conceito',
        content: 'A Síntese do negócio fecha o quadro. Você escreve o briefing do negócio com as suas palavras, usando o que respondeu nos seis módulos anteriores: o que é, para quem, que problema resolve, como ganha dinheiro e por que a sua equipe. Um bom modelo tem um fio condutor que vai da dor do cliente (Ideação) até a viabilidade financeira (Indicadores).',
      },
      {
        title: 'Caso Real',
        content: 'No plano de negócio, o sumário executivo é escrito por último, porque resume o que já foi construído. Aqui vale o mesmo: o briefing só faz sentido depois que os outros módulos existem, e ele vira o ponto de partida do Sumário executivo no Planejamento.',
      },
      {
        title: 'Reflexão',
        content: 'Se alguém lesse só o seu briefing, chegaria às mesmas respostas que estão nos seis módulos? Onde o briefing conta uma história e os módulos contam outra?',
      },
      {
        title: 'Checklist',
        content: '- Os seis módulos anteriores estão preenchidos.\n- O briefing tem até cinco linhas e foi escrito por você.\n- O público do briefing é o mesmo da Ideação e da Estrutura de gestão.\n- Você conferiu a coerência e decidiu o que ajustar.',
      },
      {
        title: 'Ir além',
        content: '- Conferir a coerência de novo depois de mudar algum módulo.',
      }
    ]
  },
  {
    id: 'pn_sumario',
    modulo: 'Sumário Executivo',
    steps: [
      {
        title: 'Conceito',
        content: 'O sumário executivo é um resumo claro e conciso de todo o plano de negócios. Ele deve responder rapidamente: qual o problema, como você resolve, quem é a equipe e o que você precisa.',
      },
      {
        title: 'Caso Real',
        content: 'Airbnb. O primeiro deck de investimento do Airbnb usava apenas 3 slides principais para explicar o problema (preço alto, sem cultura local), solução (plataforma web) e modelo de negócios (taxa de transação).',
      },
      {
        title: 'Reflexão',
        content: 'Um investidor decide em 90 segundos se continua lendo ou descarta seu projeto. Cada frase do seu sumário carrega informação crucial ou é apenas enfeite?',
      },
      {
        title: 'Checklist',
        content: '- Resume a essência do negócio em menos de 2 páginas.\n- Destaca a proposta de valor e a equipe.\n- Deixa claro o que está sendo pedido (ex: R$ 500k por 10%).',
      },
      {
        title: 'Ir além',
        content: '- Leia sobre a estrutura recomendada pela Endeavor e SEBRAE para Sumários Executivos.',
      }
    ]
  },
  {
    id: 'pn_empresa',
    modulo: 'Descrição da Empresa',
    steps: [
      {
        title: 'Conceito',
        content: 'Este módulo estabelece a legitimidade jurídica, operacional e histórica da empresa. É aqui que você prova que a estrutura formal do negócio está sólida.',
      },
      {
        title: 'Caso Real',
        content: 'Muitos startups falham em editais de fomento (como PIPEs da FAPESP) por não terem a estrutura societária ou o objeto social do CNPJ alinhados com o projeto proposto.',
      },
      {
        title: 'Reflexão',
        content: 'A sua estrutura jurídica atual (MEI, LTDA, S/A) suporta o crescimento que você projeta para os próximos 2 anos?',
      },
      {
        title: 'Checklist',
        content: '- O histórico e origem estão documentados.\n- A forma jurídica e estrutura societária estão claras.\n- Registros, licenças e alvarás necessários foram mapeados.',
      },
      {
        title: 'Ir além',
        content: '- Consulte um contador sobre os regimes tributários (Simples Nacional, Lucro Presumido, Lucro Real).',
      }
    ]
  },
  {
    id: 'pn_produtos',
    modulo: 'Produtos e Serviços',
    steps: [
      {
        title: 'Conceito',
        content: 'Detalha o que você vende, o ciclo de vida do produto e como você protege a sua inovação (Propriedade Intelectual).',
      },
      {
        title: 'Caso Real',
        content: 'A Nespresso construiu um modelo de negócios trilionário não apenas pelo café, mas pela forte proteção de patentes de suas cápsulas e máquinas, atrasando a entrada de concorrentes por anos.',
      },
      {
        title: 'Reflexão',
        content: 'O que impede que um grande player do mercado copie o seu produto amanhã e o distribua de graça para a base de clientes dele?',
      },
      {
        title: 'Checklist',
        content: '- A descrição do portfólio é clara e sem jargões excessivos.\n- O estágio no ciclo de vida (ideia, MVP, tração, maturidade) é honesto.\n- A estratégia de PI (patentes, marcas, segredo industrial) está desenhada.',
      },
      {
        title: 'Ir além',
        content: '- Estude sobre as barreiras de entrada e os tipos de proteção intelectual no INPI.',
      }
    ]
  },
  {
    id: 'pn_mercado',
    modulo: 'Análise de Mercado',
    steps: [
      {
        title: 'Conceito',
        content: 'A análise de mercado dimensiona a oportunidade e mapeia o terreno competitivo. O framework TAM/SAM/SOM divide o mercado em Total (TAM), Servível (SAM) e Obtível (SOM).',
      },
      {
        title: 'Caso Real',
        content: 'Erro clássico: "O mercado de vestuário vale trilhões; se pegarmos 1%, seremos bilionários." (TAM top-down). O correto (bottom-up): "Temos capacidade para produzir x peças/mês, e atingir Y clientes na região Z, gerando receita W".',
      },
      {
        title: 'Reflexão',
        content: 'Você conhece os seus concorrentes indiretos? Aqueles que não fazem a mesma coisa que você, mas resolvem o mesmo problema do cliente?',
      },
      {
        title: 'Checklist',
        content: '- TAM/SAM/SOM estão calculados de forma realista (bottom-up preferencialmente).\n- O perfil do cliente vai além da demografia (persona).\n- As 5 Forças de Porter foram consideradas para o posicionamento.',
      },
      {
        title: 'Ir além',
        content: '- Artigo: "How to Calculate TAM, SAM, and SOM" (Sequoia Capital).',
      }
    ]
  },
  {
    id: 'pn_marketing',
    modulo: 'Plano de Marketing',
    steps: [
      {
        title: 'Conceito',
        content: 'Marketing em startups é sobre o Funil de Aquisição (Pirate Metrics: AARRR - Aquisição, Ativação, Retenção, Receita e Recomendação) e o controle do Custo de Aquisição de Clientes (CAC).',
      },
      {
        title: 'Caso Real',
        content: 'A Resultados Digitais (RD Station) cresceu baseada em Inbound Marketing: oferecendo conteúdo educativo, convertendo visitantes em leads, nutrindo com automação e reduzindo drasticamente o CAC.',
      },
      {
        title: 'Reflexão',
        content: 'Como exatamente um desconhecido se transforma em um cliente pagante? Quais são os passos e qual a taxa de conversão em cada um deles?',
      },
      {
        title: 'Checklist',
        content: '- Os 4Ps (Produto, Preço, Praça, Promoção) estão definidos.\n- O funil de vendas tem métricas claras por etapa.\n- Há uma estimativa do Custo de Aquisição de Cliente (CAC).',
      },
      {
        title: 'Ir além',
        content: '- Livro: "Traction" (Gabriel Weinberg).\n- Estude sobre as Métricas Pirata (AARRR).',
      }
    ]
  },
  {
    id: 'pn_operacional',
    modulo: 'Plano Operacional',
    steps: [
      {
        title: 'Conceito',
        content: 'O plano operacional explica "como a mágica acontece" nos bastidores. Detalha a capacidade de produção, gargalos, logística e controle de qualidade.',
      },
      {
        title: 'Caso Real',
        content: 'O McDonald\'s revolucionou a indústria com o sistema "Speedee Service", tratando a cozinha do restaurante como uma linha de montagem industrial para garantir qualidade e velocidade consistentes.',
      },
      {
        title: 'Reflexão',
        content: 'Se as suas vendas dobrarem amanhã, a sua operação quebra? Onde está o seu principal gargalo logístico ou operacional?',
      },
      {
        title: 'Checklist',
        content: '- O fluxo de entrega está mapeado passo a passo.\n- A capacidade instalada vs demandada foi comparada.\n- Fornecedores críticos possuem plano de contingência.',
      },
      {
        title: 'Ir além',
        content: '- Livro: "A Meta" (Eliyahu M. Goldratt) - Teoria das Restrições.',
      }
    ]
  },
  {
    id: 'pn_pessoas',
    modulo: 'Gestão de Pessoas',
    steps: [
      {
        title: 'Conceito',
        content: 'As pessoas são o motor da execução. Investidores investem primariamente em times, não em ideias. Como você atrai, retém e recompensa talentos?',
      },
      {
        title: 'Caso Real',
        content: 'A Netflix documentou sua cultura no famoso "Culture Deck", focando em "Liberdade e Responsabilidade" e retendo apenas profissionais de altíssimo desempenho, revolucionando o RH corporativo.',
      },
      {
        title: 'Reflexão',
        content: 'O que impede os seus melhores talentos de saírem amanhã para ganhar 20% a mais na concorrência?',
      },
      {
        title: 'Checklist',
        content: '- Organograma atual e futuro (em 1 ano) estão desenhados.\n- A política de remuneração (incluindo stock options, se aplicável) é competitiva.\n- A cultura organizacional está definida em práticas reais.',
      },
      {
        title: 'Ir além',
        content: '- Livro: "A Regra é Não Ter Regras" (Reed Hastings e Erin Meyer).',
      }
    ]
  },
  {
    id: 'pn_tecnologia',
    modulo: 'Gestão da Tecnologia',
    steps: [
      {
        title: 'Conceito',
        content: 'Trata da espinha dorsal tecnológica do negócio: infraestrutura, segurança, governança de dados (LGPD) e ferramentas internas.',
      },
      {
        title: 'Caso Real',
        content: 'Vazamentos de dados destroem reputações da noite para o dia. A gestão de tecnologia em negócios não-tech também é crítica, como clínicas que adotam sistemas em nuvem sem compliance com a LGPD.',
      },
      {
        title: 'Reflexão',
        content: 'A sua infraestrutura de TI é um facilitador para o negócio ou um gargalo que consome tempo e recursos?',
      },
      {
        title: 'Checklist',
        content: '- Arquitetura de sistemas mapeada.\n- Políticas de segurança da informação e backups estabelecidas.\n- Adequação à LGPD verificada.',
      },
      {
        title: 'Ir além',
        content: '- Estude os princípios básicos da Lei Geral de Proteção de Dados (LGPD).',
      }
    ]
  },
  {
    id: 'pn_socioamb',
    modulo: 'Gestão Socioambiental',
    steps: [
      {
        title: 'Conceito',
        content: 'Critérios ESG (Ambiental, Social e Governança) não são mais perfumaria, são exigência de fundos, bancos e grandes clientes. ODS da ONU são o padrão global para mapear impacto.',
      },
      {
        title: 'Caso Real',
        content: 'A Natura tornou-se referência global integrando impacto social e ambiental em seu core business (cadeias da Amazônia), gerando valor direto para a marca e atraindo investidores focados em ESG.',
      },
      {
        title: 'Reflexão',
        content: 'Sua empresa resolve algum problema socioambiental diretamente, ou apenas mitiga os impactos negativos que causa?',
      },
      {
        title: 'Checklist',
        content: '- Os Objetivos de Desenvolvimento Sustentável (ODS) primários foram selecionados.\n- Existem metas de sustentabilidade com métricas (ex: % de redução de carbono, horas de voluntariado).\n- Práticas ESG estão documentadas.',
      },
      {
        title: 'Ir além',
        content: '- Explore os 17 Objetivos de Desenvolvimento Sustentável (ODS) da ONU.',
      }
    ]
  },
  {
    id: 'pn_financeiro',
    modulo: 'Plano Financeiro',
    steps: [
      {
        title: 'Conceito',
        content: 'O plano financeiro traduz todas as intenções do negócio em números. Sem viabilidade (VPL positivo, Payback aceitável, Ponto de Equilíbrio alcançável), o projeto é apenas uma ideia cara.',
      },
      {
        title: 'Caso Real',
        content: 'Por que startups quebram com lucro no papel? Porque lucro não é caixa. Startups com ciclos de recebimento longos podem vender muito, registrar lucro contábil, mas ficar sem dinheiro em caixa para pagar salários.',
      },
      {
        title: 'Reflexão',
        content: 'Se suas projeções de vendas atrasarem 6 meses, o seu capital de giro é suficiente para a empresa sobreviver?',
      },
      {
        title: 'Checklist',
        content: '- O Investimento Inicial e Capital de Giro estão dimensionados.\n- A Margem de Contribuição unitária faz sentido.\n- A projeção de fluxo de caixa apresenta o break-even point e o Payback.',
      },
      {
        title: 'Ir além',
        content: '- Estude as diferenças críticas entre Demonstrativo de Resultados (DRE) e Fluxo de Caixa.',
      }
    ]
  },
  {
    id: 'pn_risco',
    modulo: 'Análise de Riscos',
    steps: [
      {
        title: 'Conceito',
        content: 'A matriz GUT (Gravidade, Urgência, Tendência) ajuda a quantificar, priorizar e planejar ações para os riscos do negócio. Um risco bem mitigado transmite extrema segurança aos investidores.',
      },
      {
        title: 'Caso Real',
        content: 'Importadoras brasileiras frequentemente quebram devido ao risco cambial. Apenas identificar "o dólar pode subir" não basta. É preciso ter hedge (proteção) financeiro desenhado como plano de contingência.',
      },
      {
        title: 'Reflexão',
        content: 'Qual é a pior coisa que pode acontecer ao seu negócio no próximo ano? Qual é o seu plano de ação imediato se ela acontecer?',
      },
      {
        title: 'Checklist',
        content: '- Pelo menos 5 riscos principais foram identificados.\n- Os scores GUT guiam a priorização (focar nos maiores de 75).\n- Existem estratégias de mitigação (reduzir a chance) e contingência (reduzir o dano).',
      },
      {
        title: 'Ir além',
        content: '- Explore metodologias ágeis de gestão de crises e continuidade de negócios.',
      }
    ]
  },
  {
    id: 'pmf',
    modulo: 'Validação de PMF',
    steps: [
      {
        title: 'Conceito',
        content: 'Product-Market Fit (PMF) é o único milestone que importa antes de escalar. Significa estar em um bom mercado com um produto capaz de satisfazê-lo.',
      },
      {
        title: 'Caso Real',
        content: 'Slack, que pivotou de uma ferramenta interna de desenvolvimento de jogos (Glitch) para se tornar o padrão de comunicação corporativa do mercado porque a retenção da ferramenta interna era astronômica.',
      },
      {
        title: 'Reflexão',
        content: 'Você mediu seu PMF perguntando para usuários ativos reais que usaram o produto nos últimos 30 dias, ou apenas com base em quem se cadastrou na landing page?',
      },
      {
        title: 'Checklist',
        content: '- A pesquisa do Sean Ellis foi enviada ao público correto.\n- Há análise de cohorts para verificar se a retenção se estabiliza.\n- Há NPS positivo indicando viabilidade de crescimento orgânico.',
      },
      {
        title: 'Ir além',
        content: '- Estude os trabalhos de Sean Ellis (Growth Hacking), Rahul Vohra (o framework do Superhuman) e Brian Balfour.',
      }
    ]
  },
  {
    id: 'pitch',
    modulo: 'Pitch Deck',
    steps: [
      {
        title: 'Conceito',
        content: 'O pitch deck é a sua narrativa financeira e estratégica visual. Seu objetivo primário não é fechar um investimento na hora, mas sim "vender a próxima reunião".',
      },
      {
        title: 'Caso Real',
        content: 'O primeiro pitch deck do Airbnb, que ajudou a levantar US$ 600 mil de investimento anjo, contava a história essencial em apenas 10 slides, focando no problema, solução e tamanho de mercado com extrema clareza visual.',
      },
      {
        title: 'Reflexão',
        content: 'Qual objeção crítica (risco de mercado, concorrência, execução) o seu deck ainda não responde de forma convincente?',
      },
      {
        title: 'Checklist',
        content: '- O deck tem de 10 a 15 slides no máximo (para apresentações introdutórias).\n- Os slides seguem um raciocínio lógico (Ex: Problema -> Solução -> Mercado -> Produto -> Modelo de Negócios -> Concorrência -> Equipe -> Ask).\n- Há uma chamada para ação (Ask) clara ao final.',
      },
      {
        title: 'Ir além',
        content: '- Consulte templates famosos (Sequoia, YC Demo Day guide, Guy Kawasaki 10/20/30) e adapte para a sua realidade.',
      }
    ]
  }
];
