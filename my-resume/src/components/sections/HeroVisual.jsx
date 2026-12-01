/**
 * @file HeroVisual.jsx
 * @description Animated profile visual for the right half of the hero.
 *
 * Layers, back to front:
 * - Two slowly rotating square orbits
 * - An offset outline behind the sharp-cornered photo, with a light sweep
 * - Floating skill chips around the photo
 * - A name caption bar
 *
 * The photo and chips tilt toward the cursor. All motion is switched off
 * when the visitor prefers reduced motion.
 */

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { Bot, Database, Server, Zap } from 'lucide-react';
import { PERSONAL } from '../../data/portfolio';
import kaifImg from '../../assets/kaif.jpg';

const CHIPS = [
  { label: 'LLM Agents', Icon: Bot, position: 'hero-chip-1' },
  { label: 'RAG Pipelines', Icon: Database, position: 'hero-chip-2' },
  { label: 'Go · Django', Icon: Server, position: 'hero-chip-3' },
  { label: 'Real-time APIs', Icon: Zap, position: 'hero-chip-4' },
];

const HeroVisual = () => {
  const reduceMotion = useReducedMotion();

  // Cursor position relative to the visual, from -0.5 to 0.5
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 120, damping: 18 });
  const y = useSpring(pointerY, { stiffness: 120, damping: 18 });

  const rotateY = useTransform(x, [-0.5, 0.5], [-10, 10]);
  const rotateX = useTransform(y, [-0.5, 0.5], [8, -8]);
  const chipX = useTransform(x, [-0.5, 0.5], [-22, 22]);
  const chipY = useTransform(y, [-0.5, 0.5], [-22, 22]);

  const handlePointerMove = (e) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - box.left) / box.width - 0.5);
    pointerY.set((e.clientY - box.top) / box.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div className="hero-visual" onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave}>
      <div className="hero-stage">
        <span className="hero-orbit hero-orbit-outer" aria-hidden="true" />
        <span className="hero-orbit hero-orbit-inner" aria-hidden="true" />

        <motion.div
          className="hero-photo-wrap"
          style={{ rotateX, rotateY, transformPerspective: 900 }}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          <span className="hero-photo-offset" aria-hidden="true" />
          <div className="hero-photo-frame">
            <img
              src={kaifImg}
              alt={`${PERSONAL.name} — ${PERSONAL.role}`}
              className="hero-photo"
              loading="eager"
            />
            <span className="hero-scan" aria-hidden="true" />
          </div>

          <div className="hero-badge">{PERSONAL.name}</div>
        </motion.div>

        {CHIPS.map((chip, i) => (
          <motion.div
            key={chip.label}
            className={`hero-chip-slot ${chip.position}`}
            style={{ x: chipX, y: chipY }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.6 + i * 0.15 }}
            >
              <span className="hero-chip">
                <chip.Icon size={14} />
                {chip.label}
              </span>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default HeroVisual;
