/**
 * @file Loader.jsx
 * @description Comic-book "web-slinger developer" loading screen.
 *
 * Animation logic:
 * 1. Spider webs draw themselves in two corners over a black halftone backdrop.
 * 2. A spider drops down its thread as loading progresses.
 * 3. A code panel types itself out in step with the progress counter, while
 *    comic sound-effect bursts pop at set thresholds.
 * 4. Screen exit is a staggered 5-column "shutter" slide-up, revealing the site.
 *
 * All artwork is original and drawn in code. Styles live in global.css.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { PERSONAL } from '../../data/portfolio';

const DURATION = 3800; // total loading duration in ms

/** Status line; `at` is the progress (%) at which it becomes active. */
const STAGES = [
  { status: 'loading developer profile', at: 0 },
  { status: 'wiring up agents and RAG', at: 28 },
  { status: 'tuning latency and cost', at: 56 },
  { status: 'deploying to production', at: 82 },
];

/** Sound-effect bursts; each appears once progress passes `at`. */
const BURSTS = [
  { word: 'THWIP!', at: 18, position: 'loader-burst-1' },
  { word: 'DEBUG!', at: 48, position: 'loader-burst-2' },
  { word: 'SHIP IT!', at: 80, position: 'loader-burst-3' },
];

/** Code lines as [text, token type] pairs */
const CODE = [
  [['const ', 'key'], ['kaif = ', ''], ['new ', 'key'], ['Engineer', 'fn'], ['(', ''], ["'AI & Backend'", 'str'], [');', '']],
  [['kaif.', ''], ['build', 'fn'], ['([', ''], ["'LLM agents'", 'str'], [', ', ''], ["'RAG'", 'str'], [', ', ''], ["'Go APIs'", 'str'], [']);', '']],
  [['kaif.', ''], ['optimize', 'fn'], ['({ latency: ', ''], ["'-40%'", 'str'], [', cost: ', ''], ["'-30%'", 'str'], [' });', '']],
  [['// with great code comes great responsibility', 'note']],
  [['await ', 'key'], ['kaif.', ''], ['deploy', 'fn'], ['(', ''], ["'production'", 'str'], [');', '']],
];

const textLength = (tokens) => tokens.reduce((total, [text]) => total + text.length, 0);
const CODE_LENGTH = textLength(CODE.flat());

/** Each line with the character offset at which it, and each token, starts */
const CODE_ROWS = CODE.map((line, row) => {
  const start = textLength(CODE.slice(0, row).flat());
  return {
    start,
    end: start + textLength(line),
    tokens: line.map(([text, type], i) => ({ text, type, start: start + textLength(line.slice(0, i)) })),
  };
});

/** Name split into words and letters; `order` staggers the drop-in */
const NAME_WORDS = PERSONAL.name.split(' ').map((text, w, words) => {
  const offset = words.slice(0, w).join('').length;
  return { text, letters: [...text].map((char, i) => ({ char, order: offset + i })) };
});

/** Builds one quarter web anchored at the top-left of a 400 x 400 box */
const buildWeb = () => {
  const angles = [0, 18, 36, 54, 72, 90].map((deg) => (deg * Math.PI) / 180);
  const point = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;

  const spokes = angles.map((a) => `M0 0 L${point(400, a)}`);
  const rings = [60, 120, 185, 255, 330].map((r) =>
    angles.slice(1).reduce(
      // Each segment sags toward the corner, like real silk
      (path, a, i) => `${path} Q${point(r * 0.84, (a + angles[i]) / 2)} ${point(r, a)}`,
      `M${point(r, angles[0])}`
    )
  );

  return [...spokes, ...rings];
};

const WEB_PATHS = buildWeb();

const Web = ({ className }) => (
  <svg className={`loader-web ${className}`} viewBox="0 0 400 400" aria-hidden="true">
    {WEB_PATHS.map((d, i) => (
      <motion.path
        key={d}
        d={d}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: i * 0.09, ease: 'easeOut' }}
      />
    ))}
  </svg>
);

const Spider = () => (
  <svg className="loader-spider" viewBox="0 0 100 100" aria-hidden="true">
    <g className="loader-spider-legs">
      <path d="M42 42 L22 30 L14 10" />
      <path d="M40 50 L16 46 L4 32" />
      <path d="M40 58 L18 64 L8 82" />
      <path d="M43 64 L30 80 L28 96" />
      <path d="M58 42 L78 30 L86 10" />
      <path d="M60 50 L84 46 L96 32" />
      <path d="M60 58 L82 64 L92 82" />
      <path d="M57 64 L70 80 L72 96" />
    </g>
    <ellipse cx="50" cy="40" rx="11" ry="12" />
    <ellipse cx="50" cy="64" rx="15" ry="19" />
    <path className="loader-spider-eye" d="M42 36 Q47 36 48 43 Q42 43 42 36 Z" />
    <path className="loader-spider-eye" d="M58 36 Q53 36 52 43 Q58 43 58 36 Z" />
  </svg>
);

