/**
 * Só o que existe no código hoje na coluna da esquerda. Painel do professor, equipe e convites
 * não funcionam (ANALISE_PROJETO.md: API-02) e entram como "em breve".
 */
const today = [
  {
    title: 'Um mesmo caminho para todos os projetos',
    text: 'Todos os alunos seguem os mesmos 7 módulos de modelagem e os mesmos 11 do plano de negócios, com as mesmas perguntas.',
  },
  {
    title: 'Trilhas de aprendizado em cada módulo',
    text: 'Conceito, caso real, reflexão, checklist e leituras para ir além. O material de apoio já vem dentro do aplicativo.',
  },
  {
    title: 'Diagnóstico por IA',
    text: 'Alertas de risco, pontos fortes e recomendações a partir do que o aluno preencheu.',
  },
  {
    title: 'Mentor IA',
    text: 'Conversa sobre o projeto inteiro, com perguntas no lugar de respostas prontas. Até 30 mensagens por dia por aluno.',
  },
  {
    title: 'Pitch em 6 formatos',
    text: 'Inclusive um formato para fundos de impacto, editais públicos e fomento.',
  },
];

const soon = [
  'Painel do professor para acompanhar os projetos da turma',
  'Equipe e convites de colegas em cada projeto',
];

export function Coordination() {
  return (
    <section className="gl-section" id="coordenacao" aria-labelledby="coord-title">
      <div className="gl-container">
        <h2 id="coord-title" className="gl-h2">
          O que a coordenação ganha
        </h2>
        <p className="gl-lede">
          O que a plataforma já entrega hoje, separado do que ainda está em desenvolvimento.
        </p>

        <div className="gl-ledger">
          <div className="gl-ledger__col">
            <h3 className="gl-h3">Disponível hoje</h3>
            <ul>
              {today.map((t) => (
                <li key={t.title}>
                  <p className="gl-ledger__title">{t.title}</p>
                  <p>{t.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="gl-ledger__col gl-ledger__col--soon">
            <h3 className="gl-h3">
              Em breve <span className="gl-flag gl-flag--fill">Em desenvolvimento</span>
            </h3>
            <ul>
              {soon.map((t) => (
                <li key={t}>
                  <p>{t}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
