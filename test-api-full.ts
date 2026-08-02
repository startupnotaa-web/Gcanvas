import axios from 'axios';
import { randomUUID } from 'crypto';

async function run() {
  const api = axios.create({ baseURL: 'http://localhost:3333/api' });
  const uuid = randomUUID();
  const email = `test-${uuid}@test.com`;
  const senha = 'password123';
  
  try {
    // 1. Register
    const resReg = await api.post('/auth/register', { nome: 'Test', email, senha, perfil: 'EMPREENDEDOR' });
    const token = resReg.data.accessToken;
    console.log('Registered, token:', token.substring(0,10) + '...');
    
    // 2. Create Project
    const resProj = await api.post('/projects', { nome: 'Proj Test', setor: 'Tech', estagio: 'Ideacao', objetivo: 'Test' }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const projectId = resProj.data.id;
    console.log('Created project:', projectId);
    
    // 3. Update Module Data
    const modData = { campos: { cenarios: 'test data' }, pct_completo: 10 };
    const resPut = await api.put(`/projects/${projectId}/modules/ideacao`, modData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Update module res:', resPut.status);
    
    // 4. Get Project to verify
    const resGet = await api.get(`/projects/${projectId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Get project modules:', JSON.stringify(resGet.data.modules, null, 2));
    
  } catch (err: any) {
    console.error('API Error:', JSON.stringify(err.response?.data || err.message, null, 2));
  }
}
run();
