import { PnPage } from './PnPage';

export const Tecnologia = () => (
  <PnPage
    moduleId="pn_tecnologia"
    framework="Arquitetura e segurança"
    banner="A tecnologia sustenta o crescimento. Mapeie a arquitetura, a segurança e o cumprimento da lei de proteção de dados."
    fields={[
      { key: 'sistemas', label: 'Que ferramentas e plataformas a operação usa?', hint: 'Liste as essenciais.' },
      { key: 'seguranca', label: 'Como você protege os dados da empresa?', hint: 'Contra ataques e vazamentos.' },
      { key: 'lgpd', label: 'Como você coleta, trata e protege os dados dos usuários?', hint: 'É o cumprimento da LGPD.' },
    ]}
  />
);
