/**
 * @file Footer.jsx
 * @description Contact section and site footer.
 *
 * Features:
 * - Two-column header: large headline, plus a note and email button
 * - Contact cards grid (email, LinkedIn, GitHub) with hover inversion
 * - Bottom bar with copyright, back-to-top link, and tagline
 *
 * Contact data is driven from the centralized CONTACT_LINKS array.
 */

import { Mail, Linkedin, Github, ArrowUpRight } from 'lucide-react';
import FadeIn from '../common/FadeIn';
import { CONTACT_LINKS, PERSONAL } from '../../data/portfolio';

/** Maps icon string identifiers to Lucide components */
const ICON_MAP = { Mail, Linkedin, Github };

const Footer = () => (
  <footer id="contact" className="footer section" style={{ borderBottom: 'none' }}>
    {/* Footer header */}
    <div className="section-header section-header--feature">
      <div className="section-header-left">
        <FadeIn>
          <p className="section-eyebrow">Get In Touch</p>
          <h2 className="footer-title">
            Let&apos;s<br /><em>Connect.</em>
          </h2>
        </FadeIn>
      </div>
      <div className="section-header-right section-header-feature">
        <div className="section-summary">
          <FadeIn delay={0.1}>
            <p className="section-note">
              Have a project or a question about AI engineering, LLM systems or backends? Send me a message.
            </p>
            <a href={`mailto:${PERSONAL.email}`} className="footer-cta">
              Send an Email <ArrowUpRight size={16} />
            </a>
          </FadeIn>
        </div>
      </div>
    </div>

    {/* Contact cards */}
    <FadeIn delay={0.1}>
      <div className="footer-contact-grid">
        {CONTACT_LINKS.map((contact) => {
          const IconComponent = ICON_MAP[contact.icon];
          return (
            <a
              key={contact.label}
              href={contact.href}
              target={contact.href.startsWith('mailto') ? undefined : '_blank'}
              rel={contact.href.startsWith('mailto') ? undefined : 'noopener noreferrer'}
              className="contact-card"
              aria-label={`Contact via ${contact.label}`}
            >
              <span className="contact-icon">
                {IconComponent && <IconComponent size={20} />}
              </span>
              <span className="contact-text">
                <span className="contact-label">{contact.label}</span>
                <span className="contact-value">{contact.value}</span>
              </span>
              <ArrowUpRight size={18} className="contact-arrow" />
            </a>
          );
        })}
      </div>
    </FadeIn>

    {/* Bottom bar */}
    <FadeIn delay={0.15}>
      <div className="footer-bottom">
        <p className="footer-copy">&copy; 2026 {PERSONAL.name} · XIM University</p>
        <a href="#home" className="footer-top">
          ↑ Back to Top
        </a>
        <p className="footer-copy">{PERSONAL.role} · {PERSONAL.tagline}</p>
      </div>
    </FadeIn>
  </footer>
);

export default Footer;
