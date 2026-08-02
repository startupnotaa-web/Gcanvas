import axios from 'axios';

async function run() {
  try {
    // login
    const resAuth = await axios.post('http://localhost:3333/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    const token = resAuth.data.accessToken;
    console.log("Token:", token.substring(0, 10));

    // get projects
    const resProj = await axios.get('http://localhost:3333/api/projects', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (resProj.data.length === 0) return console.log("No projects");
    const projId = resProj.data[0].id;
    console.log("Project:", projId);

    // put module
    const data = { campos: { ofertaValor: "test via api" }, pct_completo: 50 };
    const resPut = await axios.put(`http://localhost:3333/api/projects/${projId}/modules/ideacao`, data, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("PUT Result:", resPut.data);
  } catch (err: any) {
    console.error("API Error:", err.response?.data || err.message);
  }
}
run();
