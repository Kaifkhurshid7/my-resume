/**
 * @file ChatBot.jsx
 * @description Floating "Kaif Assistant" chat window.
 *
 * Features:
 * - Launcher with Kaif's photo, fixed to the bottom-right corner
 * - Welcome card with photo, then the conversation
 * - Each reply shows a typing indicator for 1-2 seconds, then streams in
 * - Topic tabs and question buttons, plus a text box for typed questions
 * - Escape closes the window; new messages are announced to screen readers
 *
 * Answers come from data/chatbot.js. There is no network request; to use a
 * real model, swap `resolveText` for a call to your own server.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, SendHorizontal, X } from 'lucide-react';
import {
  ASSISTANT_NAME,
  WELCOME,
  STARTERS,
  entriesFor,
  resolveEntry,
  resolveText,
} from '../../data/chatbot';
import kaifImg from '../../assets/kaif.jpg';

const MIN_DELAY = 1000; // ms of "typing" before a reply starts
const MAX_DELAY = 2000;
const STREAM_TICK = 30; // ms between reveal steps
const STREAM_STEPS = 55; // a reply streams in over roughly 1.6s, however long it is

const wordsOf = (text) => text.split(' ');
const countWords = (message) =>
  [...message.text, ...(message.list ?? [])].reduce((sum, line) => sum + wordsOf(line).length, 0);

/** Returns the part of a message visible after `limit` words (pure) */
const sliceMessage = (message, limit) => {
  let left = limit;
  const take = (line) => {
    if (left <= 0) return null;
    const words = wordsOf(line);
    const shown = words.slice(0, left).join(' ');
    left -= words.length;
    return shown;
  };
  const text = message.text.map(take).filter(Boolean);
  const list = (message.list ?? []).map(take).filter(Boolean);
  return { text, list, finished: left >= 0 };
};

const Message = ({ message, limit = Infinity }) => {
  const { text, list, finished } = sliceMessage(message, limit);

  return (
    <div className={`chat-msg chat-msg-${message.from}`}>
      {text.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}

      {list.length > 0 && (
        <ul className="chat-list">
          {list.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}

      {finished && message.links && (
        <div className="chat-links">
          {message.links.map((link) => {
            const external = !link.href.startsWith('mailto:');
            return (
              <a
                key={link.href}
                href={link.href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
              >
                {link.label} <ArrowUpRight size={12} />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ChatBot = () => {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [reveal, setReveal] = useState(null); // { id, shown, total, step } while streaming
  const [category, setCategory] = useState(null);
  const [input, setInput] = useState('');

  const nextId = useRef(1);
  const timers = useRef([]);
  const logRef = useRef(null);
  const inputRef = useRef(null);

  const busy = typing || reveal !== null;

  // Questions on offer: the active topic, or a few starters before one is chosen
  const questions = category ? entriesFor(category) : STARTERS;

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  // Keep the newest text in view without scrolling the page itself
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, typing, reveal, open]);

  // Stream the newest reply in word by word
  const revealId = reveal?.id;
  useEffect(() => {
    if (revealId === undefined) return undefined;
    const interval = setInterval(() => {
      setReveal((state) => {
        if (!state) return null;
        const shown = state.shown + state.step;
        return shown >= state.total ? null : { ...state, shown };
      });
    }, STREAM_TICK);
    return () => clearInterval(interval);
  }, [revealId]);

  useEffect(() => {
    // Skip on touch screens, where focusing would pop up the keyboard
    if (open && window.matchMedia('(hover: hover)').matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [open]);

  const send = useCallback(
    (userText, result) => {
      setMessages((current) => [...current, { id: nextId.current++, from: 'user', text: [userText] }]);
      setTyping(true);

      const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
      const timer = setTimeout(() => {
        const message = { id: nextId.current++, from: 'bot', ...result.answer };
        const total = countWords(message);
        setTyping(false);
        setMessages((current) => [...current, message]);
        if (!reduceMotion) {
          setReveal({ id: message.id, shown: 0, total, step: Math.max(1, Math.ceil(total / STREAM_STEPS)) });
        }
        if (result.category) setCategory(result.category);
      }, delay);
      timers.current.push(timer);
    },
    [reduceMotion],
  );

  const ask = (entry) => {
    if (!busy) send(entry.question, resolveEntry(entry));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    send(text, resolveText(text));
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') setOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            className="chat-panel"
            role="dialog"
            aria-label={ASSISTANT_NAME}
            onKeyDown={handleKeyDown}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.25 }}
          >
            <header className="chat-head">
              <div className="chat-title">
                <h2>{ASSISTANT_NAME}</h2>
                <p>Ask me about Kaif</p>
              </div>
              <button type="button" className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat">
                <X size={18} />
              </button>
            </header>

            <div className="chat-log" ref={logRef} aria-live="polite">
              <div className="chat-welcome">
                <img src={kaifImg} alt="Kaif Khurshid" />
                <h3>{WELCOME.title}</h3>
                <p>{WELCOME.text}</p>
                <a href={WELCOME.action.href}>{WELCOME.action.label} <ArrowUpRight size={13} /></a>
              </div>

              {messages.map((message) => (
                <Message
                  key={message.id}
                  message={message}
                  limit={reveal?.id === message.id ? reveal.shown : Infinity}
                />
              ))}

              {typing && (
                <div className="chat-msg chat-msg-bot chat-typing" aria-label="Typing">
                  <span /><span /><span />
                </div>
              )}
            </div>

            <div className="chat-tray">
              <div className="chat-chips">
                {questions.slice(0, 4).map((entry) => (
                  <button key={entry.id} type="button" disabled={busy} onClick={() => ask(entry)}>
                    {entry.question}
                  </button>
                ))}
              </div>
            </div>

            <form className="chat-form" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Type a question..."
                aria-label="Type your question"
                maxLength={200}
                autoComplete="off"
              />
              <button type="submit" disabled={!input.trim() || busy} aria-label="Send">
                <SendHorizontal size={18} />
              </button>
            </form>
            <p className="chat-note">Not a live AI. Answers are written from Kaif's portfolio.</p>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        className={`chat-launcher${open ? ' is-open' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : `Open ${ASSISTANT_NAME}`}
      >
        {open ? <X size={16} /> : <img src={kaifImg} alt="" />}
        <span>{open ? 'Close' : 'Ask Kaif'}</span>
      </button>
    </>
  );
};

export default ChatBot;
