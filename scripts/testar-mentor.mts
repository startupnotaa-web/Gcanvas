/**
 * Testa a lógica pura da tela do Mentor (apps/web/src/lib/mentorCore.ts): mensagens de erro,
 * prazo da chamada, parágrafos, pergunta final e contador do dia.
 * Uso: npx tsx scripts/testar-mentor.mts
 */
import {
  PrazoEsgotadoError,
  comPrazo,
  erroDoMentor,
  paragrafos,
  respostaJaSalva,
  restantesTexto,
  separarPergunta,
} from '../apps/web/src/lib/mentorCore.ts';

let falhas = 0;
const esperar = (nome: string, real: unknown, esperado: unknown) => {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) falhas++;
  console.log(`${ok ? '✓' : '✗'} ${nome}${ok ? '' : `\n    esperado: ${JSON.stringify(esperado)}\n    obtido:   ${JSON.stringify(real)}`}`);
};

const http = (status: number, error?: { code?: string; message?: string }) => ({ response: { status, data: error ? { error } : {} } });
const resumo = (e: ReturnType<typeof erroDoMentor>) => ({ tipo: e.tipo, titulo: e.titulo, texto: e.texto, repetir: e.repetir });

console.log('— Erros: o que aconteceu + como resolver —');
esperar(
  '429 MENTOR_LIMITE_DIARIO usa a mensagem da API, dividida em título e texto, e não oferece repetir',
  resumo(erroDoMentor(http(429, { code: 'MENTOR_LIMITE_DIARIO', message: 'Você usou as 30 mensagens do Mentor de hoje. O limite volta amanhã; seu projeto e a conversa continuam salvos.' }))),
  { tipo: 'limite-diario', titulo: 'Você usou as 30 mensagens do Mentor de hoje.', texto: 'O limite volta amanhã; seu projeto e a conversa continuam salvos.', repetir: false },
);
esperar(
  '429 sem código = limite por minuto',
  resumo(erroDoMentor(http(429, { code: 'RATE_LIMIT', message: 'Muitas requisições, tente novamente mais tarde' }))),
  { tipo: 'limite-minuto', titulo: 'Muitas mensagens seguidas.', texto: 'Espere 1 minuto. Sua mensagem continua aqui.', repetir: true },
);
esperar(
  '503 AI_UNAVAILABLE usa a mensagem da API',
  resumo(erroDoMentor(http(503, { code: 'AI_UNAVAILABLE', message: 'A IA está ocupada no momento. Seus dados estão salvos; tente de novo em 1 minuto.' }))),
  { tipo: 'ia-ocupada', titulo: 'A IA está ocupada no momento.', texto: 'Seus dados estão salvos; tente de novo em 1 minuto.', repetir: true },
);
esperar(
  '404 = projeto não encontrado, sem repetir',
  resumo(erroDoMentor(http(404, { code: 'NOT_FOUND', message: 'Projeto não encontrado' }))),
  { tipo: 'nao-encontrado', titulo: 'Não encontramos o projeto.', texto: 'Recarregue a página.', repetir: false },
);
esperar(
  'sem resposta (rede) = sem conexão',
  resumo(erroDoMentor({ code: 'ERR_NETWORK', message: 'Network Error' })),
  { tipo: 'sem-conexao', titulo: 'Sem conexão.', texto: 'Sua mensagem continua aqui; tente de novo.', repetir: true },
);
esperar(
  'prazo de 55 s esgotado',
  resumo(erroDoMentor(new PrazoEsgotadoError(55000))),
  { tipo: 'demorou', titulo: 'O Mentor não respondeu a tempo.', texto: 'Sua mensagem continua aqui; tente de novo.', repetir: true },
);
esperar(
  '500 genérico',
  resumo(erroDoMentor(http(500, { code: 'INTERNAL_SERVER_ERROR', message: 'Erro interno do servidor' }))),
  { tipo: 'outro', titulo: 'O Mentor não conseguiu responder.', texto: 'Sua mensagem continua aqui; tente de novo.', repetir: true },
);
esperar(
  '503 sem AI_UNAVAILABLE não mostra texto técnico',
  erroDoMentor(http(503)).tipo,
  'outro',
);
esperar(
  'limite diário sem mensagem da API tem texto próprio',
  resumo(erroDoMentor(http(429, { code: 'MENTOR_LIMITE_DIARIO' }))),
  { tipo: 'limite-diario', titulo: 'Você usou as mensagens do Mentor de hoje.', texto: 'O limite volta amanhã; seu projeto e a conversa continuam salvos.', repetir: false },
);
esperar('cancelamento ao sair da tela é reconhecido', erroDoMentor({ code: 'ERR_CANCELED', name: 'CanceledError' }).tipo, 'cancelado');

