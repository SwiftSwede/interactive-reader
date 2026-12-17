"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { examNoFill } from "@/components/exam/no-fill";
import Link from "next/link";
import { Check, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import LessonHeader from "@/components/lesson/LessonHeader";
import AskTeacherButton from "@/components/ask/AskTeacherButton";
import ActionButton from "@/components/ActionButton";
import { SeekBar } from "@/components/StickyNowPlaying";
import { completeIploAttempt } from "@/app/lesson/[slug]/iplo-actions";
import { answersMatch } from "@/lib/drills";
import {
  IPLO_BACK_SECONDS,
  IPLO_FEEDBACK_HOLD_MS,
  calendarDateKey,
  clampSeek,
  confirmationAfter,
  englishOnScreen,
  karaokePieces,
  lessonVocabulary,
  promptAnswerAt,
  promptInputAt,
  promptQuestionText,
  promptRefs,
  resolveTimeZone,
  savedProgressIsStale,
  subtitleAt,
  type IploEnglish,
  type IploScript,
  type IploSegment,
  type KaraokePiece,
} from "@/lib/iplo";
import type { CourseLevel } from "@/types";
import type { AudioCourseExit } from "@/lib/library-access";
import type { LessonViewToggle } from "@/lib/student-preview";

type StoredAnswer = { given: string; correct: boolean };

type Feedback = {
  index: number;
  correct: boolean;
  model: string;
  until: number;
  audioEnd: number;
  /** Hard deadline: the next segment's start. The answer block can never
   * render on top of the following line's caption (Kyle QA 2026-11-27 9:15). */
  handoffAt: number;
  withLine: boolean;
  spokenSegment: IploEnglish | null;
};

/** After the feedback block clears, the answered echo must NOT come back via
 * englishOnScreen's gap hold - the student answer and the system answer
 * (echo text + Era) have to disappear at the exact same time
 * (Kyle QA 2026-11-27). Suppressed until the next segment takes over. */
type ClearedEcho = { segment: IploEnglish; until: number };

function segmentAt(segments: IploSegment[], time: number): IploSegment | null {
  let current: IploSegment | null = null;
  for (const segment of segments) {
    if (segment.start <= time + 0.02) current = segment;
    else break;
  }
  if (!current) return null;
  const next = segments[segments.indexOf(current) + 1];
  if (next && time >= next.start) return next;
  return current;
}

function storageKey(storyId: string, day: string) {
  return `iplo:${storyId}:${day}`;
}

type SavedProgress = {
  time?: number;
  answers?: Record<number, StoredAnswer>;
  skipped?: number[];
  seedVersion?: string;
};

function readSavedProgress(raw: string | null, scriptVersion: string | undefined): SavedProgress | "stale" | null {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as SavedProgress;
    if (savedProgressIsStale(saved.seedVersion, scriptVersion)) return "stale";
    return saved;
  } catch {
    return "stale";
  }
}

