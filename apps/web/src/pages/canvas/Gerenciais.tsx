import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { normalizarModelo } from '@gcanvas/shared';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useModule } from '../../lib/useModule';
import { useProjectStore } from '../../store/useProjectStore';
import { routes } from '../../lib/routes';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const cortar = (t: string, n = 160) => (t.length > n ? `${t.slice(0, n)}…` : t);

/** Mostra o que já foi respondido em outro módulo, para não perguntar de novo. */
function JaRespondido({ children }: { children: ReactNode }) {
  return <div className="ja-respondido">{children}</div>;
}

/** Uma das seis gestões do quadro: a caixa do quadro e o capítulo do Planejamento que a aprofunda. */
function Gestao({ titulo, capitulo, capituloId, projectId, children }: { titulo: string; capitulo: string; capituloId: string; projectId: string; children: ReactNode }) {
  const slug = capituloId.replace('pn_', '');
  return (
    <section className="gestao" aria-labelledby={`gestao-${slug}`}>
      <div className="gestao__head">
        <h2 id={`gestao-${slug}`}>{titulo}</h2>
        <p className="gestao__cap">Aprofundada no capítulo <Link to={routes.pn(projectId, capituloId)}>{capitulo}</Link>, do Planejamento</p>
      </div>
      <div className="gestao__campos fields-aligned">{children}</div>
    </section>
  );
}

/**
 * Estrutura de gestão (antes "Modelo de negócio"), organizada nas seis gestões do quadro gcanvas. Dentro de cada gestão ficam os
 * blocos do Business Model Canvas que a compõem. O id do módulo continua "gerenciais" e os campos
 * antigos mantêm os nomes, para preservar o que já foi salvo.
 */
export function Gerenciais() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('gerenciais', 10);
  const publico = useProjectStore((s) => s.modules.ideacao?.campos?.publicoAlvo);
  const modeloFin = useProjectStore((s) => s.modules.pn_financeiro?.campos?.modelo);
  const produtos = modeloFin ? normalizarModelo(modeloFin).produtos.filter((p) => p.nome || p.preco) : [];

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="gerenciais"
      moduleName="Estrutura de gestão"
      framework="Seis gestões do negócio · Business Model Canvas (Osterwalder)"
      bannerText="A estrutura de gestão mostra como o negócio funciona nas seis gestões do quadro. Aqui você responde a síntese de cada uma; os capítulos do Planejamento aprofundam cada gestão depois. As partes formam um sistema: mudar uma obriga a revisar as outras."
    >
      <Gestao titulo="Gestão mercadológica" capitulo="Plano de marketing" capituloId="pn_marketing" projectId={id!}>
        <Field
          label="Quem é o seu cliente?"
          hint="O segmento que você atende primeiro. Seja específico: “todo mundo” não é um segmento."
          context={typeof publico === 'string' && publico.trim() ? (
            <JaRespondido>
              Na <Link to={routes.canvas(id!, 'ideacao')}>Ideação</Link> você disse que o problema é de: “{cortar(publico.trim())}”. Aqui, diga por qual parte desse público você começa.
            </JaRespondido>
          ) : undefined}
          rows={3}
          value={campos.segmentacao || ''}
          onChange={(v) => set('segmentacao', v)}
        />
        <Field
          label="Como o cliente chega até você?"
          hint="Como ele descobre, compra e recebe."
          rows={3}
          value={campos.canais || ''}
          onChange={(v) => set('canais', v)}
        />
        <Field
          label="Como você conquista e mantém clientes?"
          hint="Pense em atendimento, comunidade e motivos para voltar."
          rows={3}
          value={campos.relacionamento || ''}
          onChange={(v) => set('relacionamento', v)}
        />
      </Gestao>

      <Gestao titulo="Gestão da produção" capitulo="Plano operacional" capituloId="pn_operacional" projectId={id!}>
        <Field
          label="O que você precisa fazer muito bem para entregar a oferta?"
          rows={3}
          value={campos.atividadesChave || ''}
          onChange={(v) => set('atividadesChave', v)}
        />
        <Field
          label="Do que você não pode abrir mão para operar?"
          hint="Pessoas, tecnologia, dinheiro, marca."
          rows={3}
          value={campos.recursosChave || ''}
          onChange={(v) => set('recursosChave', v)}
        />
        <Field
          label="Quem faz por você o que você prefere não fazer?"
          hint="São as suas parcerias."
          rows={3}
          value={campos.parceriasChave || ''}
          onChange={(v) => set('parceriasChave', v)}
        />
      </Gestao>

      <Gestao titulo="Gestão de pessoas" capitulo="Gestão de pessoas" capituloId="pn_pessoas" projectId={id!}>
        <Field
          label="Quem está no time hoje?"
          hint="Diga também que habilidade importante ainda falta."
          context={<JaRespondido>
            Quem são as pessoas e os papéis fica no módulo <Link to={routes.equipe(id!)}>Equipe</Link>. Aqui, resuma as competências que o modelo exige.
          </JaRespondido>}
          rows={3}
          value={campos.time || ''}
          onChange={(v) => set('time', v)}
        />
      </Gestao>

      <Gestao titulo="Gestão da tecnologia" capitulo="Gestão da tecnologia" capituloId="pn_tecnologia" projectId={id!}>
        <Field
          label="Que tecnologia o negócio usa ou precisa ter, e o que depende dela?"
          hint="Sistemas, equipamentos, dados ou conhecimento técnico sem os quais a oferta não funciona. Diga também o que acontece se ela falhar."
          rows={3}
          value={campos.gestaoTecnologia || ''}
          onChange={(v) => set('gestaoTecnologia', v)}
        />
      </Gestao>

      <Gestao titulo="Gestão socioambiental" capitulo="Gestão socioambiental" capituloId="pn_socioamb" projectId={id!}>
        <Field
          label="Que impacto social e ambiental o negócio gera, positivo ou negativo?"
          hint="Quem é afetado além do cliente, que resíduos ou consumo o negócio gera e o que muda na comunidade. Cite também o impacto negativo."
          rows={3}
          value={campos.gestaoSocioambiental || ''}
          onChange={(v) => set('gestaoSocioambiental', v)}
        />
      </Gestao>

      <Gestao titulo="Gestão financeira" capitulo="Plano financeiro" capituloId="pn_financeiro" projectId={id!}>
        <Field
          label="Como o dinheiro entra?"
          hint="Diga de onde vem e com que frequência."
          context={produtos.length > 0 ? (
            <JaRespondido>
              No <Link to={routes.pn(id!, 'pn_financeiro')}>plano financeiro</Link> você vende:{' '}
              {produtos.slice(0, 4).map((p) => `${p.nome || 'produto'} (${brl.format(p.preco || 0)}${p.recorrente ? ' por mês' : ''})`).join(', ')}
              {produtos.length > 4 ? ` e mais ${produtos.length - 4}` : ''}. Aqui, explique a lógica: quem paga, como e com que frequência.
            </JaRespondido>
          ) : undefined}
          rows={3}
          value={campos.fontesReceita || ''}
          onChange={(v) => set('fontesReceita', v)}
        />
      </Gestao>
    </ModuleLayout>
  );
}
