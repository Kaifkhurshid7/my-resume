/**
 * @file Navbar.jsx
 * @description Fixed top navigation bar with desktop links and mobile menu trigger.
 *
 * Renders a ruled, frosted-glass nav with:
 * - Monogram cell + name on the left (links back to the top)
 * - Numbered desktop links with a box that slides to the section in view
 * - CTA button + mobile hamburger toggle
 * - A scroll progress line along the bottom edge
 *
 * The mobile menu itself is rendered separately (MobileMenu.jsx) and
 * controlled via the `onMenuOpen` callback prop.
 */

import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';
import { Menu, ArrowUpRight } from 'lucide-react';
import { NAV_LINKS, PERSONAL } from '../../data/portfolio';

const INITIALS = PERSONAL.name.split(' ').map((word) => word[0]).join('');

/** Returns the id of the nav section currently in view */
const useActiveSection = () => {
  const [active, setActive] = useState(NAV_LINKS[0].id);

  useEffect(() => {
    const update = () => {
      const marker = window.innerHeight * 0.35;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = NAV_LINKS.filter((link) => {
        const section = document.getElementById(link.id);
        return section && section.getBoundingClientRect().top <= marker;
      });
      const current = atBottom ? NAV_LINKS[NAV_LINKS.length - 1] : passed[passed.length - 1];
      setActive((current ?? NAV_LINKS[0]).id);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return active;
};

const Navbar = ({ onMenuOpen }) => {
  const active = useActiveSection();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  return (
    <nav className="nav" role="navigation" aria-label="Main navigation">
      <a href="#home" className="nav-logo">
        <span className="nav-mark">{INITIALS}</span>
        <span className="nav-name">{PERSONAL.name}</span>
      </a>

      <ul className="nav-links">
        {NAV_LINKS.map((link, i) => {
          const isActive = link.id === active;
          return (
            <li key={link.id}>
              <a href={`#${link.id}`} aria-current={isActive ? 'location' : undefined}>
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    className="nav-active"
                    transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                  />
                )}
                <span className="nav-index">{String(i + 1).padStart(2, '0')}</span>
                <span className="nav-label">{link.name}</span>
              </a>
            </li>
          );
        })}
      </ul>

      <div className="nav-cta">
        <a href="#contact" className="nav-button">
          Get In Touch <ArrowUpRight size={14} />
        </a>
        <button
          onClick={onMenuOpen}
          className="mobile-menu-btn"
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
      </div>

      <motion.span className="nav-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
    </nav>
  );
};

export default Navbar;
