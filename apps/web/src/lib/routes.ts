export const routes = {
  // PÚBLICO
  home:             () => '/',
  login:            () => '/login',
  registro:         () => '/register',
  recuperarSenha:   () => '/recuperar-senha',
  authCallback:     () => '/auth/callback',
  termos:           () => '/termos',
  privacidade:      () => '/privacidade',
  publicProfile:    (slug: string) => `/p/${slug}`,

  // APLICAÇÃO (protegido)
  projetos:         () => '/app/projetos',
  novoProjeto:      () => '/app/projetos/novo',
  projeto:          (id: string) => `/app/projeto/${id}`,
  canvasBase:       (id: string) => `/app/projeto/${id}/canvas`,
  canvas:           (id: string, modulo: string) => `/app/projeto/${id}/canvas/${modulo}`,
  pnBase:           (id: string) => `/app/projeto/${id}/pn`,
  pn:               (id: string, modulo: string) => `/app/projeto/${id}/pn/${modulo}`,
  diagnostico:      (id: string) => `/app/projeto/${id}/diagnostico`,
  validacao:        (id: string) => `/app/projeto/${id}/validacao`,
  pitch:            (id: string) => `/app/projeto/${id}/pitch`,
  apresentacao:     (id: string, pitchId: string) => `/app/projeto/${id}/pitch/${pitchId}/apresentar`,
  equipe:           (id: string) => `/app/projeto/${id}/equipe`,
  mercado:          (id: string) => `/app/projeto/${id}/mercado`,
  hipoteses:        (id: string) => `/app/projeto/${id}/hipoteses`,
  investidores:     (id: string) => `/app/projeto/${id}/investidores`,
  exportar:         (id: string) => `/app/projeto/${id}/exportar`,
  incubacao:        () => '/app/incubacao',
  glossario:        () => '/app/glossario',
  mentor:           (id: string, modulo?: string) => `/app/projeto/${id}/mentor${modulo ? `?modulo=${encodeURIComponent(modulo)}` : ""}`,
  configuracoes:    (secao: string = 'perfil') => `/app/configuracoes/${secao}`,

  // 404
  notFound:         () => '/404',
} as const;
