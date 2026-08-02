import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { routes } from '../lib/routes';
import { api } from '../lib/api';
import { createProjectSchema } from '@gcanvas/shared';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

export function NewProject() {
  const [nome, setNome] = useState('');
  const [setor, setSetor] = useState('');
  const [estagio, setEstagio] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = createProjectSchema.parse({ nome, setor, estagio, objetivo });
      const response = await api.post('/projects', data);
      navigate(routes.canvasBase(response.data.id));
    } catch (err: any) {
      if (err.issues) {
        setError(err.issues[0].message);
      } else {
        setError(err.response?.data?.error?.message || 'Erro ao criar projeto');
      }
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="terminal-header">G-CANVAS :: NOVO PROJETO</div>
      <h2 style={{ marginBottom: '32px' }}>Inicializar Nova Startup</h2>

      <form onSubmit={handleSubmit}>
        <Card>
          <div className="form-group">
          <label className="form-label">Nome da Startup / Projeto</label>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: SpaceX" required />
        </div>

        <div className="form-group">
          <label className="form-label">Setor de Atuação</label>
          <input value={setor} onChange={(e) => setSetor(e.target.value)} placeholder="Ex: Aeroespacial, EdTech, FinTech" required />
        </div>

        <div className="form-group">
          <label className="form-label">Estágio Atual</label>
          <select value={estagio} onChange={(e) => setEstagio(e.target.value)} required>
            <option value="">Selecione o estágio</option>
            <option value="Ideacao">Ideação</option>
            <option value="Validacao">Validação (MVP)</option>
            <option value="Tracao">Tração</option>
            <option value="Escala">Escala</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Objetivo Principal</label>
          <textarea 
            value={objetivo} 
            onChange={(e) => setObjetivo(e.target.value)} 
            placeholder="Qual o objetivo principal do projeto neste momento?"
            rows={4}
            required 
          />
        </div>

        {error && <div className="error-text" style={{ marginBottom: '16px' }}>{error}</div>}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
          <Button type="button" onClick={() => navigate(routes.dashboard())} variant="ghost">CANCELAR</Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'CRIANDO...' : 'CRIAR PROJETO'}
          </Button>
        </div>
        </Card>
      </form>
    </div>
  );
}
