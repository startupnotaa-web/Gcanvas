import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fatosDoPitch, resumirEvidenciasPitch } from './pitch';

const ev = (tipo: string, apoia: boolean | null = true) => ({ id: Math.random().toString(36), tipo, data: '2026-11-20', resumo: 'x', apoia });

const lista = [
  { id: 'h1', texto: 'Produtores percebem a praga tarde', categoria: 'problema', status: 'validada', experimento: '', criterio: '', meta: 5, evidencias: [ev('entrevista'), ev('entrevista')], criadaEm: '2026-11-10' },
  { id: 'h2', texto: 'Produtores pagariam por drone', categoria: 'receita', status: 'invalidada', aprendizado: 'Quem paga é a cooperativa', experimento: '', criterio: '', meta: 0, evidencias: [ev('entrevista', false)], criadaEm: '2026-11-09' },
  { id: 'h3', texto: 'Foto no celular basta', categoria: 'solucao', status: 'em_teste', experimento: '', criterio: '', meta: 0, evidencias: [ev('teste')], criadaEm: '2026-11-12' },
  { id: 'h4', texto: 'Sugestão pendente', categoria: 'canais', status: 'nao_testada', experimento: '', criterio: '', meta: 0, evidencias: [ev('venda')], pendente: true, criadaEm: '2026-11-12' },
];

test('conta hipóteses, registros e pivôs só das hipóteses aceitas', () => {
  const e = resumirEvidenciasPitch({ hipoteses: { campos: { lista } } });
  assert.equal(e.hipoteses.total, 3);
  assert.equal(e.hipoteses.validadas, 1);
  assert.equal(e.hipoteses.invalidadas, 1);
  assert.deepEqual(e.registros, { entrevistas: 3, testes: 1, vendas: 0, dados: 0 });
  assert.equal(e.pivos.length, 1);
  assert.match(e.pivos[0].aprendizado, /cooperativa/);
  assert.equal(e.validadas[0].categoria, 'problema');
});

test('projeto vazio: lacunas em todas as seções principais, sem fatos inventados', () => {
  const e = resumirEvidenciasPitch({});
  const secoes = new Set(e.lacunas.map((l) => l.secao));
  for (const s of ['sintese', 'problema', 'cliente', 'solucao', 'mercado', 'concorrencia', 'modelo', 'tracao', 'equipe', 'pedido']) {
    assert.ok(secoes.has(s as any), `falta lacuna de ${s}`);
  }
  const fatos = fatosDoPitch(e);
  assert.equal(fatos.length, 1);
  assert.match(fatos[0], /Estágio atual/);
});

test('problema descrito mas sem validação vira lacuna de evidência, não de texto', () => {
  const e = resumirEvidenciasPitch({ ideacao: { campos: { problemas: 'Perda de colheita' } } });
  const prob = e.lacunas.find((l) => l.secao === 'problema')!;
  assert.equal(prob.destino, 'hipoteses');
  assert.match(prob.texto, /Como vocês sabem/);
});

test('fatos trazem só números calculados e o texto da pessoa', () => {
  const e = resumirEvidenciasPitch({
    hipoteses: { campos: { lista } },
    kpi: { campos: { metricaPrincipal: 'Produtores ativos por semana: de 0 para 300' } },
  });
  const fatos = fatosDoPitch(e).join('\n');
  assert.match(fatos, /3 hipóteses registradas: 1 validada, 1 invalidada, 1 em teste/);
  assert.match(fatos, /3 entrevistas, 1 teste, 0 vendas/);
  assert.match(fatos, /Pivô: a hipótese "Produtores pagariam por drone"/);
  assert.match(fatos, /Métrica principal e meta: Produtores ativos/);
  assert.ok(!e.lacunas.some((l) => l.texto.includes('métrica principal não foi definida')));
});

import { FORMATOS_PITCH, enumDoFormato, formatoPitch } from './pitchFormatos';
import { NOME_SECAO } from './pitch';

test('formatos: ids únicos, numeração contínua, seções conhecidas e duração positiva', () => {
  const ids = FORMATOS_PITCH.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const f of FORMATOS_PITCH) {
    assert.ok(f.duracaoMin > 0, f.id);
    assert.equal(f.slidesCount, f.estrutura.length);
    f.estrutura.forEach((parte, i) => {
      assert.equal(parte.numero, i + 1, `${f.id} ${parte.titulo}`);
      assert.ok(parte.secao in NOME_SECAO, `${f.id}: seção ${parte.secao}`);
    });
  }
  // formatos de banca vêm primeiro e os ids antigos continuam existindo
  assert.equal(FORMATOS_PITCH[0].grupo, 'banca');
  for (const antigo of ['sequoia', 'yc', 'airbnb', 'kawasaki', 'a16z', 'esg']) assert.ok(formatoPitch(antigo), antigo);
  assert.equal(formatoPitch('SEQUOIA')?.id, 'sequoia');
  assert.equal(enumDoFormato('banca'), 'KAWASAKI');
  assert.equal(enumDoFormato('desconhecido'), 'SEQUOIA');
});

test('estratégia, VRIO e forças entram como fatos, sem nota', () => {
  const e = resumirEvidenciasPitch({
    pn_marketing: { campos: { estrategia_generica: 'Diferenciação' } },
    pn_empresa: { campos: { vrio_valioso: 'Sim', vrio_raro: 'Sim', vrio_imitacao: 'Não', vrio_organizacao: 'Sim' } },
    pn_mercado: { campos: { forca_rivalidade: 'Alta', forca_entrantes: 'Baixa' } },
  });
  const fatos = fatosDoPitch(e).join('\n');
  assert.match(fatos, /Estratégia genérica escolhida: Diferenciação\./);
  assert.match(fatos, /VRIO\) atendidos: 3 de 4\./);
  assert.match(fatos, /alta intensidade \(Porter\): 1 de 5\./);
  assert.equal(e.lacunas.some((l) => l.destino === 'pn/pn_marketing' || l.destino === 'pn/pn_empresa'), false);
});

test('sem estratégia e sem VRIO, o pitch aponta as lacunas nas páginas certas', () => {
  const e = resumirEvidenciasPitch({});
  assert.ok(e.lacunas.some((l) => l.destino === 'pn/pn_marketing'));
  assert.ok(e.lacunas.some((l) => l.destino === 'pn/pn_empresa'));
  assert.equal(e.vrioAtendidos, null);
  assert.equal(e.forcasAltas, null);
});
