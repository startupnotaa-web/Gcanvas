import { Routes, Route, Navigate } from 'react-router-dom';
import { Ideacao } from './canvas/Ideacao';
import { Ideario } from './canvas/Ideario';
import { Swot } from './canvas/Swot';
import { Inovacao } from './canvas/Inovacao';
import { Gerenciais } from './canvas/Gerenciais';
import { Kpis } from './canvas/Kpis';
import { Canvas } from './canvas/Canvas';

export function CanvasRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="ideacao" replace />} />
      <Route path="ideacao" element={<Ideacao />} />
      <Route path="ideario" element={<Ideario />} />
      <Route path="swot" element={<Swot />} />
      <Route path="inovacao" element={<Inovacao />} />
      <Route path="gerenciais" element={<Gerenciais />} />
      <Route path="kpi" element={<Kpis />} />
      <Route path="canvas" element={<Canvas />} />
    </Routes>
  );
}
