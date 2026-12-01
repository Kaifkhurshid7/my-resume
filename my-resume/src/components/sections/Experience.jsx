/**
 * @file Experience.jsx
 * @description Professional experience timeline section.
 *
 * Renders each role as a two-column entry: company, duration and location on
 * the left; role, summary, key points and tech stack on the right.
 * Data is driven entirely from the EXPERIENCE array in the data store.
 */

import FadeIn from '../common/FadeIn';
import SectionSummary from '../common/SectionSummary';
import { EXPERIENCE } from '../../data/portfolio';

/** Headline figures for the section header, taken from the entries below */
const EXPERIENCE_STATS = [
  { label: 'Roles', value: EXPERIENCE.length },
  { label: 'Production APIs', value: '18+' },
  { label: 'Lower latency', value: '40%' },
];

const Experience = () => (
  <section id="experience" className="section">
    {/* Section header */}
    <div className="section-header section-header--feature">
      <div className="section-header-left">
        <FadeIn>
          <p className="section-eyebrow">Professional Journey</p>
          <h2 className="section-title">Work<br /><em>Experience.</em></h2>
        </FadeIn>
      </div>
      <SectionSummary
        note="AI platforms, LLM and RAG services, and scalable Go and Django backends in production."
        stats={EXPERIENCE_STATS}
      />
    </div>

    {/* Experience entries */}
    <div className="exp-list">
      {EXPERIENCE.map((exp, i) => (
        <FadeIn key={exp.company} delay={i * 0.07}>
          <article className="exp-item">
            <div>
              <h3 className="exp-company">{exp.company}</h3>
              <p className="exp-meta">{exp.duration}</p>
              <p className="exp-meta">{exp.location}</p>
            </div>

            <div className="exp-body">
              <h4 className="exp-role">{exp.role}</h4>
              <p className="exp-desc">{exp.desc}</p>

              {exp.points && (
                <ul className="exp-points">
                  {exp.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              )}

              {/* Tech stack */}
              <ul className="exp-tech">
                {exp.tech.map((t) => (
                  <li key={t} className="exp-tech-tag">{t}</li>
                ))}
              </ul>
            </div>
          </article>
        </FadeIn>
      ))}
    </div>
  </section>
);

export default Experience;
