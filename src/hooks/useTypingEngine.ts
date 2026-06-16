'use client';

import { useCallback, useRef, useState, useEffect } from 'react';

export interface TypingEngineState {
  words: string[];
  currentWordIndex: number;
  currentCharIndex: number;
  input: string;
  charStatuses: Array<Array<'correct' | 'incorrect' | 'pending'>>;
  correctChars: number;
  incorrectChars: number;
  totalKeystrokes: number;
  startTime: number | null;
  endTime: number | null;
  isActive: boolean;
  isFinished: boolean;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  elapsedTime: number;
  errors: Array<{ expected: string; actual: string; wordIndex: number; charIndex: number; timestamp: number }>;
  wordResults: Array<{ word: string; typed: string; correct: boolean; wpm: number; timestamp: number }>;
}

interface UseTypingEngineOptions {
  words: string[];
  mode: 'zen' | 'classic' | 'survival' | 'speedrun' | 'story' | 'programming' | 'page';
  duration?: number; // seconds for timed modes
  onComplete?: (state: TypingEngineState) => void;
  onError?: () => void;
  onKeyPress?: (correct: boolean) => void;
}

const initialState: TypingEngineState = {
  words: [],
  currentWordIndex: 0,
  currentCharIndex: 0,
  input: '',
  charStatuses: [],
  correctChars: 0,
  incorrectChars: 0,
  totalKeystrokes: 0,
  startTime: null,
  endTime: null,
  isActive: false,
  isFinished: false,
  wpm: 0,
  rawWpm: 0,
  accuracy: 0,
  elapsedTime: 0,
  errors: [],
  wordResults: [],
};