export default function AudioCoursePlayer({
  storyId,
  title,
  level,
  script,
  completedOnce,
  dayMarks,
  closingLine,
  writes,
  isTeacher,
  previewLevel,
  viewToggle,
  courseHref = null,
  exit = null,
}: {
  storyId: string;
  title: string;
  level: string;
  script: IploScript;
  completedOnce: boolean;
  dayMarks: string[];
  closingLine: boolean;
  writes: boolean;
  isTeacher: boolean;
  previewLevel: CourseLevel | null;
  viewToggle: LessonViewToggle | null;
  courseHref?: string | null;
  exit?: AudioCourseExit | null;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const answerRef = useRef<HTMLInputElement>(null);
  const answerFieldName = useId();
  const heldRef = useRef<Set<number>>(new Set());
  const skippedRef = useRef<Set<number>>(new Set());
  const answersRef = useRef<Record<number, StoredAnswer>>({});
  const finishing = useRef(false);
  const pendingSeekRef = useRef<number | null>(null);
  const endedRef = useRef(false);

  // Seeking an audio element before its metadata arrives (readyState 0) can
  // wedge it permanently: paused=false, currentTime frozen, no fetch, no error.
  // Always defer the seek until loadedmetadata when data has not arrived.
  function applySeek(audio: HTMLAudioElement, time: number) {
    if (audio.readyState >= 1) {
      audio.currentTime = time;
      return;
    }
    const apply = () => {
      audio.removeEventListener("loadedmetadata", apply);
      audio.currentTime = time;
    };
    audio.addEventListener("loadedmetadata", apply, { once: true });
  }

  const zone = useMemo(
    () => resolveTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone),
    []
  );
  const today = useMemo(() => calendarDateKey(zone, new Date()), [zone]);
  const prompts = useMemo(() => promptRefs(script), [script]);
  const vocabulary = useMemo(() => lessonVocabulary(script), [script]);

  const [blocked, setBlocked] = useState(() => {
    if (!writes) return false;
    return dayMarks.some(
      (mark) => calendarDateKey(zone, new Date(mark)) === today
    );
  });
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(script.durationSeconds);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [draft, setDraft] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const clearedEchoRef = useRef<ClearedEcho | null>(null);
  const [answers, setAnswers] = useState<Record<number, StoredAnswer>>({});
  const [done, setDone] = useState(false);

  // onTimeUpdate fires only ~4x/second, so text driven by `time` (prompt
  // cards, captions, karaoke) could lag up to ~0.5s behind the audio
  // (Kyle QA 2026-10-31, day 5 4:23: prompt text ~0.5s late). While playing,
  // drive the clock from requestAnimationFrame instead.
  // The pause check MUST run in the same tick, BEFORE setTime: the card's
  // window closes when time crosses pauseAt, but pauseFor (which sets
  // activeIndex and keeps the card up) fired from the slow onTimeUpdate
  // clock - the skew left the card gone for a frame or two at every prompt
  // pause (Kyle QA 2026-10-31: "appears, disappears and reappears").
  const considerPauseRef = useRef(considerPause);
  considerPauseRef.current = considerPause;
  // Kyle QA 2026-11-27 (day 7 5:43 / 12:57): the feedback clear rode the ~4Hz
  // onTimeUpdate clock, so it could land up to 250ms LATE - at spots where the
  // following explanation caption starts immediately (first word at the
  // segment start) the answer block briefly bled under the explanation text.
  // The clear must be frame-accurate like everything else: run it in the rAF
  // tick too.
  const feedbackRef = useRef<Feedback | null>(null);
  feedbackRef.current = feedback;
  const clearFeedbackRef = useRef(clearFeedback);
  clearFeedbackRef.current = clearFeedback;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = -1;
    const tick = () => {
      const audio = audioRef.current;
      if (audio) {
        const now = audio.currentTime;
        const current = feedbackRef.current;
        if (
          current &&
          (now >= current.audioEnd - 0.05 || now >= current.handoffAt - 0.05)
        ) {
          clearFeedbackRef.current(current);
        }
        considerPauseRef.current(now);
        // Update every frame: the old 0.05s gate let the karaoke highlight
        // trail the audio by up to 50ms every frame (Kyle QA: audio ahead of
        // the highlight).
        if (now !== last) {
          last = now;
          setTime(now);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const [doneLine, setDoneLine] = useState(closingLine);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    if (!writes || blocked) return;
    try {
      const key = storageKey(storyId, today);
      const raw = sessionStorage.getItem(key);
      const saved = readSavedProgress(raw, script.seedVersion);
      if (saved === "stale") {
        sessionStorage.removeItem(key);
        return;
      }
      if (!saved) return;
      if (saved.answers) {
        setAnswers(saved.answers);
        answersRef.current = saved.answers;
      }
      if (saved.skipped) skippedRef.current = new Set(saved.skipped);
      if (typeof saved.time === "number") {
        // NEVER seek on load: seeking an audio element before its data arrives
        // can leave it frozen (paused=false, readyState 0, no fetch) and the
        // student hears silence while the UI says playing. Apply the saved
        // position when the user presses play instead.
        pendingSeekRef.current = saved.time;
        setTime(saved.time);
      }
    } catch {
      sessionStorage.removeItem(storageKey(storyId, today));
    }
  }, [blocked, script.seedVersion, storyId, today, writes]);

  useEffect(() => {
    if (feedback || !endedRef.current) return;
    void finish();
  }, [feedback]);

  useEffect(() => {
    if (!feedback) return;
    const wait = Math.max(0, feedback.until - Date.now());
    const id = window.setTimeout(() => {
      const audio = audioRef.current;
      const audioDone =
        !audio || audio.ended || audio.currentTime >= feedback.audioEnd - 0.05;
      if (audioDone) clearFeedback(feedback);
    }, wait);
    return () => window.clearTimeout(id);
  }, [feedback]);

  useEffect(() => {
    if (blocked || done) {
      document.body.classList.remove("sticky-audio-active");
      return;
    }
    document.body.classList.add("sticky-audio-active");
    return () => document.body.classList.remove("sticky-audio-active");
  }, [blocked, done]);

  function persist(nextAnswers: Record<number, StoredAnswer>, nextTime: number) {
    if (!writes) return;
    sessionStorage.setItem(
      storageKey(storyId, today),
      JSON.stringify({
        time: nextTime,
        answers: nextAnswers,
        skipped: [...skippedRef.current],
        ...(script.seedVersion ? { seedVersion: script.seedVersion } : {}),
      })
    );
  }

  /** Clear the answer block and suppress the answered echo until the next
   * segment takes over, so the student answer and the system answer (echo
   * text + Era line) all vanish at the exact same moment (Kyle QA
   * 2026-11-27: the echo karaoke used to reappear via englishOnScreen's
   * gap hold and outlive the answer). */
  function clearFeedback(current: Feedback) {
    if (current.spokenSegment) {
      clearedEchoRef.current = {
        segment: current.spokenSegment,
        until: current.handoffAt,
      };
    }
    setFeedback(null);
  }

  function pauseFor(index: number) {
    const audio = audioRef.current;
    const ref = prompts.find((item) => item.index === index);
    if (!audio || !ref) return;
    // Never seek forward to the pause. A jump lands in the gap and cuts off
    // the question the student is still hearing.
    if (audio.currentTime + 0.08 < promptAnswerAt(ref.prompt)) {
      return;
    }
    audio.pause();
    heldRef.current.add(index);
    setActiveIndex(index);
    setTime(audio.currentTime);
    setPlaying(false);
  }

  function resumeAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    // apply a saved-position seek only once data exists (play gesture), never
    // at load time - a load-time seek can wedge the element with no data
    if (pendingSeekRef.current != null) {
      applySeek(audio, pendingSeekRef.current);
      pendingSeekRef.current = null;
    }
    void audio.play();
  }

  function considerPause(now: number) {
    if (feedback || done) return;
    const audio = audioRef.current;
    if (!audio || audio.paused) return;
    for (const ref of prompts) {
      if (skippedRef.current.has(ref.index)) continue;
      if (heldRef.current.has(ref.index)) continue;
      if (answersRef.current[ref.index]) continue;
      const at = promptAnswerAt(ref.prompt);
      if (now + 0.05 < at) continue;
      // A session restore can land PAST a prompt's pause with heldRef empty
      // (heldRef is in-memory, answers persist). Firing pauseFor there cuts
      // audio mid-word and pops a stale question screen (Kyle QA 2026-10-19:
      // "Do you speak En-" chopped at 1:35). Only a fresh pass over the pause
      // point counts; anything well past it is held silently, and a backward
      // seek re-arms it via onSeek's heldRef cleanup.
      if (now - at > 0.5) {
        heldRef.current.add(ref.index);
        continue;
      }
      pauseFor(ref.index);
      return;
    }
  }

  function waitingForAnswer() {
    return activeIndex != null && !answersRef.current[activeIndex];
  }

  function onSeek(target: number) {
    const audio = audioRef.current;
    if (!audio || feedback) return;
    // A seek (any direction) invalidates the echo suppression window - a
    // backward seek back into the answered echo must show its karaoke again.
    clearedEchoRef.current = null;
    const current = audio.currentTime;
    if (waitingForAnswer() && target > current + 0.05) return;
    // Teacher auditing their own course seeks freely (no wall, passed prompts
    // marked skipped in-memory so they don't trigger pauses); students keep the
    // wall on first runs and the free seek on replays.
    const freeSeek = completedOnce || isTeacher;
    const next = clampSeek({
      target,
      current,
      completedOnce: freeSeek,
      prompts: prompts.map((ref) => ({
        pauseAt: promptAnswerAt(ref.prompt),
        answered: Boolean(answersRef.current[ref.index]),
      })),
    });
    if (freeSeek && next > current + 0.05) {
      for (const ref of prompts) {
        if (
          promptAnswerAt(ref.prompt) > current + 0.05 &&
          promptAnswerAt(ref.prompt) <= next + 0.02 &&
          !answersRef.current[ref.index]
        ) {
          skippedRef.current.add(ref.index);
        }
      }
    }
    if (next < current - 0.05) {
      for (const ref of prompts) {
        if (promptAnswerAt(ref.prompt) >= next - 0.05) {
          skippedRef.current.delete(ref.index);
          heldRef.current.delete(ref.index);
        }
      }
      setActiveIndex(null);
    }
    applySeek(audio, next);
    setTime(next);
    persist(answersRef.current, next);
  }

  function submit(given: string) {
    if (activeIndex == null) return;
    const ref = prompts.find((item) => item.index === activeIndex);
    const audio = audioRef.current;
    if (!ref || !audio) return;
    if (answersRef.current[ref.index]) return;
    const text = given.trim();
    if (!text) return;
    const correct = answersMatch(ref.prompt.expected, text);
    const next = {
      ...answersRef.current,
      [ref.index]: { given: text, correct },
    };
    answersRef.current = next;
    setAnswers(next);
    const spoken = confirmationAfter(script.segments, ref.index);
    // The feedback hold must never ride over the NEXT prompt's pause: when a
    // prompt lacks its own replay, confirmationAfter grabs the next prompt's
    // replay, and feedback (which suppresses considerPause) then swallowed the
    // next pause - the model answered before the student could write (Kyle QA
    // 2026-10-15, 19:50). Cap the hold at the next prompt's start.
    // Kyle QA 2026-10-18: praise words ("Excelente", "Buen trabajo") narrate
    // between the replay and the next prompt and never got a screen moment
    // because feedback owned the display the whole time. Ratified: end the
    // feedback hold as soon as the next audio begins - the cap is now the
    // start of the next segment of ANY kind, and the praise shows as its
    // normal Spanish caption while it plays.
    const promptSeg = script.segments.find(
      (item) => item.t === "prompt" && item.start === ref.prompt.start
    );
    const afterSpoken = script.segments[
      Math.max(
        script.segments.indexOf(promptSeg ?? script.segments[0]),
        script.segments.findIndex((item) => item === spoken)
      ) + 1
    ];
    const nextPrompt = prompts.find((item) => item.index > ref.index);
    // The echo card stays on screen until the next segment starts (segmentAt
    // keeps returning the english segment through the silence gap), so the
    // feedback bar must live the SAME span - clearing at spoken.end (the true
    // voice end after the probe retime) made the bar vanish while the karaoke
    // text remained 1-2s (Kyle QA: bar gone, highlighting still on screen).
    const audioEnd = Math.min(
      spoken
        ? afterSpoken
          ? afterSpoken.start
          : spoken.end + 0.5
        : ref.prompt.end,
      nextPrompt ? nextPrompt.prompt.start : Infinity,
      afterSpoken ? afterSpoken.start : Infinity
    );
    // Kyle QA 2026-11-27 (round 4): the answer block (student answer + Era +
    // echo karaoke) lives until the FOLLOWING AUDIO BEGINS (afterSpoken.start)
    // - clearing it with the echo's voice left the screen blank for the
    // silence gap, which Kyle read as awkward. Clearing at the handoff keeps
    // the screen full and all three elements still vanish at the same instant.
    setFeedback({
      index: ref.index,
      correct,
      model: ref.prompt.expected[0] ?? "",
      until: Date.now() + IPLO_FEEDBACK_HOLD_MS,
      audioEnd,
      handoffAt: afterSpoken
        ? afterSpoken.start
        : spoken
          ? spoken.end + 0.5
          : ref.prompt.end,
      withLine: Boolean(spoken),
      spokenSegment: spoken,
    });
    setActiveIndex(null);
    // Skip the recording's natural silence between the prompt and the echo
    // replay: from the student's chair that dead air sat INSIDE the answer
    // flow (they have already spoken by pauseAt), reading as a frozen 1-2s
    // after submitting (Kyle QA). Seeking forward keeps every later segment
    // time valid - only silence is skipped.
    if (spoken && audio.currentTime < spoken.start - 0.2) {
      applySeek(audio, Math.max(spoken.start - 0.2, audio.currentTime));
    }
    persist(next, spoken ? Math.max(audio.currentTime, spoken.start - 0.2) : audio.currentTime);
    void audio.play();
  }

  function continueKnown() {
    const audio = audioRef.current;
    if (!audio || activeIndex == null) return;
    const spoken = confirmationAfter(script.segments, activeIndex);
    setActiveIndex(null);
    if (spoken && audio.currentTime < spoken.start - 0.2) {
      applySeek(audio, Math.max(spoken.start - 0.2, audio.currentTime));
    }
    void audio.play();
  }

  async function finish() {
    if (finishing.current || done) return;
    finishing.current = true;
    if (!writes) {
      setDone(true);
      setDoneLine(closingLine);
      return;
    }
    const result = await completeIploAttempt({
      storyId,
      timeZone: zone,
      answers: prompts.map((ref) => ({
        index: ref.index,
        given: answersRef.current[ref.index]?.given ?? "",
        skipped: skippedRef.current.has(ref.index),
      })),
    });
    if (!result.ok && result.blocked) {
      setBlocked(true);
      finishing.current = false;
      return;
    }
    if (!result.ok) {
      setSaveError(result.error);
      finishing.current = false;
      return;
    }
    sessionStorage.removeItem(storageKey(storyId, today));
    setDoneLine(result.closingLine);
    setDone(true);
  }

  const segment = segmentAt(script.segments, time);
  // "Otra vez" is a caption while those words play. The question and the input
  // open when the question starts. The audio keeps going and pauses at pauseAt.
  const writing =
    prompts.find((ref) => {
      if (feedback || done || skippedRef.current.has(ref.index) || answers[ref.index]) return false;
      if (activeIndex === ref.index) return true;
      const openAt = promptInputAt(ref.prompt);
      return time + 0.05 >= openAt && time + 0.02 < ref.prompt.pauseAt;
    }) ?? null;
  // Kyle QA 2026-11-27 (day 7 1:55): the separate "Otra vez" lead caption is
  // GONE - Kyle read it as floating above the question, "not part of the other
  // sentence", vanishing at a weird time. promptQuestionText now KEEPS the
  // lead, so the card shows the full sentence and no caption slot is needed.
  const screenLine = writing ? null : englishOnScreen(script.segments, time);
  const caption = screenLine?.kind === "narration" ? subtitleAt(screenLine.segment, time) : null;
  // The answered echo must not outlive the answer block: englishOnScreen's
  // gap hold used to re-render it after the feedback cleared (Kyle QA
  // 2026-11-27: "the student answer disappears much sooner than the system
  // answer"). Suppress it until the next segment takes over.
  const clearedEcho = clearedEchoRef.current;
  const englishSuppressed =
    screenLine?.kind === "english" &&
    clearedEcho != null &&
    screenLine.segment === clearedEcho.segment &&
    time < clearedEcho.until;
  const activePrompt = writing;
  const known = activePrompt ? answers[activePrompt.index] : undefined;
  const showInput = Boolean(activePrompt) && !feedback && !done;

  useEffect(() => {
    setDraft("");
  }, [activePrompt?.index]);

  useEffect(() => {
    if (!showInput || known) return;
    answerRef.current?.focus({ preventScroll: true });
  }, [showInput, known, activePrompt?.index]);

  const chip =
    done || feedback || (segment?.t === "english" && !showInput)
      ? null
      : showInput
        ? "Traduce"
        : "Escucha";
  const showAsk = writes && !isTeacher && previewLevel == null;

  return (
    <div className="min-h-dvh bg-paper">
      <div
        className="story-page-header sticky top-0 z-20 border-b border-paper-line backdrop-blur-sm"
        data-lesson-sticky
      >
        <LessonHeader
          typeLabel="Audio"
          title={title}
          level={level}
          isTeacher={isTeacher}
          previewLevel={previewLevel}
          viewToggle={viewToggle}
          courseHref={courseHref}
        />
      </div>
      <main className="mx-auto flex w-full max-w-[672px] flex-col px-4 pb-8">
        {blocked ? (
          <p className="px-2 pt-16 text-center text-body-md text-text-secondary">
            Ya practicaste esta lección hoy. Vuelve mañana.
          </p>
        ) : done ? (
          <div className="px-2 pt-16 text-center">
            <p className="font-headline text-headline-lg text-text-primary">
              {doneLine
                ? "Listo. Ya puedes seguir con English for Latinos 1."
                : "Listo."}
            </p>
            {exit ? (
              <Link
                href={exit.href}
                className="mt-8 inline-flex min-h-12 items-center justify-center rounded-card bg-accent px-4 text-label-md text-white hover:bg-accent-hover active:bg-accent-hover"
              >
                {exit.label}
              </Link>
            ) : null}
            {vocabulary.length > 0 ? (
              <div className="mt-10">
                <h2 className="font-headline text-headline-md text-text-primary">Palabras de hoy</h2>
                <p className="mt-2 text-body-main text-text-muted">
                  Escuchaste y usaste estas palabras hoy.
                </p>
                <ul className="mt-6 flex flex-wrap justify-center gap-2">
                  {vocabulary.map((word) => (
                    <li
                      key={word}
                      lang="en"
                      className="rounded-card bg-surface px-3 py-1 text-label-sm text-text-secondary"
                    >
                      {word}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div className="flex h-8 items-center justify-center">
              {chip ? (
                <span className="rounded-card bg-surface px-3 py-1 text-label-sm text-text-secondary">
                  {chip}
                </span>
              ) : null}
            </div>
            <div className="flex min-h-[40dvh] flex-col items-center pt-[20dvh]">
              {audioError ? (
                <div className="text-center">
                  <p className="text-body-md text-text-secondary">
                    No pude cargar el audio. Intenta de nuevo.
                  </p>
                  <button
                    type="button"
                    className="mt-4 min-h-12 rounded-card bg-accent px-4 text-label-md text-white"
                    onClick={() => {
                      setAudioError(false);
                      audioRef.current?.load();
                    }}
                  >
                    Reintentar
                  </button>
                </div>
              ) : showInput && activePrompt ? (
                <div className="mx-auto w-full max-w-md">
                  <p className="text-center font-story text-story-body text-text-primary" lang="es">
                    {promptQuestionText(activePrompt.prompt.spanish)}
                  </p>
                  {known ? (
                    <div className="mt-6">
                      <AnswerField
                        value={known.given}
                        tone={known.correct ? "correct" : "wrong"}
                      />
                      <div className="mt-4">
                        <ResultLine correct={known.correct} model={activePrompt.prompt.expected[0] ?? ""} />
                      </div>
                      <div className="mt-6 flex justify-end">
                        <ActionButton className="min-h-12 px-5" onClick={continueKnown}>
                          Seguir
                        </ActionButton>
                      </div>
                    </div>
                  ) : (
                    <form
                      className="mt-6 text-left"
                      onSubmit={(event) => {
                        event.preventDefault();
                        submit(draft);
                      }}
                    >
                      <label htmlFor="iplo-answer" className="text-label-sm text-text-secondary">
                        En inglés
                      </label>
                      <input
                        {...examNoFill(answerFieldName)}
                        ref={answerRef}
                        id="iplo-answer"
                        value={draft}
                        autoFocus
                        onChange={(event) => setDraft(event.target.value)}
                        className={answerFieldClass("idle")}
                      />
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          className="min-h-11 px-2 text-label-sm text-text-muted"
                          onClick={() => submit("No sé")}
                        >
                          No sé
                        </button>
                        <ActionButton
                          type="submit"
                          className="min-h-12 px-5"
                          disabled={!draft.trim()}
                        >
                          Enviar
                        </ActionButton>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-6">
                  {caption ? (
                    <p className="max-w-[18rem] text-center text-body-main text-text-primary" lang="es">
                      {caption}
                    </p>
                  ) : screenLine?.kind === "english" && !englishSuppressed ? (
                    <KaraokeLine
                      pieces={karaokePieces(screenLine.segment.text, screenLine.segment.words, time)}
                      lang="en"
                      className="max-w-[22rem] text-center font-headline text-headline-lg text-text-primary"
                    />
                  ) : feedback?.spokenSegment ? (
                    // The bar shows from submit, but the echo audio only starts
                    // after the post-answer silence - with the echo card gated on
                    // segmentAt, the bar sat alone for that gap (Kyle QA: bar and
                    // echo text must appear together). Render the upcoming echo
                    // dimmed (karaokePieces keeps it unlit until its words start).
                    <KaraokeLine
                      pieces={karaokePieces(feedback.spokenSegment.text, feedback.spokenSegment.words, time)}
                      lang="en"
                      className="max-w-[22rem] text-center font-headline text-headline-lg text-text-primary opacity-60"
                    />
                  ) : null}
                  {feedback ? (
                    <div className="w-full max-w-md">
                      <AnswerField
                        value={answers[feedback.index]?.given ?? ""}
                        tone={feedback.correct ? "correct" : "wrong"}
                      />
                      <div className="mt-4">
                        <ResultLine correct={feedback.correct} model={feedback.model} />
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
              {saveError ? (
                <div className="mt-6 text-center">
                  <p className="text-body-md text-text-secondary">{saveError}</p>
                  <button
                    type="button"
                    className="mt-4 min-h-12 rounded-card bg-accent px-4 text-label-md text-white"
                    onClick={() => {
                      finishing.current = false;
                      void finish();
                    }}
                  >
                    Reintentar
                  </button>
                </div>
              ) : null}
            </div>
          </>
        )}
      </main>

      {showAsk ? (
        <AskTeacherButton
          layout="quiet-bar"
          surface="leccion"
          storyId={storyId}
        />
      ) : null}

      {!blocked && !done ? (
        <div className="sticky-audio-player" role="region" aria-label={playing ? "Reproduciendo" : "Audio pausado"}>
          <div className="sticky-audio-player-bar">
            <SeekBar currentTime={time} duration={duration} onSeek={onSeek} compact />
            <div className="sticky-audio-player-controls">
              <div className="sticky-audio-player-controls-slot" aria-hidden="true" />
              <div className="sticky-audio-player-transport">
                <button
                  type="button"
                  className="audio-skip-btn"
                  onClick={() =>
                    onSeek(Math.max(0, (audioRef.current?.currentTime ?? time) - IPLO_BACK_SECONDS))
                  }
                  aria-label="Retroceder 15 segundos"
                  disabled={Boolean(feedback)}
                >
                  <SkipBack size={16} aria-hidden="true" />
                  <span className="text-label-sm">15s</span>
                </button>
                <button
                  type="button"
                  className="sticky-audio-player-toggle disabled:opacity-40"
                  aria-label={playing ? "Pausar" : "Reproducir"}
                  disabled={waitingForAnswer() || Boolean(feedback)}
                  onClick={() => {
                    const audio = audioRef.current;
                    if (!audio || feedback || waitingForAnswer()) return;
                    if (audio.paused) resumeAudio();
                    else audio.pause();
                  }}
                >
                  {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  className="audio-skip-btn"
                  onClick={() =>
                    onSeek((audioRef.current?.currentTime ?? time) + IPLO_BACK_SECONDS)
                  }
                  aria-label="Adelantar 15 segundos"
                  disabled={Boolean(feedback) || waitingForAnswer()}
                >
                  <span className="text-label-sm">15s</span>
                  <SkipForward size={16} aria-hidden="true" />
                </button>
              </div>
              <div className="sticky-audio-player-controls-slot" aria-hidden="true" />
            </div>
          </div>
        </div>
      ) : null}

      <audio
        ref={audioRef}
        src={script.seedVersion ? `${script.audioUrl}?v=${encodeURIComponent(script.seedVersion)}` : script.audioUrl}
        preload="auto"
        className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
        onLoadedMetadata={(event) => {
          const node = event.currentTarget;
          setDuration(node.duration || script.durationSeconds);
          if (writes) {
            try {
              const key = storageKey(storyId, today);
              const saved = readSavedProgress(sessionStorage.getItem(key), script.seedVersion);
              if (saved === "stale") {
                sessionStorage.removeItem(key);
                pendingSeekRef.current = null;
                return;
              }
              if (saved && typeof saved.time === "number" && saved.time > 0) {
                pendingSeekRef.current = saved.time;
                setTime(saved.time);
              }
            } catch {
              sessionStorage.removeItem(storageKey(storyId, today));
            }
          }
        }}
        onPlay={(event) => {
          if (waitingForAnswer()) {
            event.currentTarget.pause();
            return;
          }
          endedRef.current = false;
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onSeeked={(event) => {
          setTime(event.currentTarget.currentTime);
        }}
        onTimeUpdate={(event) => {
          const now = event.currentTarget.currentTime;
          setTime(now);
          if (feedback) {
            // Kyle QA 2026-11-27 (day 7 9:15): while the audio is MOVING the
            // audio clock is the only authority. Waiting out the 2.5s wall
            // hold let the answer block linger under the following line's
            // caption. The wall hold still protects a PAUSED student via the
            // timeout effect; handoffAt is the hard cap so the block can
            // never ride over the next segment.
            if (now >= feedback.audioEnd - 0.05 || now >= feedback.handoffAt - 0.05) {
              clearFeedback(feedback);
            }
            return;
          }
          considerPause(now);
        }}
        onEnded={() => {
          setPlaying(false);
          endedRef.current = true;
          if (feedback || activeIndex != null) return;
          void finish();
        }}
      />
    </div>
  );
}

function KaraokeLine({
  pieces,
  lang,
  className,
}: {
  pieces: KaraokePiece[];
  lang: "en" | "es";
  className: string;
}) {
  return (
    <p className={className} lang={lang}>
      {pieces.map((piece, index) => (
        <span
          key={`${index}-${piece.piece}`}
          className={
            piece.active
              ? "rounded-sm bg-accent-soft text-text-primary transition-[background-color,color] duration-200 motion-reduce:transition-none"
              : undefined
          }
        >
          {piece.piece}
        </span>
      ))}
    </p>
  );
}

function answerFieldClass(tone: "idle" | "correct" | "wrong"): string {
  const shared =
    "mt-2 h-12 w-full rounded-card px-3 text-center text-body-md text-text-primary outline-none";
  if (tone === "correct") {
    return `${shared} border-2 border-success bg-success-bg`;
  }
  if (tone === "wrong") {
    return `${shared} border-2 border-error bg-error-bg`;
  }
  return `${shared} border border-paper-line bg-surface focus:border-2 focus:border-accent`;
}

function AnswerField({
  value,
  tone,
}: {
  value: string;
  tone: "correct" | "wrong";
}) {
  return (
    <input
      readOnly
      value={value}
      lang="en"
      aria-label={tone === "correct" ? "Respuesta correcta" : "Respuesta incorrecta"}
      className={answerFieldClass(tone)}
    />
  );
}

function ResultLine({ correct, model }: { correct: boolean; model: string }) {
  if (correct) {
    return (
      <p className="flex items-center justify-center gap-2 text-body-md text-success" aria-live="polite">
        <Check size={18} aria-hidden="true" />
        Esa sí.
      </p>
    );
  }
  return (
    <p className="flex items-center justify-center gap-2 text-center text-body-md text-error" aria-live="polite">
      <X size={18} aria-hidden="true" />
      <span>
        Era: <span lang="en">{model}</span>
      </span>
    </p>
  );
}
