'use client';

import { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { audioSynthesizer } from '@/utils/audioSynthesizer';
import SoftAurora from '@/components/SoftAurora/SoftAurora';
import GlitchText from '@/components/GlitchText/GlitchText';
import ScrollVelocity from '@/components/ScrollVelocity/ScrollVelocity';
import ScrollFloat from '@/components/ScrollFloat/ScrollFloat';

// Presets for the SoftAurora background colors
const PRESETS = [
  {
    name: 'Cyberpunk',
    color1: '#00f0ff',
    color2: '#ec4899',
  },
  {
    name: 'Cosmic Dusk',
    color1: '#a855f7',
    color2: '#ff8800',
  },
  {
    name: 'Emerald',
    color1: '#00ff88',
    color2: '#3b82f6',
  },
  {
    name: 'Vibe Dusk',
    color1: '#f7f7f7',
    color2: '#e100ff',
  }
];

export default function LandingPage() {
  const [selectedPreset, setSelectedPreset] = useState(0);
  const currentPreset = PRESETS[selectedPreset];

  return (
    <main className="relative min-h-screen bg-[#050510] text-[var(--foreground)] overflow-y-auto overflow-x-hidden">
      {/* Background Soft Aurora - FIXED to remain in view during scroll */}
      <div className="fixed inset-0 z-0 select-none">
        <SoftAurora
          speed={0.5}
          scale={1.3}
          brightness={0.8}
          color1={currentPreset.color1}
          color2={currentPreset.color2}
          noiseFrequency={2.2}
          noiseAmplitude={0.9}
          bandHeight={0.45}
          bandSpread={0.95}
          octaveDecay={0.12}
          layerOffset={1.2}
          colorSpeed={0.8}
          enableMouseInteraction={true}
          mouseInfluence={0.2}
        />
        {/* Dark Vignette Overlay for focus & legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050510]/70 via-transparent to-[#050510]/85 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,#050510_90%)] pointer-events-none" />
        {/* Subtle Scanlines & Grid Overlay */}
        <div className="absolute inset-0 bg-grid opacity-[0.03] pointer-events-none" />
      </div>

      {/* Scrollable Content Container */}
      <div className="relative z-10 w-full flex flex-col min-h-screen">
        <Navbar />

        {/* Hero Area */}
        <div className="flex-grow flex flex-col items-center justify-center px-6 py-20 text-center min-h-[calc(100vh-80px-160px)]">
          <div className="max-w-4xl mx-auto flex flex-col items-center">
            {/* Main Title Badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/5 bg-white/[0.02] text-xs font-semibold tracking-[0.2em] text-[var(--cyan)] uppercase"
              style={{ fontFamily: 'var(--font-orbitron)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] animate-pulse" />
              Vibe Typing System v2.1
            </motion.div>

            {/* Huge Glitching Title */}
            <motion.h1
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight mb-6 mt-2 select-none"
              style={{ fontFamily: 'var(--font-orbitron)' }}
            >
              <GlitchText speed={1.2} enableShadows={true} enableOnHover={true}>
                TYPOOO
              </GlitchText>
            </motion.h1>

            {/* Elegant Scrolling Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="w-full max-w-5xl mb-12 overflow-hidden"
            >
              <ScrollVelocity
                texts={[
                  "The most immersive typing test ever built.",
                  "Practice focus, enhance speed, and analyze accuracy in a living digital canvas."
                ]}
                velocity={40}
                className="text-white/40 font-light tracking-[0.1em]"
              />
            </motion.div>

            {/* Prominent CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mb-16"
            >
              <Link href="/test" className="group relative inline-flex items-center">
                <div className="absolute -inset-1.5 bg-gradient-to-r from-[var(--cyan)] via-[var(--purple)] to-[var(--pink)] rounded-full blur-md opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative px-12 py-5 bg-[#050510] border border-white/10 rounded-full text-white font-bold text-lg tracking-[0.15em] transition-all duration-300 group-hover:text-black group-hover:bg-white flex items-center gap-3" style={{ fontFamily: 'var(--font-orbitron)' }}>
                  ENTER TYPING ARENA
                  <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </Link>
            </motion.div>

            {/* Quick stats badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.8 }}
              className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-white/50 mb-12"
              style={{ fontFamily: 'var(--font-orbitron)' }}
            >
              <div className="px-4 py-2 rounded-xl border border-white/5 bg-white/[0.02] flex items-center gap-2">
                <span className="text-[var(--cyan)]">⚡</span> 7 GAME MODES
              </div>
              <div className="px-4 py-2 rounded-xl border border-white/5 bg-white/[0.02] flex items-center gap-2">
                <span className="text-[var(--purple)]">🎧</span> SYNTH SOUNDSCAPES
              </div>
              <div className="px-4 py-2 rounded-xl border border-white/5 bg-white/[0.02] flex items-center gap-2">
                <span className="text-[var(--pink)]">📊</span> LIVE ACCURACY RING
              </div>
            </motion.div>
          </div>
        </div>

        {/* Preset Customization Panel - Interactive Experience */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="mx-auto mb-20 w-full max-w-xl px-6"
        >
          <div className="glass p-5 flex flex-col md:flex-row items-center justify-between gap-4 border border-white/5 bg-white/[0.02] backdrop-blur-md">
            <div className="flex flex-col text-left">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold" style={{ fontFamily: 'var(--font-orbitron)' }}>
                Interactive Aurora Canvas
              </span>
              <span className="text-xs text-white/70">
                Customize background waves
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {PRESETS.map((p, idx) => (
                <button
                  key={p.name}
                  onClick={() => {
                    setSelectedPreset(idx);
                    audioSynthesizer?.playKeyClick(true);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-all duration-300 cursor-pointer ${
                    selectedPreset === idx
                      ? 'bg-white text-black font-extrabold shadow-[0_0_15px_rgba(255,255,255,0.2)]'
                      : 'bg-white/5 text-white/60 border border-white/5 hover:bg-white/10 hover:text-white'
                  }`}
                  style={{ fontFamily: 'var(--font-orbitron)' }}
                >
                  {p.name.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Section 1: Improve Speed */}
        <section className="py-32 px-6 flex flex-col items-center justify-center max-w-6xl mx-auto w-full border-t border-white/[0.03]">
          <ScrollFloat
            animationDuration={0.8}
            ease="back.out(1.5)"
            scrollStart="top bottom-=10%"
            scrollEnd="bottom bottom-=40%"
            stagger={0.02}
            containerClassName="mb-6"
            textClassName="text-[var(--cyan)]"
          >
            IMPROVE SPEED
          </ScrollFloat>
          <p className="text-white/50 text-sm md:text-base max-w-xl text-center mb-16 uppercase tracking-wider font-light" style={{ fontFamily: 'var(--font-sans)' }}>
            Practice under various game constraints built for focus and keyboard mastery.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            <div className="glass p-8 border border-white/5 hover:border-[var(--cyan)]/20 hover:bg-white/[0.04] transition-all duration-300">
              <span className="text-[var(--cyan)] font-bold text-xl block mb-2" style={{ fontFamily: 'var(--font-orbitron)' }}>01 / ZEN</span>
              <span className="text-xs text-white/40 block mb-4 uppercase tracking-[0.1em]">No Timer, No Pressure</span>
              <p className="text-sm text-white/70 font-light">Type at your own pace. Perfect for practicing finger placement, touch typing form, and entering a pure state of flow.</p>
            </div>
            
            <div className="glass p-8 border border-white/5 hover:border-[var(--purple)]/20 hover:bg-white/[0.04] transition-all duration-300">
              <span className="text-[var(--purple)] font-bold text-xl block mb-2" style={{ fontFamily: 'var(--font-orbitron)' }}>02 / SURVIVAL</span>
              <span className="text-xs text-white/40 block mb-4 uppercase tracking-[0.1em]">Mistakes Drain Health</span>
              <p className="text-sm text-white/70 font-light">Type with extreme precision. Every typo drains your life bar. Focus on absolute accuracy over raw speed.</p>
            </div>

            <div className="glass p-8 border border-white/5 hover:border-[var(--pink)]/20 hover:bg-white/[0.04] transition-all duration-300">
              <span className="text-[var(--pink)] font-bold text-xl block mb-2" style={{ fontFamily: 'var(--font-orbitron)' }}>03 / CODE MODE</span>
              <span className="text-xs text-white/40 block mb-4 uppercase tracking-[0.1em]">Real Code Syntax</span>
              <p className="text-sm text-white/70 font-light">Practice brackets, semicolons, indentations, and syntax for common programming languages like Python, JavaScript, and HTML.</p>
            </div>
          </div>
        </section>

        {/* Section 2: Accuracy Lab */}
        <section className="py-32 px-6 flex flex-col items-center justify-center max-w-6xl mx-auto w-full border-t border-white/[0.03]">
          <ScrollFloat
            animationDuration={0.8}
            ease="back.out(1.5)"
            scrollStart="top bottom-=10%"
            scrollEnd="bottom bottom-=40%"
            stagger={0.02}
            containerClassName="mb-6"
            textClassName="text-[var(--purple)]"
          >
            ACCURACY LAB
          </ScrollFloat>
          <p className="text-white/50 text-sm md:text-base max-w-xl text-center mb-16 uppercase tracking-wider font-light" style={{ fontFamily: 'var(--font-sans)' }}>
            Gain insights into your habits with real-time feedback loops.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
            <div className="glass p-8 border border-white/5 hover:border-[var(--purple)]/20 hover:bg-white/[0.04] transition-all duration-300 flex flex-col justify-between">
              <div>
                <span className="text-white font-bold text-lg block mb-4 uppercase tracking-wider" style={{ fontFamily: 'var(--font-orbitron)' }}>
                  Live Consistency Ring
                </span>
                <p className="text-sm text-white/60 font-light leading-relaxed">
                  While typing, a dynamic accuracy ring visualizes your consistency in real-time. Smooth, steady keystrokes form a perfect circle, while erratic bursts shape the ring dynamically to indicate tension.
                </p>
              </div>
              <div className="h-px bg-white/5 my-6" />
              <span className="text-xs text-[var(--purple)] uppercase font-semibold tracking-widest" style={{ fontFamily: 'var(--font-orbitron)' }}>Visual Rhythm</span>
            </div>

            <div className="glass p-8 border border-white/5 hover:border-[var(--pink)]/20 hover:bg-white/[0.04] transition-all duration-300 flex flex-col justify-between">
              <div>
                <span className="text-white font-bold text-lg block mb-4 uppercase tracking-wider" style={{ fontFamily: 'var(--font-orbitron)' }}>
                  Personalized Training Tips
                </span>
                <p className="text-sm text-white/60 font-light leading-relaxed">
                  Get a post-test breakdown analyzing which characters and finger combinations slowed you down, with adaptive drills to improve muscle memory.
                </p>
              </div>
              <div className="h-px bg-white/5 my-6" />
              <span className="text-xs text-[var(--pink)] uppercase font-semibold tracking-widest" style={{ fontFamily: 'var(--font-orbitron)' }}>Muscle Memory</span>
            </div>
          </div>
        </section>

        {/* Section 3: Audio Escapes */}
        <section className="py-32 px-6 flex flex-col items-center justify-center max-w-6xl mx-auto w-full border-t border-white/[0.03]">
          <ScrollFloat
            animationDuration={0.8}
            ease="back.out(1.5)"
            scrollStart="top bottom-=10%"
            scrollEnd="bottom bottom-=40%"
            stagger={0.02}
            containerClassName="mb-6"
            textClassName="text-[var(--pink)]"
          >
            AUDIO ESCAPES
          </ScrollFloat>
          <p className="text-white/50 text-sm md:text-base max-w-xl text-center mb-16 uppercase tracking-wider font-light" style={{ fontFamily: 'var(--font-sans)' }}>
            Find your focus through custom atmospheric audio configurations.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-center">
            <div className="glass p-8 border border-white/5 hover:bg-white/[0.04] transition-all duration-300">
              <span className="text-3xl block mb-4">⌨️</span>
              <span className="text-white font-bold block mb-2 uppercase tracking-wide" style={{ fontFamily: 'var(--font-orbitron)' }}>CLICK SYNTHESIS</span>
              <p className="text-xs text-white/50 leading-relaxed font-light">Synthesized mechanical key clicks generated dynamically in your browser to respond directly to your typing pace.</p>
            </div>

            <div className="glass p-8 border border-white/5 hover:bg-white/[0.04] transition-all duration-300">
              <span className="text-3xl block mb-4">☕</span>
              <span className="text-white font-bold block mb-2 uppercase tracking-wide" style={{ fontFamily: 'var(--font-orbitron)' }}>CAFÉ AMBIENCE</span>
              <p className="text-xs text-white/50 leading-relaxed font-light">Sync into the cozy buzz of coffee shop white noise, low murmurs, and cup clinking to simulate a focused work session.</p>
            </div>

            <div className="glass p-8 border border-white/5 hover:bg-white/[0.04] transition-all duration-300">
              <span className="text-3xl block mb-4">🌧️</span>
              <span className="text-white font-bold block mb-2 uppercase tracking-wide" style={{ fontFamily: 'var(--font-orbitron)' }}>RAIN SHIELD</span>
              <p className="text-xs text-white/50 leading-relaxed font-light">Wrap yourself in a soothing storm. Gentle rain beats filter out distractions to maximize focus and typing ease.</p>
            </div>
          </div>
        </section>

        {/* Section 4: Final Call to Action */}
        <section className="py-32 px-6 flex flex-col items-center justify-center text-center border-t border-white/[0.03] bg-black/10">
          <ScrollFloat
            animationDuration={0.8}
            ease="back.out(1.5)"
            scrollStart="top bottom-=10%"
            scrollEnd="bottom bottom-=40%"
            stagger={0.02}
            containerClassName="mb-8"
            textClassName="text-white"
          >
            ENTER THE ARENA
          </ScrollFloat>
          <p className="text-white/40 mb-12 text-base max-w-lg font-light leading-relaxed">
            Push your limits, break your speed records, and master touch typing under interactive feedback.
          </p>
          <Link href="/test" className="group relative inline-flex items-center">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-[var(--cyan)] via-[var(--purple)] to-[var(--pink)] rounded-full blur-md opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative px-12 py-5 bg-[#050510] border border-white/10 rounded-full text-white font-bold text-lg tracking-[0.15em] transition-all duration-300 group-hover:text-black group-hover:bg-white flex items-center gap-3" style={{ fontFamily: 'var(--font-orbitron)' }}>
              LAUNCH SPEED TEST
              <svg className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
          </Link>
        </section>

        <Footer />
      </div>
    </main>
  );
}

// ===== Navbar =====
function Navbar() {
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    // Sync sound state from localStorage asynchronously
    const saved = localStorage.getItem('typooo_sound_enabled');
    if (saved !== null) {
      const enabled = saved === 'true';
      setTimeout(() => {
        setSoundOn(enabled);
        audioSynthesizer?.setSoundEnabled(enabled);
      }, 0);
    }
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    localStorage.setItem('typooo_sound_enabled', String(next));
    audioSynthesizer?.setSoundEnabled(next);
    if (next) {
      audioSynthesizer?.playKeyClick(true);
    }
  };

  return (
    <nav className="relative z-50 w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--cyan)] to-[var(--purple)] flex items-center justify-center transition-transform group-hover:scale-110 duration-300">
          <span className="text-black font-extrabold text-sm" style={{ fontFamily: 'var(--font-orbitron)' }}>T</span>
        </div>
        <span className="text-lg font-bold tracking-[0.2em]" style={{ fontFamily: 'var(--font-orbitron)' }}>
          TYPOOO
        </span>
      </Link>

      <div className="flex items-center gap-6">
        {/* Sound Toggle Button */}
        <button
          onClick={toggleSound}
          className="text-white/60 hover:text-white transition-colors p-2.5 rounded-xl hover:bg-white/5 cursor-pointer flex items-center justify-center border border-transparent hover:border-white/5"
          title={soundOn ? 'Mute Clicks' : 'Unmute Clicks'}
          aria-label={soundOn ? 'Mute keyboard click sounds' : 'Unmute keyboard click sounds'}
        >
          {soundOn ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
            </svg>
          )}
        </button>

        <Link
          href="/test"
          className="text-sm font-semibold tracking-wider px-5 py-2.5 rounded-full border border-white/10 hover:border-white/20 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300"
          style={{ fontFamily: 'var(--font-orbitron)' }}
        >
          PRACTICE
        </Link>
      </div>
    </nav>
  );
}

// ===== Footer =====
function Footer() {
  return (
    <footer className="relative z-10 w-full py-8 border-t border-white/[0.03] bg-black/[0.1] backdrop-blur-xs">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 opacity-50">
          <div className="w-5 h-5 rounded bg-white/10 flex items-center justify-center">
            <span className="text-white font-extrabold text-[9px]" style={{ fontFamily: 'var(--font-orbitron)' }}>T</span>
          </div>
          <span className="font-bold tracking-wider" style={{ fontFamily: 'var(--font-orbitron)' }}>TYPOOO</span>
        </div>
        
        <p className="text-white/20 font-light tracking-wide text-center">
          Built for speed. Designed for the future.
        </p>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-6 text-white/30">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <Link href="/test" className="hover:text-white transition-colors">Typing Test</Link>
          <a href="/sitemap.xml" className="hover:text-white transition-colors">Sitemap</a>
        </nav>
      </div>
    </footer>
  );
}
