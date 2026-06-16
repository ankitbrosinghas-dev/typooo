'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { useTypingEngine, type TypingEngineState } from '@/hooks/useTypingEngine';
import { audioSynthesizer } from '@/utils/audioSynthesizer';
import GlitchText from '@/components/GlitchText/GlitchText';
import Strands from '@/components/Strands/Strands';
import LightPillar from '@/components/LightPillar/LightPillar';
import MagicRings from '@/components/MagicRings/MagicRings';

// ===== Word Bank (inline for now, will be replaced by data module) =====
const WORD_BANKS: Record<string, string[]> = {
  easy: [
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it', 'for', 'not', 'on', 'with',
    'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'her', 'she',
    'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out',
    'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no',
    'just', 'him', 'know', 'take', 'come', 'could', 'than', 'look', 'day', 'had', 'use', 'find',
    'way', 'many', 'then', 'new', 'want', 'any', 'give', 'most', 'us', 'been', 'good', 'own',
    'tell', 'very', 'back', 'also', 'last', 'long', 'say', 'work', 'call', 'hand', 'high', 'keep',
    'help', 'line', 'turn', 'move', 'live', 'real', 'left', 'same', 'name', 'run', 'end', 'try',
    'ask', 'need', 'big', 'home', 'set', 'put', 'read', 'play', 'got', 'old', 'let', 'team',
    'eye', 'far', 'year', 'part', 'head', 'show', 'seem', 'plan', 'done', 'best', 'sure',
  ],
  medium: [
    'about', 'after', 'again', 'below', 'between', 'change', 'consider', 'country', 'develop',
    'different', 'during', 'economic', 'education', 'enough', 'every', 'example', 'family',
    'follow', 'general', 'government', 'happen', 'history', 'important', 'include', 'increase',
    'interest', 'large', 'leader', 'level', 'local', 'million', 'moment', 'national', 'never',
    'number', 'office', 'order', 'others', 'party', 'people', 'percent', 'period', 'person',
    'place', 'point', 'policy', 'position', 'power', 'present', 'problem', 'produce', 'product',
    'program', 'provide', 'public', 'question', 'rather', 'reason', 'report', 'result', 'right',
    'school', 'second', 'service', 'several', 'should', 'social', 'state', 'still', 'story',
    'student', 'study', 'system', 'thing', 'think', 'though', 'thought', 'three', 'through',
    'today', 'together', 'under', 'united', 'until', 'water', 'world', 'write', 'young',
    'always', 'animal', 'answer', 'become', 'before', 'begin', 'being', 'build', 'carry',
    'center', 'child', 'city', 'close', 'common', 'company', 'complete', 'contain', 'control',
    'course', 'create', 'current', 'decide', 'design', 'direct', 'early', 'effect', 'effort',
  ],
  hard: [
    'acknowledge', 'acquisition', 'administration', 'approximately', 'architecture', 'assessment',
    'authentication', 'bureaucratic', 'characteristic', 'circumstances', 'collaboration',
    'comprehensive', 'concentration', 'configuration', 'consciousness', 'consequently',
    'controversial', 'correspondence', 'demonstrate', 'determination', 'differentiate',
    'discrimination', 'electromagnetic', 'entrepreneurial', 'environmental', 'establishment',
    'extraordinary', 'fundamentally', 'implementation', 'independently', 'infrastructure',
    'investigation', 'justification', 'knowledgeable', 'manufacturing', 'miscellaneous',
    'nevertheless', 'notwithstanding', 'organizational', 'overwhelmingly', 'parliamentary',
    'pharmaceutical', 'predominantly', 'psychological', 'questionnaire', 'recommendation',
    'reconnaissance', 'rehabilitation', 'representative', 'responsibility', 'revolutionary',
    'simultaneously', 'sophistication', 'straightforward', 'sustainability', 'technological',
    'transformation', 'unfortunately', 'vulnerability', 'accomplishment', 'anthropological',
    'approximately', 'biodegradable', 'circumstantial', 'communication', 'constitutional',
    'counterproductive', 'distinguishable', 'electromagnetic', 'experimentation',
  ],
  impossible: [
    'antidisestablishmentarianism', 'electroencephalography', 'psychophysiological',
    'counterrevolutionary', 'deinstitutionalization', 'incomprehensibility', 'internationalization',
    'otorhinolaryngology', 'pseudoscientifically', 'thermoelectrically', 'unconstitutionality',
    'uncharacteristically', 'disproportionately', 'compartmentalization', 'characteristically',
    'telecommunications', 'electrophysiological', 'intercommunication', 'multidimensionality',
    'oversimplification', 'parameterization', 'photoluminescence', 'reconceptualization',
    'superconductivity', 'transcontinentally', 'bureaucratization', 'conceptualization',
    'disenfranchisement', 'entrepreneurialism', 'heterogeneousness', 'immunodeficiency',
    'indistinguishable', 'microelectromechanical', 'neuropsychological', 'overrepresentation',
    'phenomenologically', 'professionalization', 'representativeness', 'sociodemographic',
    'thermoluminescence', 'underrepresentation', 'weatherization', 'extraterritoriality',
    'incomprehensibleness', 'mischaracterization', 'overcapitalization', 'photodegradation',
    'psychopharmacological', 'reindustrialization', 'telecommunications',
  ],
};

const CODE_BANKS: Record<string, string[]> = {
  js: [
    "const unique = Array.from(new Set(items));",
    "const fetchUsers = async () => { const res = await fetch('/api/users'); return res.json(); };",
    "export function useLocalStorage(key, initialValue) { const [state, setState] = useState(initialValue); }",
    "const sum = numbers.reduce((acc, curr) => acc + curr, 0);",
    "const filtered = items.filter(item => item.active && item.score > 50);",
    "const debounce = (fn, delay) => { let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); }; };",
    "const formattedDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(new Date());",
    "const memoizedValue = useMemo(() => computeExpensiveValue(a, b), [a, b]);"
  ],
  python: [
    "def find_max(arr): return max(arr) if arr else None",
    "class Node: def __init__(self, val): self.val = val; self.next = None",
    "import json; data = json.loads(response.text)",
    "formatted = [x.lower() for x in items if x.startswith('test')]",
    "with open('config.json', 'r') as f: config = json.load(f)",
    "def fetch_data(url): response = requests.get(url); return response.json() if response.status_code == 200 else None",
    "decorators = [lambda f: f for _ in range(5)]",
    "squares = {x: x**2 for x in range(10) if x % 2 == 0}"
  ],
  html: [
    "<div className='flex items-center justify-between gap-4 p-4'>",
    "<button onClick={onClick} className='btn-primary flex items-center justify-center gap-2'>",
    "<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>",
    "<h1 className='text-3xl md:text-4xl font-extrabold tracking-wider gradient-text'>",
    "<input type='text' value={value} onChange={e => setValue(e.target.value)} className='glass-input' />",
    "<ul className='divide-y divide-white/5 overflow-y-auto max-h-60'>",
    "<Link href='/settings' className='hover:underline font-mono text-xs'>",
    "<Image src='/avatar.png' alt='Avatar' width={40} height={40} className='rounded-full' />"
  ],
  css: [
    "background: radial-gradient(circle, var(--cyan) 10%, transparent 80%);",
    "box-shadow: 0 0 20px var(--cyan-glow), inset 0 0 10px rgba(0,0,0,0.5);",
    "transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);",
    "@media (min-width: 640px) { display: flex; flex-direction: row; }",
    "animation: spin-slow 40s linear infinite;",
    "backdrop-filter: blur(12px) saturate(180%);",
    "font-family: var(--font-orbitron), system-ui, sans-serif;",
    "clip-path: polygon(0 0, 100% 0, 100% 85%, 0% 100%);"
  ]
};

interface StoryLevel {
  level: number;
  name: string;
  theme: 'space' | 'cyber' | 'rain' | 'ocean' | 'neon' | 'forest' | 'galaxy';
  prompt: string;
  targetWpm: number;
  targetAccuracy: number;
  desc: string;
}

const STORY_LEVELS: StoryLevel[] = [
  { level: 1, name: 'System Boot', theme: 'cyber', prompt: 'boot system core protocols node backup diagnostics interface online', targetWpm: 25, targetAccuracy: 90, desc: 'Reboot the central mainframe. Speed: 25 WPM, Acc: 90%' },
  { level: 2, name: 'Firewalls Bypass', theme: 'neon', prompt: 'bypass quantum encryption firewall proxy routing packet injection decryption key override', targetWpm: 40, targetAccuracy: 92, desc: 'Bypass the active security firewall. Speed: 40 WPM, Acc: 92%' },
  { level: 3, name: 'Hydro-Node Access', theme: 'ocean', prompt: 'submersed cable pressure valve oceanic mainframe sonar array submarine data transmission depth buffer', targetWpm: 50, targetAccuracy: 94, desc: 'Access the oceanic sub-sea relay node. Speed: 50 WPM, Acc: 94%' },
  { level: 4, name: 'Bio-Link Uplink', theme: 'forest', prompt: 'biotech signal receiver woodland canopy bio luminescence organic transceiver network sap node root access', targetWpm: 60, targetAccuracy: 95, desc: 'Synchronize organic transceiver roots. Speed: 60 WPM, Acc: 95%' },
  { level: 5, name: 'Quantum Nexus', theme: 'galaxy', prompt: 'quantum entanglement singularity event horizon parallel universe multiverse space time curvature wormhole portal', targetWpm: 70, targetAccuracy: 96, desc: 'Reach ultimate synchronization with the galaxy core. Speed: 70 WPM, Acc: 96%' },
];

function getWords(difficulty: string, count: number): string[] {
  const bank = WORD_BANKS[difficulty] || WORD_BANKS.medium;
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    words.push(bank[Math.floor(Math.random() * bank.length)]);
  }
  return words;
}

// ===== Particle Effect on Keypress =====
interface Particle {
  id: number;
  x: number;
  y: number;
  correct: boolean;
  randomOffset: number;
}

