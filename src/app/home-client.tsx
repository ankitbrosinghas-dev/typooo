'use client';

import { useRef, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import Link from 'next/link';
import { audioSynthesizer } from '@/utils/audioSynthesizer';

// ===== Particle Field =====
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; opacity: number; color: string;
    }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const colors = ['#8ff7ff', '#b985ff', '#ff8cc7', '#85ffd0'];

    const initParticles = () => {
      particles = [];
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 14000), 90);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 1.45 + 0.35,
          opacity: Math.random() * 0.34 + 0.08,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, i) => {
        // Mouse interaction
        const dx = mouseRef.current.x - p.x;
        const dy = mouseRef.current.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0 && dist < 200) {
          const force = (200 - dist) / 200;
          p.vx -= (dx / dist) * force * 0.015;
          p.vy -= (dy / dist) * force * 0.015;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.99;
        p.vy *= 0.99;

        // Wrap around
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const d = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (1 - d / 120) * 0.1;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(animate);
    };

    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    resize();
    initParticles();
    animate();

    const handleResize = () => {
      resize();
      initParticles();
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouse);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouse);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.28 }}
      aria-hidden="true"
    />
  );
}

// ===== Aurora Background =====
function AuroraBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<Array<HTMLImageElement | null>>([]);
  const targetFrameRef = useRef(0);
  const smoothFrameRef = useRef(0);
  const drawnFrameRef = useRef(-1);
  const scrollRafRef = useRef<number | null>(null);
  const animationRafRef = useRef<number | null>(null);
  const frameCount = 96;
  const initialPreloadCount = 4;
  const [framesReady, setFramesReady] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let mounted = true;
    let revealed = false;
    const initialLoadedFrames = new Set<number>();

    const getFrameSrc = (index: number) => `/scroll-frames/frame-${String(index + 1).padStart(3, '0')}.webp`;

    const markInitialFrameLoaded = (index: number) => {
      if (index >= initialPreloadCount || initialLoadedFrames.has(index)) return;

      initialLoadedFrames.add(index);
      const progress = Math.min(100, Math.round((initialLoadedFrames.size / initialPreloadCount) * 100));
      if (mounted) {
        setRenderProgress(progress);
      }

      const enoughFramesReady = initialLoadedFrames.size >= Math.ceil(initialPreloadCount * 0.55);
      const firstFrameReady = initialLoadedFrames.has(0);

      if (!revealed && firstFrameReady && enoughFramesReady) {
        revealed = true;
        window.setTimeout(() => {
          if (mounted) {
            setRenderProgress(100);
            setFramesReady(true);
          }
        }, 220);
      }
    };

    const loadFrame = (index: number) => {
      if (imagesRef.current[index]) return imagesRef.current[index];

      const img = new Image();
      img.decoding = 'async';
      img.src = getFrameSrc(index);
      img.onload = () => {
        markInitialFrameLoaded(index);
        if (Math.abs(index - targetFrameRef.current) <= 2) {
          drawFrame(Math.round(smoothFrameRef.current));
        }
      };
      img.onerror = () => markInitialFrameLoaded(index);
      imagesRef.current[index] = img;
      return img;
    };

    const preloadAround = (index: number) => {
      for (let offset = -2; offset <= 4; offset++) {
        const frame = index + offset;
        if (frame >= 0 && frame < frameCount) {
          loadFrame(frame);
        }
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(Math.round(smoothFrameRef.current));
    };

    const drawImageCover = (img: HTMLImageElement) => {
      const canvasWidth = window.innerWidth;
      const canvasHeight = window.innerHeight;
      const imageRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = canvasWidth / canvasHeight;

      let drawWidth = canvasWidth;
      let drawHeight = canvasHeight;
      let offsetX = 0;
      let offsetY = 0;

      if (imageRatio > canvasRatio) {
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * imageRatio;
        offsetX = (canvasWidth - drawWidth) / 2;
      } else {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imageRatio;
        offsetY = (canvasHeight - drawHeight) / 2;
      }

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    };

    const drawFrame = (index: number) => {
      drawnFrameRef.current = index;
      const images = imagesRef.current;
      const exact = images[index];
      if (exact?.complete && exact.naturalWidth > 0) {
        drawImageCover(exact);
        return;
      }

      for (let fallback = index; fallback >= 0; fallback--) {
        const img = images[fallback];
        if (img?.complete && img.naturalWidth > 0) {
          drawImageCover(img);
          return;
        }
      }
    };

    const velocityRef = { current: 0 };

    const runSmoothFrame = () => {
      const targetFrame = targetFrameRef.current;
      const smoothFrame = smoothFrameRef.current;
      const distance = targetFrame - smoothFrame;

      // Critically damped spring: blend velocity for organic deceleration
      velocityRef.current = velocityRef.current * 0.78 + distance * 0.055;
      const nextSmoothFrame = Math.abs(distance) < 0.025
        ? targetFrame
        : smoothFrame + velocityRef.current;
      const nextDrawnFrame = Math.round(nextSmoothFrame);

      smoothFrameRef.current = nextSmoothFrame;

      if (nextDrawnFrame !== drawnFrameRef.current) {
        preloadAround(nextDrawnFrame);
        drawFrame(nextDrawnFrame);
      }

      if (Math.abs(targetFrame - nextSmoothFrame) > 0.025) {
        animationRafRef.current = requestAnimationFrame(runSmoothFrame);
      } else {
        smoothFrameRef.current = targetFrame;
        velocityRef.current = 0;
        animationRafRef.current = null;
      }
    };

    const startSmoothFrame = () => {
      if (animationRafRef.current === null) {
        animationRafRef.current = requestAnimationFrame(runSmoothFrame);
      }
    };

    const updateFrameFromScroll = () => {
      scrollRafRef.current = null;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const nextFrame = Math.min(frameCount - 1, Math.round(progress * (frameCount - 1)));

      if (nextFrame !== targetFrameRef.current) {
        targetFrameRef.current = nextFrame;
        preloadAround(nextFrame);
        startSmoothFrame();
      }
    };

    const requestFrameUpdate = () => {
      if (scrollRafRef.current === null) {
        scrollRafRef.current = requestAnimationFrame(updateFrameFromScroll);
      }
    };

    imagesRef.current = Array.from({ length: frameCount }, () => null);
    for (let index = 0; index < initialPreloadCount; index++) {
      loadFrame(index);
    }
    preloadAround(0);

    resize();
    updateFrameFromScroll();

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', requestFrameUpdate, { passive: true });

    return () => {
      mounted = false;
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
      if (animationRafRef.current !== null) {
        cancelAnimationFrame(animationRafRef.current);
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', requestFrameUpdate);
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Scroll-scrubbed landscape frame sequence */}
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full hero-frame-canvas" aria-hidden="true" />
        {/* Layered color overlays for depth and richness */}
        <div className="absolute inset-0 aurora-color-wash" />
        <div className="absolute inset-0 hero-vignette" />
        {/* Subtle radial bloom in center */}
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 40%, transparent 30%, rgba(5,5,16,0.18) 70%, rgba(5,5,16,0.55) 100%)' }} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050510]/30 via-transparent to-[#050510]/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050510]/28 via-transparent to-[#050510]/28" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#050510]/85 via-[#050510]/30 to-transparent" />
        {/* Subtle top vignette */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050510]/40 to-transparent" />
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-grid opacity-[0.05]" />
        <div className="absolute inset-0 scanline-texture opacity-[0.04]" />
      </div>

      <div
        className={`fixed inset-0 z-[80] grid place-items-center bg-[#050510] transition-[opacity,visibility] duration-700 pointer-events-none ${
          framesReady ? 'invisible opacity-0' : 'visible opacity-100'
        }`}
        aria-hidden={framesReady}
      >
        <div className="w-[min(320px,82vw)] text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] shadow-[0_0_42px_rgba(168,85,247,0.28)]">
            <span className="text-2xl font-black text-white" style={{ fontFamily: 'var(--font-orbitron)' }}>T</span>
          </div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.36em] text-white/48" style={{ fontFamily: 'var(--font-orbitron)' }}>
            Rendering Vibe
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--cyan)] via-[var(--purple)] to-[var(--pink)] transition-[width] duration-300"
              style={{ width: `${Math.max(renderProgress, 8)}%` }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

// ===== Navbar =====
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);

    // Sync sound state from localStorage asynchronously to avoid sync setState in effect
    const saved = localStorage.getItem('typooo_sound_enabled');
    if (saved !== null) {
      const enabled = saved === 'true';
      setTimeout(() => {
        setSoundOn(enabled);
        audioSynthesizer?.setSoundEnabled(enabled);
      }, 0);
    }
    return () => window.removeEventListener('scroll', handleScroll);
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
    <motion.nav
      aria-label="Primary navigation"
      initial={false}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'glass-strong py-2' : 'py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--cyan)] to-[var(--purple)] flex items-center justify-center transition-transform group-hover:scale-110 duration-300">
            <span className="text-black font-bold text-sm" style={{ fontFamily: 'var(--font-orbitron)' }}>T</span>
          </div>
          <span className="text-lg font-bold tracking-wider" style={{ fontFamily: 'var(--font-orbitron)' }}>
            TYPOOO
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm text-white/60 hover:text-white transition-colors duration-300">
            Features
          </a>
          <a href="#faq" className="text-sm text-white/60 hover:text-white transition-colors duration-300">
            FAQ
          </a>
          <Link href="/test" className="text-sm text-white/60 hover:text-white transition-colors duration-300">
            Practice
          </Link>

          {/* Sound Toggle Button */}
          <button
            onClick={toggleSound}
            className="text-white/60 hover:text-white transition-colors p-2 rounded-lg hover:bg-white/5 cursor-pointer flex items-center justify-center"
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
            className="btn-primary text-sm py-2 px-5"
          >
            Start Typing
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-4">
          <button
            onClick={toggleSound}
            className="text-white/60 hover:text-white p-2 rounded-lg"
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
          <Link href="/test" className="btn-primary text-sm py-2 px-4">
            Start
          </Link>
        </div>
      </div>
    </motion.nav>
  );
}

