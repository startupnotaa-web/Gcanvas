/**
 * Arquivos gerados por apps/video (ver apps/video/README.md): 16x9.mp4, loop.mp4 e poster.jpg em
 * apps/web/public/video/. O vídeo não tem áudio nem legenda falada: o texto está na própria imagem.
 * loop.mp4 (8 s, mudo) fica disponível para uso como poster animado.
 */
const VIDEO_SRC = '/video/16x9.mp4';
const VIDEO_CAPTIONS = ''; // sem narração: não há faixa de legendas
const POSTER = '/video/poster.jpg';

export function VideoSection() {
  return (
    <section className="gl-section gl-section--paper2" id="video" aria-labelledby="video-title">
      <div className="gl-container">
        <h2 id="video-title" className="gl-h2">
          O G-Canvas em movimento
        </h2>
        <p className="gl-lede">Veja como um projeto sai do quadro em branco e chega ao pitch.</p>

        <div className="gl-video">
          {VIDEO_SRC ? (
            <video controls preload="none" poster={POSTER} playsInline>
              <source src={VIDEO_SRC} type="video/mp4" />
              {VIDEO_CAPTIONS && <track kind="captions" src={VIDEO_CAPTIONS} srcLang="pt-BR" label="Português" default />}
              Seu navegador não reproduz vídeo. Escreva para contato@gcanvas.app e enviamos o arquivo.
            </video>
          ) : (
            <div className="gl-video__soon" role="img" aria-label="Espaço reservado para o vídeo de apresentação, em produção.">
              <img src={POSTER} alt="" width="1280" height="720" loading="lazy" decoding="async" />
              <p className="gl-flag gl-flag--fill">Vídeo em produção</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
