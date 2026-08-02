import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Button } from '../../components/Button';
import { HexLoader } from '../../components/HexLoader';

export function CompanySettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    cnpj: '',
    setor: '',
    tamanho: '',
    website: ''
  });

  useEffect(() => {
    // Para simplificar, estamos assumindo que a org será retornada
    const fetchOrg = async () => {
      try {
        const { data } = await api.get('/projects'); // Adjust endpoint as needed in future
        if (data.organization) {
          setFormData({
            nome: data.organization.nome || '',
            cnpj: data.organization.cnpj || '',
            setor: data.organization.setor || '',
            tamanho: data.organization.tamanho || '',
            website: data.organization.website || ''
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrg();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // await api.put('/settings/empresa', formData);
      // alert or toast success
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <HexLoader />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '600px' }}>
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 500, color: 'var(--text-1)', marginBottom: '8px' }}>Dados da Empresa</h2>
        <p style={{ fontSize: '14px', color: 'var(--text-3)' }}>Gerencie as informações da sua organização.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', textTransform: 'uppercase' }}>Nome da Empresa / Projeto</label>
          <input 
            type="text" 
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            style={{ 
              background: 'var(--bg)', border: '1px solid var(--border-1)', 
              padding: '12px 16px', borderRadius: '8px', color: 'var(--text-1)', outline: 'none' 
            }} 
          />
        </div>
        
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', textTransform: 'uppercase' }}>CNPJ (Opcional)</label>
            <input 
              type="text" 
              name="cnpj"
              value={formData.cnpj}
              onChange={handleChange}
              placeholder="00.000.000/0001-00"
              style={{ 
                background: 'var(--bg)', border: '1px solid var(--border-1)', 
                padding: '12px 16px', borderRadius: '8px', color: 'var(--text-1)', outline: 'none' 
              }} 
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', textTransform: 'uppercase' }}>Website</label>
            <input 
              type="text" 
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://"
              style={{ 
                background: 'var(--bg)', border: '1px solid var(--border-1)', 
                padding: '12px 16px', borderRadius: '8px', color: 'var(--text-1)', outline: 'none' 
              }} 
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', textTransform: 'uppercase' }}>Setor</label>
            <select 
              name="setor"
              value={formData.setor}
              onChange={handleChange}
              style={{ 
                background: 'var(--bg)', border: '1px solid var(--border-1)', 
                padding: '12px 16px', borderRadius: '8px', color: 'var(--text-1)', outline: 'none' 
              }}
            >
              <option value="">Selecione...</option>
              <option value="tecnologia">Tecnologia</option>
              <option value="saude">Saúde</option>
              <option value="educacao">Educação</option>
              <option value="varejo">Varejo</option>
              <option value="outro">Outro</option>
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', textTransform: 'uppercase' }}>Tamanho</label>
            <select 
              name="tamanho"
              value={formData.tamanho}
              onChange={handleChange}
              style={{ 
                background: 'var(--bg)', border: '1px solid var(--border-1)', 
                padding: '12px 16px', borderRadius: '8px', color: 'var(--text-1)', outline: 'none' 
              }}
            >
              <option value="">Selecione...</option>
              <option value="1-10">1-10 funcionários</option>
              <option value="11-50">11-50 funcionários</option>
              <option value="51-200">51-200 funcionários</option>
              <option value="201+">201+ funcionários</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={handleSave} disabled={saving} variant="primary">
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </Button>
      </div>
    </div>
  );
}
