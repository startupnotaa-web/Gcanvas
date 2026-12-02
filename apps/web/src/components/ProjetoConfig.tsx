import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { routes } from '../lib/routes';
import { useProjectStore } from '../store/useProjectStore';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import { Notice } from './Notice';

const MIN_NOME = 2;

/** Configurações do projeto: renomear e excluir. Usa PUT e DELETE /projects/:id (permissão validada no servidor). */
export function ProjetoConfig({ projectId }: { projectId: string }) {
  const navigate = useNavigate();
  const nomeAtual = useProjectStore((s) => s.projectName) ?? '';
  const [nome, setNome] = useState(nomeAtual);
  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const nomeLimpo = nome.trim();
  const podeSalvar = nomeLimpo.length >= MIN_NOME && nomeLimpo !== nomeAtual.trim() && !salvando;

  const mensagemDeErro = (e: any, acao: string) => {
    const status = e?.response?.status;
    if (status === 403) return `Você não tem permissão para ${acao} este projeto.`;
    return `Não foi possível ${acao} o projeto. Verifique a conexão e tente de novo.`;
  };

  async function renomear(e: React.FormEvent) {
    e.preventDefault();
    if (!podeSalvar) return;
    setSalvando(true);
    setErro(null);
    setOk(null);
    try {
      await api.put(`/projects/${projectId}`, { nome: nomeLimpo });
      useProjectStore.setState({ projectName: nomeLimpo });
      setOk('Nome do projeto atualizado.');
    } catch (err) {
      setErro(mensagemDeErro(err, 'renomear'));
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    setExcluindo(true);
    setErro(null);
    try {
      await api.delete(`/projects/${projectId}`);
      navigate(routes.projetos(), { replace: true });
    } catch (err) {
      setErro(mensagemDeErro(err, 'excluir'));
      setConfirmar(false);
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <section className="projeto-config" aria-labelledby="projeto-config-titulo">
      <h2 id="projeto-config-titulo">Configurações do projeto</h2>

      {erro && <Notice kind="error" title="Não deu certo">{erro}</Notice>}
      {ok && <Notice kind="ok" title={ok} />}

      <form className="projeto-config__form" onSubmit={renomear}>
        <label htmlFor="projeto-nome">Nome do projeto</label>
        <div className="projeto-config__linha">
          <input
            id="projeto-nome"
            type="text"
            value={nome}
            minLength={MIN_NOME}
            maxLength={120}
            onChange={(e) => {
              setNome(e.target.value);
              setOk(null);
            }}
          />
          <Button type="submit" variant="primary" disabled={!podeSalvar}>
            {salvando ? 'Salvando…' : 'Salvar nome'}
          </Button>
        </div>
      </form>

      <div className="projeto-config__perigo">
        <div>
          <h3>Exclusão do projeto</h3>
          <p>O projeto será removido da sua lista e ficará indisponível para todos os membros.</p>
        </div>
        <Button variant="danger" onClick={() => setConfirmar(true)} disabled={excluindo}>
          Excluir projeto
        </Button>
      </div>

      <ConfirmDialog
        open={confirmar}
        title="Excluir este projeto?"
        text="Ele deixa de aparecer na sua lista e para os membros da equipe."
        confirmLabel="Excluir projeto"
        cancelLabel="Manter"
        danger
        busy={excluindo}
        onConfirm={excluir}
        onCancel={() => setConfirmar(false)}
      />
    </section>
  );
}
