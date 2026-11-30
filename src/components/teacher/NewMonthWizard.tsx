"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import {
  generateMonthAction,
  type GenerateMonthActionResult,
} from "@/app/teacher/actions";
import {
  classClockKey,
  courseMonthKey,
  currentYearMonth,
  latestMonthEndSpilloverDate,
  monthLabelFromYearMonth,
  sessionDateFitsGeneratedMonth,
} from "@/lib/teacher-month";
import {
  WEEKDAY_SHORT,
  canStartMonthOn,
  defaultCourseName,
  formatClassPreview,
  generateMonthDates,
  monthCalendarDays,
  moveClassDate,
  type ClassOccurrence,
} from "@/lib/monthly-template";
import { patternFromSessionStarts } from "@/lib/monthly-template";
import ActionButton from "@/components/ActionButton";
import {
  EXTRA_COHORT,
  MAIN_COHORT,
  type ClassroomCohort,
} from "@/lib/classroom-cohort";
import type { CourseLevel } from "@/types";

export type MonthSourceCourse = {
  id: string;
  name: string;
  level: CourseLevel;
  cohort: ClassroomCohort;
  archived: boolean;
  createdAt: string;
  sessionStarts: string[];
  sessionDates: string[];
};

const fieldClass =
  "w-full rounded-card border border-paper-line bg-surface px-3 py-3 text-body-main text-text-primary placeholder:text-text-muted focus:border-2 focus:border-accent focus:outline-none";

const HOURS = Array.from({ length: 24 }, (_, hour) =>
  String(hour).padStart(2, "0")
);
const MINUTES = ["00", "15", "30", "45"];
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const CALENDAR_HEADS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function dayAriaLabel(sessionDate: string, isStart: boolean): string {
  const [year, month, day] = sessionDate.split("-").map(Number);
  if (!year || !month || !day) return sessionDate;
  const date = new Date(Date.UTC(year, month - 1, day));
  const label = date.toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  return isStart ? `${label}, primera clase` : label;
}

type Step = "nivel" | "mes" | "patron" | "nombre";

function monthOptions(now = new Date()): Array<{ value: string; label: string }> {
  const startYear = now.getFullYear();
  const startMonth = now.getMonth();
  const rows: Array<{ value: string; label: string }> = [];
  for (let offset = 0; offset < 12; offset += 1) {
    const date = new Date(startYear, startMonth + offset, 1);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString("es", {
      month: "long",
      year: "numeric",
    });
    rows.push({
      value,
      label: label.charAt(0).toUpperCase() + label.slice(1),
    });
  }
  return rows;
}

function mostRecentAtLevel(
  courses: MonthSourceCourse[],
  level: CourseLevel,
  cohort: ClassroomCohort
): MonthSourceCourse | null {
  const matches = courses.filter(
    (course) => course.level === level && course.cohort === cohort
  );
  if (matches.length === 0) return null;
  return [...matches].sort((a, b) => {
    const aStart = a.sessionStarts.reduce((max, iso) => {
      const t = new Date(iso).getTime();
      return Number.isNaN(t) ? max : Math.max(max, t);
    }, 0);
    const bStart = b.sessionStarts.reduce((max, iso) => {
      const t = new Date(iso).getTime();
      return Number.isNaN(t) ? max : Math.max(max, t);
    }, 0);
    return bStart - aStart || b.createdAt.localeCompare(a.createdAt);
  })[0] ?? null;
}

function levelLabel(level: CourseLevel): string {
  return level === "pre-intermediate" ? "Pre-intermedio" : "Intermedio";
}