// ===== Hero Section =====
function HeroSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <motion.section
      ref={ref}
      style={{ y, opacity }}
      className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center px-6 pt-24 pb-12 overflow-hidden"
    >
      {/* Decorative stars / shooting star style */}
      <div className="absolute top-1/4 left-1/4 w-[2px] h-[2px] bg-white rounded-full opacity-30 animate-pulse pointer-events-none" />
      <div className="absolute top-1/3 right-1/3 w-[2px] h-[2px] bg-white rounded-full opacity-50 animate-pulse pointer-events-none" style={{ animationDelay: '1s' }} />

      {/* Main heading: Type. Relax. Vibe. with hue rotation animate-color-cycle */}
      <motion.h1
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="text-6xl sm:text-7xl md:text-8xl font-black tracking-tight mb-6 mt-8 animate-color-cycle drop-shadow-[0_8px_22px_rgba(0,0,0,0.68)] selection:bg-purple-500/30 selection:text-white"
        style={{ fontFamily: 'var(--font-outfit)', fontWeight: 800 }}
      >
        Free Online Typing Test to Improve WPM and Accuracy
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="text-base sm:text-lg md:text-xl text-white/78 max-w-xl mb-10 leading-relaxed font-light tracking-wide drop-shadow-[0_3px_10px_rgba(0,0,0,0.75)]"
      >
        Practice typing speed with a beautiful, immersive keyboard trainer built for focus, accuracy, and measurable progress.
      </motion.p>

      {/* CTA Button */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.8 }}
        className="mb-12"
      >
        <Link href="/test" className="group relative inline-flex items-center">
          <div className="absolute -inset-1.5 bg-gradient-to-r from-purple-600 via-[#a855f7] to-indigo-600 rounded-full blur-md opacity-40 group-hover:opacity-75 transition-opacity duration-300" />
          <div className="relative px-10 py-4 bg-gradient-to-r from-[#a855f7] to-[#6366f1] rounded-full text-white font-semibold text-base tracking-wide transition-all duration-300 group-hover:shadow-[0_0_35px_rgba(168,85,247,0.4)] flex items-center gap-2.5">
            Start Typing
            <svg aria-hidden="true" className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </div>
        </Link>
      </motion.div>


      {/* Scroll indicator */}
      <motion.div
        initial={false}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer pointer-events-none"
      >
        <span className="text-[9px] uppercase tracking-[0.3em] text-white/30 font-medium">Scroll to explore</span>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="text-white/40"
        >
          <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}

