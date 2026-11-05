import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, File, FileText, Presentation } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { PageLayout } from '../../components/PageLayout';
import { useToast } from '../../components/Toast';

type Tipo = 'docx' | 'pptx';

const ARQUIVOS: Record<Tipo, { endpoint: (id: string) => string; nome: string; pronto: string }> = {
  docx: { endpoint: (id) => `projects/${id}/export/docx`, nome: 'plano-de-negocios.docx', pronto: 'Plano exportado.' },
  pptx: { endpoint: (id) => `projects/${id}/export/pptx`, nome: 'pitch.pptx', pronto: 'Pitch exportado.' },
};

/**
 * Exportação. Conferido nos arquivos que a API gera: o DOCX traz só nome, setor, estágio e objetivo do
 * projeto, e o PPTX só um slide de título. Os módulos preenchidos e os slides do pitch ainda NÃO entram.
 * A tela diz isso em vez de prometer "documento completo".
 */
export function ExportCenter() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [busy, setBusy] = useState<Tipo | null>(null);

  const exportar = async (tipo: Tipo) => {
    if (!id) return;
    setBusy(tipo);
    try {
      const res = await api.get(ARQUIVOS[tipo].endpoint(id), { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', ARQUIVOS[tipo].nome);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.show({ kind: 'ok', text: ARQUIVOS[tipo].pronto });
    } catch (err) {
      console.error(err);
      toast.show({ kind: 'error', text: 'Não foi possível exportar o arquivo. A conexão caiu; tente de novo.', action: { label: 'Tentar de novo', onClick: () => void exportar(tipo) } });
    } finally {
      setBusy(null);
    }
  };

  return (
    <PageLayout title="Exportar" lede="Baixe o seu projeto para compartilhar com parceiros, professores ou investidores.">
      <div className="stack">
        <Notice kind="warn" title="Por enquanto os arquivos trazem só os dados básicos do projeto.">
          Os módulos preenchidos e os slides do pitch ainda não entram nos arquivos. Para mostrar o pitch completo, use a apresentação na página Pitch.
        </Notice>

        <ul className="cards-grid">
          <li className="card stack stack--sm">
            <FileText size={28} aria-hidden="true" />
            <h2>Plano de negócios (DOCX)</h2>
            <p className="muted">Documento do Word com o nome, o setor, o estágio e o objetivo do projeto.</p>
            <div><Button variant="primary" onClick={() => exportar('docx')} disabled={busy !== null}>
              <Download size={18} aria-hidden="true" /> {busy === 'docx' ? 'Gerando arquivo…' : 'Exportar plano (DOCX)'}
            </Button></div>
          </li>
          <li className="card stack stack--sm">
            <Presentation size={28} aria-hidden="true" />
            <h2>Pitch (PPTX)</h2>
            <p className="muted">Apresentação do PowerPoint com um slide de título do projeto.</p>
            <div><Button variant="primary" onClick={() => exportar('pptx')} disabled={busy !== null}>
              <Download size={18} aria-hidden="true" /> {busy === 'pptx' ? 'Gerando arquivo…' : 'Exportar pitch (PPTX)'}
            </Button></div>
          </li>
          <li className="card stack stack--sm">
            <File size={28} aria-hidden="true" />
            <h2>Quadro do projeto (PDF) <Badge variant="soon">em breve</Badge></h2>
            <p className="muted">O quadro do projeto em formato A4, para imprimir. Ainda não está disponível.</p>
            <div><Button disabled><Download size={18} aria-hidden="true" /> PDF em breve</Button></div>
          </li>
        </ul>
      </div>
    </PageLayout>
  );
}
