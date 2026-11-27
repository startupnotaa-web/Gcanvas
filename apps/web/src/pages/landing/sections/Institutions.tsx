const ITENS = [
  { titulo: 'Cinco eixos, com rastro', texto: 'Empreendedor, tecnologia, mercado, gestão e capital, com metas por semestre e alerta de eixo abaixo do mínimo.', soon: false },
  { titulo: 'Notas dos mentores, com evidência', texto: 'Cada nota de 1 a 5 exige justificativa e evidência. A plataforma não atribui notas sozinha.', soon: false },
  { titulo: 'Sua jornada, não a nossa', texto: 'Carregue as etapas e os entregáveis que o seu edital já define.', soon: true },
  { titulo: 'Relatórios do programa', texto: 'Diagnósticos semestrais, mentorias realizadas e indicadores, exportáveis.', soon: true },
];

export function Institutions() {
  return (
    <section className="gl-section" id="instituicoes" aria-labelledby="inst-title">
      <div className="gl-container">
        <p className="gl-label">Modo Incubação</p>
        <h2 id="inst-title" className="gl-h2">Acompanhe a turma inteira sem planilhas paralelas.</h2>
        <p className="gl-lede">
          Organiza a turma pelos cinco eixos do Modelo CERNE 2025, com fases, entregáveis por etapa e acompanhamento
          contínuo. As notas são dos mentores; a plataforma mostra a evidência por trás de cada uma. Hoje o
          painel funciona com uma turma de demonstração, com dados fictícios.
        </p>
        <ul className="gl-inst">
          {ITENS.map((i) => (
            <li key={i.titulo} className="gl-inst__item">
              <h3 className="gl-h3">
                {i.titulo} {i.soon && <span className="gl-soon">em breve</span>}
              </h3>
              <p>{i.texto}</p>
            </li>
          ))}
        </ul>
        <div className="gl-actions">
          <a className="gl-btn gl-btn--primary" href="mailto:contato@gcanvas.app?subject=Turma-piloto%20no%20gcanvas">
            Propor uma turma-piloto
          </a>
          <a className="gl-btn gl-btn--secondary" href="mailto:contato@gcanvas.app">
            Falar com a equipe
          </a>
        </div>
      </div>
    </section>
  );
}