type FeatureIconName = 'bolt' | 'modes' | 'worlds' | 'analytics' | 'sound' | 'code';

function FeatureIcon({ name }: { name: FeatureIconName }) {
  const common = {
    fill: 'none',
    viewBox: '0 0 24 24',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const paths: Record<FeatureIconName, ReactNode> = {
    bolt: <path d="M13 2 4 14h7l-1 8 10-13h-7l1-7Z" />,
    modes: (
      <>
        <path d="M6.5 8.5h11M6.5 15.5h11" />
        <path d="M9 6v5M15 13v5" />
      </>
    ),
    worlds: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M4 12h16M12 4c2.1 2.2 3.1 4.9 3.1 8s-1 5.8-3.1 8M12 4C9.9 6.2 8.9 8.9 8.9 12s1 5.8 3.1 8" />
      </>
    ),
    analytics: (
      <>
        <path d="M5 19V5M5 19h14" />
        <path d="M9 16v-5M13 16V8M17 16v-8" />
      </>
    ),
    sound: (
      <>
        <path d="M5 14H3.8A1.8 1.8 0 0 1 2 12.2v-.4A1.8 1.8 0 0 1 3.8 10H5l5-4v12l-5-4Z" />
        <path d="M14 9.5c1 .8 1.5 1.6 1.5 2.5S15 13.7 14 14.5M17 7c1.7 1.4 2.6 3 2.6 5S18.7 15.6 17 17" />
      </>
    ),
    code: (
      <>
        <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
        <path d="m13 6-2 12" />
      </>
    ),
  };

  return (
    <svg className="relative z-10 h-6 w-6" {...common}>
      {paths[name]}
    </svg>
  );
}

