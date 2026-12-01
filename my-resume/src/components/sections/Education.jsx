/**
 * @file Education.jsx
 * @description Academic timeline section displaying education history.
 *
 * Renders a ruled 3-column grid (stacks on mobile) of education cards.
 * Each card shows its year range as an animated timeline line; the ongoing
 * stage has a dashed line and a blinking status marker.
 * Data is driven entirely from the EDUCATION array in the data store.
 */

import { motion } from 'framer-motion';
import FadeIn from '../common/FadeIn';
import SectionSummary from '../common/SectionSummary';
import { EDUCATION } from '../../data/portfolio';

/** Headline figures for the section header (EDUCATION is newest first) */
const EDUCATION_STATS = [
  { label: 'Stages', value: EDUCATION.length },
  { label: 'Graduating', value: EDUCATION[0].year.split(' — ')[1] },
];

const Education = () => (
  <section id="education" className="section">
    {/* Section header */}
    <div className="section-header section-header--feature">
      <div className="section-header-left">
        <FadeIn>
          <p className="section-eyebrow">Academic Path</p>
          <h2 className="section-title">The<br /><em>Timeline.</em></h2>
        </FadeIn>
      </div>
      <SectionSummary
        note="Three chapters of learning — building toward a future in software engineering and data science."
        stats={EDUCATION_STATS}
      />
    </div>

    {/* Education cards, newest first */}
    <div className="honor-grid honor-grid--edu">
      {EDUCATION.map((edu, i) => {
        const [level, status] = edu.degree.split(' · ');
        const [start, end] = edu.year.split(' — ');
        return (
          <FadeIn key={edu.title} delay={i * 0.07}>
            <article className={`honor-card edu-card${edu.active ? ' edu-card-active' : ''}`}>
              <div className="honor-strip">
                {/* Numbered chronologically: the oldest stage is 01 */}
                <span className="honor-num">{String(EDUCATION.length - i).padStart(2, '0')}</span>
                <p className="honor-label">{level}</p>
                <p className="honor-date">
                  {edu.active && <span className="edu-live" aria-hidden="true" />}
                  {status}
                </p>
              </div>

              <div className="honor-body">
                <h3 className="honor-role">{edu.title}</h3>
                <p className="honor-desc">{edu.school}</p>
              </div>

              {/* Year range drawn as a timeline: dashed while ongoing */}
              <p className="honor-foot edu-range">
                <span>{start}</span>
                <motion.span
                  className="edu-line"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.3 + (EDUCATION.length - 1 - i) * 0.35 }}
                  aria-hidden="true"
                />
                <span>{end}</span>
              </p>
            </article>
          </FadeIn>
        );
      })}
    </div>
  </section>
);

export default Education;