console.log('— Prazo da chamada —');
const nuncaResponde = (signal: AbortSignal) =>
  new Promise<string>((_, rej) => signal.addEventListener('abort', () => rej(Object.assign(new Error('canceled'), { code: 'ERR_CANCELED' }))));
try {
  await comPrazo(nuncaResponde, 30);
  esperar('estoura o prazo', 'resolveu', 'PrazoEsgotadoError');
} catch (e) {
  esperar('estoura o prazo com PrazoEsgotadoError (e aborta a requisição)', (e as Error).name, 'PrazoEsgotadoError');
}
{
  const ctrl = new AbortController();
  const p = comPrazo(nuncaResponde, 5000, ctrl.signal);
  ctrl.abort();
  try {
    await p;
    esperar('cancelamento externo', 'resolveu', 'ERR_CANCELED');
  } catch (e) {
    esperar('cancelamento externo repassa o erro original, não o de prazo', (e as any).code, 'ERR_CANCELED');
  }
}
esperar('resposta dentro do prazo passa direto', await comPrazo(async () => 'ok', 1000), 'ok');

console.log('— Texto do Mentor: texto puro em parágrafos —');
esperar('quebra em \\n\\n e apara', paragrafos('Primeiro.\n\n  Segundo.  \n\n\n\nTerceiro?'), ['Primeiro.', 'Segundo.', 'Terceiro?']);
esperar('linhas só com espaço também separam', paragrafos('A.\n   \nB?'), ['A.', 'B?']);
esperar('tira marcas de markdown sem virar HTML', paragrafos('**Atenção:** veja __isto__.\n\n### Título\n- um\n* dois'), ['Atenção: veja isto.', 'Título\n• um\n• dois']);
esperar('HTML continua texto', paragrafos('<b>oi</b>'), ['<b>oi</b>']);

console.log('— Pergunta final (sublinhada na última resposta) —');
esperar('separa a última frase com ?', separarPergunta('A dor vem antes. Quem sentiria falta e por quê?'), { antes: 'A dor vem antes. ', pergunta: 'Quem sentiria falta e por quê?' });
esperar('parágrafo que é só a pergunta', separarPergunta('E se o preço dobrar?'), { antes: '', pergunta: 'E se o preço dobrar?' });
esperar('duas perguntas seguidas: só a última', separarPergunta('Quem paga? E quem usa?'), { antes: 'Quem paga? ', pergunta: 'E quem usa?' });
esperar('aspas antes do espaço', separarPergunta('Você disse “mais completa.” O que isso muda?'), { antes: 'Você disse “mais completa.” ', pergunta: 'O que isso muda?' });
esperar('quebra de linha separa', separarPergunta('• um\n• dois\nQual vem primeiro?'), { antes: '• um\n• dois\n', pergunta: 'Qual vem primeiro?' });
esperar('sem ? no fim: nada', separarPergunta('Isto é uma afirmação.'), null);

console.log('— Contador do dia —');
esperar('plural', restantesTexto(12), 'Restam 12 mensagens hoje');
esperar('singular', restantesTexto(1), 'Resta 1 mensagem hoje');
esperar('zero', restantesTexto(0), 'As mensagens de hoje acabaram. O limite volta amanhã.');

console.log('— Depois de prazo esgotado ou queda de rede: a resposta pode ter sido salva —');
const hist = (...m: [string, string, string][]) => m.map(([papel, texto, em]) => ({ papel: papel as 'aluno' | 'mentor', texto, em }));
esperar(
  'última troca nova com o mesmo texto = já salva',
  respostaJaSalva(hist(['aluno', 'Oi?', 't1'], ['mentor', 'Olá?', 't1'], ['aluno', 'Minha pergunta', 't2'], ['mentor', 'Resposta?', 't2']), 'Minha pergunta', 't1'),
  true,
);
esperar(
  'mesmo texto, mas é a troca antiga (mesmo em) = não salva',
  respostaJaSalva(hist(['aluno', 'Minha pergunta', 't1'], ['mentor', 'Resposta?', 't1']), 'Minha pergunta', 't1'),
  false,
);
esperar('histórico vazio = não salva', respostaJaSalva([], 'Minha pergunta', null), false);
esperar(
  'conversa vazia antes e agora tem a troca = já salva',
  respostaJaSalva(hist(['aluno', 'Minha pergunta', 't2'], ['mentor', 'Resposta?', 't2']), '  Minha pergunta ', null),
  true,
);

if (falhas) {
  console.log(`\n${falhas} falha(s).`);
  process.exit(1);
}
console.log('\nTudo certo.');
