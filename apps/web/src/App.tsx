import { lazy, Suspense, type ComponentType } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
 nick
import { LatticeLoader } from './components/LatticeLoader';
import { ProtectedRoute } from './components/ProtectedRoute';

import { Landing } from './pages/landing/Landing';
import { LatticeLoader } from './components/LatticeLoader';
 main
import { RouteErrorBoundary } from './components/RouteErrorBoundary';

const named = <T extends Record<string, ComponentType<any>>, K extends keyof T>(
  load: () => Promise<T>,
  key: K,
) => lazy(() => load().then((m) => ({ default: m[key] })));

const Termos = named(() => import('./pages/legal/Legal'), 'Termos');
const QuadroImpresso = named(() => import('./pages/impresso/QuadroImpresso'), 'QuadroImpresso');
const Privacidade = named(() => import('./pages/legal/Legal'), 'Privacidade');
 nick
const Landing = named(() => import('./pages/landing/Landing'), 'Landing');

const ProtectedRoute = named(() => import('./components/ProtectedRoute'), 'ProtectedRoute');
 main
const LandingV2 = import.meta.env.DEV
  ? named(() => import('./pages/landing/v2/LandingV2'), 'LandingV2')
  : null;
const LandingV3 = import.meta.env.DEV
  ? named(() => import('./pages/landing/v3/LandingV3'), 'LandingV3')
  : null;
const Layout = named(() => import('./components/Layout'), 'Layout');
const NotFound = named(() => import('./components/NotFound'), 'NotFound');
const Login = named(() => import('./pages/Login'), 'Login');
const Register = named(() => import('./pages/Register'), 'Register');
const ProjectHome = named(() => import('./pages/ProjectHome'), 'ProjectHome');
const NewProject = named(() => import('./pages/NewProject'), 'NewProject');
const OAuthCallback = named(() => import('./pages/OAuthCallback'), 'OAuthCallback');
const CanvasRouter = named(() => import('./pages/CanvasRouter'), 'CanvasRouter');
const PnRouter = named(() => import('./pages/PnRouter'), 'PnRouter');
const PmfValidation = named(() => import('./pages/pmf/PmfValidation'), 'PmfValidation');
const PitchGenerator = named(() => import('./pages/pitch/PitchGenerator'), 'PitchGenerator');
const PitchPresentation = named(() => import('./pages/pitch/PitchPresentation'), 'PitchPresentation');
const Projects = named(() => import('./pages/Projects'), 'Projects');
const Glossario = named(() => import('./pages/Glossario'), 'Glossario');
const Diagnostico = named(() => import('./pages/Diagnostico'), 'Diagnostico');
const PesquisaMercado = named(() => import('./pages/mercado/PesquisaMercado'), 'PesquisaMercado');
const QuadroHipoteses = named(() => import('./pages/hipoteses/QuadroHipoteses'), 'QuadroHipoteses');
const InvestidoresMatching = named(() => import('./pages/investidores/InvestidoresMatching'), 'InvestidoresMatching');
const ProjectTeam = named(() => import('./pages/equipe/ProjectTeam'), 'ProjectTeam');
const PainelTurma = named(() => import('./pages/incubacao/PainelTurma'), 'PainelTurma');
const Mentor = named(() => import('./pages/mentor/Mentor'), 'Mentor');
const ExportCenter = named(() => import('./pages/export/ExportCenter'), 'ExportCenter');

const SettingsLayout = named(() => import('./pages/settings/SettingsLayout'), 'SettingsLayout');
const ProfileSettings = named(() => import('./pages/settings/ProfileSettings'), 'ProfileSettings');
const CompanySettings = named(() => import('./pages/settings/CompanySettings'), 'CompanySettings');
const SocialSettings = named(() => import('./pages/settings/SocialSettings'), 'SocialSettings');
const SecuritySettings = named(() => import('./pages/settings/SecuritySettings'), 'SecuritySettings');
const NotificationSettings = named(() => import('./pages/settings/NotificationSettings'), 'NotificationSettings');
const PlanSettings = named(() => import('./pages/settings/PlanSettings'), 'PlanSettings');
const PrivacySettings = named(() => import('./pages/settings/PrivacySettings'), 'PrivacySettings');
const AdvancedSettings = named(() => import('./pages/settings/AdvancedSettings'), 'AdvancedSettings');

function AppRoutes() {
  const { key } = useLocation();
  return (
    <RouteErrorBoundary locationKey={key}>
      <Suspense fallback={<div className="app route-loading"><LatticeLoader size={30} label="Carregando página…" /></div>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        {LandingV2 && <Route path="/landing-v2" element={<LandingV2 />} />}
        {LandingV3 && <Route path="/landing-v3" element={<LandingV3 />} />}
        <Route path="/termos" element={<Termos />} />
        <Route path="/quadro-impresso" element={<QuadroImpresso />} />
        <Route path="/privacidade" element={<Privacidade />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/callback" element={<OAuthCallback />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/app/projeto/:id/pitch/:pitchId/apresentar" element={<PitchPresentation />} />
          
          <Route element={<Layout />}>
            {/* Fase 1: CRUD de Projetos */}
            <Route path="/app" element={<Navigate to="/app/projetos" replace />} />
            <Route path="/app/projetos" element={<Projects />} />
            <Route path="/app/projetos/novo" element={<NewProject />} />
            <Route path="/app/incubacao" element={<PainelTurma />} />
            <Route path="/app/glossario" element={<Glossario />} />
            
            {/* Telas Contextuais */}
            <Route path="/app/projeto/:id" element={<ProjectHome />} />
            <Route path="/app/projeto/:id/equipe" element={<ProjectTeam />} />
            <Route path="/app/projeto/:id/diagnostico" element={<Diagnostico />} />
            <Route path="/app/projeto/:id/mercado" element={<PesquisaMercado />} />
            <Route path="/app/projeto/:id/hipoteses" element={<QuadroHipoteses />} />
            <Route path="/app/projeto/:id/mentor" element={<Mentor />} />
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
      </Suspense>
    </RouteErrorBoundary>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
