import axios from 'axios';

async function run() {
  try {
    const resAuth = await axios.post('http://localhost:3333/api/auth/login', {
      email: 'admin@gcanvas.app',
      senha: 'password123'
    });
    const token = resAuth.data.accessToken;

    const resProj = await axios.get('http://localhost:3333/api/projects', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (resProj.data.length === 0) return console.log("No projects");
    const projId = resProj.data[0].id;

    const data = { campos: { ofertaValor: "test via api 3" }, pct_completo: 50 };
    const resPut = await axios.put(`http://localhost:3333/api/projects/${projId}/modules/ideacao`, data, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Success PUT:", resPut.data);
  } catch (err: any) {
    console.error(JSON.stringify(err.response?.data || err.message, null, 2));
  }
}
run();
