import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, Swords } from 'lucide-react';
import { useCodeExecution } from '@/hooks/useCodeExecution';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { MODAL_MOTION, STILL } from '@/components/overlayMotion';
import { sound } from '@/lib/sound';
import type { Challenge } from '@/data/challenges';
import ChallengeSelector from './ChallengeSelector';
import DuelArena from './DuelArena';
import TimerBar from './TimerBar';
import TestRunner from './TestRunner';
import DuelResults from './DuelResults';
import Leaderboard from './Leaderboard';

type DuelState = 'SELECTING' | 'COUNTDOWN' | 'PLAYING' | 'FINISHED' | 'LEADERBOARD';

interface CodingDuelProps {
  isOpen: boolean;
  onClose: () => void;
}

function computeScore(
  testsPassed: number,
  testsTotal: number,
  elapsedMs: number,
  timeLimitMs: number
): number {
  const accuracy = (testsPassed / testsTotal) * 70;
  const timeFactor = Math.max(0, 1 - elapsedMs / timeLimitMs) * 30;
  return accuracy + timeFactor;
}

const CodingDuel: React.FC<CodingDuelProps> = ({ isOpen, onClose }) => {

  const [state, setState] = useState<DuelState>('SELECTING');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [code, setCode] = useState('');
  const [countdown, setCountdown] = useState(3);
  const [elapsed, setElapsed] = useState(0); // seconds
  const [startTime, setStartTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const { results, isRunning, runTests, clearResults } = useCodeExecution();
  const { addEntry, getEntriesForChallenge } = useLeaderboard();
  const reduce = useReducedMotion();

  // A real modal: focus moves in on open and goes back where it was on close, Tab cycles inside,
  // Escape closes. (The editor keeps Tab for indenting: it marks that keypress as handled.)
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || e.defaultPrevented) return;
      const stops = Array.from(
        dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
      if (!stops.length) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // focus that lands behind the duel (a script, a shortcut) comes back to it
    const onFocusIn = (e: FocusEvent) => {
      if (!dialog.contains(e.target as Node)) dialog.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
      back?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const testsPassed = results.filter((r) => r.passed).length;
  const elapsedMs = elapsed * 1000;

  // Reset when closing
  useEffect(() => {
    if (!isOpen) {
      setState('SELECTING');
      setChallenge(null);
      setCode('');
      setCountdown(3);
      setElapsed(0);
      clearResults();
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [isOpen, clearResults]);

  // Countdown: 3, 2, 1 on wood, then a bright "go"
  useEffect(() => {
    if (state !== 'COUNTDOWN') return;
    sound.play(countdown > 0 ? 'countdown' : 'go');
    if (countdown <= 0) {
      setState('PLAYING');
      setStartTime(Date.now());
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [state, countdown]);

  // The verdict, once per finished round: all tests green or not
  const scored = useRef(false);
  useEffect(() => {
    if (state !== 'FINISHED') {
      scored.current = false;
      return;
    }
    if (scored.current || !results.length) return;
    scored.current = true;
    sound.play(testsPassed === results.length ? 'win' : 'lose');
  }, [state, results, testsPassed]);

  // Game timer
  useEffect(() => {
    if (state !== 'PLAYING' || !challenge) return;
    timerRef.current = setInterval(() => {
      const secs = Math.floor((Date.now() - startTime) / 1000);
      setElapsed(secs);
      if (secs >= challenge.timeLimit) {
        setState('FINISHED');
        // Auto-run tests on timeout
        runTests(code, challenge.functionName, challenge.testCases);
      }
    }, 250);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state, challenge, startTime, code, runTests]);

  const handleSelectChallenge = useCallback((c: Challenge) => {
    setChallenge(c);
    setCode(c.starterCode);
    setCountdown(3);
    setElapsed(0);
    clearResults();
    setState('COUNTDOWN');
  }, [clearResults]);

  const handleSubmit = useCallback(() => {
    if (!challenge) return;
    runTests(code, challenge.functionName, challenge.testCases);
    setState('FINISHED');
    if (timerRef.current) clearInterval(timerRef.current);
  }, [challenge, code, runTests]);

  const handleSubmitScore = useCallback(
    (alias: string) => {
      if (!challenge) return;
      const score = computeScore(
        testsPassed,
        challenge.testCases.length,
        elapsedMs,
        challenge.timeLimit * 1000
      );
      addEntry({
        alias,
        challengeId: challenge.id,
        score,
        timeMs: elapsedMs,
        testsPassed,
        testsTotal: challenge.testCases.length,
        createdAt: new Date().toISOString(),
      });
    },
    [challenge, testsPassed, elapsedMs, addEntry]
  );

  const handlePlayAgain = useCallback(() => {
    setState('SELECTING');
    setChallenge(null);
    setCode('');
    clearResults();
  }, [clearResults]);

  const score = challenge
    ? computeScore(testsPassed, challenge.testCases.length, elapsedMs, challenge.timeLimit * 1000)
    : 0;

  const still = reduce ? STILL : {};

  // The card is opaque from its first frame and goes at once; only the dim fades (overlayMotion.ts).
  return (
    <AnimatePresence>
      {isOpen && (
        <React.Fragment key="duel">
          {/* The dim: absolute over the whole document (Layout's root), never a fixed layer at the
              screen's edges, which Safari 26 would paint its toolbars with. A click on it closes the duel. */}
          <motion.div
            {...MODAL_MOTION.backdrop}
            {...still}
            className="absolute inset-x-0 top-0 -bottom-px z-[100] bg-black/60 will-change-[opacity]"
            style={{ touchAction: 'none' }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Centres the card 16px clear of every edge; taps around the card fall through to the dim */}
          <div className="pointer-events-none fixed inset-4 z-[100] flex items-center justify-center" data-zen-modal>
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="duel-title"
              tabIndex={-1}
              {...MODAL_MOTION.panel}
              {...still}
              className={`pointer-events-auto relative w-full max-w-4xl max-h-[min(90svh,100%)] rounded-2xl border shadow-2xl flex flex-col overflow-hidden bg-card border-border outline-none will-change-transform ${
                state === 'PLAYING' ? 'h-[min(90svh,100%)]' : ''
              }`}
            >
              {/* Header */}
              <div className={`flex items-center justify-between px-5 py-4 border-b flex-shrink-0 border-gray-200`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                    <Swords className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 id="duel-title" className="text-lg font-bold text-foreground">Coding Duel</h2>
                    {challenge && state !== 'SELECTING' && (
                      <p className="text-xs text-muted-foreground">{challenge.title}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
                {state === 'SELECTING' && (
                  <div className="p-4">
                    <p className="text-sm text-muted-foreground mb-4 text-center">
                      Choose a challenge and race against a pre-recorded solution!
                    </p>
                    <ChallengeSelector onSelect={handleSelectChallenge} />
                  </div>
                )}

                {state === 'COUNTDOWN' && (
                  <div className="flex-1 flex items-center justify-center">
                    <motion.div
                      key={countdown}
                      initial={{ scale: 2, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      className="text-7xl font-bold text-primary"
                    >
                      {countdown > 0 ? countdown : 'GO!'}
                    </motion.div>
                  </div>
                )}

                {state === 'PLAYING' && challenge && (
                  <>
                    <TimerBar
                      elapsed={elapsed}
                      timeLimit={challenge.timeLimit}
                      testsPassed={testsPassed}
                      testsTotal={challenge.testCases.length}
                    />
                    <div className="flex-1 flex flex-col px-4 pb-2">
                      <p className="text-xs text-muted-foreground mb-2">{challenge.description}</p>
                      {/* a flex column, so the arena's flex-1 fills it (as a plain block it shrank to its text) */}
                      <div className="flex-1 flex flex-col min-h-[300px]">
                        <DuelArena
                          keystrokes={challenge.keystrokes}
                          isPlaying={true}
                          code={code}
                          onCodeChange={setCode}
                        />
                      </div>
                    </div>
                    <TestRunner results={results} totalTests={challenge.testCases.length} />
                    <div className="flex justify-end px-4 py-3 border-t border-primary/10">
                      <button
                        onClick={handleSubmit}
                        className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                      >
                        Run & Submit
                      </button>
                    </div>
                  </>
                )}

                {state === 'FINISHED' && challenge && isRunning && (
                  <p className="p-8 text-center text-sm text-muted-foreground" role="status">
                    Running the tests…
                  </p>
                )}

                {state === 'FINISHED' && challenge && !isRunning && (
                  <div className="p-4 space-y-6">
                    <DuelResults
                      challenge={challenge}
                      results={results}
                      elapsedMs={elapsedMs}
                      score={score}
                      onSubmitScore={handleSubmitScore}
                      onPlayAgain={handlePlayAgain}
                    />
                    {/* what went wrong (a wrong answer, an error, a loop cut off at the time limit) */}
                    {testsPassed < results.length && <TestRunner results={results} totalTests={challenge.testCases.length} />}
                    <div className="border-t border-primary/10 pt-4">
                      <button
                        onClick={() => setState('LEADERBOARD')}
                        className="text-sm text-primary hover:text-primary/80 transition-colors"
                      >
                        View Leaderboard
                      </button>
                    </div>
                  </div>
                )}

                {state === 'LEADERBOARD' && challenge && (
                  <div className="p-4 space-y-4">
                    <Leaderboard
                      entries={getEntriesForChallenge(challenge.id)}
                      challengeTitle={challenge.title}
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => setState('FINISHED')}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Back to Results
                      </button>
                      <button
                        onClick={handlePlayAgain}
                        className="text-sm text-primary hover:text-primary/80 transition-colors"
                      >
                        Play Again
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
};

export default CodingDuel;
