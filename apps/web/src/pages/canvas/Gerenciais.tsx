import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { BmcGrid } from '../../components/BmcGrid';
import { useModule } from '../../lib/useModule';

export function Gerenciais() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('gerenciais', 8);

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="gerenciais"
      moduleName="Ações gerenciais"
      framework="Business Model Canvas (Osterwalder)"
      bannerText="Os blocos do modelo de negócio não são uma lista: formam um sistema. Mudar um bloco obriga a revisar os outros. Preencha e depois confira se um combina com o outro."
    >
      <BmcGrid>
        <Field
          label="Quem é o seu cliente?"
          hint="Seja específico. “Todo mundo” não é um segmento."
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
        <Field
          label="Quem está no time hoje?"
          hint="Diga também que habilidade importante ainda falta."
          rows={3}
          value={campos.time || ''}
          onChange={(v) => set('time', v)}
        />
        <Field
          label="Como o dinheiro entra?"
          hint="Diga de onde vem e com que frequência."
          rows={3}
          value={campos.fontesReceita || ''}
          onChange={(v) => set('fontesReceita', v)}
        />
      </BmcGrid>
    </ModuleLayout>
  );
}
