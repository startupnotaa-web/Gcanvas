import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatoPitch } from '@gcanvas/shared';
import { numerosSemOrigem, promptPitch } from './pitchIa';

const banca = formatoPitch('banca')!;

test('prompt: estrutura do formato, fatos e lacunas, sem nota e sem inventar', () => {
  const p = promptPitch(
    'Vigia do Pomar',
    banca,
    '- ideacao.problemas: Perda de colheita por praga',
    ['Registros de evidência: 12 entrevistas, 2 testes, 0 vendas, 0 dados.'],
    [{ secao: 'pedido', texto: 'Quanto vocês precisam e para quê?', destino: 'canvas/kpi' }],
  );
  assert.match(p, /exatamente 8/);
  assert.match(p, /7\. Estágio, aprendizados e próximos passos/);
  assert.match(p, /12 entrevistas/);
  assert.match(p, /Quanto vocês precisam e para quê/);
  assert.match(p, /Não invente números/);
  assert.match(p, /\[a completar/);
  assert.match(p, /Não dê notas/);
  assert.match(p, /perguntasBanca/);
});

test('prompt: formatos curtos pedem menos itens por slide', () => {
  const p = promptPitch('X', formatoPitch('elevador')!, '', [], []);
  assert.match(p, /no máximo 3 itens/);
  assert.match(p, /exatamente 3/);
  assert.match(p, /nenhum registro de evidência/);
});

test('números sem origem: aponta o que não está nos módulos nem nos fatos', () => {
  const fontes = ['- kpi.faturamento: R$ 12.000 por mês', 'Registros de evidência: 15 entrevistas, 0 testes.'];
  const gerado = ['Já fizemos 15 entrevistas', 'Faturamento de R$ 12000 por mês', 'Crescemos 40% ao mês com 250 clientes', 'Em 3 passos'];
  assert.deepEqual(numerosSemOrigem(gerado, fontes).sort(), ['250', '40']);
});

test('números sem origem: nada a conferir quando tudo vem das fontes', () => {
  assert.deepEqual(numerosSemOrigem(['15 entrevistas'], ['15 entrevistas registradas']), []);
});
