import { useParams } from 'react-router-dom';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { useModule } from '../../lib/useModule';

export function Ideacao() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('ideacao', 2);

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="ideacao"
      moduleName="Ideação"
      framework="Value Proposition Design (Osterwalder)"
      bannerText="A oferta de valor não é o que você vende: é a dor que você alivia ou o ganho que você cria. Descreva pelo olhar do cliente, não do produto."
    >
      <Field
        label="O que mudou no mundo que abre espaço para o seu projeto?"
        hint="Pode ser uma mudança no mercado, no comportamento das pessoas ou na tecnologia. Cite o que você viu ou leu, não só o que acha."
        value={campos.cenarios || ''}
        onChange={(v) => set('cenarios', v)}
      />
      <Field
        label="Que dor você alivia ou que ganho você cria para o cliente?"
        hint="Escreva do ponto de vista do cliente. Se ele explicasse em 10 segundos, o que diria?"
        value={campos.ofertaValor || ''}
        onChange={(v) => set('ofertaValor', v)}
      />
    </ModuleLayout>
  );
}
