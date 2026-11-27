import { PnPage } from './PnPage';

const NIVEIS = ['Escolha uma opção', 'Baixa', 'Média', 'Alta'];
const FORCAS = [
  { key: 'forca_rivalidade', nome: 'Rivalidade entre concorrentes', label: 'Quão forte é a disputa entre os concorrentes?', hint: 'Quantos concorrentes disputam o mesmo cliente, e quão parecidas são as ofertas?' },
  { key: 'forca_entrantes', nome: 'Entrada de novos concorrentes', label: 'Quão fácil é um novo concorrente entrar no setor?', hint: 'Custos, licenças, tecnologia e acesso a canais que barram quem chega.' },
  { key: 'forca_substitutos', nome: 'Substitutos', label: 'Quão fácil é o cliente trocar por outra solução?', hint: 'Outras formas de resolver o mesmo problema, mesmo de outro setor.' },
  { key: 'forca_fornecedores', nome: 'Poder dos fornecedores', label: 'Quanto os fornecedores mandam nos seus custos e prazos?', hint: 'Quantas opções de fornecedor você tem e quanto depende de cada um.' },
  { key: 'forca_clientes', nome: 'Poder dos clientes', label: 'Quanto os clientes negociam preço e condições?', hint: 'Quanto custa para o cliente trocar, e quantas alternativas ele tem.' },
];

export const Mercado = () => (
  <PnPage
    moduleId="pn_mercado"
    framework="TAM / SAM / SOM e cinco forças de Porter"
    banner="O mercado é o ambiente em que você opera. Defina o tamanho da oportunidade, conheça o cliente ideal e avalie a pressão do setor sobre o seu negócio."
    fields={[
      { key: 'tamanho', label: 'Qual é o tamanho do seu mercado?', hint: 'Diga o mercado total (TAM), o que você alcança (SAM) e o que consegue conquistar (SOM).' },
      { key: 'persona', label: 'Quem é o cliente ideal?', hint: 'Dados demográficos e de comportamento.' },
      { key: 'concorrentes', label: 'Quem são os concorrentes?', hint: 'Diretos e indiretos.' },
      { key: 'tendencias', label: 'O que está mudando no seu setor?', hint: 'Olhe para os próximos 3 a 5 anos.' },
      ...FORCAS.map((f) => ({ key: f.key, label: f.label, hint: f.hint, opcoes: NIVEIS })),
      {
        key: 'forcas_evidencias',
        label: 'Que evidências sustentam essas avaliações?',
        hint: 'Preços praticados, entrevistas, dados de mercado. Sem evidência, a avaliação é palpite.',
      },
    ]}
    resumo={(campos) => {
      const altas = FORCAS.filter((f) => campos[f.key] === 'Alta');
      const preenchidas = FORCAS.filter((f) => campos[f.key]).length;
      if (preenchidas === 0) return <p className="muted">Avalie as cinco forças para ver o resumo do setor.</p>;
      return (
        <p>
          Forças avaliadas como alta intensidade: <span className="num">{altas.length}</span> de {FORCAS.length}.
          {altas.length > 0 && ` ${altas.map((f) => f.nome).join(', ')}.`} Quanto mais forças em alta, mais pressão sobre a margem.
        </p>
      );
    }}
  />
);
