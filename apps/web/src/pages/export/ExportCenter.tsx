import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, File, FileText, Presentation, Printer } from 'lucide-react';
import { api } from '../../lib/api';
import { Button, buttonClass } from '../../components/Button';
import { LatticeLoader } from '../../components/LatticeLoader';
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
        <Notice kind="warn" title="O plano de negócios em Word ainda traz só os dados básicos do projeto.">
          Os módulos preenchidos ainda não entram no arquivo. O pitch em PowerPoint já sai completo, com os slides do último pitch gerado.
        </Notice>

        <ul className="cards-grid">
          <li className="card stack stack--sm">
            <FileText size={28} aria-hidden="true" />
            <h2>Plano de negócios (DOCX)</h2>
            <p className="muted">Documento do Word com o nome, o setor, o estágio e o objetivo do projeto.</p>
            <div><Button variant="primary" onClick={() => exportar('docx')} disabled={busy !== null}>
              {busy === 'docx' ? <LatticeLoader size={18} label="" /> : <Download size={18} aria-hidden="true" />}
              {busy === 'docx' ? 'Gerando arquivo…' : 'Exportar plano (DOCX)'}
            </Button></div>
          </li>
          <li className="card stack stack--sm">
            <Presentation size={28} aria-hidden="true" />
            <h2>Pitch (PPTX)</h2>
            <p className="muted">Os slides do último pitch gerado, com os tópicos e o roteiro de fala nas anotações do apresentador. Abre no PowerPoint e no Google Slides.</p>
            <div><Button variant="primary" onClick={() => exportar('pptx')} disabled={busy !== null}>
              {busy === 'pptx' ? <LatticeLoader size={18} label="" /> : <Download size={18} aria-hidden="true" />}
              {busy === 'pptx' ? 'Gerando arquivo…' : 'Exportar pitch (PPTX)'}
            </Button></div>
          </li>
          <li className="card stack stack--sm">
            <File size={28} aria-hidden="true" />
            <h2>Quadro em branco, para imprimir</h2>
            <p className="muted">
              O quadro gcanvas com as sete etapas numeradas, para preencher à mão em sala. Abra a folha e use
              Imprimir do navegador (ou Salvar como PDF). O quadro já preenchido com as respostas do projeto
              ainda não está disponível.
            </p>
            <div className="cluster">
              <a className={buttonClass('primary')} href="/quadro-impresso" target="_blank" rel="noreferrer">
                <Printer size={18} aria-hidden="true" /> Folha A4
              </a>
              <a className={buttonClass('ghost')} href="/quadro-impresso?a3" target="_blank" rel="noreferrer">
                Folha A3
              </a>
            </div>
          </li>
        </ul>
      </div>
    </PageLayout>
  );
}
