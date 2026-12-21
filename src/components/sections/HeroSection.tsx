import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { links } from '../../data/links';
import { now } from '../../data/now';
import { splitTitle } from '../../data/projects';
import {
  featured,
  reactStartYear,
  startYear,
  yearsOfExperience,
  yearsWithReact
} from '../../utils/constants';
import { greetingName } from '../../utils/greeting';
import { GitHubIcon, LinkedInIcon } from '../BrandIcons';

export const HeroSection = () => {
  return (
    <div className="slide">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end lg:gap-16">
        <div>
          {greetingName && (
            <p className="mb-3 text-sm font-medium text-accent">
              Hi {greetingName} 👋 thanks for taking a look.
            </p>
          )}
          <p className="eyebrow flex items-center gap-2">
            <span className="mark bg-accent" aria-hidden="true" />
            {now.availability}
          </p>

          <h1 className="hero-name display mt-4 text-[clamp(2.75rem,min(9vw,15vh),5.75rem)] lg:text-[clamp(2.75rem,min(6.2vw,15vh),5.75rem)] short:mt-2">
            Jerson Q. Conmigo
            {/* The logo's square dot closes the name */}
            {/* In the Terminal look it becomes a blinking cursor (styles.css) */}
            <span
              className="name-dot ml-[0.05em] inline-block size-[0.15em] bg-accent"
              aria-hidden="true"
            />
          </h1>

          <p className="mt-3 text-lg text-muted md:text-2xl">
            Senior Frontend Engineer / Tech Lead — React · Next.js · TypeScript
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed md:text-lg short:hidden">
            I lead frontend development on production platforms, currently a Next.js platform with
            enterprise SSO, role-based access, and secure sessions for one of the country's leading
            telecom companies.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-4 short:mt-4">
            <a href="#work" className="btn btn-primary">
              View work
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href={links.cv}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              aria-label="Download CV (PDF)"
            >
              <Download className="size-4" aria-hidden="true" />
              Download CV
            </a>
            <span className="flex gap-5 text-sm sm:ml-3">
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                <GitHubIcon />
                GitHub
                <ArrowUpRight className="size-3.5 text-muted" aria-hidden="true" />
              </a>
              <a
                href={links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                <LinkedInIcon />
                LinkedIn
                <ArrowUpRight className="size-3.5 text-muted" aria-hidden="true" />
              </a>
            </span>
          </div>

          {/* Terminal look only (styles.css), and only where there's a keyboard */}
          <p className="terminal-hint mt-6 font-mono text-xs text-muted pointer-coarse:hidden short:hidden">
            Press <kbd className="kbd">`</kbd> for a shell.
          </p>
        </div>

        <div className="roomy">
          <dl className="divide-y divide-line border-y border-line text-sm *:grid *:grid-cols-[6.5rem_minmax(0,1fr)] *:gap-x-4 *:py-2.5">
            <div>
              <dt className="eyebrow">Now</dt>
              <dd>
                Senior Software Engineer at{' '}
                <a href="#work/bbsdt" className="text-link">
                  Stratpoint Global Outsourcing, Inc.
                </a>
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Learning</dt>
              <dd>{now.learning}</dd>
            </div>
            <div>
              <dt className="eyebrow">Experience</dt>
              <dd>
                {yearsOfExperience} years, since {startYear}
              </dd>
            </div>
            <div>
              <dt className="eyebrow">React</dt>
              <dd>
                {yearsWithReact} years, since {reactStartYear}
              </dd>
            </div>
            <div>
              <dt className="eyebrow">Featured</dt>
              <dd className="flex flex-wrap gap-x-3 gap-y-1">
                {featured.map((p) => (
                  <a key={p.id} href={`#work/${p.id}`} className="text-link">
                    {splitTitle(p.title).name}
                  </a>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};