/** Renders the code with only the first `typed` characters visible */
const TypedCode = ({ typed }) => (
  <pre className="loader-code">
    {CODE_ROWS.map((line, row) => {
      const isLast = row === CODE_ROWS.length - 1;
      const hasCursor = typed >= line.start && (typed < line.end || isLast);

      return (
        <div className="loader-line" key={line.start}>
          <span className="loader-line-num">{row + 1}</span>
          <code>
            {line.tokens.map((token) => (
              <span key={token.start} className={token.type ? `loader-token-${token.type}` : undefined}>
                {token.text.slice(0, Math.max(typed - token.start, 0))}
              </span>
            ))}
            {hasCursor && <span className="loader-cursor" />}
          </code>
        </div>
      );
    })}
  </pre>
);

const Loader = ({ isVisible, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isVisible) return undefined;

    const startTime = Date.now();
    let frame;
    let timer;

    const animate = () => {
      const fraction = Math.min((Date.now() - startTime) / DURATION, 1);
      setProgress(fraction * 100);

      if (fraction < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        timer = setTimeout(() => onComplete?.(), 500); // brief pause at 100%
      }
    };

    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [isVisible, onComplete]);

  const percent = Math.floor(progress);
  const done = progress >= 100;
  const stage = STAGES.reduce((current, s) => (progress >= s.at ? s : current), STAGES[0]);
  // Typing finishes slightly early so the last line can be read
  const typed = Math.floor(Math.min(progress / 90, 1) * CODE_LENGTH);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="loader"
          className="loader"
          role="status"
          aria-label="Loading portfolio"
          // Parent holds the unmount while the staggered columns finish
          exit={{ opacity: 1, transition: { duration: 1.3 } }}
        >
          {/* 5 background shutter panels */}
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              className="loader-panel"
              style={{ left: `${i * 20}%` }}
              initial={{ y: 0 }}
              exit={{ y: '-101%', transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: i * 0.08 } }}
            />
          ))}

          <motion.div className="loader-stage" exit={{ opacity: 0, transition: { duration: 0.3 } }}>
            <Web className="loader-web-top" />
            <Web className="loader-web-bottom" />

            {/* Spider on its thread, dropping with progress */}
            <div className="loader-drop" aria-hidden="true">
              <span className="loader-thread" style={{ height: `${6 + progress * 0.52}vh` }} />
              <Spider />
            </div>

            {BURSTS.map((burst) => (
              progress >= burst.at && (
                <motion.div
                  key={burst.word}
                  className={`loader-burst ${burst.position}`}
                  initial={reduceMotion ? false : { scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 13 }}
                  aria-hidden="true"
                >
                  <span>{burst.word}</span>
                </motion.div>
              )
            ))}

            <motion.div
              className="loader-comic"
              initial={reduceMotion ? false : { opacity: 0, y: 40, rotate: -4 }}
              animate={{ opacity: 1, y: 0, rotate: -1 }}
              transition={{ type: 'spring', stiffness: 140, damping: 14 }}
            >
              <div className="loader-comic-head">
                <span>kaif.js</span>
                <span>Issue #01</span>
              </div>

              <TypedCode typed={typed} />

              <div className="loader-meter">
                <span className="loader-status">{done ? 'ready — welcome in' : `${stage.status}...`}</span>
                <span className="loader-percent">{percent}%</span>
                <span className="loader-bar">
                  <span style={{ width: `${progress}%` }} />
                </span>
              </div>
            </motion.div>

            {/* Letters drop in one by one; the surname is outlined */}
            <h1 className="loader-name" aria-label={PERSONAL.name}>
              {NAME_WORDS.map((word) => (
                <span className="loader-word" key={word.text} aria-hidden="true">
                  {word.letters.map((letter) => (
                    <motion.span
                      key={letter.order}
                      className="loader-char"
                      initial={reduceMotion ? false : { y: -60, opacity: 0, rotate: -25 }}
                      animate={{ y: 0, opacity: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.25 + letter.order * 0.08 }}
                    >
                      {letter.char}
                    </motion.span>
                  ))}
                </span>
              ))}
            </h1>
            <p className="loader-role">Your friendly neighbourhood AI engineer</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Loader;