export function useTypingEngine({
  words,
  mode,
  duration,
  onComplete,
  onError,
  onKeyPress,
}: UseTypingEngineOptions) {
  const [state, setState] = useState<TypingEngineState>({
    ...initialState,
    words,
    charStatuses: words.map((w) => w.split('').map(() => 'pending' as const)),
  });

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wpmTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset when words change
  useEffect(() => {
    const timeout = setTimeout(() => {
      setState({
        ...initialState,
        words,
        charStatuses: words.map((w) => w.split('').map(() => 'pending' as const)),
      });
    }, 0);
    if (timerRef.current) clearInterval(timerRef.current);
    if (wpmTimerRef.current) clearInterval(wpmTimerRef.current);
    return () => clearTimeout(timeout);
  }, [words]);

  const finishGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (wpmTimerRef.current) clearInterval(wpmTimerRef.current);

    setState((prev) => {
      const endTime = Date.now();
      const elapsed = prev.startTime ? (endTime - prev.startTime) / 1000 : 0;
      const minutes = elapsed / 60;
      const wpm = minutes > 0 ? Math.round((prev.correctChars / 5) / minutes) : 0;
      const rawWpm = minutes > 0 ? Math.round(((prev.correctChars + prev.incorrectChars) / 5) / minutes) : 0;
      const accuracy = prev.totalKeystrokes > 0 ? Math.round((prev.correctChars / prev.totalKeystrokes) * 100) : 100;

      const finished = {
        ...prev,
        isFinished: true,
        isActive: false,
        endTime,
        wpm,
        rawWpm,
        accuracy,
        elapsedTime: elapsed,
      };

      setTimeout(() => onComplete?.(finished), 0);
      return finished;
    });
  }, [onComplete]);

  // Start WPM update timer
  const startTimers = useCallback(() => {
    // Update elapsed time and WPM every 100ms
    wpmTimerRef.current = setInterval(() => {
      setState((prev) => {
        if (!prev.startTime || prev.isFinished) return prev;
        const elapsed = (Date.now() - prev.startTime) / 1000;
        const minutes = elapsed / 60;
        const wpm = minutes > 0 ? Math.round((prev.correctChars / 5) / minutes) : 0;
        const rawWpm = minutes > 0 ? Math.round(((prev.correctChars + prev.incorrectChars) / 5) / minutes) : 0;
        const accuracy = prev.totalKeystrokes > 0 ? Math.round((prev.correctChars / prev.totalKeystrokes) * 100) : 100;
        return { ...prev, wpm, rawWpm, accuracy, elapsedTime: elapsed };
      });
    }, 100);

    // Timer countdown for timed modes
    if (duration && (mode === 'classic' || mode === 'speedrun')) {
      timerRef.current = setInterval(() => {
        const s = stateRef.current;
        if (!s.startTime || s.isFinished) return;
        const elapsed = (Date.now() - s.startTime) / 1000;
        if (elapsed >= duration) {
          finishGame();
        }
      }, 100);
    }
  }, [duration, mode, finishGame]);

  const handleKey = useCallback(
    (key: string) => {
      const s = stateRef.current;
      if (s.isFinished) return;

      setState((prev) => {
        if (prev.isFinished) return prev;

        let newState = { ...prev };
        const currentWord = prev.words[prev.currentWordIndex];

        // Start on first keypress
        if (!prev.isActive && !prev.startTime) {
          newState.isActive = true;
          newState.startTime = Date.now();
          startTimers();
        }

        if (key === 'Backspace') {
          if (prev.currentCharIndex > 0) {
            const newCharStatuses = prev.charStatuses.map((w) => [...w]);
            newCharStatuses[prev.currentWordIndex][prev.currentCharIndex - 1] = 'pending';
            newState = {
              ...newState,
              currentCharIndex: prev.currentCharIndex - 1,
              input: prev.input.slice(0, -1),
              charStatuses: newCharStatuses,
            };
          }
          return newState;
        }

        if (key === ' ') {
          // Move to next word
          if (prev.currentCharIndex > 0) {
            const typed = prev.input;
            const isCorrect = typed === currentWord;
            const wordResult = {
              word: currentWord,
              typed,
              correct: isCorrect,
              wpm: 0,
              timestamp: Date.now(),
            };

            // Mark remaining chars as incorrect if word incomplete
            const newCharStatuses = prev.charStatuses.map((w) => [...w]);
            for (let i = prev.currentCharIndex; i < currentWord.length; i++) {
              newCharStatuses[prev.currentWordIndex][i] = 'incorrect';
            }

            const nextWordIndex = prev.currentWordIndex + 1;
            if (nextWordIndex >= prev.words.length) {
              // All words done
              const endTime = Date.now();
              const elapsed = prev.startTime ? (endTime - prev.startTime) / 1000 : 0;
              const minutes = elapsed / 60;
              const correctChars = prev.correctChars;
              const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
              const rawWpm = minutes > 0 ? Math.round(((correctChars + prev.incorrectChars) / 5) / minutes) : 0;
              const accuracy = prev.totalKeystrokes > 0 ? Math.round((correctChars / prev.totalKeystrokes) * 100) : 100;

              const finished = {
                ...newState,
                currentWordIndex: nextWordIndex,
                currentCharIndex: 0,
                input: '',
                charStatuses: newCharStatuses,
                isFinished: true,
                isActive: false,
                endTime,
                wpm,
                rawWpm,
                accuracy,
                elapsedTime: elapsed,
                wordResults: [...prev.wordResults, wordResult],
              };

              if (timerRef.current) clearInterval(timerRef.current);
              if (wpmTimerRef.current) clearInterval(wpmTimerRef.current);
              setTimeout(() => onComplete?.(finished), 0);
              return finished;
            }

            return {
              ...newState,
              currentWordIndex: nextWordIndex,
              currentCharIndex: 0,
              input: '',
              charStatuses: newCharStatuses,
              wordResults: [...prev.wordResults, wordResult],
            };
          }
          return newState;
        }

        // Regular character
        if (prev.currentCharIndex < currentWord.length) {
          const expectedChar = currentWord[prev.currentCharIndex];
          const isCorrect = key === expectedChar;
          const newCharStatuses = prev.charStatuses.map((w) => [...w]);
          newCharStatuses[prev.currentWordIndex][prev.currentCharIndex] = isCorrect ? 'correct' : 'incorrect';

          const newErrors = isCorrect
            ? prev.errors
            : [
                ...prev.errors,
                {
                  expected: expectedChar,
                  actual: key,
                  wordIndex: prev.currentWordIndex,
                  charIndex: prev.currentCharIndex,
                  timestamp: Date.now(),
                },
              ];

          if (!isCorrect) {
            onError?.();
          }
          onKeyPress?.(isCorrect);

          return {
            ...newState,
            currentCharIndex: prev.currentCharIndex + 1,
            input: prev.input + key,
            charStatuses: newCharStatuses,
            correctChars: isCorrect ? prev.correctChars + 1 : prev.correctChars,
            incorrectChars: isCorrect ? prev.incorrectChars : prev.incorrectChars + 1,
            totalKeystrokes: prev.totalKeystrokes + 1,
            errors: newErrors,
          };
        }

        return newState;
      });
    },
    [startTimers, onComplete, onError, onKeyPress]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Ignore keydowns targeting text fields so we don't interfere with virtual keyboards
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const s = stateRef.current;
      if (s.isFinished) return;

      // Ignore modifier keys, function keys, etc.
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Tab' || e.key === 'Escape' || e.key === 'CapsLock') return;
      if (e.key.startsWith('F') && e.key.length > 1) return;
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;

      e.preventDefault();
      handleKey(e.key);
    },
    [handleKey]
  );

  // Attach keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timerRef.current) clearInterval(timerRef.current);
      if (wpmTimerRef.current) clearInterval(wpmTimerRef.current);
    };
  }, [handleKeyDown]);

  const reset = useCallback(
    (newWords?: string[]) => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (wpmTimerRef.current) clearInterval(wpmTimerRef.current);
      const w = newWords || words;
      setState({
        ...initialState,
        words: w,
        charStatuses: w.map((word) => word.split('').map(() => 'pending' as const)),
      });
    },
    [words]
  );

  const getTimeRemaining = useCallback(() => {
    if (!duration || !state.startTime) return duration || 0;
    const elapsed = (Date.now() - state.startTime) / 1000;
    return Math.max(0, duration - elapsed);
  }, [duration, state.startTime]);

  const getProgress = useCallback(() => {
    if (state.words.length === 0) return 0;
    return state.currentWordIndex / state.words.length;
  }, [state.currentWordIndex, state.words.length]);

  return {
    state,
    reset,
    finishGame,
    getTimeRemaining,
    getProgress,
    handleKey,
  };
}
