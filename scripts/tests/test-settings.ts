import axios from 'axios';
import { randomUUID } from 'crypto';

async function run() {
  const api = axios.create({ baseURL: 'http://localhost:3333/api' });
  const uuid = randomUUID();
  const email = `test-${uuid}@test.com`;
  
  try {
    const resReg = await api.post('/auth/register', { nome: 'Test', email, senha: 'password123', perfil: 'EMPREENDEDOR' });
    const token = resReg.data.accessToken;
    
    const resPut = await api.put(`/settings/perfil`, { nome: 'New Name', telefone: '123' }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Update settings res:', resPut.status);
    
  } catch (err: any) {
    console.error('API Error:', JSON.stringify(err.response?.data || err.message, null, 2));
  }
}
run();
