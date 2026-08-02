import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Button } from '../../components/Button';
import { HexLoader } from '../../components/HexLoader';

export function ProfileSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    cargo: '',
    avatar_url: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get('/settings');
        setFormData({
          nome: data.nome || '',
          telefone: data.telefone || '',
          cargo: data.cargo || '',
          avatar_url: data.avatar_url || ''
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/settings/perfil', formData);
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
        <h2 style={{ fontSize: '20px', fontWeight: 500, color: 'var(--text-1)', marginBottom: '8px' }}>Perfil Pessoal</h2>
        <p style={{ fontSize: '14px', color: 'var(--text-3)' }}>Gerencie suas informações pessoais e de contato.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', textTransform: 'uppercase' }}>Nome Completo</label>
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
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', textTransform: 'uppercase' }}>Telefone</label>
            <input 
              type="text" 
              name="telefone"
              value={formData.telefone}
              onChange={handleChange}
              placeholder="(00) 00000-0000"
              style={{ 
                background: 'var(--bg)', border: '1px solid var(--border-1)', 
                padding: '12px 16px', borderRadius: '8px', color: 'var(--text-1)', outline: 'none' 
              }} 
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-2)', textTransform: 'uppercase' }}>Cargo / Ocupação</label>
            <input 
              type="text" 
              name="cargo"
              value={formData.cargo}
              onChange={handleChange}
              placeholder="Ex: CEO, Founder, Desenvolvedor"
              style={{ 
                background: 'var(--bg)', border: '1px solid var(--border-1)', 
                padding: '12px 16px', borderRadius: '8px', color: 'var(--text-1)', outline: 'none' 
              }} 
            />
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
