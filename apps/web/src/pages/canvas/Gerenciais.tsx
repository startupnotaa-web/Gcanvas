import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { normalizarModelo } from '@gcanvas/shared';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { BmcGrid } from '../../components/BmcGrid';
import { useModule } from '../../lib/useModule';
import { useProjectStore } from '../../store/useProjectStore';
import { routes } from '../../lib/routes';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const cortar = (t: string, n = 160) => (t.length > n ? `${t.slice(0, n)}…` : t);

/** Mostra o que já foi respondido em outro módulo, para não perguntar de novo. */
function JaRespondido({ children }: { children: ReactNode }) {
  return <div className="ja-respondido">{children}</div>;
}

/**
 * Blocos do Business Model Canvas. O id do módulo continua "gerenciais" para preservar o que já foi
 * salvo; o nome passou a ser "Modelo de negócio" porque descreve como o negócio funciona, não ações.
 */
export function Gerenciais() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('gerenciais', 8);
  const publico = useProjectStore((s) => s.modules.ideacao?.campos?.publicoAlvo);
  const modeloFin = useProjectStore((s) => s.modules.pn_financeiro?.campos?.modelo);
  const produtos = modeloFin ? normalizarModelo(modeloFin).produtos.filter((p) => p.nome || p.preco) : [];

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="gerenciais"
      moduleName="Modelo de negócio"
      framework="Business Model Canvas (Osterwalder)"
      bannerText="Os blocos do modelo de negócio não são uma lista: formam um sistema. Mudar um bloco obriga a revisar os outros. Preencha e depois confira se um combina com o outro."
    >
      <BmcGrid>
        <div>
        {typeof publico === 'string' && publico.trim() && (
          <JaRespondido>
            Na <Link to={routes.canvas(id!, 'ideacao')}>Ideação</Link> você disse que o problema é de: “{cortar(publico.trim())}”. Aqui, diga por qual parte desse público você começa.
          </JaRespondido>
        )}
        <Field
          label="Quem é o seu cliente?"
          hint="O segmento que você atende primeiro. Seja específico: “todo mundo” não é um segmento."
          rows={3}
          value={campos.segmentacao || ''}
          onChange={(v) => set('segmentacao', v)}
        />
        </div>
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
        <div>
        <JaRespondido>
          Quem são as pessoas e os papéis fica no módulo <Link to={routes.equipe(id!)}>Equipe</Link>. Aqui, resuma as competências que o modelo exige.
        </JaRespondido>
        <Field
          label="Quem está no time hoje?"
          hint="Diga também que habilidade importante ainda falta."
          rows={3}
          value={campos.time || ''}
          onChange={(v) => set('time', v)}
        />
        </div>
        <div>
        {produtos.length > 0 && (
          <JaRespondido>
            No <Link to={routes.pn(id!, 'pn_financeiro')}>plano financeiro</Link> você vende:{' '}
            {produtos.slice(0, 4).map((p) => `${p.nome || 'produto'} (${brl.format(p.preco || 0)}${p.recorrente ? ' por mês' : ''})`).join(', ')}
            {produtos.length > 4 ? ` e mais ${produtos.length - 4}` : ''}. Aqui, explique a lógica: quem paga, como e com que frequência.
          </JaRespondido>
        )}
        <Field
          label="Como o dinheiro entra?"
          hint="Diga de onde vem e com que frequência."
          rows={3}
          value={campos.fontesReceita || ''}
          onChange={(v) => set('fontesReceita', v)}
        />
        </div>
      </BmcGrid>
    </ModuleLayout>
  );
}
