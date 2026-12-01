/**
 * @file Activities.jsx
 * @description Achievements and leadership roles section.
 *
 * Two ruled grids:
 * - Awards: two side-by-side cards with rank, badge, date and location
 * - Positions of responsibility: three equal columns
 *
 * Uses dangerouslySetInnerHTML for role descriptions that contain
 * <strong> tags for emphasis (data is author-controlled, not user input).
 */

import { Award, Sparkles, MapPin, Calendar } from 'lucide-react';
import FadeIn from '../common/FadeIn';
import SectionSummary from '../common/SectionSummary';
import { ACHIEVEMENTS, ROLES } from '../../data/portfolio';

/** Maps icon string identifiers to Lucide components */
const ICON_MAP = { Award, Sparkles };

/** Headline figures for the section header */
const ACTIVITY_STATS = [
  { label: 'Awards', value: ACHIEVEMENTS.length },
  { label: 'Roles held', value: ROLES.length },
  { label: 'Fest participants', value: '700+' },
];

const Activities = () => (
  <section id="activities" className="section">
    {/* Section header */}
    <div className="section-header section-header--feature">
      <div className="section-header-left">
        <FadeIn>
          <p className="section-eyebrow">Honors &amp; Impact</p>
          <h2 className="section-title">Beyond the<br /><em>Codebase.</em></h2>
        </FadeIn>
      </div>
      <SectionSummary
        note="Recognition, leadership, and community-building beyond just writing code."
        stats={ACTIVITY_STATS}
      />
    </div>

    {/* Awards */}
    <div className="honor-grid honor-grid--awards">
      {ACHIEVEMENTS.map((item, i) => {
        const IconComponent = ICON_MAP[item.icon];
        return (
          <FadeIn key={item.title} delay={i * 0.1}>
            <article className="honor-card">
              <div className="honor-strip">
                <span className="honor-num">{item.rank}</span>
                <p className="honor-label">
                  {IconComponent && <IconComponent size={13} />}
                  {item.badge}
                </p>
                <p className="honor-date">
                  <Calendar size={12} />
                  {item.date}
                </p>
              </div>

              <div className="honor-body">
                <h3 className="honor-title">{item.title}</h3>
                <p className="honor-desc">{item.desc}</p>
              </div>

              <p className="honor-foot">
                <MapPin size={12} />
                {item.location}
              </p>
            </article>
          </FadeIn>
        );
      })}
    </div>

    {/* Positions of responsibility */}
    <h3 className="honor-heading">Positions of Responsibility</h3>
    <div className="honor-grid honor-grid--roles">
      {ROLES.map((role, i) => (
        <FadeIn key={role.title} delay={i * 0.05}>
          <article className="honor-card">
            <div className="honor-strip">
              <span className="honor-num">{String(i + 1).padStart(2, '0')}</span>
              <p className="honor-label">{role.chip}</p>
            </div>

            <div className="honor-body">
              <h4 className="honor-role">{role.title}</h4>
              {/* Safe: content is author-controlled from data/portfolio.js */}
              <p
                className="honor-desc"
                dangerouslySetInnerHTML={{ __html: role.desc }}
              />
            </div>
          </article>
        </FadeIn>
      ))}
    </div>
  </section>
);

export default Activities;
