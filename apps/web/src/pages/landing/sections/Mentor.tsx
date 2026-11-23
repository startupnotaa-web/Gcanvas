/** Mentor IA. Conversa ilustrativa (startup fictícia). */
export function Mentor() {
  return (
    <section className="gl-section gl-section--ink" id="mentor" aria-labelledby="mentor-title">
      <div className="gl-container gl-mentor">
        <div className="gl-mentor__copy">
          <p className="gl-label">Mentor IA</p>
          <h2 id="mentor-title" className="gl-h2">Um mentor que pergunta antes de responder.</h2>
          <p className="gl-lede">
            No modo socrático, ele faz você chegar à resposta. No modo desafiador, age como uma banca exigente
            e procura o ponto fraco do seu plano. Ele lê o que você já preencheu no projeto.
          </p>
        </div>
        <div className="gl-chat" role="group" aria-label="Exemplo de conversa com o Mentor IA">
          <div className="gl-msg gl-msg--student"><p className="gl-msg__who">Você</p><p>Meu público são todos os agricultores do Brasil.</p></div>
          <div className="gl-msg gl-msg--mentor"><p className="gl-msg__who">Mentor IA</p><p>Se você só pudesse atender dez produtores no primeiro mês, quais seriam? O que eles têm em comum?</p></div>
          <div className="gl-msg gl-msg--student"><p className="gl-msg__who">Você</p><p>Cooperativas de laranja e mandioca que já têm técnico de campo.</p></div>
          <div className="gl-msg gl-msg--mentor"><p className="gl-msg__who">Mentor IA</p><p>Ótimo recorte. Quer transformar isso numa hipótese para testar esta semana?</p></div>
        </div>
      </div>
    </section>
  );
}
