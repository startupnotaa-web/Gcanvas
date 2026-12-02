import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { MODULO_HIPOTESES, acrescentarHipoteses, itensDoCampo, lerHipoteses, pctHipoteses } from '@gcanvas/shared';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Field } from '../../components/Field';
import { Button } from '../../components/Button';
import { useToast } from '../../components/Toast';
import { useModule } from '../../lib/useModule';
import { useProjectStore } from '../../store/useProjectStore';
import { routes } from '../../lib/routes';

const EMPTY: Record<string, any> = {};

export function Ideacao() {
  const { id } = useParams<{ id: string }>();
  const { campos, set } = useModule('ideacao', 5);
  const camposHip = useProjectStore((s) => s.modules[MODULO_HIPOTESES]?.campos) ?? EMPTY;
  const updateFields = useProjectStore((s) => s.updateFields);
  const toast = useToast();
  const problemas = itensDoCampo(campos.problemas);

  /** Cada problema é uma suposição até alguém confirmar que ele existe: vai para o Quadro de Hipóteses. */
  const levarProblemas = () => {
    const { lista, novas } = acrescentarHipoteses(lerHipoteses(camposHip), problemas, 'problema', 'Ideação · problemas');
    if (novas === 0) {
      toast.show({ kind: 'info', text: 'Esses problemas já estão no seu Quadro de Hipóteses.' });
      return;
    }
    updateFields(MODULO_HIPOTESES, { lista }, pctHipoteses(lista));
    toast.show({ kind: 'ok', text: `${novas} ${novas === 1 ? 'problema entrou' : 'problemas entraram'} no Quadro de Hipóteses para você testar.` });
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="ideacao"
      moduleName="Ideação"
      framework="Problema, público e solução · Value Proposition Design"
      bannerText="Toda ideia começa com um problema de alguém. Diga qual é o problema, quem o sente e como você pretende resolvê-lo. Por enquanto são suposições: depois você vai testá-las."
    >
      <Field
        label="O que mudou no mundo que abre espaço para o seu projeto?"
        hint="Cenário e informações de mercado: uma mudança no mercado, no comportamento das pessoas ou na tecnologia. Cite o que você viu ou leu, não só o que acha."
        value={campos.cenarios || ''}
        onChange={(v) => set('cenarios', v)}
      />
      <Field
        label="Que problemas ou dores você quer resolver?"
        hint="Um problema por linha, descrito como o cliente sente, sem falar da sua solução. Ex.: “Perco parte da colheita porque descubro a praga tarde demais”."
        value={campos.problemas || ''}
        onChange={(v) => set('problemas', v)}
      />
      <div className="field-acao">
        <Button size="sm" onClick={levarProblemas} disabled={problemas.length === 0}>
          Levar problemas para o Quadro de Hipóteses
        </Button>
        <p className="ff__hint">
          Cada linha vira uma hipótese de problema no <Link to={routes.hipoteses(id!)}>Quadro de Hipóteses</Link>, para você confirmar com entrevistas.
        </p>
      </div>
      <Field
        label="Quem sente esse problema?"
        hint="O público-alvo. Seja específico: “todo mundo” não é público. Ex.: “pequenos produtores de laranja que vendem para cooperativas”."
        value={campos.publicoAlvo || ''}
        onChange={(v) => set('publicoAlvo', v)}
      />
      <Field
        label="Como você pretende resolver?"
        hint="A solução em poucas frases. Se houver mais de uma ideia, liste todas: o teste com clientes ajuda a escolher."
        value={campos.solucoes || ''}
        onChange={(v) => set('solucoes', v)}
      />
      <Field
        label="Que dor você alivia ou que ganho você cria para o cliente?"
        hint="A oferta de valor, do ponto de vista do cliente. Se ele explicasse em 10 segundos, o que diria?"
        value={campos.ofertaValor || ''}
        onChange={(v) => set('ofertaValor', v)}
      />
    </ModuleLayout>
  );
}
