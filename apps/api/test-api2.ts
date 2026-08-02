import axios from 'axios';

async function run() {
  try {
    const resAuth = await axios.post('http://localhost:3333/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    const token = resAuth.data.accessToken;

    const resProj = await axios.get('http://localhost:3333/api/projects', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const projId = resProj.data[0].id;

    const data = { campos: { ofertaValor: "test via api" }, pct_completo: 50 };
    await axios.put(`http://localhost:3333/api/projects/${projId}/modules/ideacao`, data, {
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch (err: any) {
    console.error(JSON.stringify(err.response?.data, null, 2));
  }
}
run();
