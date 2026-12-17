import Link from 'next/link';

import profile from '@/data/profile.json';

import HeroRotator from './HeroRotator';
import ThemePortrait from './ThemePortrait';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-grid">
        <div className="hero-primary">
          <h1 className="hero-title">
            <span className="hero-name">{profile.name}</span>
          </h1>

          <HeroRotator />

          <div className="hero-body">
            <p className="hero-tagline">
              I&apos;m a builder. I specialize in Artificial Intelligence,
              Business Analytics, and Operations Research. I am Co-Founder of{' '}
              <a href="https://actriant.org" className="hero-highlight">
                Actriant
              </a>{' '}
              and am currently helping businesses automate, optimize, and
              leverage emerging technologies.
            </p>

            <div className="hero-cta">
              <Link href="/about" className="button">
                About Me
              </Link>
              <Link href="/resume" className="hero-resume-link">
                View Resume
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="hero-portrait">
          <ThemePortrait width={320} height={320} priority />
        </div>
      </div>

      <div className="hero-bg" aria-hidden="true" />
    </section>
  );
}