function KeyPressParticles({ particles }: { particles: Particle[] }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, scale: 0 }}
            animate={{
              opacity: 0,
              scale: 2,
              y: p.y - 30,
              x: p.x + p.randomOffset,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute w-2 h-2 rounded-full"
            style={{
              left: p.x,
              top: p.y,
              background: p.correct ? 'var(--cyan)' : 'var(--red)',
              boxShadow: p.correct
                ? '0 0 8px var(--cyan), 0 0 16px var(--cyan-dim)'
                : '0 0 8px var(--red), 0 0 16px var(--red-dim)',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// ===== Word Display Component =====
function WordDisplay({
  words,
  currentWordIndex,
  currentCharIndex,
  charStatuses,
}: {
  words: string[];
  currentWordIndex: number;
  currentCharIndex: number;
  charStatuses: Array<Array<'correct' | 'incorrect' | 'pending'>>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement>(null);

  // Auto-scroll to keep current word visible
  useEffect(() => {
    if (activeWordRef.current && containerRef.current) {
      const container = containerRef.current;
      const word = activeWordRef.current;
      const containerRect = container.getBoundingClientRect();
      const wordRect = word.getBoundingClientRect();

      if (wordRect.top < containerRect.top || wordRect.bottom > containerRect.bottom) {
        word.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentWordIndex]);

  // Show a window of words around the current word
  const visibleRange = 40;
  const startIdx = Math.max(0, currentWordIndex - 10);
  const endIdx = Math.min(words.length, startIdx + visibleRange);

  return (
    <div
      ref={containerRef}
      className="relative max-h-[160px] overflow-hidden text-xl sm:text-2xl md:text-[28px] leading-[2.2] font-mono tracking-wide select-none"
    >
      {/* Fade overlays */}
      <div className="absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-[rgba(10,10,26,0.3)] to-transparent z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-[rgba(10,10,26,0.3)] to-transparent z-10 pointer-events-none" />

      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {words.slice(startIdx, endIdx).map((word, rawIdx) => {
          const wordIdx = startIdx + rawIdx;
          const isCompleted = wordIdx < currentWordIndex;
          const isCurrent = wordIdx === currentWordIndex;
          const isUpcoming = wordIdx > currentWordIndex;

          return (
            <span
              key={wordIdx}
              ref={isCurrent ? activeWordRef : undefined}
              className={`relative inline-block transition-all duration-300 ${
                isCompleted ? 'opacity-35 scale-[0.98]' : ''
              } ${isUpcoming ? 'text-white/40' : ''}`}
            >
              {word.split('').map((char, charIdx) => {
                const status = charStatuses[wordIdx]?.[charIdx] || 'pending';
                let colorClass = '';

                if (isCompleted) {
                  colorClass = status === 'incorrect' ? 'text-[var(--red)] opacity-60' : 'text-white/35';
                } else if (isCurrent) {
                  if (status === 'correct') colorClass = 'text-[var(--cyan)] text-glow-cyan';
                  else if (status === 'incorrect') colorClass = 'text-[var(--red)] animate-glitch text-glow-red font-bold';
                  else colorClass = 'text-white/90';
                }

                return (
                  <span key={charIdx} className={`relative inline-block transition-colors duration-150 ${colorClass}`}>
                    {char}
                    {/* Laser cursor */}
                    {isCurrent && charIdx === currentCharIndex && (
                      <motion.span
                        layoutId="laser-cursor"
                        className="absolute left-0 top-[2px] bottom-[2px] w-[2.5px] laser-cursor"
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </span>
                );
              })}
              {/* Cursor at end of current word */}
              {isCurrent && currentCharIndex === word.length && (
                <motion.span
                  layoutId="laser-cursor"
                  className="inline-block w-[2.5px] h-[1.2em] laser-cursor align-middle ml-px"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}


// ===== Results Screen =====
function ResultsScreen({
  state,
  onRestart,
  onChangeDuration,
  mode,
  storyLevel,
  onNextLevel,
}: {
  state: TypingEngineState;
  onRestart: () => void;
  onChangeDuration: () => void;
  mode: GameMode;
  storyLevel: number;
  onNextLevel: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const grade = useMemo(() => {
    const score = state.wpm * (state.accuracy / 100);
    if (score >= 100) return { letter: 'S', label: 'CYBER LEGEND', color: 'var(--cyan)', glow: 'var(--glow-cyan)' };
    if (score >= 70) return { letter: 'A', label: 'ELITE HACKER', color: 'var(--green)', glow: 'var(--glow-green)' };
    if (score >= 50) return { letter: 'B', label: 'FAST TYPIST', color: 'var(--yellow)', glow: '0 0 20px rgba(255,215,0,0.3)' };
    if (score >= 30) return { letter: 'C', label: 'STANDARD USER', color: 'var(--orange)', glow: '0 0 20px rgba(255,136,0,0.3)' };
    return { letter: 'D', label: 'TRAINEE', color: 'var(--red)', glow: 'var(--glow-red)' };
  }, [state.wpm, state.accuracy]);

  const handleShare = () => {
    const shareText = `⚡ Typooo Typing Test Debrief ⚡\nSpeed: ${state.wpm} WPM\nAccuracy: ${state.accuracy}%\nGrade: ${grade.letter} (${grade.label})\nPractice speed at Typooo!`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="glass-strong p-8 md:p-10 rounded-2xl max-w-2xl mx-auto border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.4)] relative overflow-hidden"
    >
      {/* Glow highlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-[var(--cyan)] to-transparent opacity-50" />

      {/* Story Mode Success / Failure Banner */}
      {mode === 'story' && (() => {
        const currentLvl = STORY_LEVELS.find((l) => l.level === storyLevel);
        if (!currentLvl) return null;
        const isCleared = state.wpm >= currentLvl.targetWpm && state.accuracy >= currentLvl.targetAccuracy;
        return (
          <div
            className={`p-4 rounded-xl border text-center mb-6 font-mono ${
              isCleared
                ? 'bg-[var(--green)]/5 border-[var(--green)]/30 text-[var(--green)] shadow-[0_0_15px_rgba(0,255,136,0.1)]'
                : 'bg-[var(--red)]/5 border-[var(--red)]/30 text-[var(--red)] shadow-[0_0_15px_rgba(255,0,0,0.1)]'
            }`}
          >
            <div className="text-lg font-black tracking-widest uppercase">
              {isCleared ? '🏆 LEVEL CLEARED!' : '💀 LEVEL FAILED!'}
            </div>
            <div className="text-[11px] text-white/70 mt-1.5 leading-relaxed">
              {isCleared
                ? `System Authorized. You achieved ${state.wpm} WPM (Target: >=${currentLvl.targetWpm}) and ${state.accuracy}% Acc (Target: >=${currentLvl.targetAccuracy}%).`
                : `System Lockout. Required: WPM >=${currentLvl.targetWpm} (Got: ${state.wpm}), Accuracy >=${currentLvl.targetAccuracy}% (Got: ${state.accuracy}%).`}
            </div>
          </div>
        );
      })()}

      {/* Holographic Badge */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="inline-block relative p-4 mb-3"
        >
          {/* Hexagonal border wrapper */}
          <div className="absolute inset-0 rounded-full border border-white/10 opacity-30 animate-spin-slow" style={{ animationDuration: '40s' }} />
          <div className="absolute inset-2 rounded-full border border-dashed border-white/25 opacity-20 animate-spin-slow" style={{ animationDuration: '20s', animationDirection: 'reverse' }} />

          <div
            className="w-32 h-32 rounded-full flex flex-col items-center justify-center border-2"
            style={{
              borderColor: grade.color,
              boxShadow: `0 0 20px ${grade.color}40, inset 0 0 20px ${grade.color}20`,
              background: `radial-gradient(circle, ${grade.color}10 0%, transparent 80%)`,
            }}
          >
            <span
              className="text-6xl font-black leading-none"
              style={{
                color: grade.color,
                fontFamily: 'var(--font-orbitron)',
                textShadow: `0 0 15px ${grade.color}60`,
              }}
            >
              {grade.letter}
            </span>
          </div>
        </motion.div>

        <div className="text-[10px] uppercase tracking-[0.2em] font-extrabold" style={{ color: grade.color, fontFamily: 'var(--font-orbitron)' }}>
          {grade.label}
        </div>
        <div className="text-white/30 text-xs mt-1">Simulation Debriefing Complete</div>
      </div>

      {/* Metric Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-8">
        {[
          { label: 'WPM Speed', value: state.wpm, color: 'var(--cyan)', desc: 'Net words / min' },
          { label: 'Raw Speed', value: state.rawWpm, color: 'var(--purple)', desc: 'Total keystrokes' },
          { label: 'Accuracy', value: `${state.accuracy}%`, color: 'var(--green)', desc: 'Correct ratio' },
          { label: 'Practiced', value: `${Math.round(state.elapsedTime)}s`, color: 'var(--orange)', desc: 'Time elapsed' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.08 }}
            className="glass-card text-center flex flex-col justify-between border border-transparent hover:border-white/5"
            style={{ padding: '16px 12px' }}
          >
            <div>
              <div className="text-[10px] text-white/30 uppercase tracking-wider font-bold mb-1">{stat.label}</div>
              <div
                className="text-2xl font-black"
                style={{ color: stat.color, fontFamily: 'var(--font-orbitron)', textShadow: `0 0 8px ${stat.color}30` }}
              >
                {stat.value}
              </div>
            </div>
            <div className="text-[9px] text-white/20 mt-2 font-mono">{stat.desc}</div>
          </motion.div>
        ))}
      </div>

      {/* Character Level Details */}
      <div className="glass p-4 border border-white/5 rounded-xl mb-8 font-mono">
        <div className="grid grid-cols-3 gap-4 text-center divide-x divide-white/5">
          <div>
            <div className="text-xl font-bold text-white/80">{state.correctChars}</div>
            <div className="text-[9px] text-white/35 uppercase tracking-widest mt-1">Correct Key</div>
          </div>
          <div>
            <div className="text-xl font-bold text-[var(--red)] text-glow-red">{state.incorrectChars}</div>
            <div className="text-[9px] text-white/35 uppercase tracking-widest mt-1">Error Key</div>
          </div>
          <div>
            <div className="text-xl font-bold text-white/80">{state.wordResults.length}</div>
            <div className="text-[9px] text-white/35 uppercase tracking-widest mt-1">Word Count</div>
          </div>
        </div>
      </div>

      {/* Action panel */}
      <div className="flex flex-col sm:flex-row gap-3.5 justify-center">
        {mode === 'story' ? (() => {
          const currentLvl = STORY_LEVELS.find((l) => l.level === storyLevel);
          const isCleared = currentLvl ? (state.wpm >= currentLvl.targetWpm && state.accuracy >= currentLvl.targetAccuracy) : false;
          const hasNextLevel = storyLevel < STORY_LEVELS.length;

          if (isCleared && hasNextLevel) {
            return (
              <>
                <button onClick={onNextLevel} className="btn-primary flex items-center justify-center gap-2 px-8 py-3.5 cursor-pointer">
                  Continue to Level {storyLevel + 1}
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
                <button onClick={onRestart} className="btn-ghost flex items-center justify-center gap-2 px-6 py-3.5 cursor-pointer">
                  Replay Level
                </button>
              </>
            );
          }

          return (
            <>
              <button onClick={onRestart} className="btn-primary flex items-center justify-center gap-2 px-8 py-3.5 cursor-pointer">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {isCleared ? 'Replay Level' : 'Retry Level'}
              </button>
              <button onClick={onChangeDuration} className="btn-ghost px-6 py-3.5 cursor-pointer">
                Settings
              </button>
            </>
          );
        })() : (
          <>
            <button onClick={onRestart} className="btn-primary flex items-center justify-center gap-2 px-8 py-3.5 cursor-pointer">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Practice Again
            </button>
            <button
              onClick={handleShare}
              className={`btn-ghost flex items-center justify-center gap-2 px-6 py-3.5 transition-all duration-300 cursor-pointer ${
                copied ? 'text-[var(--green)] border-[var(--green)]/30 bg-[var(--green)]/5' : ''
              }`}
            >
              {copied ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Copied Score!
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 10.742l4.828-2.414m0 0a3 3 0 10-5.367-2.684 3 3 0 005.367 2.684zm0 6.516l-4.83-2.414m0 0a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                  </svg>
                  Share Score
                </>
              )}
            </button>
            <button onClick={onChangeDuration} className="btn-ghost px-6 py-3.5 cursor-pointer">
              Settings
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

// ===== Health Bar (Survival Mode) =====
function HealthBar({ health }: { health: number }) {
  const getColor = () => {
    if (health > 60) return 'var(--green)';
    if (health > 30) return 'var(--yellow)';
    return 'var(--red)';
  };

  return (
    <div className="w-full max-w-xs">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-white/30 uppercase tracking-widest">Health</span>
        <span className="text-xs font-bold" style={{ color: getColor(), fontFamily: 'var(--font-orbitron)' }}>
          {health}%
        </span>
      </div>
      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: getColor(),
            boxShadow: `0 0 10px ${getColor()}60`,
          }}
          animate={{ width: `${health}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
    </div>
  );
}

// ===== Settings Panel =====
type GameMode = 'zen' | 'classic' | 'survival' | 'speedrun' | 'story' | 'programming' | 'page';
type Difficulty = 'easy' | 'medium' | 'hard' | 'impossible';

type VibeIconName =
  | GameMode
  | BackgroundTheme
  | 'keyboard'
  | 'sound'
  | 'ambient'
  | 'javascript'
  | 'python'
  | 'html'
  | 'css';

function VibeIcon({
  name,
  className = 'h-6 w-6',
}: {
  name: VibeIconName;
  className?: string;
}) {
  const common = {
    fill: 'none',
    viewBox: '0 0 24 24',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  };

  const paths: Record<VibeIconName, ReactNode> = {
    classic: (
      <>
        <circle cx="12" cy="12" r="7" />
        <path d="M12 8v4l2.5 2.5M9 3h6" />
      </>
    ),
    zen: (
      <>
        <path d="M19 5c-7.5.3-11.5 4-12 11 6.8-.4 10.7-4 12-11Z" />
        <path d="M7 16c3.1-3.2 6.2-5.2 9.4-6" />
      </>
    ),
    survival: (
      <>
        <path d="M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10Z" />
        <path d="M7.5 12h2.2l1-2.2 2.1 5.2 1.1-3h2.6" />
      </>
    ),
    speedrun: (
      <>
        <path d="M4 14a8 8 0 1 1 16 0" />
        <path d="m12 14 4.2-5.2" />
        <path d="M5 20h14" />
      </>
    ),
    story: (
      <>
        <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 1 5 16.5v-11Z" />
        <path d="M9 8h7M9 12h5" />
      </>
    ),
    programming: (
      <>
        <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
        <path d="m13 6-2 12" />
      </>
    ),
    space: (
      <>
        <circle cx="12" cy="12" r="7" />
        <path d="M4 12h16M12 5c1.8 2 2.8 4.4 2.8 7S13.8 17 12 19M12 5C10.2 7 9.2 9.4 9.2 12S10.2 17 12 19" />
      </>
    ),
    cyber: (
      <>
        <path d="M5 19V9l3-3 3 3v10M13 19V5h6v14" />
        <path d="M7 11h2M7 14h2M15 8h2M15 11h2M15 14h2" />
      </>
    ),
    rain: (
      <>
        <path d="M7 15a4 4 0 0 1 .6-7.9A5.3 5.3 0 0 1 18 9.2 3 3 0 0 1 17 15H7Z" />
        <path d="m8 18-1 2M12 18l-1 2M16 18l-1 2" />
      </>
    ),
    ocean: (
      <>
        <path d="M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
        <path d="M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0M12 5l3 5H9l3-5Z" />
      </>
    ),
    neon: (
      <>
        <path d="M4 18h16L14 6h-4L4 18Z" />
        <path d="M8 14h8M10 10h4" />
      </>
    ),
    forest: (
      <>
        <path d="M12 21V10" />
        <path d="M12 10c-2.8 0-5-1.8-5-5 3.1 0 5 1.8 5 5ZM12 12c3.2 0 5.5-2 5.5-5.5-3.5 0-5.5 2-5.5 5.5Z" />
      </>
    ),
    galaxy: (
      <>
        <path d="M20 10.5c0 3.8-4.2 7-9.4 7-3.7 0-6.6-1.3-6.6-3.2 0-2.5 5.1-4.8 9.8-4.8 3.7 0 6.2 1.2 6.2 3.1 0 2.2-3.4 4.1-7.5 4.1" />
        <circle cx="12" cy="12" r="1.4" />
      </>
    ),
    keyboard: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10" />
      </>
    ),
    sound: (
      <>
        <path d="M5 14H3.8A1.8 1.8 0 0 1 2 12.2v-.4A1.8 1.8 0 0 1 3.8 10H5l5-4v12l-5-4Z" />
        <path d="M14 9.5c1 .8 1.5 1.6 1.5 2.5S15 13.7 14 14.5M17 7c1.7 1.4 2.6 3 2.6 5S18.7 15.6 17 17" />
      </>
    ),
    ambient: (
      <>
        <path d="M4 14c2-2.3 4-2.3 6 0s4 2.3 6 0 3.3-2.2 4-.9" />
        <path d="M4 9c2-2.3 4-2.3 6 0s4 2.3 6 0 3.3-2.2 4-.9" />
        <path d="M4 19c2-2.3 4-2.3 6 0s4 2.3 6 0 3.3-2.2 4-.9" />
      </>
    ),
    javascript: (
      <>
        <rect x="5" y="5" width="14" height="14" rx="2" />
        <path d="M9 15c.6.8 1.8.8 2.2-.1V9M14 15c.4.6 1.6.7 2 .1.5-.7-.2-1.1-1-1.4-.8-.3-1.5-.7-1-1.4.4-.6 1.5-.5 1.9 0" />
      </>
    ),
    python: (
      <>
        <path d="M8 11H6.5A2.5 2.5 0 0 1 4 8.5 2.5 2.5 0 0 1 6.5 6H12V4h4v6H9a2 2 0 0 0-2 2" />
        <path d="M16 13h1.5a2.5 2.5 0 0 1 0 5H12v2H8v-6h7a2 2 0 0 0 2-2" />
        <path d="M9 7h.01M15 17h.01" />
      </>
    ),
    html: (
      <>
        <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
        <path d="M12 6v12" />
      </>
    ),
    css: (
      <>
        <path d="M6 4h12l-1.1 13L12 20l-4.9-3L6 4Z" />
        <path d="M9 8h6l-.3 3H10l.2 2H14" />
      </>
    ),
    page: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M9 13h6M9 17h4" />
      </>
    ),
  };

  return <svg {...common}>{paths[name]}</svg>;
}

// ===== Bento Grid Settings Panel =====
function SettingsPanel({
  mode,
  setMode,
  difficulty,
  setDifficulty,
  duration,
  setDuration,
  background,
  setBackground,
  soundEnabled,
  setSoundEnabled,
  ambientEnabled,
  setAmbientEnabled,
  ambientSound,
  setAmbientSound,
  onStart,
  codeLanguage,
  setCodeLanguage,
  storyLevel,
  setStoryLevel,
  unlockedLevels,
  wordCount,
  setWordCount,
  pageCount,
  setPageCount,
}: {
  mode: GameMode;
  setMode: (m: GameMode) => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  duration: number;
  setDuration: (d: number) => void;
  background: BackgroundTheme;
  setBackground: (b: BackgroundTheme) => void;
  soundEnabled: boolean;
  setSoundEnabled: (s: boolean) => void;
  ambientEnabled: boolean;
  setAmbientEnabled: (a: boolean) => void;
  ambientSound: 'rain' | 'cafe' | 'lofi' | 'none';
  setAmbientSound: (a: 'rain' | 'cafe' | 'lofi' | 'none') => void;
  onStart: () => void;
  codeLanguage: 'js' | 'python' | 'html' | 'css';
  setCodeLanguage: (l: 'js' | 'python' | 'html' | 'css') => void;
  storyLevel: number;
  setStoryLevel: (l: number) => void;
  unlockedLevels: number[];
  wordCount: number;
  setWordCount: (c: number) => void;
  pageCount: number;
  setPageCount: (c: number) => void;
}) {
  const modes: { id: GameMode; label: string; icon: VibeIconName; desc: string; color: string; gradient: string }[] = [
    { id: 'zen', label: 'Zen', icon: 'zen', desc: 'No timer. Pure flow.', color: 'var(--green)', gradient: 'from-[#00ff88]/10 to-transparent' },
    { id: 'classic', label: 'Classic', icon: 'classic', desc: 'Beat the clock.', color: 'var(--cyan)', gradient: 'from-[#00f0ff]/10 to-transparent' },
    { id: 'survival', label: 'Survival', icon: 'survival', desc: 'Mistakes cost health.', color: 'var(--red)', gradient: 'from-[#ff3366]/10 to-transparent' },
    { id: 'speedrun', label: 'Speed Run', icon: 'speedrun', desc: 'Race against time.', color: 'var(--orange)', gradient: 'from-[#ff8800]/10 to-transparent' },
    { id: 'story', label: 'Story', icon: 'story', desc: 'Travel through worlds.', color: 'var(--purple)', gradient: 'from-[#a855f7]/10 to-transparent' },
    { id: 'programming', label: 'Code', icon: 'programming', desc: 'Type real code.', color: 'var(--yellow)', gradient: 'from-[#ffd700]/10 to-transparent' },
    { id: 'page', label: 'Page', icon: 'page', desc: '1–3 pages. Full analysis.', color: '#818cf8', gradient: 'from-[#818cf8]/10 to-transparent' },
  ];

  const difficulties: { id: Difficulty; label: string; color: string; emoji: string }[] = [
    { id: 'easy', label: 'Easy', color: 'var(--green)', emoji: '🌿' },
    { id: 'medium', label: 'Medium', color: 'var(--yellow)', emoji: '⚡' },
    { id: 'hard', label: 'Hard', color: 'var(--orange)', emoji: '🔥' },
    { id: 'impossible', label: '∞', color: 'var(--red)', emoji: '💀' },
  ];

  const durations = [15, 30, 60, 120];

  const bgOptions: { id: BackgroundTheme; label: string; icon: string; desc: string; gradient: string }[] = [
    { id: 'space', label: 'Deep Space', icon: '🌌', desc: 'Starry simulation', gradient: 'linear-gradient(135deg, #050510, #0a0a20)' },
    { id: 'cyber', label: 'Cyber City', icon: '🏙️', desc: 'Neon cityscape', gradient: 'linear-gradient(135deg, #0a0a2e, #00f0ff20)' },
    { id: 'rain', label: 'Rainy Night', icon: '🌧️', desc: 'Relaxing storm', gradient: 'linear-gradient(135deg, #050515, #3b82f620)' },
    { id: 'ocean', label: 'Deep Ocean', icon: '🌊', desc: 'Underwater rays', gradient: 'linear-gradient(135deg, #051530, #00f0ff10)' },
    { id: 'neon', label: 'Retro Grid', icon: '🔥', desc: 'Synthwave grid', gradient: 'linear-gradient(135deg, #0d001a, #ec489920)' },
    { id: 'forest', label: 'Mystic Forest', icon: '🌲', desc: 'Glowing fireflies', gradient: 'linear-gradient(135deg, #051a05, #00ff8810)' },
    { id: 'galaxy', label: 'Nebula Spiral', icon: '🌠', desc: 'Orbiting stardust', gradient: 'linear-gradient(135deg, #10051a, #a855f720)' },
  ];

  const ambientOptions: { id: typeof ambientSound; label: string; icon: string }[] = [
    { id: 'none', label: 'Silence', icon: '🔇' },
    { id: 'rain', label: 'Rainfall', icon: '🌧️' },
    { id: 'cafe', label: 'Café', icon: '☕' },
    { id: 'lofi', label: 'Lo-fi', icon: '🎵' },
  ];

  const codeLanguages: { id: 'js' | 'python' | 'html' | 'css'; label: string; icon: string }[] = [
    { id: 'js', label: 'JavaScript', icon: '🟨' },
    { id: 'python', label: 'Python', icon: '🟦' },
    { id: 'html', label: 'React / HTML', icon: '⚛️' },
    { id: 'css', label: 'CSS', icon: '🎨' },
  ];

  // Active mode meta
  const activeMode = modes.find((m) => m.id === mode) || modes[1];

  // Live config summary value
  const challengeValue =
    mode === 'classic' ? `${duration}s` :
    mode === 'speedrun' ? `${wordCount} words` :
    mode === 'story' ? `Level ${storyLevel}` :
    mode === 'programming' ? codeLanguage.toUpperCase() :
    mode === 'page' ? `${pageCount} page${pageCount > 1 ? 's' : ''}` :
    difficulty;

  const activeBg = bgOptions.find((b) => b.id === background) || bgOptions[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full"
    >
      {/* ===== BENTO GRID ===== */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 w-full">
        {/* ── CARD 1: Game Mode (full width) ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="relative rounded-3xl border border-white/[0.07] bg-[rgba(6,6,20,0.72)] p-5 backdrop-blur-2xl overflow-hidden col-span-12"
        >
          {/* Subtle inner glow at top */}
          <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[500px] -translate-x-1/2 rounded-full blur-[80px]" style={{ background: activeMode.color, opacity: 0.04 }} />

          <div className="flex items-center gap-2 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <span className="text-[9px] font-extrabold uppercase tracking-[0.35em] text-white/30" style={{ fontFamily: 'var(--font-orbitron)' }}>
              Game Mode
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
            {modes.map((m, idx) => {
              const isActive = mode === m.id;
              return (
                <motion.button
                  key={m.id}
                  id={`mode-btn-${m.id}`}
                  onClick={() => setMode(m.id)}
                  whileHover={{ y: -3, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 + idx * 0.04 }}
                  className={`relative flex flex-col items-center gap-2.5 rounded-2xl border p-3.5 cursor-pointer text-center transition-all duration-300 overflow-hidden ${
                    isActive
                      ? 'border-current shadow-[0_0_20px_-4px_currentColor,inset_0_0_16px_-8px_currentColor]'
                      : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                  style={isActive ? { color: m.color } : {}}
                >
                  {isActive && (
                    <div className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${m.gradient} opacity-100`} />
                  )}
                  <div
                    className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 ${
                      isActive
                        ? 'border-current/40 bg-current/12'
                        : 'border-white/10 bg-white/[0.04] text-white/45'
                    }`}
                    style={isActive ? { color: m.color } : {}}
                  >
                    {isActive && (
                      <div className="pointer-events-none absolute inset-0 rounded-xl opacity-20 blur-sm" style={{ background: m.color }} />
                    )}
                    <VibeIcon name={m.icon} className="relative z-10 h-5 w-5" />
                  </div>
                  <div className="relative z-10">
                    <div
                      className={`text-[10px] font-black tracking-wide ${isActive ? 'text-current' : 'text-white/70'}`}
                      style={{ fontFamily: 'var(--font-orbitron)', ...(isActive ? { color: m.color } : {}) }}
                    >
                      {m.label}
                    </div>
                    <div className={`mt-0.5 text-[9px] leading-tight hidden sm:block ${isActive ? 'text-current/60' : 'text-white/30'}`}
                      style={isActive ? { color: m.color } : {}}
                    >
                      {m.desc}
                    </div>
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="mode-active-dot"
                      className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full"
                      style={{ background: m.color, boxShadow: `0 0 6px ${m.color}` }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* ── CARD 2: Atmosphere (7 cols) ── */}
        {mode !== 'story' && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="relative rounded-3xl border border-white/[0.07] bg-[rgba(6,6,20,0.72)] p-5 backdrop-blur-2xl overflow-hidden col-span-12 md:col-span-7"
          >
            <div className="pointer-events-none absolute -bottom-16 right-0 h-32 w-48 rounded-full blur-[60px]" style={{ background: 'var(--cyan)', opacity: 0.04 }} />
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              <span className="text-[9px] font-extrabold uppercase tracking-[0.35em] text-white/30" style={{ fontFamily: 'var(--font-orbitron)' }}>
                Atmosphere
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {bgOptions.map((bg, idx) => (
                <motion.button
                  key={bg.id}
                  id={`bg-btn-${bg.id}`}
                  onClick={() => setBackground(bg.id)}
                  whileHover={{ y: -2, scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.15 + idx * 0.04 }}
                  className={`relative flex flex-col items-center gap-2 overflow-hidden rounded-xl border p-2.5 text-center cursor-pointer transition-all duration-300 ${
                    background === bg.id
                      ? 'border-[var(--cyan)] shadow-[0_0_14px_-4px_var(--cyan)]'
                      : 'border-white/[0.06] hover:border-white/15'
                  }`}
                  style={{ background: bg.gradient }}
                >
                  <div className={`text-lg leading-none`}>{bg.icon}</div>
                  <div className={`text-[9px] font-black leading-tight ${background === bg.id ? 'text-[var(--cyan)]' : 'text-white/65'}`}
                    style={{ fontFamily: 'var(--font-orbitron)' }}>
                    {bg.label.split(' ')[0]}
                  </div>
                  {background === bg.id && (
                    <motion.div
                      layoutId="bg-active"
                      className="absolute inset-0 rounded-xl border border-[var(--cyan)]/40 pointer-events-none"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── CARD 3: Difficulty / Duration / Language (5 cols) ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className={`relative rounded-3xl border border-white/[0.07] bg-[rgba(6,6,20,0.72)] p-5 backdrop-blur-2xl overflow-hidden flex flex-col gap-5 col-span-12 ${
            mode !== 'story' ? 'md:col-span-5' : 'md:col-span-6'
          }`}
        >
          <div className="pointer-events-none absolute -top-16 left-0 h-32 w-32 rounded-full blur-[50px]" style={{ background: 'var(--purple)', opacity: 0.06 }} />

          {/* Difficulty */}
          {mode !== 'programming' && mode !== 'story' && (
            <div>
              <div className="mb-3 text-[9px] font-extrabold uppercase tracking-[0.3em] text-white/28" style={{ fontFamily: 'var(--font-orbitron)' }}>Difficulty</div>
              <div className="grid grid-cols-4 gap-2">
                {difficulties.map((d) => (
                  <button
                    key={d.id}
                    id={`diff-btn-${d.id}`}
                    onClick={() => setDifficulty(d.id)}
                    className={`relative flex flex-col items-center gap-1.5 px-2 py-3 rounded-xl text-[10px] font-black cursor-pointer transition-all duration-300 border overflow-hidden ${
                      difficulty === d.id
                        ? 'border-current/30 bg-current/8'
                        : 'border-white/[0.06] bg-white/[0.02] text-white/40 hover:border-white/12'
                    }`}
                    style={difficulty === d.id ? { color: d.color } : {}}
                  >
                    <span className="text-base leading-none">{d.emoji}</span>
                    <span style={{ fontFamily: 'var(--font-orbitron)' }}>{d.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Code Language */}
          {mode === 'programming' && (
            <div>
              <div className="mb-3 text-[9px] font-extrabold uppercase tracking-[0.3em] text-white/28" style={{ fontFamily: 'var(--font-orbitron)' }}>Language</div>
              <div className="flex flex-wrap gap-2">
                {codeLanguages.map((lang) => (
                  <button
                    key={lang.id}
                    id={`lang-btn-${lang.id}`}
                    onClick={() => setCodeLanguage(lang.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black cursor-pointer transition-all duration-300 border ${
                      codeLanguage === lang.id
                        ? 'border-[var(--yellow)]/30 bg-[var(--yellow)]/8 text-[var(--yellow)]'
                        : 'border-white/[0.06] bg-white/[0.02] text-white/40 hover:border-white/12'
                    }`}
                  >
                    <span>{lang.icon}</span>
                    <span style={{ fontFamily: 'var(--font-orbitron)', fontSize: '9px' }}>{lang.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Duration */}
          {mode === 'classic' && (
            <div>
              <div className="mb-3 text-[9px] font-extrabold uppercase tracking-[0.3em] text-white/28" style={{ fontFamily: 'var(--font-orbitron)' }}>Duration</div>
              <div className="flex gap-2">
                {durations.map((d) => (
                  <button
                    key={d}
                    id={`dur-btn-${d}`}
                    onClick={() => setDuration(d)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all duration-300 border ${
                      duration === d
                        ? 'border-[var(--cyan)]/30 bg-[var(--cyan)]/8 text-[var(--cyan)]'
                        : 'border-white/[0.06] bg-white/[0.02] text-white/40 hover:border-white/12'
                    }`}
                    style={{ fontFamily: 'var(--font-orbitron)' }}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Word Count */}
          {mode === 'speedrun' && (
            <div>
              <div className="mb-3 text-[9px] font-extrabold uppercase tracking-[0.3em] text-white/28" style={{ fontFamily: 'var(--font-orbitron)' }}>Word Count</div>
              <div className="flex gap-2">
                {[10, 25, 50, 100].map((count) => (
                  <button
                    key={count}
                    id={`wc-btn-${count}`}
                    onClick={() => setWordCount(count)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all duration-300 border ${
                      wordCount === count
                        ? 'border-[var(--orange)]/30 bg-[var(--orange)]/8 text-[var(--orange)]'
                        : 'border-white/[0.06] bg-white/[0.02] text-white/40 hover:border-white/12'
                    }`}
                    style={{ fontFamily: 'var(--font-orbitron)' }}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Page Count */}
          {mode === 'page' && (
            <div>
              <div className="mb-3 text-[9px] font-extrabold uppercase tracking-[0.3em] text-white/28" style={{ fontFamily: 'var(--font-orbitron)' }}>Pages</div>
              <div className="flex gap-2">
                {[{ n: 1, label: '1 Page', sub: '~250 words' }, { n: 2, label: '2 Pages', sub: '~500 words' }, { n: 3, label: '3 Pages', sub: '~750 words' }].map((opt) => (
                  <button
                    key={opt.n}
                    id={`page-btn-${opt.n}`}
                    onClick={() => setPageCount(opt.n)}
                    className={`flex-1 flex flex-col items-center px-2 py-2.5 rounded-xl text-[10px] font-black cursor-pointer transition-all duration-300 border ${
                      pageCount === opt.n
                        ? 'border-[#818cf8]/30 bg-[#818cf8]/8 text-[#818cf8]'
                        : 'border-white/[0.06] bg-white/[0.02] text-white/40 hover:border-white/12'
                    }`}
                    style={{ fontFamily: 'var(--font-orbitron)' }}
                  >
                    <span>{opt.label}</span>
                    <span className="text-[8px] font-normal opacity-60 mt-0.5">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Zen / Survival: just show a spacer with a helpful note */}
          {(mode === 'zen' || mode === 'survival') && (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-2">
              <div className="text-3xl">{mode === 'zen' ? '🌿' : '❤️'}</div>
              <div className="text-[10px] text-white/30 text-center leading-relaxed">
                {mode === 'zen' ? 'No limits. Just flow.' : 'Every error costs 5 HP.'}
              </div>
            </div>
          )}
        </motion.div>

        {/* ── CARD 4: Story Level Selector (full width, conditional) ── */}
        {mode === 'story' && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="relative rounded-3xl border border-white/[0.07] bg-[rgba(6,6,20,0.72)] p-5 backdrop-blur-2xl overflow-hidden col-span-12 md:col-span-6"
          >
            <div className="pointer-events-none absolute -top-16 right-0 h-32 w-48 rounded-full blur-[60px]" style={{ background: 'var(--purple)', opacity: 0.07 }} />
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              <span className="text-[9px] font-extrabold uppercase tracking-[0.35em] text-white/30" style={{ fontFamily: 'var(--font-orbitron)' }}>
                Story Levels
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {STORY_LEVELS.map((lvl) => {
                const isUnlocked = unlockedLevels.includes(lvl.level);
                const isActive = storyLevel === lvl.level;
                return (
                  <motion.button
                    key={lvl.level}
                    id={`story-lvl-${lvl.level}`}
                    disabled={!isUnlocked}
                    onClick={() => { setStoryLevel(lvl.level); setBackground(lvl.theme); }}
                    whileHover={isUnlocked ? { y: -2 } : {}}
                    whileTap={isUnlocked ? { scale: 0.97 } : {}}
                    className={`relative flex flex-col justify-between rounded-2xl border p-3 text-left transition-all duration-300 overflow-hidden min-h-[80px] ${
                      !isUnlocked
                        ? 'cursor-not-allowed border-white/5 bg-white/[0.02] opacity-35'
                        : isActive
                        ? 'cursor-pointer border-[var(--purple)] bg-[var(--purple)]/8 shadow-[0_0_16px_-4px_var(--purple)]'
                        : 'cursor-pointer border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black uppercase tracking-widest text-white/35 font-mono">Lvl {lvl.level}</span>
                      {!isUnlocked && <span className="text-xs opacity-60">🔒</span>}
                      {isUnlocked && isActive && (
                        <span className="animate-pulse text-[8px] font-black font-mono" style={{ color: 'var(--purple)' }}>● LIVE</span>
                      )}
                    </div>
                    <div className="mt-1 text-[10px] font-black text-white/85" style={{ fontFamily: 'var(--font-orbitron)' }}>
                      {lvl.name}
                    </div>
                    <div className="text-[8px] leading-relaxed text-white/30 mt-1">{`${lvl.targetWpm} WPM · ${lvl.targetAccuracy}% Acc`}</div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── CARD 5: Audio (5 cols) ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative rounded-3xl border border-white/[0.07] bg-[rgba(6,6,20,0.72)] p-5 backdrop-blur-2xl overflow-hidden col-span-12 md:col-span-5"
        >
          <div className="pointer-events-none absolute -bottom-12 left-0 h-24 w-40 rounded-full blur-[50px]" style={{ background: 'var(--green)', opacity: 0.05 }} />
          <div className="flex items-center gap-2 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <span className="text-[9px] font-extrabold uppercase tracking-[0.35em] text-white/30" style={{ fontFamily: 'var(--font-orbitron)' }}>
              Audio
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>

          {/* Key clicks */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--cyan)]/20 bg-[var(--cyan)]/8 text-[var(--cyan)] flex-shrink-0">
                <VibeIcon name="keyboard" className="h-3.5 w-3.5" />
              </div>
              <div className="text-[10px] font-bold text-white/70" style={{ fontFamily: 'var(--font-orbitron)' }}>Key Clicks</div>
            </div>
            <div className="flex gap-2">
              {[{ val: true, label: '⌨ Mechanical', color: 'var(--cyan)' }, { val: false, label: '🔇 Muted', color: 'var(--red)' }].map((opt) => (
                <button
                  key={String(opt.val)}
                  id={`sound-btn-${opt.val}`}
                  onClick={() => setSoundEnabled(opt.val)}
                  className={`flex-1 rounded-xl py-2 text-[10px] font-black uppercase tracking-wide cursor-pointer transition-all duration-300 border ${
                    soundEnabled === opt.val
                      ? 'border-current/30 bg-current/10'
                      : 'border-white/[0.05] bg-white/[0.02] text-white/30 hover:border-white/10'
                  }`}
                  style={soundEnabled === opt.val ? { color: opt.color } : {}}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Ambient */}
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--green)]/20 bg-[var(--green)]/8 text-[var(--green)] flex-shrink-0">
                <VibeIcon name="ambient" className="h-3.5 w-3.5" />
              </div>
              <div className="text-[10px] font-bold text-white/70" style={{ fontFamily: 'var(--font-orbitron)' }}>Ambient</div>
              {/* Toggle */}
              <button
                id="ambient-toggle"
                onClick={() => setAmbientEnabled(!ambientEnabled)}
                className={`ml-auto flex-shrink-0 relative h-5 w-9 rounded-full transition-all duration-300 border cursor-pointer ${
                  ambientEnabled ? 'bg-[var(--green)]/20 border-[var(--green)]/30' : 'bg-white/5 border-white/10'
                }`}
              >
                <motion.div
                  animate={{ x: ambientEnabled ? 16 : 2 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  className="absolute top-0.5 h-3.5 w-3.5 rounded-full"
                  style={{ background: ambientEnabled ? 'var(--green)' : 'rgba(255,255,255,0.2)' }}
                />
              </button>
            </div>
            <div className="flex gap-2">
              {ambientOptions.map((opt) => (
                <button
                  key={opt.id}
                  id={`ambient-btn-${opt.id}`}
                  onClick={() => { setAmbientEnabled(true); setAmbientSound(opt.id); }}
                  disabled={!ambientEnabled && opt.id !== 'none'}
                  className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-wide cursor-pointer transition-all duration-300 border ${
                    ambientEnabled && ambientSound === opt.id
                      ? 'border-white/25 bg-white/12 text-white'
                      : 'border-white/[0.05] bg-white/[0.02] text-white/35 hover:border-white/12'
                  } disabled:opacity-30 disabled:cursor-not-allowed`}
                >
                  <span className="text-sm leading-none">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── CARD 6: Live Config Summary + Start (7 cols) ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="relative rounded-3xl border border-white/[0.07] bg-[rgba(6,6,20,0.72)] p-5 backdrop-blur-2xl overflow-hidden flex flex-col gap-4 col-span-12 md:col-span-7"
        >
          {/* Glow accent */}
          <div className="pointer-events-none absolute inset-0 rounded-3xl" style={{ background: `radial-gradient(ellipse 80% 50% at 50% 0%, ${activeMode.color}08, transparent 70%)` }} />

          {/* Header */}
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <span className="text-[9px] font-extrabold uppercase tracking-[0.35em] text-white/30" style={{ fontFamily: 'var(--font-orbitron)' }}>
              Your Setup
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </div>

          {/* Config pills */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Mode', value: mode === 'programming' ? 'Code' : mode.charAt(0).toUpperCase() + mode.slice(1), color: activeMode.color },
              { label: 'Challenge', value: challengeValue, color: 'var(--purple)' },
              { label: 'World', value: activeBg.icon + ' ' + activeBg.label.split(' ')[0], color: 'var(--cyan)' },
              { label: 'Sound', value: soundEnabled ? '⌨ On' : '🔇 Off', color: 'var(--green)' },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3 py-3">
                <div className="text-[8px] uppercase tracking-widest text-white/25 mb-1" style={{ fontFamily: 'var(--font-orbitron)' }}>{item.label}</div>
                <div className="text-sm font-black truncate" style={{ color: item.color, fontFamily: 'var(--font-orbitron)', textShadow: `0 0 8px ${item.color}30` }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Start Button */}
          <div className="mt-auto">
            <motion.button
              id="enter-simulation-btn"
              onClick={onStart}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group relative w-full inline-flex items-center justify-center cursor-pointer"
            >
              {/* Outer glow */}
              <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-[var(--cyan)] via-[var(--purple)] to-[var(--pink)] blur-lg opacity-30 group-hover:opacity-60 transition-opacity duration-500" />
              {/* Button */}
              <div
                className="relative w-full flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[var(--cyan)] via-[#4dd8ff] to-[var(--blue)] px-8 py-4 text-black"
                style={{ fontFamily: 'var(--font-orbitron)' }}
              >
                <span className="text-[13px] font-black tracking-[0.18em]">ENTER SIMULATION</span>
                <svg
                  className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5"
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </motion.button>
            <p className="text-center text-[9px] text-white/20 mt-2.5 tracking-widest font-mono">
              Press · Start typing to begin
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
// ===== Background Scenes =====

const BACKGROUNDS: Record<string, React.ComponentType> = {
  space: () => (
    <div className="fixed inset-0 z-0">
      <MagicRings
        color="#fc42ff"
        colorTwo="#42fcff"
        ringCount={6}
        speed={1}
        followMouse={true}
        mouseInfluence={0.15}
        clickBurst={true}
      />
    </div>
  ),
  cyber: () => (
    <div className="fixed inset-0 z-0">
      <MagicRings
        color="#00f0ff"
        colorTwo="#ec4899"
        ringCount={7}
        speed={1.2}
        followMouse={true}
        mouseInfluence={0.25}
        clickBurst={true}
      />
    </div>
  ),
  rain: () => (
    <div className="fixed inset-0 z-0">
      <MagicRings
        color="#0055ff"
        colorTwo="#00ff88"
        ringCount={5}
        speed={0.8}
        followMouse={true}
        mouseInfluence={0.1}
        clickBurst={true}
      />
    </div>
  ),
  ocean: () => (
    <div className="fixed inset-0 z-0">
      <MagicRings
        color="#00aaff"
        colorTwo="#00ffff"
        ringCount={6}
        speed={0.9}
        followMouse={true}
        mouseInfluence={0.2}
        clickBurst={true}
      />
    </div>
  ),
  neon: () => (
    <div className="fixed inset-0 z-0">
      <MagicRings
        color="#ff00ff"
        colorTwo="#ffff00"
        ringCount={8}
        speed={1.1}
        followMouse={true}
        mouseInfluence={0.3}
        clickBurst={true}
      />
    </div>
  ),
  forest: () => (
    <div className="fixed inset-0 z-0">
      <MagicRings
        color="#00ff88"
        colorTwo="#a855f7"
        ringCount={5}
        speed={0.75}
        followMouse={true}
        mouseInfluence={0.12}
        clickBurst={true}
      />
    </div>
  ),
  galaxy: () => (
    <div className="fixed inset-0 z-0">
      <MagicRings
        color="#a855f7"
        colorTwo="#ec4899"
        ringCount={6}
        speed={1.0}
        followMouse={true}
        mouseInfluence={0.18}
        clickBurst={true}
      />
    </div>
  ),
};

// ===== Sparkline WPM Graph =====
function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const max = Math.max(...data, 10);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const width = 100;
  const height = 24;
  const points = data
    .map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg className="w-24 h-6 opacity-60 overflow-visible" viewBox={`0 0 ${width} ${height}`}>
      <polyline
        fill="none"
        stroke="var(--cyan)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        style={{ filter: 'drop-shadow(0 0 2px var(--cyan-dim))' }}
      />
    </svg>
  );
}

// ===== Page Analysis Screen =====
function PageAnalysisScreen({
  state,
  pageCount,
  wpmHistory,
  onRestart,
  onSettings,
}: {
  state: TypingEngineState;
  pageCount: number;
  wpmHistory: number[];
  onRestart: () => void;
  onSettings: () => void;
}) {
  const WORDS_PER_PAGE = 250;

  // Grade based on score
  const score = state.wpm * (state.accuracy / 100);
  const grade =
    score >= 100 ? { letter: 'S', label: 'ELITE TYPIST', color: 'var(--cyan)' } :
    score >= 70  ? { letter: 'A', label: 'ADVANCED', color: 'var(--green)' } :
    score >= 50  ? { letter: 'B', label: 'PROFICIENT', color: 'var(--yellow)' } :
    score >= 30  ? { letter: 'C', label: 'DEVELOPING', color: 'var(--orange)' } :
                   { letter: 'D', label: 'BEGINNER', color: 'var(--red)' };

  // Per-page WPM from wpmHistory (split history into equal page chunks)
  const pageStats = Array.from({ length: pageCount }, (_, i) => {
    if (wpmHistory.length === 0) return { page: i + 1, wpm: state.wpm, words: WORDS_PER_PAGE };
    const segStart = Math.floor((i / pageCount) * wpmHistory.length);
    const segEnd = Math.floor(((i + 1) / pageCount) * wpmHistory.length);
    const seg = wpmHistory.slice(segStart, segEnd);
    const avgWpm = seg.length > 0 ? Math.round(seg.reduce((a, b) => a + b, 0) / seg.length) : state.wpm;
    return { page: i + 1, wpm: avgWpm, words: WORDS_PER_PAGE };
  });

  // Consistency: lower std-dev = higher consistency
  const consistency = (() => {
    if (wpmHistory.length < 3) return 100;
    const mean = wpmHistory.reduce((a, b) => a + b, 0) / wpmHistory.length;
    const variance = wpmHistory.reduce((acc, v) => acc + (v - mean) ** 2, 0) / wpmHistory.length;
    const stdDev = Math.sqrt(variance);
    const score = Math.max(0, Math.round(100 - (stdDev / Math.max(mean, 1)) * 100));
    return Math.min(100, score);
  })();

  // WPM chart
  const chartData = wpmHistory.length >= 2 ? wpmHistory : [0, state.wpm];
  const chartMax = Math.max(...chartData, 10);
  const chartMin = Math.min(...chartData, 0);
  const chartRange = chartMax - chartMin || 1;
  const W = 400, H = 80;
  const chartPoints = chartData.map((v, i) => {
    const x = (i / (chartData.length - 1)) * W;
    const y = H - ((v - chartMin) / chartRange) * (H - 8) - 4;
    return { x, y, v };
  });
  const polyline = chartPoints.map(p => `${p.x},${p.y}`).join(' ');
  const fillPath = `M${chartPoints[0].x},${H} ` + chartPoints.map(p => `L${p.x},${p.y}`).join(' ') + ` L${chartPoints[chartPoints.length - 1].x},${H} Z`;

  // Page bar chart max
  const barMax = Math.max(...pageStats.map(p => p.wpm), 1);

  // Suggestions
  const tips: string[] = [];
  if (state.accuracy < 95) tips.push('Focus on accuracy first — slow down slightly and aim for 98%+ before increasing speed.');
  if (state.wpm < 40) tips.push('Practice common word patterns daily. Try 15-min sessions with easy difficulty.');
  if (consistency < 70) tips.push('Your WPM varies significantly across the session. Try maintaining a steady rhythm.');
  if (pageCount > 1 && pageStats[pageStats.length - 1].wpm < pageStats[0].wpm * 0.85) tips.push('Stamina drop detected — your speed fell in later pages. Build endurance with longer sessions.');
  if (state.incorrectChars > state.correctChars * 0.08) tips.push('High error rate detected. Prioritize finger placement and avoid rushing characters.');
  if (tips.length === 0) tips.push('Excellent performance! Try increasing difficulty or page count for a greater challenge.');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-4xl space-y-5"
    >
      {/* ── Header ── */}
      <div className="rounded-3xl border border-white/[0.08] bg-[rgba(6,6,20,0.82)] p-6 backdrop-blur-3xl relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full blur-[80px]" style={{ background: grade.color, opacity: 0.06 }} />
        </div>
        <div className="relative flex flex-col sm:flex-row items-center gap-6">
          {/* Grade badge */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="relative flex-shrink-0"
          >
            <div className="absolute inset-0 rounded-full blur-xl opacity-30" style={{ background: grade.color }} />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-2" style={{ borderColor: grade.color, background: `radial-gradient(circle, ${grade.color}15 0%, transparent 70%)` }}>
              <span className="text-5xl font-black" style={{ color: grade.color, fontFamily: 'var(--font-orbitron)', textShadow: `0 0 20px ${grade.color}60` }}>{grade.letter}</span>
            </div>
          </motion.div>

          <div className="text-center sm:text-left">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-white/35 mb-1" style={{ fontFamily: 'var(--font-orbitron)' }}>Page Mode — {pageCount} Page{pageCount > 1 ? 's' : ''} Complete</div>
            <div className="text-2xl font-black text-white mb-0.5" style={{ fontFamily: 'var(--font-orbitron)' }}>{grade.label}</div>
            <div className="text-sm text-white/40">{state.wordResults.length} words typed in {Math.round(state.elapsedTime)}s</div>
          </div>

          <div className="sm:ml-auto flex gap-2">
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={onRestart}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.08] bg-white/[0.04] text-sm font-bold text-white/70 cursor-pointer hover:border-white/15 transition-all">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              Retry
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={onSettings}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#818cf8]/20 bg-[#818cf8]/8 text-sm font-bold cursor-pointer transition-all" style={{ color: '#818cf8' }}>
              Settings
            </motion.button>
          </div>
        </div>
      </div>

      {/* ── 6-Stat Grid ── */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {[
          { label: 'Net WPM', value: state.wpm, color: 'var(--cyan)', unit: '' },
          { label: 'Raw WPM', value: state.rawWpm, color: 'var(--purple)', unit: '' },
          { label: 'Accuracy', value: state.accuracy, color: 'var(--green)', unit: '%' },
          { label: 'Time', value: Math.round(state.elapsedTime), color: 'var(--orange)', unit: 's' },
          { label: 'Correct', value: state.correctChars, color: 'var(--green)', unit: '' },
          { label: 'Errors', value: state.incorrectChars, color: 'var(--red)', unit: '' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05 }}
            className="rounded-2xl border border-white/[0.06] bg-[rgba(6,6,20,0.6)] p-4 text-center backdrop-blur-xl">
            <div className="text-[9px] uppercase tracking-widest text-white/30 mb-1" style={{ fontFamily: 'var(--font-orbitron)' }}>{stat.label}</div>
            <div className="text-2xl font-black" style={{ color: stat.color, fontFamily: 'var(--font-orbitron)', textShadow: `0 0 10px ${stat.color}30` }}>
              {stat.value}{stat.unit}
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── WPM Over Time Chart ── */}
      <div className="rounded-3xl border border-white/[0.06] bg-[rgba(6,6,20,0.7)] p-6 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/35" style={{ fontFamily: 'var(--font-orbitron)' }}>WPM Over Time</div>
            <div className="text-[11px] text-white/25 mt-0.5">Speed history across {Math.round(state.elapsedTime)}s session</div>
          </div>
          <div className="flex items-center gap-4 text-xs text-white/35">
            <span>Peak: <span className="font-black" style={{ color: 'var(--cyan)' }}>{Math.max(...chartData)} WPM</span></span>
            <span>Avg: <span className="font-black text-white/60">{state.wpm} WPM</span></span>
          </div>
        </div>
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-20 overflow-visible">
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <line key={t} x1={0} y1={H * (1 - t)} x2={W} y2={H * (1 - t)} stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
            ))}
            {/* Fill area */}
            <defs>
              <linearGradient id="wpm-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path d={fillPath} fill="url(#wpm-fill)" />
            {/* Line */}
            <polyline fill="none" stroke="var(--cyan)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={polyline} style={{ filter: 'drop-shadow(0 0 4px var(--cyan-dim))' }} />
            {/* Dots at page boundaries */}
            {pageCount > 1 && Array.from({ length: pageCount - 1 }, (_, i) => {
              const segIdx = Math.floor(((i + 1) / pageCount) * (chartPoints.length - 1));
              const pt = chartPoints[segIdx];
              return pt ? (
                <g key={i}>
                  <line x1={pt.x} y1={0} x2={pt.x} y2={H} stroke="rgba(255,255,255,0.1)" strokeWidth={1} strokeDasharray="3,3" />
                  <text x={pt.x + 3} y={10} fill="rgba(255,255,255,0.25)" fontSize={7} fontFamily="var(--font-orbitron)">P{i + 2}</text>
                </g>
              ) : null;
            })}
          </svg>
        </div>
      </div>

      {/* ── Per-Page Breakdown + Consistency ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Per-page bars */}
        <div className="sm:col-span-2 rounded-3xl border border-white/[0.06] bg-[rgba(6,6,20,0.7)] p-6 backdrop-blur-xl">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/35 mb-5" style={{ fontFamily: 'var(--font-orbitron)' }}>Per-Page Performance</div>
          <div className="space-y-3">
            {pageStats.map((ps, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="text-[10px] font-black text-white/40 w-14 flex-shrink-0" style={{ fontFamily: 'var(--font-orbitron)' }}>Page {ps.page}</div>
                <div className="flex-1 h-5 rounded-full bg-white/[0.04] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(ps.wpm / barMax) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.3 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, var(--cyan), #818cf8)`, boxShadow: '0 0 8px rgba(0,240,255,0.3)' }}
                  />
                </div>
                <div className="text-sm font-black w-16 text-right" style={{ color: 'var(--cyan)', fontFamily: 'var(--font-orbitron)' }}>{ps.wpm} <span className="text-[10px] font-normal text-white/30">WPM</span></div>
              </div>
            ))}
          </div>
        </div>

        {/* Consistency */}
        <div className="rounded-3xl border border-white/[0.06] bg-[rgba(6,6,20,0.7)] p-6 backdrop-blur-xl flex flex-col items-center justify-center gap-4">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/35" style={{ fontFamily: 'var(--font-orbitron)' }}>Consistency</div>
          <div className="relative w-24 h-24">
            <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
              <circle cx={40} cy={40} r={34} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={6} />
              <motion.circle
                cx={40} cy={40} r={34}
                fill="none"
                stroke={consistency >= 80 ? 'var(--green)' : consistency >= 60 ? 'var(--yellow)' : 'var(--orange)'}
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - consistency / 100) }}
                transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                style={{ filter: `drop-shadow(0 0 6px ${consistency >= 80 ? 'var(--green)' : 'var(--yellow)'})` }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-2xl font-black" style={{ color: consistency >= 80 ? 'var(--green)' : consistency >= 60 ? 'var(--yellow)' : 'var(--orange)', fontFamily: 'var(--font-orbitron)' }}>{consistency}%</div>
            </div>
          </div>
          <div className="text-[10px] text-white/30 text-center leading-relaxed">
            {consistency >= 80 ? 'Very consistent rhythm' : consistency >= 60 ? 'Moderate consistency' : 'Inconsistent pacing'}
          </div>
        </div>
      </div>

      {/* ── Improvement Tips ── */}
      <div className="rounded-3xl border border-white/[0.06] bg-[rgba(6,6,20,0.7)] p-6 backdrop-blur-xl">
        <div className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-white/35 mb-4" style={{ fontFamily: 'var(--font-orbitron)' }}>
          💡 Insights &amp; Tips
        </div>
        <div className="space-y-2.5">
          {tips.map((tip, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.1 }}
              className="flex items-start gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-3">
              <div className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#818cf8]" />
              <p className="text-sm text-white/55 leading-relaxed">{tip}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ===== Main Typing Test Page =====
type Phase = 'settings' | 'countdown' | 'playing' | 'results';
type BackgroundTheme = 'space' | 'cyber' | 'rain' | 'ocean' | 'neon' | 'forest' | 'galaxy';

export default function TypingTestPage() {
  const [phase, setPhase] = useState<Phase>('settings');
  const [mode, setMode] = useState<GameMode>('classic');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [duration, setDuration] = useState(30);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [ambientSound, setAmbientSound] = useState<'rain' | 'cafe' | 'lofi' | 'none'>('none');
  const [wpmHistory, setWpmHistory] = useState<number[]>([]);
  const [background, setBackground] = useState<BackgroundTheme>('space');
  const [words, setWords] = useState<string[]>([]);
  const [countdown, setCountdown] = useState(3);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [health, setHealth] = useState(100);
  const particleIdRef = useRef(0);

  // Expanded Game Mode State hooks
  const [storyLevel, setStoryLevel] = useState<number>(1);
  const [unlockedLevels, setUnlockedLevels] = useState<number[]>([1]);
  const [codeLanguage, setCodeLanguage] = useState<'js' | 'python' | 'html' | 'css'>('js');
  const [wordCount, setWordCount] = useState<number>(25);
  const [pageCount, setPageCount] = useState<number>(1);

  // Strand colors mapping based on active Atmosphere background
  const strandColors = useMemo(() => {
    switch (background) {
      case 'space':
        return ['#00f0ff', '#a855f7', '#00ff88'];
      case 'cyber':
        return ['#00f0ff', '#ec4899', '#a855f7'];
      case 'rain':
        return ['#3b82f6', '#00f0ff', '#1d4ed8'];
      case 'ocean':
        return ['#0088ff', '#00f0ff', '#0044aa'];
      case 'neon':
        return ['#ec4899', '#ff8800', '#ffd700'];
      case 'forest':
        return ['#00ff88', '#00bb55', '#00f0ff'];
      case 'galaxy':
        return ['#a855f7', '#ec4899', '#00f0ff'];
      default:
        return ['#00f0ff', '#a855f7', '#ec4899'];
    }
  }, [background]);

  // Load Story levels
  useEffect(() => {
    try {
      const saved = localStorage.getItem('typooo-unlocked-levels');
      if (saved) {
        const parsed = JSON.parse(saved);
        setTimeout(() => setUnlockedLevels(parsed), 0);
      }
    } catch {}
  }, []);

  // Generate words
  const generateWords = useCallback(() => {
    if (mode === 'story') {
      const lvl = STORY_LEVELS.find((l) => l.level === storyLevel) || STORY_LEVELS[0];
      return lvl.prompt.split(' ');
    }
    if (mode === 'programming') {
      const snippets = CODE_BANKS[codeLanguage] || CODE_BANKS.js;
      const selected: string[] = [];
      const shuffled = [...snippets].sort(() => Math.random() - 0.5);
      for (let i = 0; i < Math.min(3, shuffled.length); i++) {
        selected.push(shuffled[i]);
      }
      return selected.join(' ').split(/\s+/).filter(Boolean);
    }
    if (mode === 'speedrun') {
      return getWords(difficulty, wordCount);
    }
    if (mode === 'page') {
      return getWords('medium', pageCount * 250);
    }
    const count = mode === 'zen' ? 200 : mode === 'survival' ? 100 : Math.max(50, Math.ceil(duration / 2) * 10);
    return getWords(difficulty, count);
  }, [mode, difficulty, duration, storyLevel, codeLanguage, wordCount, pageCount]);

  const handleComplete = useCallback((state: TypingEngineState) => {
    audioSynthesizer?.playComplete();
    setPhase('results');

    // Unlock next Story level
    if (mode === 'story') {
      const currentLvl = STORY_LEVELS.find((l) => l.level === storyLevel);
      if (currentLvl && state.wpm >= currentLvl.targetWpm && state.accuracy >= currentLvl.targetAccuracy) {
        const nextLvlNum = storyLevel + 1;
        setUnlockedLevels((prev) => {
          if (!prev.includes(nextLvlNum) && nextLvlNum <= STORY_LEVELS.length) {
            const newUnlocked = [...prev, nextLvlNum];
            try {
              localStorage.setItem('typooo-unlocked-levels', JSON.stringify(newUnlocked));
            } catch {}
            return newUnlocked;
          }
          return prev;
        });
      }
    }

  }, [mode, storyLevel]);

  const handleError = useCallback(() => {
    if (mode === 'survival') {
      setHealth((prev) => {
        const newHealth = prev - 5;
        if (newHealth <= 0) {
          return 0;
        }
        return newHealth;
      });
    }
  }, [mode]);

  const handleKeyPressEffect = useCallback((correct: boolean) => {
    // Play synthesized mechanical key click or buzz
    audioSynthesizer?.playKeyClick(correct);

    // Add particle
    const id = particleIdRef.current++;
    setParticles((prev) => [
      ...prev.slice(-10),
      {
        id,
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 100,
        y: window.innerHeight / 2 + (Math.random() - 0.5) * 20,
        correct,
        randomOffset: (Math.random() - 0.5) * 40,
      },
    ]);
    // Remove after animation
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 600);
  }, []);

  const engine = useTypingEngine({
    words,
    mode,
    duration: mode === 'classic' ? duration : undefined,
    onComplete: handleComplete,
    onError: handleError,
    onKeyPress: handleKeyPressEffect,
  });

  // Mobile support states and refs
  const hiddenInputRef = useRef<HTMLInputElement>(null);
  const [mobileInputValue, setMobileInputValue] = useState(' ');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile / touch device
  useEffect(() => {
    const checkMobile = () => {
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isSmall = window.innerWidth < 1024;
      setIsMobile(isTouch || isSmall);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Autofocus input when phase changes to playing
  useEffect(() => {
    if (phase === 'playing') {
      const timer = setTimeout(() => {
        hiddenInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  const focusHiddenInput = useCallback(() => {
    if (phase === 'playing') {
      hiddenInputRef.current?.focus();
    }
  }, [phase]);

  const handleMobileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length === 0) {
      engine.handleKey('Backspace');
    } else if (val.length > 1) {
      const typed = val.slice(1);
      for (let i = 0; i < typed.length; i++) {
        engine.handleKey(typed[i]);
      }
    }
    setMobileInputValue(' ');
  }, [engine]);

  const handleNextLevel = useCallback(() => {
    setStoryLevel((prev) => {
      const next = prev + 1;
      if (next <= STORY_LEVELS.length) {
        const nextLvl = STORY_LEVELS.find((l) => l.level === next) || STORY_LEVELS[0];
        setBackground(nextLvl.theme);
        setTimeout(() => {
          const newWords = nextLvl.prompt.split(' ');
          setWords(newWords);
          setHealth(100);
          setCountdown(3);
          engine.reset(newWords);
          setPhase('countdown');
        }, 0);
        return next;
      }
      return prev;
    });
  }, [engine]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      const timer = setTimeout(() => setPhase('playing'), 0);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, countdown]);

  // Survival mode: end game on death
  useEffect(() => {
    if (mode === 'survival' && health <= 0 && phase === 'playing') {
      engine.finishGame();
    }
  }, [health, mode, phase, engine]);

  const handleStart = useCallback(() => {
    if (mode === 'story') {
      const lvl = STORY_LEVELS.find((l) => l.level === storyLevel) || STORY_LEVELS[0];
      setBackground(lvl.theme);
    }
    const newWords = generateWords();
    setWords(newWords);
    setHealth(100);
    setCountdown(3);
    engine.reset(newWords);
    setPhase('countdown');
  }, [generateWords, engine, mode, storyLevel]);

  const handleRestart = useCallback(() => {
    if (mode === 'story') {
      const lvl = STORY_LEVELS.find((l) => l.level === storyLevel) || STORY_LEVELS[0];
      setBackground(lvl.theme);
    }
    const newWords = generateWords();
    setWords(newWords);
    setHealth(100);
    setCountdown(3);
    engine.reset(newWords);
    setPhase('countdown');
  }, [generateWords, engine, mode, storyLevel]);

  // Global keyboard shortcuts (Tab for restart, Escape for exit settings)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (phase === 'playing') {
        if (e.key === 'Tab') {
          e.preventDefault();
          handleRestart();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          engine.reset();
          setPhase('settings');
        }
      } else if (phase === 'results') {
        if (e.key === 'Tab') {
          e.preventDefault();
          handleRestart();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          setPhase('settings');
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [phase, handleRestart, engine]);

  const BackgroundComponent = BACKGROUNDS[background] || BACKGROUNDS.space;

  // Time remaining for display
  const [timeRemaining, setTimeRemaining] = useState(duration);
  useEffect(() => {
    if (phase !== 'playing' || mode === 'zen') return;
    const interval = setInterval(() => {
      setTimeRemaining(engine.getTimeRemaining());
    }, 250);
    return () => clearInterval(interval);
  }, [phase, mode, engine]);

  // Synchronize audio states reactively
  useEffect(() => {
    if (audioSynthesizer) {
      audioSynthesizer.setSoundEnabled(soundEnabled);
      audioSynthesizer.setAmbientEnabled(ambientEnabled);
      audioSynthesizer.startAmbient(ambientSound);
    }
    return () => {
      audioSynthesizer?.stopAmbient();
    };
  }, [soundEnabled, ambientEnabled, ambientSound]);

  const wpmRef = useRef(engine.state.wpm);
  useEffect(() => {
    wpmRef.current = engine.state.wpm;
  }, [engine.state.wpm]);

  // Record WPM history once per second for the live sparkline graph
  useEffect(() => {
    if (phase !== 'playing' || !engine.state.isActive) {
      const timeout = setTimeout(() => {
        setWpmHistory((prev) => (prev.length > 0 ? [] : prev));
      }, 0);
      return () => clearTimeout(timeout);
    }
    const interval = setInterval(() => {
      setWpmHistory((prev) => [...prev.slice(-15), wpmRef.current]);
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, engine.state.isActive]);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <BackgroundComponent />
      <div className="fixed inset-0 z-0 pointer-events-none opacity-30 select-none">
        <Strands
          colors={strandColors}
          count={3}
          speed={0.3}
          amplitude={0.8}
          waviness={1.1}
          thickness={0.5}
          glow={2.5}
          taper={2.5}
          spread={1.3}
          intensity={0.6}
          saturation={1.4}
          opacity={0.8}
          scale={1.3}
        />
      </div>
      <KeyPressParticles particles={particles} />

      {/* Top bar */}
      <nav className="fixed top-0 left-0 right-0 z-40 glass-strong" aria-label="Typing test navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--cyan)] to-[var(--purple)] flex items-center justify-center">
              <span className="text-black font-bold text-[10px]" style={{ fontFamily: 'var(--font-orbitron)' }}>T</span>
            </div>
            <span className="text-sm font-bold tracking-wider hidden sm:inline" style={{ fontFamily: 'var(--font-orbitron)' }}>
              TYPOOO
            </span>
          </Link>

          {phase === 'playing' && (
            <button
              onClick={() => { engine.reset(); setPhase('settings'); }}
              className="btn-ghost text-xs py-1.5 px-4 cursor-pointer animate-fadeIn"
              aria-label="Exit typing test and return to settings"
            >
              Exit Simulation
            </button>
          )}
        </div>
      </nav>

      {/* Content */}
      <div className={`relative z-10 min-h-screen px-4 sm:px-6 pt-14 flex ${phase === 'settings' ? 'items-start justify-center' : 'items-center justify-center'}`}>
        <AnimatePresence mode="wait">
          {/* Settings Phase */}
          {phase === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-6xl py-8"
            >
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.24em] text-white/45 mb-5">
                  Test Setup
                </div>
                <h1 className="text-3xl md:text-5xl font-black mb-3 drop-shadow-[0_8px_22px_rgba(0,0,0,0.55)]" style={{ fontFamily: 'var(--font-orbitron)' }}>
                  <GlitchText speed={1.2} enableShadows={true} enableOnHover={false} className="text-glow-cyan uppercase">
                    cofigure your test
                  </GlitchText>
                </h1>
                <p className="text-white/45 text-sm">Choose your rules, atmosphere, and focus sound before launch.</p>
              </div>
              <SettingsPanel
                mode={mode}
                setMode={setMode}
                difficulty={difficulty}
                setDifficulty={setDifficulty}
                duration={duration}
                setDuration={setDuration}
                background={background}
                setBackground={setBackground}
                soundEnabled={soundEnabled}
                setSoundEnabled={setSoundEnabled}
                ambientEnabled={ambientEnabled}
                setAmbientEnabled={setAmbientEnabled}
                ambientSound={ambientSound}
                setAmbientSound={setAmbientSound}
                onStart={handleStart}
                codeLanguage={codeLanguage}
                setCodeLanguage={setCodeLanguage}
                storyLevel={storyLevel}
                setStoryLevel={setStoryLevel}
                unlockedLevels={unlockedLevels}
                wordCount={wordCount}
                setWordCount={setWordCount}
                pageCount={pageCount}
                setPageCount={setPageCount}
              />
            </motion.div>
          )}

          {/* Countdown Phase */}
          {phase === 'countdown' && (
            <motion.div
              key="countdown"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center relative w-full max-w-md mx-auto aspect-square flex flex-col items-center justify-center overflow-hidden rounded-full border border-white/5 bg-[rgba(6,6,20,0.45)] backdrop-blur-md shadow-[0_0_50px_rgba(0,240,255,0.08)]"
            >
              <div className="absolute inset-0 z-0 pointer-events-none opacity-40 select-none">
                <LightPillar
                  topColor={strandColors[0]}
                  bottomColor={strandColors[1] || '#FF9FFC'}
                  intensity={1.2}
                  rotationSpeed={0.4}
                  glowAmount={0.008}
                  pillarWidth={3.5}
                  pillarHeight={0.3}
                  noiseIntensity={0.2}
                  pillarRotation={0}
                  interactive={false}
                  mixBlendMode="screen"
                />
              </div>
              <div className="relative z-10 flex flex-col items-center justify-center">
                <motion.div
                  key={countdown}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="text-8xl md:text-9xl font-black text-glow-cyan"
                  style={{
                    color: 'var(--cyan)',
                    fontFamily: 'var(--font-orbitron)',
                  }}
                >
                  {countdown > 0 ? countdown : 'GO'}
                </motion.div>
                <div className="text-white/40 text-xs mt-4 uppercase tracking-[0.25em] font-mono">
                  Loading Simulation
                </div>
              </div>
            </motion.div>
          )}

          {/* Playing Phase */}
          {phase === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-4xl"
            >
              {/* Consolidated Glass Console Card */}
              <div 
                onClick={focusHiddenInput}
                className="glass-strong p-6 sm:p-8 rounded-2xl relative overflow-hidden border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.5)] cursor-text"
              >
                {/* Hidden input to receive touch/mobile typing */}
                <input
                  ref={hiddenInputRef}
                  type="text"
                  value={mobileInputValue}
                  onChange={handleMobileInputChange}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  className="absolute opacity-0 pointer-events-none w-0 h-0 border-0 p-0 m-0"
                  autoCapitalize="none"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck="false"
                  aria-hidden="true"
                />

                {/* Mobile tap-to-focus overlay */}
                {isMobile && !isInputFocused && (
                  <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/75 backdrop-blur-md cursor-pointer rounded-2xl animate-fadeIn transition-all duration-300">
                    <div className="flex flex-col items-center gap-4 text-center p-6 max-w-sm mx-auto">
                      <motion.div
                        animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        className="w-16 h-16 rounded-full bg-[var(--cyan)]/10 border border-[var(--cyan)]/30 flex items-center justify-center text-2xl shadow-[0_0_20px_rgba(0,240,255,0.15)]"
                      >
                        ⌨️
                      </motion.div>
                      <h3 className="text-white font-bold tracking-[0.15em] font-mono text-sm uppercase" style={{ fontFamily: 'var(--font-orbitron)' }}>
                        TAP TO ACTIVATE KEYBOARD
                      </h3>
                      <p className="text-white/50 text-xs font-sans max-w-[250px] leading-relaxed">
                        Tap anywhere inside the arena to open your keyboard and begin typing.
                      </p>
                    </div>
                  </div>
                )}
                {/* Corner Accents */}
                <div className="absolute top-4 left-4 w-4 h-4 border-l-2 border-t-2 border-[var(--cyan)] opacity-30 animate-pulse-glow" />
                <div className="absolute top-4 right-4 w-4 h-4 border-r-2 border-t-2 border-[var(--cyan)] opacity-30 animate-pulse-glow" />
                <div className="absolute bottom-4 left-4 w-4 h-4 border-l-2 border-b-2 border-[var(--cyan)] opacity-30 animate-pulse-glow" />
                <div className="absolute bottom-4 right-4 w-4 h-4 border-r-2 border-b-2 border-[var(--cyan)] opacity-30 animate-pulse-glow" />

                {/* Console Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-6 pb-6 mb-6 border-b border-white/10">
                  {/* Left: Configuration Badge */}
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-white/50 uppercase tracking-widest font-bold font-mono">
                      {mode === 'programming' ? 'Code' : mode} Mode
                    </span>
                    {mode === 'story' ? (() => {
                      const lvl = STORY_LEVELS.find((l) => l.level === storyLevel);
                      return lvl ? (
                        <>
                          <span className="text-[10px] px-2.5 py-1 rounded-md bg-[var(--cyan)]/10 border border-[var(--cyan)]/20 text-[var(--cyan)] uppercase tracking-widest font-bold font-mono">
                            Level {storyLevel}: {lvl.name}
                          </span>
                          <span className="text-[10px] px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-white/50 uppercase tracking-widest font-bold font-mono">
                            Target: {lvl.targetWpm} WPM
                          </span>
                        </>
                      ) : null;
                    })() : (
                      <>
                        <span className="text-[10px] px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-white/50 uppercase tracking-widest font-bold font-mono">
                          {mode === 'programming' ? codeLanguage.toUpperCase() : difficulty}
                        </span>
                        {mode === 'classic' && (
                          <span className="text-[10px] px-2.5 py-1 rounded-md bg-[var(--cyan)]/10 border border-[var(--cyan)]/20 text-[var(--cyan)] uppercase tracking-widest font-bold font-mono">
                            {duration}s limit
                          </span>
                        )}
                        {mode === 'speedrun' && (
                          <span className="text-[10px] px-2.5 py-1 rounded-md bg-[var(--cyan)]/10 border border-[var(--cyan)]/20 text-[var(--cyan)] uppercase tracking-widest font-bold font-mono">
                            {wordCount} words target
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  {/* Center: Live Stats Dashboard */}
                  <div className="flex items-center gap-6 md:gap-8 flex-wrap">
                    {/* WPM and Sparkline */}
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[9px] text-white/35 uppercase tracking-widest font-bold">Live Speed</div>
                        <div className="text-2xl font-black text-glow-cyan" style={{ color: 'var(--cyan)', fontFamily: 'var(--font-orbitron)' }}>
                          {engine.state.wpm} <span className="text-xs font-normal opacity-60">WPM</span>
                        </div>
                      </div>
                      <Sparkline data={wpmHistory} />
                    </div>

                    {/* Divider */}
                    <div className="h-8 w-px bg-white/10 hidden sm:block" />

                    {/* Accuracy */}
                    <div>
                      <div className="text-[9px] text-white/35 uppercase tracking-widest font-bold">Accuracy</div>
                      <div className="text-xl font-bold text-glow-green" style={{ color: 'var(--green)', fontFamily: 'var(--font-orbitron)' }}>
                        {engine.state.accuracy}%
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="h-8 w-px bg-white/10 hidden sm:block" />

                    {/* Word Progress */}
                    <div>
                      <div className="text-[9px] text-white/35 uppercase tracking-widest font-bold">Words</div>
                      <div className="text-xl font-bold text-white/70" style={{ fontFamily: 'var(--font-orbitron)' }}>
                        {engine.state.currentWordIndex} <span className="text-xs font-normal text-white/30">/ {engine.state.words.length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Timer Display */}
                  {mode !== 'zen' && (
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[9px] text-white/35 uppercase tracking-widest font-bold">
                          {mode === 'classic' ? 'Time Left' : 'Time'}
                        </div>
                        {/* Fixed min-width prevents reflow when digit count changes (e.g. "60s" → "9s") */}
                        <div className="min-w-[3.5rem] text-right">
                          <motion.div
                            animate={(mode === 'classic' && timeRemaining <= 5) ? { opacity: [1, 0.4, 1] } : {}}
                            transition={(mode === 'classic' && timeRemaining <= 5) ? { duration: 0.6, repeat: Infinity, ease: 'easeInOut' } : {}}
                            className={`text-2xl font-black ${
                              (mode === 'classic' && timeRemaining <= 5) ? 'text-[var(--red)] text-glow-red' : 'text-[var(--cyan)]'
                            }`}
                            style={{ fontFamily: 'var(--font-orbitron)' }}
                          >
                            {mode === 'classic' ? `${Math.ceil(timeRemaining)}s` : `${engine.state.elapsedTime.toFixed(1)}s`}
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Survival health bar */}
                {mode === 'survival' && (
                  <div className="mb-6 flex items-center justify-center">
                    <HealthBar health={health} />
                  </div>
                )}

                {/* Main Typing Word Board */}
                <div className="py-2">
                  <WordDisplay
                    words={engine.state.words}
                    currentWordIndex={engine.state.currentWordIndex}
                    currentCharIndex={engine.state.currentCharIndex}
                    charStatuses={engine.state.charStatuses}
                  />
                </div>

                {/* Status Guidance Hint & Instructions */}
                <div className="mt-8 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-white/20">
                  <div>
                    {!engine.state.isActive ? (
                      <span className="text-[var(--cyan)] font-mono animate-pulse-glow">⚡ STANDBY: Start typing to begin simulation</span>
                    ) : (
                      <span className="text-[var(--green)] font-mono">● LIVE: Key inputs transmitting</span>
                    )}
                  </div>
                  <div className="hidden sm:block font-mono">
                    Press <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/30 text-[10px]">Tab</kbd> to restart • <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/30 text-[10px]">Esc</kbd> to exit
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Results Phase */}
          {phase === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-4xl"
            >
              {mode === 'page' ? (
                <PageAnalysisScreen
                  state={engine.state}
                  pageCount={pageCount}
                  wpmHistory={wpmHistory}
                  onRestart={handleRestart}
                  onSettings={() => setPhase('settings')}
                />
              ) : (
                <ResultsScreen
                  state={engine.state}
                  onRestart={handleRestart}
                  onChangeDuration={() => setPhase('settings')}
                  mode={mode}
                  storyLevel={storyLevel}
                  onNextLevel={handleNextLevel}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
