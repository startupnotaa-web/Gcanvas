import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { NewProject } from './pages/NewProject';
import { OAuthCallback } from './pages/OAuthCallback';
import { CanvasRouter } from './pages/CanvasRouter';
import { PnRouter } from './pages/PnRouter';

import { PmfValidation } from './pages/pmf/PmfValidation';
import { PitchGenerator } from './pages/pitch/PitchGenerator';
import { PitchPresentation } from './pages/pitch/PitchPresentation';
import { NotFound } from './components/NotFound';
import { Projects } from './pages/Projects';
import { Diagnostico } from './pages/Diagnostico';
import { PesquisaMercado } from './pages/mercado/PesquisaMercado';
import { InvestidoresMatching } from './pages/investidores/InvestidoresMatching';
import { ProjectTeam } from './pages/equipe/ProjectTeam';
import { ExportCenter } from './pages/export/ExportCenter';
import { Landing } from './pages/Landing';

import { SettingsLayout } from './pages/settings/SettingsLayout';
import { ProfileSettings } from './pages/settings/ProfileSettings';
import { CompanySettings } from './pages/settings/CompanySettings';
import { SocialSettings } from './pages/settings/SocialSettings';
import { SecuritySettings } from './pages/settings/SecuritySettings';
import { NotificationSettings } from './pages/settings/NotificationSettings';
import { PlanSettings } from './pages/settings/PlanSettings';
import { PrivacySettings } from './pages/settings/PrivacySettings';
import { AdvancedSettings } from './pages/settings/AdvancedSettings';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/callback" element={<OAuthCallback />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/app/projeto/:id/pitch/:pitchId/apresentar" element={<PitchPresentation />} />
          
          <Route element={<Layout />}>
            {/* Fase 1: CRUD de Projetos */}
            <Route path="/app" element={<Dashboard />} />
            <Route path="/app/projetos" element={<Projects />} />
            <Route path="/app/projetos/novo" element={<NewProject />} />
            
            {/* Telas Contextuais */}
            <Route path="/app/projeto/:id" element={<Navigate to="canvas" replace />} />
            <Route path="/app/projeto/:id/equipe" element={<ProjectTeam />} />
            <Route path="/app/projeto/:id/diagnostico" element={<Diagnostico />} />
            <Route path="/app/projeto/:id/mercado" element={<PesquisaMercado />} />
            <Route path="/app/projeto/:id/investidores" element={<InvestidoresMatching />} />
            <Route path="/app/projeto/:id/exportar" element={<ExportCenter />} />

            {/* Fase 3: Canvas */}
            <Route path="/app/projeto/:id/canvas/*" element={<CanvasRouter />} />
            
            {/* Fase 4: Plano de Negócios */}
            <Route path="/app/projeto/:id/pn/*" element={<PnRouter />} />
            
            {/* Fase 5: Validação e Pitch */}
            <Route path="/app/projeto/:id/validacao" element={<PmfValidation />} />
            <Route path="/app/projeto/:id/pitch" element={<PitchGenerator />} />
            
            {/* Parte B: Configurações */}
            <Route path="/app/configuracoes" element={<SettingsLayout />}>
              <Route path="perfil" element={<ProfileSettings />} />
              <Route path="empresa" element={<CompanySettings />} />
              <Route path="social" element={<SocialSettings />} />
              <Route path="seguranca" element={<SecuritySettings />} />
              <Route path="notificacoes" element={<NotificationSettings />} />
              <Route path="plano" element={<PlanSettings />} />
              <Route path="privacidade" element={<PrivacySettings />} />
              <Route path="avancado" element={<AdvancedSettings />} />
              <Route index element={<Navigate to="perfil" replace />} />
            </Route>

            {/* Redirecionamentos de Segurança */}
            <Route path="/dashboard/*" element={<Navigate to="/app" replace />} />
            <Route path="/" element={<Navigate to="/app" replace />} />
            
            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Route>
        </Route>
        
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
