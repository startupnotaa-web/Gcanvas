import { test } from 'node:test';
import assert from 'node:assert/strict';
import { participacaoEquity, participacaoSafe, participacaoDivida, compararInstrumentos } from './instrumentos';

test('equity: aporte sobre pós-money', () => {
  assert.equal(participacaoEquity(1_000_000, 4_000_000), 20);
  assert.equal(participacaoEquity(0, 4_000_000), null);
});

test('SAFE: aporte sobre o teto', () => {
  assert.equal(participacaoSafe(500_000, 5_000_000), 10);
  assert.equal(participacaoSafe(500_000, 0), null);
});

test('dívida: juros simples até a conversão, depois teto', () => {
  const r = participacaoDivida(1_000_000, 12, 12, 10_000_000);
  assert.ok(r);
  assert.equal(r.valorConvertido, 1_120_000);
  assert.ok(Math.abs(r.participacaoPct - 11.2) < 1e-9);
});

test('dívida: juros zero converte só o principal', () => {
  assert.equal(participacaoDivida(1_000_000, 0, 6, 10_000_000)?.valorConvertido, 1_000_000);
});

test('comparação traz os quatro instrumentos e edital sem participação', () => {
  const r = compararInstrumentos({
    valor: 1_000_000, preMoney: 4_000_000, tetoSafe: 5_000_000, tetoDivida: 5_000_000, jurosDividaAno: 10, prazoDividaMeses: 12,
  });
  assert.deepEqual(r.map((x) => x.instrumento), ['equity', 'safe', 'divida', 'edital']);
  assert.equal(r[3].participacaoPct, null);
});
