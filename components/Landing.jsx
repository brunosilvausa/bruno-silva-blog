import SectionHeader from './SectionHeader';
import Title from './Title';
import BlogGrid from './BlogGrid';
import BlogCard from './BlogCard';
import Img from './Img';

const Arrow = () => <svg className="bs-btn__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const STRIPES = [13, 59, 105, 150, 196, 242, 288];

function More({ link }) {
  return <p className="land-more"><a className="bs-btn bs-btn--outline" href={link.href}>{link.label}</a></p>;
}

/** "4 formas de começar": one DS ServiceCard per offer. */
export function Offers({ data, offers }) {
  return (
    <section className="bs-section land-offers" id="ofertas" aria-labelledby="ofertas-titulo">
      <div className="bs-container">
        <SectionHeader id="ofertas-titulo" kicker={data.kicker} title={data.title} text={data.text} />
        <div className="bs-services land-offers__grid" data-reveal-stagger>
          {offers.map((o) => (
            <article className="bs-service" data-reveal key={o.key}>
              <h3 className="bs-service__title">{o.title}</h3>
              <p className="bs-service__for">{o.text}</p>
              <a className="bs-btn bs-btn--outline" href={o.href} {...(o.external ? { rel: 'noopener' } : {})}>{o.cta}</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Free Central materials; renders nothing without materials. */
export function Free({ data, materials }) {
  if (!materials.length) return null;
  return (
    <section className="bs-section land-free" aria-labelledby="gratis-titulo">
      <div className="bs-container">
        <SectionHeader id="gratis-titulo" kicker={data.kicker} title={data.title} text={data.text} />
        <div className="bs-blog bs-blog--central" data-reveal-stagger>
          {materials.map((m) => <BlogCard key={m.id} variant="reel" material={m} headingLevel={3} />)}
        </div>
        <More link={data.more} />
      </div>
    </section>
  );
}

/** "Comece por aqui": three posts and a link to the full blog. */
export function StartHere({ data, posts }) {
  if (!posts.length) return null;
  return (
    <section className="bs-section land-start" aria-labelledby="posts-titulo">
      <div className="bs-container">
        <SectionHeader id="posts-titulo" kicker={data.kicker} title={data.title} text={data.text} />
        <BlogGrid posts={posts} headingLevel={3} spotlight />
        <More link={data.more} />
      </div>
    </section>
  );
}

/** "Do Brasil para os EUA": a short first-person story beside the avatar, over the muted flag. */
export function Story({ data }) {
  return (
    <section className="bs-section bs-backdrop land-story" aria-labelledby="historia-titulo">
      <svg className="bs-flag" viewBox="0 0 1200 320" preserveAspectRatio="none" aria-hidden="true">
        {STRIPES.map((y) => <rect key={y} x="0" y={y} width="1200" height="15" />)}
      </svg>
      <div className="bs-container land-story__grid">
        <div className="land-story__media" data-reveal><Img src={data.image} alt={data.imageAlt} /></div>
        <div data-reveal>
          <SectionHeader id="historia-titulo" kicker={data.kicker} title={data.title} center={false} />
          {data.paragraphs.map((p) => <p className="land-story__text" key={p}>{p}</p>)}
          <More link={data.more} />
        </div>
      </div>
    </section>
  );
}

/** DS CTABand with the page's main call to action. */
export function Band({ data, cta }) {
  return (
    <section className="bs-cta bs-backdrop land-band" aria-labelledby="faixa-titulo">
      <div className="bs-backdrop__glow" style={{ right: '120px', top: '-240px' }}></div>
      <div className="bs-container">
        <div className="bs-cta__panel bs-glass bs-glass--strong" data-reveal>
          <div>
            <h2 className="bs-cta__title" id="faixa-titulo"><Title value={data.title} /></h2>
            <p className="bs-cta__text">{data.text}</p>
          </div>
          <a className="bs-btn bs-btn--primary bs-btn--lg" href={cta.href}>{cta.label} <Arrow /></a>
        </div>
      </div>
    </section>
  );
}
