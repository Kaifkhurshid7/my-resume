/**
 * @file SectionSummary.jsx
 * @description Right half of a section header: a centred note with a row of
 * headline stats over a faded dot grid. Children render below the stats.
 *
 * Use inside a `.section-header.section-header--feature` wrapper.
 */

import FadeIn from './FadeIn';

const SectionSummary = ({ note, stats, children }) => (
  <div className="section-header-right section-header-feature">
    <div className="section-summary">
      <FadeIn delay={0.1}>
        <p className="section-note">{note}</p>
        <dl className="section-stats">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
        {children}
      </FadeIn>
    </div>
  </div>
);

export default SectionSummary;
