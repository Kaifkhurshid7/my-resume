/**
 * @file TechStack.jsx
 * @description Technical skills section with categorized skill cards.
 *
 * Renders a uniform 3 x 2 grid (single column on tablet/mobile):
 * - One card per skill group, driven by TECH_CATEGORIES data
 * - A decorative code snippet in the Languages card to fill space
 * - A "Currently Learning" card with topics and a short focus note
 *
 * Categories with subcategories (e.g., AI & Backend) are flattened so that
 * every subcategory gets its own card.
 */

import { Terminal, Database, Brain, Server, Sparkles, Cloud } from 'lucide-react';
import { motion } from 'framer-motion';
import FadeIn from '../common/FadeIn';
import SectionSummary from '../common/SectionSummary';
import { TECH_CATEGORIES, CURRENTLY_LEARNING } from '../../data/portfolio';

/** Maps icon string identifiers to Lucide components */
const ICON_MAP = { Terminal, Database, Brain, Server, Cloud };

/** One card per category; subcategories each get their own card */
const TECH_CARDS = TECH_CATEGORIES.flatMap((cat) =>
  cat.subcategories
    ? cat.subcategories.map((sub) => ({ id: sub.label, title: sub.label, icon: sub.icon, items: sub.items }))
    : [cat]
);

/** Headline counts for the section header, derived from the skill data */
const TECH_STATS = [
  { label: 'Skills', value: TECH_CARDS.reduce((total, card) => total + card.items.length, 0) },
  { label: 'Areas', value: TECH_CARDS.length },
  { label: 'Languages', value: TECH_CARDS.find((card) => card.id === 'languages').items.length },
];

/** Decorative code snippet shown in the Languages card */
const CodeDecoration = () => (
  <motion.div
    className="tech-code-decoration"
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true }}
    transition={{ delay: 0.4, duration: 0.8 }}
  >
    <div className="tech-code-header">
      <span className="tech-code-dot" />
      <span className="tech-code-dot" />
      <span className="tech-code-dot" />
      <span className="tech-code-filename">kaif.py</span>
    </div>
    <pre className="tech-code-body">
      <code>
        <span className="code-keyword">class</span> <span className="code-fn">KaifKhurshid</span>:
        {'\n'}    role = <span className="code-str">"AI + Backend"</span>
        {'\n'}    stack = [<span className="code-str">"LLMs"</span>, <span className="code-str">"Django"</span>]
        {'\n'}
        {'\n'}    <span className="code-keyword">def</span> <span className="code-fn">build</span>(self):
        {'\n'}        <span className="code-keyword">return</span> <span className="code-str">"impact"</span>
      </code>
    </pre>
  </motion.div>
);

const TechStack = () => (
  <section id="tech" className="section">
    {/* Section header */}
    <div className="section-header section-header--feature">
      <div className="section-header-left">
        <FadeIn>
          <p className="section-eyebrow">Technical Capabilities</p>
          <h2 className="section-title">Technical<br /><em>Stack.</em></h2>
        </FadeIn>
      </div>
      <SectionSummary
        note="LLM and RAG services, Python backends, machine learning and the system design that holds them together."
        stats={TECH_STATS}
      />
    </div>

    {/* Skills grid */}
    <div className="tech-grid">
      {TECH_CARDS.map((card, i) => {
        const IconComponent = ICON_MAP[card.icon];
        return (
          <FadeIn key={card.id} delay={i * 0.05}>
            <div className="tech-card">
              <div className="tech-icon">
                {IconComponent && <IconComponent size={20} />}
              </div>
              <p className="tech-card-title">{card.title}</p>

              <div className="tech-tags">
                {card.items.map((item) => (
                  <span className="tech-tag" key={item}>{item}</span>
                ))}
              </div>

              {/* Decorative code block for Languages card */}
              {card.id === 'languages' && <CodeDecoration />}
            </div>
          </FadeIn>
        );
      })}

      {/* Currently Learning — same card layout, with a filled icon */}
      <FadeIn delay={0.25}>
        <div className="tech-card tech-card-learning">
          <div className="tech-icon">
            <Sparkles size={20} />
          </div>
          <p className="tech-card-title">Currently Learning</p>

          <div className="tech-tags">
            {CURRENTLY_LEARNING.topics.map((topic) => (
              <span className="tech-tag" key={topic}>{topic}</span>
            ))}
          </div>

          <div className="tech-focus">
            <p className="tech-focus-label">{CURRENTLY_LEARNING.label}</p>
            <div className="tech-focus-body">
              <p className="tech-focus-title">
                {CURRENTLY_LEARNING.title} <em>{CURRENTLY_LEARNING.subtitle}</em>
              </p>
              <p className="tech-focus-desc">{CURRENTLY_LEARNING.description}</p>
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  </section>
);

export default TechStack;
