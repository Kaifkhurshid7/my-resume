/**
 * @file Projects.jsx
 * @description Featured projects section with card grid layout.
 *
 * Projects are grouped by domain (LLM agents, ML/DL, backend); each group
 * renders a header and a 2-column card grid (1-col on mobile).
 * Each card is a ruled sheet:
 * - Top strip with project number, type and status
 * - Title and description
 * - Numbered highlight cells
 * - Tech stack tags
 * - Full-width GitHub + live demo buttons
 */

import { Github, ExternalLink, ArrowUpRight } from 'lucide-react';
import FadeIn from '../common/FadeIn';
import SectionSummary from '../common/SectionSummary';
import { PROJECT_GROUPS, PERSONAL } from '../../data/portfolio';

/** Headline figures for the section header; update the totals as they grow */
const PROJECT_STATS = [
  { label: 'Projects', value: '40+' },
  { label: 'Commits in 2026', value: '2,500' },
  { label: 'Domains', value: PROJECT_GROUPS.length },
];

const Projects = () => (
  <section id="work" className="section">
    {/* Section header */}
    <div className="section-header section-header--feature">
      <div className="section-header-left">
        <FadeIn>
          <p className="section-eyebrow">Portfolio Selection</p>
          <h2 className="section-title">Featured<br /><em>Projects.</em></h2>
        </FadeIn>
      </div>
      <SectionSummary
        note="Selected work across LLM agents, machine learning and backend systems."
        stats={PROJECT_STATS}
      >
        <a
          href={PERSONAL.github}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline"
        >
          <Github size={13} /> More on GitHub
        </a>
      </SectionSummary>
    </div>

    {/* Project groups */}
    {PROJECT_GROUPS.map((group, gi) => (
      <div className="project-group" key={group.id}>
        <FadeIn>
          <div className="project-group-head">
            <span className="project-group-index">{String(gi + 1).padStart(2, '0')}</span>
            <div className="project-group-text">
              <p className="project-group-kicker">{group.kicker}</p>
              <h3 className="project-group-title serif">{group.label}</h3>
            </div>
            <p className="project-group-blurb">{group.blurb}</p>
            <span className="project-group-count mono">
              {String(group.projects.length).padStart(2, '0')} projects
            </span>
          </div>
        </FadeIn>

        <div className="projects-grid">
          {group.projects.map((project, i) => (
            <FadeIn key={project.title} delay={i * 0.06}>
              <article className="project-card">
                {/* Top strip: number, type, status */}
                <div className="project-strip">
                  <span className="project-num">{project.num}</span>
                  <p className="project-type">{project.type}</p>
                  {project.status && <span className="project-status">{project.status}</span>}
                </div>

                <div className="project-body">
                  <h3 className="project-title">{project.title}</h3>
                  <p className="project-desc">{project.desc}</p>
                </div>

                {project.highlights && (
                  <ol className="project-highlights">
                    {project.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ol>
                )}

                <div className="project-tags">
                  {project.tech.map((t) => (
                    <span className="tech-tag" key={t}>{t}</span>
                  ))}
                </div>

                <div className="project-links">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                    aria-label={`${project.title} GitHub repository`}
                  >
                    <span><Github size={14} /> View Code</span>
                    <ArrowUpRight size={16} />
                  </a>
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link project-link-live"
                      aria-label={`${project.title} live demo`}
                    >
                      <span><ExternalLink size={14} /> Live Demo</span>
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    ))}
  </section>
);

export default Projects;
