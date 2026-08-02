export function ForWhom() {
  return (
    <section className="section bg-[var(--bg)] border-b border-[var(--border-1)]">
      <div className="container">
        <span className="eyebrow block reveal">Para quem é</span>
        
        <div className="grid-3 mt-12">
          <div className="reveal">
            <h3 className="text-[14px]">Empreendedores</h3>
            <p className="text-[14px]">
              Para quem está tirando uma ideia do papel e precisa de validação lógica antes de gastar com código ou anúncios.
            </p>
          </div>

          <div className="reveal delay-1">
            <h3 className="text-[14px]">Universidades e Escolas</h3>
            <p className="text-[14px]">
              Apoio socrático para alunos em disciplinas de inovação, garantindo que o método seja aplicado na prática.
            </p>
          </div>

          <div className="reveal delay-2">
            <h3 className="text-[14px]">Aceleradoras</h3>
            <p className="text-[14px]">
              Filtro de ideação para turmas de aceleração, nivelando o conhecimento básico antes das mentorias humanas.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