export default function NewMonthWizard({
  courses,
}: {
  courses: MonthSourceCourse[];
}) {
  const [state, formAction, isPending] = useActionState(
    generateMonthAction,
    null as GenerateMonthActionResult | null
  );
  const [step, setStep] = useState<Step>("nivel");
  const [level, setLevel] = useState<CourseLevel | "">("");
  const [cohort, setCohort] = useState<ClassroomCohort>(MAIN_COHORT);
  const [yearMonth, setYearMonth] = useState(currentYearMonth());
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [moveMode, setMoveMode] = useState(false);
  const [movingFrom, setMovingFrom] = useState<string | null>(null);
  const [movedDates, setMovedDates] = useState<ClassOccurrence[] | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const months = useMemo(() => monthOptions(), []);

  useEffect(() => {
    if (!level) return;
    const prior = mostRecentAtLevel(courses, level, cohort);
    setStartDate(null);
    if (!prior) {
      setWeekdays([]);
      setHour("");
      setMinute("");
      return;
    }
    const pattern = patternFromSessionStarts(prior.sessionStarts);
    setWeekdays(pattern.weekdays);
    setHour(pattern.hour);
    setMinute(pattern.minute);
  }, [courses, level, cohort]);

  useEffect(() => {
    if (!level || nameTouched) return;
    const base = defaultCourseName(level, yearMonth);
    setName(cohort === EXTRA_COHORT ? `${base} B` : base);
  }, [level, yearMonth, nameTouched, cohort]);

  const patternDates = useMemo(
    () => generateMonthDates(yearMonth, weekdays, undefined, startDate),
    [yearMonth, weekdays, startDate]
  );
  const patternKey = patternDates.map((row) => row.sessionDate).join("|");
  useEffect(() => {
    setMovedDates(null);
    setMovingFrom(null);
    setMoveError(null);
    setMoveMode(false);
  }, [patternKey]);
  const dates = movedDates ?? patternDates;
  const classDates = useMemo(
    () => new Set(dates.map((row) => row.sessionDate)),
    [dates]
  );
  const movedDateSet = useMemo(() => {
    const pattern = new Set(patternDates.map((row) => row.sessionDate));
    return new Set(
      dates
        .filter((row) => !pattern.has(row.sessionDate))
        .map((row) => row.sessionDate)
    );
  }, [patternDates, dates]);
  const calendarThrough = useMemo(() => {
    const lastClass = dates[dates.length - 1]?.sessionDate ?? null;
    if (!moveMode) return lastClass;
    const spilloverEnd = latestMonthEndSpilloverDate(yearMonth);
    return [lastClass, spilloverEnd].filter(Boolean).sort().at(-1) ?? null;
  }, [dates, moveMode, yearMonth]);
  const calendarDays = useMemo(
    () => monthCalendarDays(yearMonth, calendarThrough),
    [yearMonth, calendarThrough]
  );
  const firstClass = dates[0]?.sessionDate ?? null;

  const occurrences = useMemo(() => {
    if (!hour || !minute) return [];
    return dates.map((row) => {
      const start = new Date(`${row.sessionDate}T${hour}:${minute}:00`);
      return {
        sessionDate: row.sessionDate,
        startIso: Number.isNaN(start.getTime()) ? "" : start.toISOString(),
      };
    });
  }, [dates, hour, minute]);

  const sameMonthCourse = useMemo(() => {
    if (!level) return null;
    return (
      courses.find((course) => {
        if (course.level !== level || course.archived) return false;
        const key = courseMonthKey(
          course.sessionDates.map((sessionDate) => ({ sessionDate })),
          course.createdAt
        );
        return key === yearMonth;
      }) ?? null
    );
  }, [courses, level, yearMonth]);

  const matchedCohort = useMemo(() => {
    const startIso = occurrences[0]?.startIso;
    if (!level || !startIso) return null;
    const clock = classClockKey(startIso);
    if (!clock) return null;
    const matches = courses
      .filter((course) => course.level === level)
      .map((course) => ({
        course,
        monthKey: courseMonthKey(
          course.sessionDates.map((sessionDate) => ({ sessionDate })),
          course.createdAt
        ),
        clock: course.sessionStarts.map((iso) => classClockKey(iso)).find(Boolean) ?? "",
      }))
      .filter((row) => row.clock === clock && row.monthKey < yearMonth)
      .sort((a, b) => b.monthKey.localeCompare(a.monthKey));
    return matches[0]?.course.cohort ?? null;
  }, [courses, level, occurrences, yearMonth]);

  useEffect(() => {
    if (matchedCohort) {
      setCohort(matchedCohort);
      return;
    }
    setCohort(sameMonthCourse ? EXTRA_COHORT : MAIN_COHORT);
  }, [matchedCohort, sameMonthCourse, yearMonth, level]);

  const preview = formatClassPreview(dates, movedDateSet);

  function onCalendarDay(sessionDate: string) {
    const isClass = classDates.has(sessionDate);
    if (moveMode) {
      if (!movingFrom) {
        if (!isClass) return;
        setMovingFrom(sessionDate);
        setMoveError(null);
        return;
      }
      if (sessionDate === movingFrom) {
        setMovingFrom(null);
        setMoveError(null);
        return;
      }
      if (isClass) {
        setMovingFrom(sessionDate);
        setMoveError(null);
        return;
      }
      const next = moveClassDate(dates, movingFrom, sessionDate, yearMonth);
      if (!next) {
        setMoveError("Ese día no cabe en este mes.");
        return;
      }
      setMovedDates(next);
      setMovingFrom(null);
      setMoveError(null);
      return;
    }
    if (canStartMonthOn(sessionDate, yearMonth, weekdays)) {
      setStartDate(sessionDate);
    }
  }
  const canPattern = weekdays.length > 0 && hour !== "" && minute !== "";
  const canGenerate =
    Boolean(level) &&
    name.trim().length > 0 &&
    occurrences.length > 0 &&
    occurrences.every((row) => row.startIso);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="level" value={level} />
      <input type="hidden" name="cohort" value={cohort} />
      <input type="hidden" name="yearMonth" value={yearMonth} />
      <input type="hidden" name="occurrences" value={JSON.stringify(occurrences)} />

      {step === "nivel" ? (
        <fieldset>
          <legend className="mb-1.5 block text-label-md text-text-secondary">
            Nivel
          </legend>
          <div className="grid grid-cols-1 gap-2">
            {(["pre-intermediate", "intermediate"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setLevel(value)}
                className={`min-h-11 rounded-card border px-4 text-left text-label-md font-medium ${
                  level === value
                    ? "border-accent bg-accent text-white"
                    : "border-paper-line text-text-primary hover:bg-surface-hover"
                }`}
              >
                {levelLabel(value)}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {step === "nivel" && level ? (
        <fieldset>
          <legend className="mb-1.5 block text-label-md text-text-secondary">
            Horario
          </legend>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => setCohort(MAIN_COHORT)}
              className={`min-h-11 rounded-card border px-4 py-3 text-left disabled:opacity-60 ${
                cohort === MAIN_COHORT
                  ? "border-accent bg-accent text-white"
                  : "border-paper-line text-text-primary hover:bg-surface-hover"
              }`}
            >
              <span className="block text-label-md font-medium">
                El de siempre
              </span>
              <span
                className={`mt-0.5 block text-label-sm ${
                  cohort === MAIN_COHORT ? "text-white/80" : "text-text-muted"
                }`}
              >
                Aquí caen los pagos nuevos.
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCohort(EXTRA_COHORT)}
              className={`min-h-11 rounded-card border px-4 py-3 text-left ${
                cohort === EXTRA_COHORT
                  ? "border-accent bg-accent text-white"
                  : "border-paper-line text-text-primary hover:bg-surface-hover"
              }`}
            >
              <span className="block text-label-md font-medium">
                Otro horario
              </span>
              <span
                className={`mt-0.5 block text-label-sm ${
                  cohort === EXTRA_COHORT ? "text-white/80" : "text-text-muted"
                }`}
              >
                La otra hora. El mes siguiente copia esta hora.
              </span>
            </button>
          </div>
        </fieldset>
      ) : null}

      {step === "mes" ? (
        <label className="block">
          <span className="mb-1.5 block text-label-md text-text-secondary">
            Mes
          </span>
          <select
            value={yearMonth}
            onChange={(event) => {
              setYearMonth(event.target.value);
              setStartDate(null);
            }}
            className={fieldClass}
          >
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {step === "patron" ? (
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-1.5 block text-label-md text-text-secondary">
              Días
            </legend>
            <div className="grid grid-cols-4 gap-2">
              {WEEKDAY_ORDER.map((day) => {
                const active = weekdays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      const next = weekdays.includes(day)
                        ? weekdays.filter((value) => value !== day)
                        : [...weekdays, day];
                      setWeekdays(next);
                      if (
                        startDate &&
                        !canStartMonthOn(startDate, yearMonth, next)
                      ) {
                        setStartDate(null);
                      }
                    }}
                    className={`min-h-11 rounded-card border text-label-sm font-medium ${
                      active
                        ? "border-accent bg-accent text-white"
                        : "border-paper-line text-text-primary hover:bg-surface-hover"
                    }`}
                  >
                    {WEEKDAY_SHORT[day]}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div>
            <span className="mb-1.5 block text-label-md text-text-secondary">
              Hora
            </span>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={hour}
                onChange={(event) => setHour(event.target.value)}
                className={fieldClass}
              >
                <option value="" disabled>
                  Hora
                </option>
                {HOURS.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
              <select
                value={minute}
                onChange={(event) => setMinute(event.target.value)}
                className={fieldClass}
              >
                <option value="" disabled>
                  Min
                </option>
                {MINUTES.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-2 text-label-sm text-text-muted">
              Los alumnos salen del grupo del mes pasado a esta misma hora.
            </p>
          </div>
          {weekdays.length > 0 ? (
            <fieldset>
              <legend className="mb-1.5 block text-label-md text-text-secondary">
                Primera clase
              </legend>
              <p className="mb-3 text-label-sm text-text-muted">
                {moveMode
                  ? movingFrom
                    ? "Toca el día nuevo. Toca la misma clase para cancelar."
                    : "Toca la clase que quieres mover."
                  : "Toca el día en que empieza. Las 8 clases se marcan solas."}
              </p>
              {dates.length > 0 ? (
                <button
                  type="button"
                  aria-pressed={moveMode}
                  onClick={() => {
                    setMoveMode((on) => !on);
                    setMovingFrom(null);
                    setMoveError(null);
                  }}
                  className={`mb-3 inline-flex min-h-11 items-center rounded-card border px-3 text-label-sm font-medium ${
                    moveMode
                      ? "border-accent bg-accent-soft text-text-accent"
                      : "border-paper-line text-text-primary hover:bg-surface-hover"
                  }`}
                >
                  {moveMode ? "Cancelar movimiento" : "Mover una clase"}
                </button>
              ) : null}
              <p className="mb-2 text-label-sm text-text-secondary">
                {monthLabelFromYearMonth(yearMonth)}
              </p>
              <div className="grid grid-cols-7 gap-1">
                {CALENDAR_HEADS.map((label) => (
                  <div
                    key={label}
                    className="flex h-8 items-center justify-center text-label-sm text-text-muted"
                  >
                    {label}
                  </div>
                ))}
                {calendarDays.map((cell) => {
                  const isClass = classDates.has(cell.sessionDate);
                  const isArmed = movingFrom === cell.sessionDate;
                  const isStart = cell.sessionDate === firstClass;
                  const selectable = moveMode
                    ? isClass ||
                      sessionDateFitsGeneratedMonth(cell.sessionDate, yearMonth)
                    : canStartMonthOn(cell.sessionDate, yearMonth, weekdays);
                  const label = dayAriaLabel(cell.sessionDate, isStart && !moveMode);
                  if (!selectable) {
                    return (
                      <div
                        key={cell.sessionDate}
                        aria-label={isClass ? label : undefined}
                        className={`flex min-h-11 items-center justify-center text-label-sm ${
                          isClass
                            ? "rounded-card border border-accent bg-accent font-medium text-white"
                            : cell.inMonth
                              ? "text-text-secondary"
                              : "text-text-muted"
                        }`}
                      >
                        {cell.day}
                      </div>
                    );
                  }
                  return (
                    <button
                      key={cell.sessionDate}
                      type="button"
                      aria-pressed={moveMode ? isArmed : isClass}
                      aria-label={
                        isArmed ? `${label}, seleccionada para mover` : label
                      }
                      onClick={() => onCalendarDay(cell.sessionDate)}
                      className={`flex min-h-11 items-center justify-center rounded-card border text-label-sm font-medium ${
                        isClass
                          ? `border-accent bg-accent text-white${
                              isArmed ? " ring-2 ring-inset ring-white" : ""
                            }`
                          : "border-paper-line text-text-primary hover:bg-surface-hover"
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null}
          {preview ? (
            <p className="text-label-sm text-text-secondary">{preview}</p>
          ) : (
            <p className="text-label-sm text-text-muted">
              Elige los días y la hora para ver las fechas.
            </p>
          )}
          {moveError ? (
            <p className="text-label-sm text-error">{moveError}</p>
          ) : null}
          {movedDates ? (
            <button
              type="button"
              onClick={() => {
                setMovedDates(null);
                setMovingFrom(null);
                setMoveError(null);
              }}
              className="inline-flex min-h-11 items-center text-label-sm font-medium text-text-accent hover:underline"
            >
              Volver al patrón
            </button>
          ) : null}
        </div>
      ) : null}

      {step === "nombre" ? (
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-label-md text-text-secondary">
              Nombre del grupo
            </span>
            <span className="mb-1.5 block text-label-sm text-text-muted">
              Así lo ves tú y los alumnos. El otro horario necesita otro nombre.
            </span>
            <input
              name="name"
              value={name}
              onChange={(event) => {
                setNameTouched(true);
                setName(event.target.value);
              }}
              required
              maxLength={80}
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-label-md text-text-secondary">
              Tema (opcional)
            </span>
            <input
              name="theme"
              value={theme}
              onChange={(event) => setTheme(event.target.value)}
              maxLength={80}
              className={fieldClass}
              placeholder="Viajes, comida, trabajo..."
            />
          </label>
          {preview ? (
            <p className="text-label-sm text-text-secondary">{preview}</p>
          ) : null}
        </div>
      ) : null}

      {sameMonthCourse ? (
        <p className="text-label-sm text-text-secondary">
          Ya hay un grupo de {level ? levelLabel(level) : ""} este mes (
          {sameMonthCourse.name}). Este nuevo empieza vacío.
        </p>
      ) : null}

      {state && !state.ok ? (
        <p className="text-label-sm text-error">{state.error}</p>
      ) : null}

      <div className="flex gap-2">
        {step !== "nivel" ? (
          <button
            type="button"
            onClick={() =>
              setStep(
                step === "mes"
                  ? "nivel"
                  : step === "patron"
                    ? "mes"
                    : "patron"
              )
            }
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-card border border-paper-line px-4 text-label-md font-medium text-text-primary hover:bg-surface-hover"
          >
            Atrás
          </button>
        ) : null}
        {step !== "nombre" ? (
          <button
            type="button"
            disabled={
              (step === "nivel" && !level) ||
              (step === "patron" && !canPattern)
            }
            onClick={() =>
              setStep(
                step === "nivel"
                  ? "mes"
                  : step === "mes"
                    ? "patron"
                    : "nombre"
              )
            }
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-card bg-accent px-4 text-label-md font-medium text-white hover:bg-accent-hover disabled:opacity-60"
          >
            Siguiente
          </button>
        ) : (
          <ActionButton
            type="submit"
            className="flex-1"
            disabled={!canGenerate}
            state={isPending ? "pending" : "idle"}
            pendingLabel="Creando..."
          >
            Generar
          </ActionButton>
        )}
      </div>
    </form>
  );
}