function FeatureCard({ icon, title, description, delay }: { icon: FeatureIconName; title: string; description: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      viewport={{ once: true, margin: '-50px' }}
      className="glass-card group cursor-default border border-white/5 relative overflow-hidden transition-all duration-300 hover:border-[var(--cyan)]/30 hover:shadow-[0_10px_30px_rgba(0,240,255,0.08)]"
    >
      {/* Gloss sweep on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />

      {/* Grid pattern backdrop */}
      <div className="absolute inset-0 bg-dots opacity-[0.08] group-hover:opacity-[0.15] transition-opacity duration-300 pointer-events-none" />

      {/* Animated accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--cyan)] via-[var(--purple)] to-[var(--pink)] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />

      {/* Glow highlight */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-[var(--cyan)]/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/[0.12] to-white/[0.03] flex items-center justify-center text-[var(--cyan)] mb-4 relative z-10 group-hover:scale-110 group-hover:bg-[var(--cyan)]/10 group-hover:text-white transition-all duration-300 shadow-inner border border-white/[0.08]">
        {/* Glow behind icon */}
        <div className="absolute inset-0 bg-[var(--cyan)]/20 rounded-xl filter blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <FeatureIcon name={icon} />
      </div>
      <h3 className="text-lg font-bold mb-2 group-hover:text-[var(--cyan)] transition-colors duration-300 relative z-10" style={{ fontFamily: 'var(--font-orbitron)' }}>
        {title}
      </h3>
      <p className="text-sm text-white/40 leading-relaxed group-hover:text-white/60 transition-colors duration-300 relative z-10">{description}</p>
    </motion.div>
  );
}

// ===== Features Section =====
function FeaturesSection() {
  const features: Array<{ icon: FeatureIconName; title: string; description: string }> = [
    {
      icon: 'bolt',
      title: 'Blazing Fast',
      description: 'Buttery-smooth typing with zero lag. Every keystroke feels instant with particle effects and haptic feedback.',
    },
    {
      icon: 'modes',
      title: '6 Game Modes',
      description: 'From zen relaxation to survival challenges. Classic, Speed Run, Story Mode, and Programming practice.',
    },
    {
      icon: 'worlds',
      title: '7 Immersive Worlds',
      description: 'Space, Cyber City, Rain, Ocean, Neon Grid, Forest, and Galaxy. Each with unique animations.',
    },
    {
      icon: 'analytics',
      title: 'Deep Analytics',
      description: 'Track WPM history, accuracy trends, keyboard heatmaps, finger strength, and improvement over time.',
    },
    {
      icon: 'sound',
      title: 'Sound Design',
      description: 'Mechanical keyboards, sci-fi effects, rain ambience, café sounds, and lo-fi beats to match your mood.',
    },
    {
      icon: 'code',
      title: 'Code Mode',
      description: 'Practice typing real code in Python, JavaScript, Java, C++, HTML, and SQL with syntax highlighting.',
    },
  ];

  return (
    <section id="features" className="relative z-10 py-32 px-6" aria-labelledby="features-heading">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 id="features-heading" className="text-3xl md:text-5xl font-bold mb-4" style={{ fontFamily: 'var(--font-orbitron)' }}>
            Not Your <span className="gradient-text">Ordinary</span> Typing Test
          </h2>
          <p className="text-white/40 max-w-lg mx-auto">
            Every detail is crafted to make you feel like you&apos;re inside a digital simulation.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <FeatureCard key={feature.title} {...feature} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SEOContentSection() {
  const benefits = [
    'Measure WPM and accuracy in a focused environment that rewards calm consistency.',
    'Build keyboard confidence through short sessions that are easy to repeat every day.',
    'Practice normal words, difficult vocabulary, and code-style typing without leaving the browser.',
    'Use visual themes and ambient feedback to stay engaged during longer practice sessions.',
  ];

  const faqs = [
    {
      question: 'What is a good typing speed?',
      answer:
        'A practical typing speed for most students and professionals is around 40 to 60 WPM with high accuracy. Advanced typists often reach 80 WPM or more, but accuracy matters more than raw speed when you are writing, coding, or taking notes.',
    },
    {
      question: 'How can I improve my WPM?',
      answer:
        'Practice in short, consistent sessions. Keep your eyes on the text, avoid looking at the keyboard, slow down when mistakes rise, and repeat the test after your hands settle into a rhythm. Typooo helps by pairing speed feedback with accuracy-focused practice.',
    },
    {
      question: 'Is Typooo free to use?',
      answer:
        'Yes. Typooo is a free online typing test and keyboard practice app. You can start a typing speed test from the homepage and use the practice interface directly in your browser.',
    },
    {
      question: 'Can I practice code typing?',
      answer:
        'Yes. Typooo includes code-style typing prompts so developers can practice symbols, spacing, punctuation, and programming patterns that normal word tests often skip.',
    },
  ];

  return (
    <section className="relative z-10 px-6 py-24" aria-labelledby="typing-practice-heading">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--cyan)]" style={{ fontFamily: 'var(--font-orbitron)' }}>
            Typing practice that feels alive
          </p>
          <h2 id="typing-practice-heading" className="mb-6 text-3xl font-bold md:text-5xl" style={{ fontFamily: 'var(--font-orbitron)' }}>
            Build speed, accuracy, and keyboard confidence.
          </h2>
          <div className="space-y-5 text-base leading-8 text-white/68">
            <p>
              Typooo is a free online typing test designed for people who want more than a plain box of words. The experience combines a fast typing engine, real-time WPM feedback, accuracy tracking, immersive backgrounds, and focused practice modes so you can train keyboard skills without the page feeling clinical or boring.
            </p>
            <p>
              Google and users both need clear content, so the homepage now explains exactly what the app does: it helps you practice typing speed, improve words per minute, reduce mistakes, and build confidence for school, work, writing, and programming. You can start with a quick typing speed test, repeat sessions to compare progress, or use code practice when symbols and punctuation matter.
            </p>
            <p>
              The best typing practice is consistent. Instead of chasing one lucky score, Typooo encourages smooth rhythm, readable feedback, and repeatable sessions. That makes it useful for beginners learning touch typing, students preparing assignments, creators writing faster, and developers who want cleaner keyboard control.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
          <h3 className="mb-5 text-xl font-bold text-white" style={{ fontFamily: 'var(--font-orbitron)' }}>
            Why practice with Typooo?
          </h3>
          <ul className="space-y-4 text-sm leading-7 text-white/66">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex gap-3">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--cyan)] shadow-[0_0_16px_var(--cyan)]" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
          <Link href="/test" className="mt-8 inline-flex rounded-full bg-white px-5 py-3 text-sm font-bold text-[#050510] transition hover:bg-[var(--cyan)]">
            Open the typing test
          </Link>
        </div>
      </div>

      <div id="faq" className="mx-auto mt-20 max-w-5xl" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="mb-8 text-3xl font-bold md:text-4xl" style={{ fontFamily: 'var(--font-orbitron)' }}>
          Typing Test FAQ
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {faqs.map((item) => (
            <article key={item.question} className="rounded-2xl border border-white/10 bg-black/20 p-6">
              <h3 className="mb-3 text-lg font-semibold text-white">{item.question}</h3>
              <p className="text-sm leading-7 text-white/64">{item.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}


// ===== CTA Section =====
function CTASection() {
  return (
    <section className="relative z-10 py-32 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-6" style={{ fontFamily: 'var(--font-orbitron)' }}>
            Ready to <span className="gradient-text-fire">Enter</span> the Simulation?
          </h2>
          <p className="text-white/40 mb-10 text-lg">
            Push your limits. Break your records. Become the fastest typist.
          </p>
          <Link href="/test" className="group relative inline-flex items-center">
            <div className="absolute -inset-1 bg-gradient-to-r from-[var(--purple)] via-[var(--pink)] to-[var(--orange)] rounded-2xl blur-lg opacity-30 group-hover:opacity-60 transition-opacity duration-500" />
            <div className="relative px-10 py-4 bg-gradient-to-r from-[var(--purple)] to-[var(--pink)] rounded-xl text-white font-bold text-lg tracking-wide transition-all duration-300 flex items-center gap-3" style={{ fontFamily: 'var(--font-orbitron)' }}>
              LAUNCH
              <svg aria-hidden="true" className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// ===== Footer =====
function Footer() {
  return (
    <footer className="relative z-10 py-12 px-6 border-t border-white/[0.05]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[var(--cyan)] to-[var(--purple)] flex items-center justify-center">
            <span className="text-black font-bold text-[10px]" style={{ fontFamily: 'var(--font-orbitron)' }}>T</span>
          </div>
          <span className="text-sm font-semibold tracking-wider" style={{ fontFamily: 'var(--font-orbitron)' }}>TYPOOO</span>
        </div>
        <p className="text-xs text-white/20">
          Built for speed. Designed for the future.
        </p>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-4 text-xs text-white/45">
          <Link href="/" className="hover:text-white">Home</Link>
          <Link href="/test" className="hover:text-white">Typing test</Link>
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#faq" className="hover:text-white">FAQ</a>
          <a href="/sitemap.xml" className="hover:text-white">Sitemap</a>
        </nav>
      </div>
    </footer>
  );
}

// ===== Landing Page =====
export default function LandingPage() {
  return (
    <main className="relative">
      <ParticleField />
      <AuroraBackground />
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <SEOContentSection />
      <CTASection />
      <Footer />
    </main>
  );
}
