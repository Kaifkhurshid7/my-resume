/**
 * @file Hero.jsx
 * @description Above-the-fold hero section with personal introduction.
 *
 * Two-column layout (stacks on mobile):
 * - Left: role tag, headline, bio, action buttons + social links
 * - Right: animated profile photo (see HeroVisual)
 *
 * All personal data is sourced from the centralized data store,
 * keeping this component purely presentational.
 */

import { Github, Linkedin, Mail, Download } from 'lucide-react';
import FadeIn from '../common/FadeIn';
import { PERSONAL } from '../../data/portfolio';
import HeroVisual from './HeroVisual';

const Hero = () => (
  <section id="home" className="hero section">
    {/* Left column — text content */}
    <div className="hero-left">
      <FadeIn>
        <p className="hero-tag">{PERSONAL.role}</p>
      </FadeIn>

      <FadeIn delay={0.1}>
        <h1 className="hero-title">
          Building<br />
          <em>Scalable</em><br />
          Systems.
        </h1>
        <p className="hero-desc">{PERSONAL.bio}</p>
      </FadeIn>

      <FadeIn delay={0.2}>
        <div className="hero-actions">
          <a href={PERSONAL.resumeUrl} className="btn-fill">
            <Download size={13} /> Resume
          </a>
          <a
            href={PERSONAL.github}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-link"
            aria-label="GitHub profile"
          >
            <Github size={16} />
          </a>
          <a
            href={PERSONAL.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-link"
            aria-label="LinkedIn profile"
          >
            <Linkedin size={16} />
          </a>
          <a
            href={`mailto:${PERSONAL.email}`}
            className="icon-link"
            aria-label="Send email"
          >
            <Mail size={16} />
          </a>
        </div>
      </FadeIn>
    </div>

    {/* Right column — animated profile photo */}
    <div className="hero-right">
      <HeroVisual />
    </div>
  </section>
);

export default Hero;
