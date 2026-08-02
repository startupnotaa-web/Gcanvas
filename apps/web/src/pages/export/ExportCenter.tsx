import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { ModuleLayout } from '../../components/ModuleLayout';
import { Download, FileText, Presentation, File } from 'lucide-react';

export function ExportCenter() {
  const { id } = useParams<{ id: string }>();
  const [exportingPDF, setExportingPDF] = useState(false);
  const [exportingDOCX, setExportingDOCX] = useState(false);
  const [exportingPPTX, setExportingPPTX] = useState(false);

  const handleExport = async (type: 'pdf' | 'docx' | 'pptx') => {
    let setLoad: React.Dispatch<React.SetStateAction<boolean>>;
    let endpoint = '';
    let filename = '';

    if (type === 'pdf') {
      setLoad = setExportingPDF;
      endpoint = `projects/${id}/export/pdf`;
      filename = 'canvas.pdf';
    } else if (type === 'docx') {
      setLoad = setExportingDOCX;
      endpoint = `projects/${id}/export/docx`;
      filename = 'plano-de-negocios.docx';
    } else {
      setLoad = setExportingPPTX;
      endpoint = `projects/${id}/export/pptx`;
      filename = 'pitch.pptx';
    }

    try {
      setLoad(true);
      const res = await api.get(endpoint, { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);

      alert(`Arquivo ${type.toUpperCase()} exportado com sucesso!`);
    } catch (err) {
      console.error(err);
      alert(`Erro ao exportar ${type.toUpperCase()}`);
    } finally {
      setLoad(false);
    }
  };

  return (
    <ModuleLayout
      projectId={id!}
      moduleId="exportar"
      moduleName="Central de Exportação"
      icon="📥"
      color="var(--brand-2)"
      framework="Gere documentos profissionais do seu projeto"
      bannerText="Exporte seu projeto para compartilhar com investidores, parceiros ou sua equipe."
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
        
        {/* PDF Export */}
        <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: 'var(--primary)' }}>
            <File size={32} />
          </div>
          <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-1)' }}>G-Canvas (PDF)</h3>
          <p style={{ margin: '0 0 24px 0', color: 'var(--text-3)', fontSize: '14px', lineHeight: '1.5' }}>
            Exporte uma visão visual do seu modelo de negócios em formato A4, ideal para impressão ou leitura rápida.
          </p>
          <button 
            onClick={() => handleExport('pdf')}
            disabled={exportingPDF}
            style={{ 
              marginTop: 'auto', background: 'var(--bg-3)', color: 'var(--primary)', 
              border: '1px solid var(--primary)', padding: '12px 24px', borderRadius: '8px', 
              fontWeight: 600, cursor: exportingPDF ? 'not-allowed' : 'pointer', width: '100%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              opacity: exportingPDF ? 0.7 : 1
            }}
          >
            {exportingPDF ? 'Gerando...' : <><Download size={18} /> Exportar PDF</>}
          </button>
        </div>

        {/* DOCX Export */}
        <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: 'var(--primary)' }}>
            <FileText size={32} />
          </div>
          <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-1)' }}>Plano de Negócios (DOCX)</h3>
          <p style={{ margin: '0 0 24px 0', color: 'var(--text-3)', fontSize: '14px', lineHeight: '1.5' }}>
            Um documento completo em formato Word, contendo todas as análises, estratégias e viabilidade do projeto.
          </p>
          <button 
            onClick={() => handleExport('docx')}
            disabled={exportingDOCX}
            style={{ 
              marginTop: 'auto', background: 'var(--bg-3)', color: 'var(--primary)', 
              border: '1px solid var(--primary)', padding: '12px 24px', borderRadius: '8px', 
              fontWeight: 600, cursor: exportingDOCX ? 'not-allowed' : 'pointer', width: '100%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              opacity: exportingDOCX ? 0.7 : 1
            }}
          >
            {exportingDOCX ? 'Gerando...' : <><Download size={18} /> Exportar DOCX</>}
          </button>
        </div>

        {/* PPTX Export */}
        <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: 'var(--primary)' }}>
            <Presentation size={32} />
          </div>
          <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-1)' }}>Pitch (PPTX)</h3>
          <p style={{ margin: '0 0 24px 0', color: 'var(--text-3)', fontSize: '14px', lineHeight: '1.5' }}>
            Apresentação estruturada para investidores, pronta para o PowerPoint. Requer que o Pitch seja gerado primeiro.
          </p>
          <button 
            onClick={() => handleExport('pptx')}
            disabled={exportingPPTX}
            style={{ 
              marginTop: 'auto', background: 'var(--bg-3)', color: 'var(--primary)', 
              border: '1px solid var(--primary)', padding: '12px 24px', borderRadius: '8px', 
              fontWeight: 600, cursor: exportingPPTX ? 'not-allowed' : 'pointer', width: '100%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              opacity: exportingPPTX ? 0.7 : 1
            }}
          >
            {exportingPPTX ? 'Gerando...' : <><Download size={18} /> Exportar PPTX</>}
          </button>
        </div>

      </div>
    </ModuleLayout>
  );
}
