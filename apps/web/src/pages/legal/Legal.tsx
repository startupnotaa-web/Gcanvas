import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../lib/routes';
import '../../styles/tokens-light.css';
import '../landing/landing.css';
import '../landing/sections.css';
import { Footer } from '../landing/sections/Footer';

/** Casca das páginas legais públicas, no tema da landing. */
function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} · gcanvas`;
    const prev = document.body.style.background;
    document.body.style.background = '#F7F5F0';
    window.scrollTo(0, 0);
    return () => { document.body.style.background = prev; };
  }, [title]);
  return (
    <div className="gl">
      <header className="gl-header">
        <div className="gl-container gl-header__row">
          <Link to={routes.home()} className="gl-brand" aria-label="gcanvas, página inicial">
            <span className="gl-brand__word">gcanvas</span>
          </Link>
          <Link to={routes.login()} className="gl-link">Entrar</Link>
        </div>
      </header>
      <main className="gl-section gl-legal">
        <div className="gl-container">
          <h1 className="gl-h2">{title}</h1>
          <p className="gl-legal__aviso">
            Versão preliminar, em revisão jurídica. Dúvidas: <a href="mailto:contato@gcanvas.app">contato@gcanvas.app</a>.
          </p>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function Termos() {
  return (
    <LegalPage title="Termos de uso">
      <h2>O que é o gcanvas</h2>
      <p>
        O gcanvas é uma plataforma educacional para modelar, validar e apresentar ideias de negócio, aberta a
        estudantes, profissionais, empreendedores e instituições como universidades, incubadoras e aceleradoras.
        Foi desenvolvida no âmbito do Programa Startup Lab — Núcleo de Empreendedorismo e Inovação, com apoio
        institucional da UNIAENE; estes termos valem para todas as pessoas que usam a plataforma, participem ou não
        desse programa. Nesta fase, o uso é gratuito e a plataforma está em teste.
      </p>
      <h2>Sua conta</h2>
      <p>
        Você é responsável pelas informações que cadastra e por manter o acesso à sua conta em segurança. Não use a
        conta de outra pessoa.
      </p>
      <h2>O seu conteúdo</h2>
      <p>
        O gcanvas não reivindica nenhum direito sobre os projetos, hipóteses, evidências, planos e demais conteúdos que
        você cria. A titularidade desse conteúdo, inclusive de invenções, marcas, softwares e outras criações, segue a
        lei e os acordos que você tiver com terceiros, como sócios, empregadores, instituições de ensino ou programas de
        apoio. Você nos autoriza a armazenar e processar o conteúdo apenas para que a plataforma funcione, inclusive para
        gerar sugestões com inteligência artificial quando você pedir.
      </p>
      <h2>Uso por meio de uma instituição</h2>
      <p>
        Se você usa o gcanvas como participante de um programa de uma universidade, incubadora, aceleradora ou outra
        instituição, as pessoas que ela designar para acompanhar a turma, como mentores e coordenadores, podem ver os
        projetos dessa turma. As regras do programa, como sigilo, propriedade intelectual, permanência e avaliação, são
        definidas pela instituição e pelos documentos que você firmar com ela, não por estes termos.
      </p>
      <h2>Inteligência artificial</h2>
      <p>
        As sugestões, roteiros, diagnósticos e respostas do Mentor IA podem conter erros. Elas não substituem a sua
        decisão, a orientação de mentores nem a de profissionais como contadores e advogados. A plataforma não decide
        se uma hipótese foi validada e não atribui notas sozinha.
      </p>
      <h2>Cálculos financeiros</h2>
      <p>
        As projeções do plano financeiro são estimativas a partir das premissas que você informa. Não são
        recomendação de investimento nem substituem um contador.
      </p>
      <h2>Uso adequado</h2>
      <p>
        Não registre dados pessoais de entrevistados ou clientes sem necessidade, não publique conteúdo ilegal e não
        tente acessar dados de outras pessoas ou prejudicar o funcionamento da plataforma.
      </p>
      <h2>Mudanças</h2>
      <p>
        Por estar em fase de teste, funcionalidades podem mudar ou ser retiradas. Avisaremos sobre mudanças
        relevantes nestes termos.
      </p>
    </LegalPage>
  );
}

export function Privacidade() {
  return (
    <LegalPage title="Política de privacidade (LGPD)">
      <h2>Quais dados coletamos</h2>
      <ul>
        <li>Dados de conta: nome, e-mail e, se você entrar com o Google, os dados básicos do perfil que ele compartilha.</li>
        <li>O conteúdo que você cria nos projetos.</li>
        <li>Dados técnicos necessários para manter você conectado e proteger a plataforma contra abuso.</li>
      </ul>
      <p>
        Não pedimos CPF, RG, endereço nem documentos pessoais. Se um programa de que você participa exigir esses
        dados, eles são tratados pela instituição responsável, fora do gcanvas.
      </p>
      <h2>Para que usamos</h2>
      <p>
        Para oferecer a plataforma, salvar os seus projetos, gerar as sugestões de IA que você pedir e manter a
        segurança. Não vendemos dados e não os usamos para publicidade.
      </p>
      <h2>Com quem compartilhamos</h2>
      <p>
        Com os provedores que hospedam a plataforma e com o serviço de inteligência artificial do Google (Gemini),
        apenas com o conteúdo necessário para responder a cada pedido. Em projetos com equipe, as pessoas que você
        convidar veem o projeto. Se você participa de uma turma de uma instituição, os mentores e coordenadores
        designados por ela veem os projetos dessa turma. Outras pessoas que usam a plataforma não veem o seu projeto.
      </p>
      <h2>Transferência internacional</h2>
      <p>
        Os provedores de hospedagem, banco de dados e inteligência artificial podem armazenar ou processar os dados em
        servidores fora do Brasil. Essa transferência ocorre apenas para que a plataforma funcione.
      </p>
      <h2>Dados de entrevistados</h2>
      <p>
        Ao registrar evidências, descreva o que ouviu sem nomes, telefones ou outros dados que identifiquem as pessoas
        entrevistadas.
      </p>
      <h2>Seus direitos</h2>
      <p>
        Pela Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode pedir confirmação do tratamento, acesso,
        correção, portabilidade e exclusão dos seus dados, além de informações sobre compartilhamento. Por enquanto,
        os pedidos são feitos pelo e-mail <a href="mailto:contato@gcanvas.app">contato@gcanvas.app</a>.
      </p>
      <h2>Por quanto tempo guardamos</h2>
      <p>Enquanto a sua conta existir ou até você pedir a exclusão, salvo obrigação legal de guarda.</p>
    </LegalPage>
  );
}
