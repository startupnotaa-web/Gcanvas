import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sumario } from './pn/Sumario';
import { Empresa } from './pn/Empresa';
import { Produtos } from './pn/Produtos';
import { Mercado } from './pn/Mercado';
import { Marketing } from './pn/Marketing';
import { Operacional } from './pn/Operacional';
import { Pessoas } from './pn/Pessoas';
import { Tecnologia } from './pn/Tecnologia';
import { Socioambiental } from './pn/Socioambiental';
import { Riscos } from './pn/Riscos';

const Financeiro = lazy(() => import('./pn/Financeiro').then(({ Financeiro }) => ({ default: Financeiro })));

export function PnRouter() {
  return (
    <Routes>
      <Route path="pn_sumario" element={<Sumario />} />
      <Route path="pn_empresa" element={<Empresa />} />
      <Route path="pn_produtos" element={<Produtos />} />
      <Route path="pn_mercado" element={<Mercado />} />
      <Route path="pn_marketing" element={<Marketing />} />
      <Route path="pn_operacional" element={<Operacional />} />
      <Route path="pn_pessoas" element={<Pessoas />} />
      <Route path="pn_tecnologia" element={<Tecnologia />} />
      <Route path="pn_socioamb" element={<Socioambiental />} />
      <Route path="pn_financeiro" element={<Financeiro />} />
      <Route path="pn_risco" element={<Riscos />} />
      <Route path="*" element={<Navigate to="pn_sumario" replace />} />
    </Routes>
  );
}
