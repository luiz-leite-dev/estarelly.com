import Image from 'next/image'
import Menu from './menu'

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header">
        <a className="wordmark" href="#inicio" aria-label="Estarelly, início">
          Estarelly<span>✦</span>
        </a>
        <Menu />
      </header>
      <main id="conteudo">
        <section className="hero" id="inicio" aria-labelledby="hero-title">
          <div className="hero-grain" aria-hidden="true" />
          <div className="hero-copy">
            <p className="eyebrow">
              <span /> The Medieval Atelier <span />
            </p>
            <h1 id="hero-title">
              Uma história
              <br />
              para <em>vestir.</em>
            </h1>
            <p className="hero-intro">
              Entre o romance de outros tempos e a liberdade de criar o seu próprio mundo.
            </p>
            <a className="button button-light" href="#colecoes">
              Explorar o universo <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div
            className="coin-stage"
            aria-label="Logo Estarelly em medalhão tridimensional giratório"
          >
            <div className="coin">
              <div className="coin-face coin-front">
                <Image
                  src="/references/estarelly-logo.png"
                  alt="Estarelly"
                  width={872}
                  height={872}
                />
              </div>
              <div className="coin-face coin-back">
                <Image src="/references/estarelly-logo.png" alt="" width={872} height={872} />
              </div>
            </div>
            <span className="orbit orbit-one" aria-hidden="true" />
            <span className="orbit orbit-two" aria-hidden="true" />
            <span className="coin-caption">
              Est. in imagination <b>✧</b> Made to be remembered
            </span>
          </div>
          <a className="scroll-cue" href="#universo">
            <span>Deslize para descobrir</span>
            <i />
          </a>
          <div className="hero-seal" aria-hidden="true">
            <span>Estarelly</span>
            <b>✦</b>
            <span>atelier</span>
          </div>
        </section>

        <section className="intro section-pad" id="universo">
          <div className="section-kicker">
            01 <span>—</span> O universo
          </div>
          <div className="intro-grid">
            <div className="intro-heading">
              <p className="eyebrow">Romance em cada detalhe</p>
              <h2>
                Um mundo entre
                <br />
                <em>o sonho e a matéria.</em>
              </h2>
            </div>
            <div className="intro-text">
              <p>
                Estarelly é um convite a vestir a imaginação. Silhuetas com alma, detalhes que
                contam histórias e uma estética que encontra beleza no encontro entre o antigo e o
                agora.
              </p>
              <p className="edit-note">
                Texto de apresentação provisório — personalize com a voz da marca.
              </p>
              <a className="text-link" href="#atelier">
                Conheça o atelier <span>→</span>
              </a>
            </div>
          </div>
          <div className="ornament-rule" aria-hidden="true">
            <span>✦</span>
          </div>
          <div className="values-row">
            <span>Imaginação sem época</span>
            <i>✧</i>
            <span>Romantismo contemporâneo</span>
            <i>✧</i>
            <span>Feito para expressar</span>
          </div>
        </section>

        <section className="collections section-pad" id="colecoes">
          <div className="section-kicker">
            02 <span>—</span> Coleções
          </div>
          <div className="section-heading">
            <div>
              <p className="eyebrow">Peças para mundos próprios</p>
              <h2>
                Pequenos capítulos
                <br />
                <em>de estilo.</em>
              </h2>
            </div>
            <p>
              Um espaço para apresentar criações, acessórios e histórias que ainda estão por vir.
            </p>
          </div>
          <div className="collection-grid">
            <article className="collection-card card-tall">
              <div className="photo-placeholder placeholder-rose">
                <span className="placeholder-frame">
                  <b>✧</b>
                </span>
                <small>Fotografia da coleção</small>
              </div>
              <div className="card-meta">
                <span>01 / Editorial</span>
                <h3>Vestir a fantasia</h3>
                <span className="card-arrow">↗</span>
              </div>
            </article>
            <article className="collection-card card-offset">
              <div className="photo-placeholder placeholder-gold">
                <span className="placeholder-frame">
                  <b>✦</b>
                </span>
                <small>Fotografia de detalhes</small>
              </div>
              <div className="card-meta">
                <span>02 / Detalhes</span>
                <h3>O encanto mora aqui</h3>
                <span className="card-arrow">↗</span>
              </div>
            </article>
            <article className="collection-card">
              <div className="photo-placeholder placeholder-plum">
                <span className="placeholder-frame">
                  <b>❧</b>
                </span>
                <small>Fotografia de criação</small>
              </div>
              <div className="card-meta">
                <span>03 / Atelier</span>
                <h3>Feito para durar</h3>
                <span className="card-arrow">↗</span>
              </div>
            </article>
          </div>
          <p className="placeholder-disclaimer">
            Imagens ilustrativas de espaço reservado. Substituir por fotografias autorais da
            Estarelly.
          </p>
        </section>

        <section className="atelier" id="atelier">
          <div className="atelier-art" aria-hidden="true">
            <div className="arch">
              <div className="arch-inner">
                <span>✧</span>
              </div>
            </div>
            <span className="art-note">atelier / caderno de processo</span>
          </div>
          <div className="atelier-copy">
            <div className="section-kicker">
              03 <span>—</span> O atelier
            </div>
            <p className="eyebrow">Da primeira ideia ao último ponto</p>
            <h2>
              Criar é uma forma
              <br />
              de <em>contar histórias.</em>
            </h2>
            <p className="atelier-body">
              Pesquisa, desenho, escolha de materiais, modelagem e acabamento: cada etapa transforma
              uma ideia em algo que pode ser tocado, vivido e lembrado.
            </p>
            <p className="edit-note">
              Apresentação provisória do processo criativo — personalize com as práticas reais do
              atelier.
            </p>
            <a className="text-link" href="#contato">
              Vamos conversar <span>→</span>
            </a>
          </div>
        </section>

        <section className="contact section-pad" id="contato">
          <div className="contact-star" aria-hidden="true">
            ✳
          </div>
          <div className="section-kicker">
            04 <span>—</span> Contato
          </div>
          <p className="eyebrow">Uma porta sempre aberta</p>
          <h2>
            Vamos escrever
            <br />
            <em>o próximo capítulo?</em>
          </h2>
          <p className="contact-copy">
            Acompanhe as novidades e entre em contato pelos canais oficiais da Estarelly.
          </p>
          <div className="contact-links">
            <span>
              Instagram <small>link oficial a adicionar</small>
            </span>
            <span>
              E-mail <small>endereço a adicionar</small>
            </span>
          </div>
          <p className="edit-note">Adicionar links oficiais antes da publicação.</p>
        </section>
      </main>
      <footer className="site-footer">
        <a className="wordmark" href="#inicio">
          Estarelly<span>✦</span>
        </a>
        <span>The Medieval Atelier</span>
        <a href="#inicio">Voltar ao início ↑</a>
        <small>© {new Date().getFullYear()} Estarelly</small>
      </footer>
    </>
  )
}
