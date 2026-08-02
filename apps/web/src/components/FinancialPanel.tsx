import { Card } from './Card';

interface FinancialPanelProps {
  receitaMensal: number;
  custosMensais: number;
  investimentoInicial: number;
}

export function FinancialPanel({
  receitaMensal,
  custosMensais,
  investimentoInicial
}: FinancialPanelProps) {
  const lucroMensal = receitaMensal - custosMensais;
  const margem = receitaMensal > 0 ? (lucroMensal / receitaMensal) * 100 : 0;
  const paybackMeses = lucroMensal > 0 ? investimentoInicial / lucroMensal : 0;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0);
  };

  const formatNumber = (val: number, suffix: string = '') => {
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(val || 0) + suffix;
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '32px'
    }}>
      <Card>
        <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Lucro Mensal Projetado</div>
        <div style={{ fontSize: '24px', fontWeight: 600, color: lucroMensal >= 0 ? '#00FFB2' : '#FF4D6D' }}>
          {formatCurrency(lucroMensal)}
        </div>
      </Card>
      
      <Card>
        <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Margem de Lucro</div>
        <div style={{ fontSize: '24px', fontWeight: 600, color: margem >= 0 ? '#00FFB2' : '#FF4D6D' }}>
          {formatNumber(margem, '%')}
        </div>
      </Card>

      <Card>
        <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '4px' }}>Payback Estimado</div>
        <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--text-light)' }}>
          {paybackMeses > 0 ? formatNumber(paybackMeses, ' meses') : 'N/A'}
        </div>
      </Card>
    </div>
  );
}
