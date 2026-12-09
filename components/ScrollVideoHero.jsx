'use client';

import { useEffect, useRef, useState } from 'react';
import Title from './Title';
import { follow, scrollProgress, sceneOpacity, videoTime } from '@/lib/scrub';
import { PILLARS } from '@/lib/pillars';

// When each scene shows, as scroll progress through the hero track.
const RANGES = [[0, 0.3], [0.36, 0.64], [0.7, 1.01]];
const TRACES = [
  { d: 'M1440 140 H1180 L1130 190 V330 L1090 370 H980', node: [976, 370] },
  { d: 'M1440 760 H1260 L1210 710 V600 L1170 560 H1080', node: [1076, 560] },
  { d: 'M0 820 H220 L260 780 H420', node: [424, 780] },
];

function Scene({ scene, index, cta, secondary }) {
  const Heading = index === 0 ? 'h1' : 'h2';
  return (
    <div className="land-scene" data-scene={index}>
      {scene.kicker ? (
        <p className="land-scene__kicker">
          {scene.kicker.map((k, i) => <span key={k}>{i > 0 ? <><i aria-hidden="true">•</i>{' '}</> : null}{k}{' '}</span>)}
        </p>
      ) : null}
      <Heading className={index === 0 ? 'land-scene__title land-scene__title--xl' : 'land-scene__title'} id={index === 0 ? 'titulo' : undefined}>
        <Title value={scene.title} />
        {scene.tag ? <span className="land-scene__tag"> {scene.tag}</span> : null}
      </Heading>
      {scene.text ? <p className="land-scene__text">{scene.text}</p> : null}
      {scene.pillars ? (
        <ul className="land-scene__pillars">{PILLARS.map((p) => <li key={p.slug}>{p.label}</li>)}</ul>
      ) : null}
      {scene.actions ? (
        <div className="land-scene__actions">
          <a className="bs-btn bs-btn--primary bs-btn--lg" href={cta.href}>{cta.label}</a>
          {index === 0 ? <a className="bs-btn bs-btn--ghost bs-btn--lg" href={secondary.href}>{secondary.label}</a> : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * The home page hero: a sticky stage over a tall track; scrolling plays the video forward and back,
 * fades three text scenes in turn and draws circuit traces. Reduced motion (also when switched on with the page
 * open): the poster and the scenes, stacked.
 */
export default function ScrollVideoHero({ scenes, cta, secondary }) {
  const track = useRef(null);
  const [reduce, setReduce] = useState(null);

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const root = track.current;
    if (!root || reduce !== false) return undefined;
    root.classList.add('land-hero--scrub');
    const video = root.querySelector('video');
    const media = root.querySelector('.land-hero__media');
    const sceneEls = [...root.querySelectorAll('[data-scene]')];
    const paths = [...root.querySelectorAll('.land-hero__traces path')];
    const nodes = [...root.querySelectorAll('.land-hero__traces circle')];
    const dots = [...root.querySelectorAll('.land-hero__dots i')];

    video.src = matchMedia('(max-width: 640px)').matches ? '/video/hero-sm.mp4' : '/video/hero.mp4';
    video.load();
    // iOS only seeks a video that has started once.
    const prime = () => video.play().then(() => video.pause()).catch(() => {});
    video.addEventListener('loadeddata', prime, { once: true });

    let current = 0;
    let frame = 0;
    let visible = true;
    const tick = () => {
      const rect = root.getBoundingClientRect();
      const target = scrollProgress(rect.top, root.offsetHeight, innerHeight);
      current = follow(current, target);
      if (video.readyState >= 2) {
        const t = videoTime(current, video.duration);
        if (Math.abs(video.currentTime - t) > 0.008) video.currentTime = t;
      }
      media.style.transform = `scale(${(1.06 - current * 0.06).toFixed(4)})`;
      sceneEls.forEach((el, i) => {
        const o = sceneOpacity(current, ...RANGES[i]);
        el.style.opacity = o.toFixed(3);
        el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        el.style.setProperty('--y', `${((1 - o) * 16 * (current < (RANGES[i][0] + RANGES[i][1]) / 2 ? 1 : -1)).toFixed(1)}px`);
      });
      paths.forEach((p, i) => {
        const s = Math.min(1, Math.max(0, (current - i * 0.12) / 0.4));
        p.style.strokeDashoffset = (1 - (1 - (1 - s) ** 3)).toFixed(4);
        nodes[i].style.opacity = s > 0.98 ? 1 : 0;
      });
      const step = current < 0.33 ? 0 : current < 0.67 ? 1 : 2;
      dots.forEach((d, i) => d.classList.toggle('is-on', i === step));
      root.style.setProperty('--hint', target > 0.03 ? 0 : 1);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    io.observe(root);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      root.classList.remove('land-hero--scrub');
      video.removeEventListener('loadeddata', prime);
      video.pause();
      video.removeAttribute('src');
      video.load();
      [...sceneEls, media, ...paths, ...nodes].forEach((el) => el.removeAttribute('style'));
    };
  }, [reduce]);

  return (
    <section className="land-hero" ref={track} aria-labelledby="titulo">
      <div className="land-hero__stage">
        <div className="land-hero__media" aria-hidden="true">
          <video muted playsInline preload="auto" poster="/video/hero-poster.webp" tabIndex={-1} />
        </div>
        <svg className="land-hero__traces" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {TRACES.map((t) => (
            <g key={t.d}>
              <path d={t.d} pathLength="1" />
              <circle cx={t.node[0]} cy={t.node[1]} r="5" />
            </g>
          ))}
        </svg>
        <div className="bs-container land-hero__copy">
          {scenes.map((s, i) => <Scene key={i} scene={s} index={i} cta={cta} secondary={secondary} />)}
        </div>
        <div className="land-hero__dots" aria-hidden="true"><i /><i /><i /></div>
        <div className="land-hero__hint" aria-hidden="true">Role</div>
      </div>
    </section>
  );
}
