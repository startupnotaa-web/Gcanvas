import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { routes } from '../../lib/routes';
import { PageLayout } from '../../components/PageLayout';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { HexLoader } from '../../components/HexLoader';

interface InfoConvite {
  projeto: string;
  convidadoPor: string;
  papel: 'MENTOR' | 'VIEWER' | 'EDITOR';
  email: string | null;
}

const O_QUE_PODE: Record<InfoConvite['papel'], string> = {
  MENTOR: 'ler o projeto, comentar e lançar as notas dos cinco eixos no painel da turma, sem alterar as respostas',
  VIEWER: 'ler o projeto e comentar, sem alterar as respostas',
  EDITOR: 'ler e alterar as respostas do projeto',
};

/** Aceite de um convite recebido por link. A pessoa já está logada (rota protegida). */
export function AceitarConvite() {
  const { memberId = '' } = useParams();
  const [params] = useSearchParams();
  const t = params.get('t') ?? '';
  const navigate = useNavigate();
  const [info, setInfo] = useState<InfoConvite | null>(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [aceitando, setAceitando] = useState(false);

  useEffect(() => {
    let vivo = true;
    api
      .get(`/convites/${memberId}`, { params: { t } })
      .then(({ data }) => vivo && setInfo(data))
      .catch((e) => vivo && setErro(e?.response?.data?.error?.message || 'Não foi possível abrir o convite. Tente de novo.'))
      .finally(() => vivo && setCarregando(false));
    return () => {
      vivo = false;
    };
  }, [memberId, t]);

  const aceitar = async () => {
    setAceitando(true);
    setErro('');
    try {
      const { data } = await api.post(`/convites/${memberId}/aceitar`, { t });
      navigate(data.papel === 'MENTOR' ? routes.incubacao() : routes.projeto(data.projectId));
    } catch (e: any) {
      setErro(e?.response?.data?.error?.message || 'Não foi possível aceitar o convite. Tente de novo.');
    } finally {
      setAceitando(false);
    }
  };

  return (
    <PageLayout title="Convite para um projeto">
      {carregando && <HexLoader label="Abrindo o convite…" />}
      {erro && <Notice kind="error" title="Convite indisponível">{erro}</Notice>}
      {info && (
        <div className="stack">
          <p>
            <strong>{info.convidadoPor}</strong> convidou você para o projeto <strong>{info.projeto}</strong>
            {info.papel === 'MENTOR' ? ' como mentor' : info.papel === 'EDITOR' ? ' como editor' : ' como leitor'}.
          </p>
          <p>Ao aceitar, você poderá {O_QUE_PODE[info.papel]}.</p>
          {info.email && <p className="muted">O convite foi enviado para {info.email}. Se não for você, não aceite.</p>}
          <div className="cluster">
            <Button variant="primary" onClick={aceitar} disabled={aceitando}>{aceitando ? 'Aceitando…' : 'Aceitar convite'}</Button>
            <Button variant="ghost" onClick={() => navigate(routes.dashboard())}>Agora não</Button>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
