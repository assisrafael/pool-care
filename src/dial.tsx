// A round dial for one water value, with minus, plus and a typed value. The parent holds the value
// and decides when it counts as confirmed.
import { useId, useState } from 'preact/hooks';
import './dial.css';
import { dialMessages } from './dial.messages.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { parseNumber, toInputText, translateNumber } from './numbers.ts';

/**
 * Starting value, step and ideal range (`T-FC`, `T-PH`, `T-TA` in docs/DOSING.md) of each reading,
 * the ends of the drawn scale, the highest value that is possible and the ends of what is plausible:
 * a value beyond them is accepted, with a warning to check it.
 */
export const dialReadings = {
  freeChlorine: {
    start: 2,
    step: 0.5,
    min: 1,
    max: 3,
    from: 0,
    to: 5,
    limit: Infinity,
    plausible: [0, 20],
  },
  ph: {
    start: 7.4,
    step: 0.1,
    min: 7.2,
    max: 7.6,
    from: 6.6,
    to: 8.4,
    limit: 14,
    plausible: [6.4, 8.4],
  },
  alkalinity: {
    start: 100,
    step: 10,
    min: 80,
    max: 120,
    from: 0,
    to: 200,
    limit: Infinity,
    plausible: [0, 300],
  },
};

export type DialReading = keyof typeof dialReadings;
export type DialStatus = 'low' | 'inRange' | 'high';

// The arc runs 240 degrees, from 120 left of the top to 120 right of it.
const SWEEP = 240;
const CENTRE = 100;
const RADIUS = 84;

/** The place on the circle of a value; values beyond the scale stay at its ends. */
function point(reading: DialReading, value: number) {
  const { from, to } = dialReadings[reading];
  const share = Math.min(Math.max((value - from) / (to - from), 0), 1);
  const angle = ((share - 0.5) * SWEEP * Math.PI) / 180;
  return {
    x: (CENTRE + RADIUS * Math.sin(angle)).toFixed(2),
    y: (CENTRE - RADIUS * Math.cos(angle)).toFixed(2),
    degrees: share * SWEEP,
  };
}

function arc(reading: DialReading, start: number, end: number) {
  const a = point(reading, start);
  const b = point(reading, end);
  const large = b.degrees - a.degrees > 180 ? 1 : 0;
  return `M${a.x} ${a.y}A${RADIUS} ${RADIUS} 0 ${large} 1 ${b.x} ${b.y}`;
}

/** The value typed, or `NaN` when it is not possible for this reading. */
function read(reading: DialReading, text: string, language: Language) {
  const value = parseNumber(text, language);
  return value !== undefined && value <= dialReadings[reading].limit ? value : Number.NaN;
}

function problem(text: string, language: Language) {
  if (text.trim() === '') return 'empty';
  // A number that was still refused is above the limit, which only pH has.
  return parseNumber(text, language) === undefined ? 'notANumber' : 'phOutOfRange';
}

/**
 * The warning of an implausible value. It is always in the page, empty when there is nothing to
 * say, so that screen readers announce the text when it appears.
 */
export function CheckValue({ id, shown }: { id: string; shown: boolean }) {
  const text = useMessages(dialMessages);
  return (
    <p class="check-value" id={id} aria-live="polite">
      {shown && text.checkValue}
    </p>
  );
}

interface DialProps {
  reading: DialReading;
  /** The id of the element above the dial that shows the reading's name. */
  nameId: string;
  /** `NaN` while what is typed is not a possible value. */
  value: number;
  onChange: (value: number) => void;
}

export function Dial({ reading, nameId, value, onChange }: DialProps) {
  const { language } = useLanguage();
  const text = useMessages(dialMessages);
  const id = useId();
  // What was typed, kept as written while it still stands for the parent's value.
  const [typed, setTyped] = useState<{
    reading: DialReading;
    value: number;
    text: string;
    language: Language;
  }>();
  // The value last set with a button, which is announced to screen readers.
  const [stepped, setStepped] = useState<{ reading: DialReading; value: number }>();

  const { start, step, min, max, limit, plausible } = dialReadings[reading];
  const [lowest, highest] = plausible as [number, number];
  const name = text.names[reading];
  const unit = text.units[reading];
  const draft = typed?.reading === reading && Object.is(typed.value, value) ? typed : undefined;
  const shown = draft
    ? translateNumber(draft.text, draft.language, language)
    : Number.isNaN(value)
      ? ''
      : toInputText(value, language);
  const invalid = Number.isNaN(value);
  const status: DialStatus | undefined = invalid
    ? undefined
    : value < min
      ? 'low'
      : value > max
        ? 'high'
        : 'inRange';
  const error = invalid ? text.errors[problem(shown, language)] : undefined;
  // `NaN` is neither, so an impossible value only has its error.
  const implausible = value < lowest || value > highest;

  function change(direction: 1 | -1) {
    // With no possible value to step from, a button brings back the starting value.
    // Rounding drops the float error of sums such as 7.4 + 0.1.
    const next = invalid
      ? start
      : Math.min(Math.max(Math.round((value + direction * step) * 1000) / 1000, 0), limit);
    setTyped(undefined);
    setStepped({ reading, value: next });
    onChange(next);
  }

  const knob = invalid ? undefined : point(reading, value);

  return (
    <div class="dial" role="group" aria-labelledby={nameId}>
      <div class="dial-face">
        <svg viewBox="0 0 200 156" aria-hidden="true" focusable="false">
          <path class="dial-track" d={arc(reading, -Infinity, Infinity)} />
          <path class="dial-ideal" d={arc(reading, min, max)} />
          {knob && <circle class="dial-knob" cx={knob.x} cy={knob.y} r="10" />}
        </svg>
        <div class="dial-centre">
          <input
            id={`${id}-value`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            maxLength={12}
            value={shown}
            // A long value is written smaller, so that all of it stays inside the arc.
            style={{ '--length': Math.max(shown.length, 1) }}
            aria-labelledby={unit ? `${nameId} ${id}-unit` : nameId}
            aria-invalid={invalid ? 'true' : undefined}
            aria-describedby={
              invalid ? `${id}-error` : `${id}-status${implausible ? ` ${id}-check` : ''}`
            }
            // Typing replaces the value instead of adding digits to it.
            onFocus={(event) => event.currentTarget.select()}
            onInput={(event) => {
              const written = event.currentTarget.value;
              const next = read(reading, written, language);
              setTyped({ reading, value: next, text: written, language });
              setStepped(undefined);
              onChange(next);
            }}
            onBlur={() => {
              // A possible value is then written the usual way; an impossible one stays as typed.
              if (!invalid) setTyped(undefined);
            }}
          />
          {unit && <span id={`${id}-unit`}>{unit}</span>}
          <span class={`dial-status ${status ?? ''}`} id={`${id}-status`}>
            {status && text.status[status]}
          </span>
        </div>
      </div>
      {error && (
        <p class="error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
      <div class="dial-controls">
        <button type="button" aria-label={text.decrease(name)} onClick={() => change(-1)}>
          −
        </button>
        <span>{text.ideal(toInputText(min, language), toInputText(max, language))}</span>
        <button type="button" aria-label={text.increase(name)} onClick={() => change(1)}>
          +
        </button>
      </div>
      <p class="dial-announcement" role="status">
        {status &&
          stepped?.reading === reading &&
          Object.is(stepped.value, value) &&
          `${name}: ${shown}${unit && ` ${unit}`}, ${text.status[status]}`}
      </p>
      {/* Below the buttons, so they stay in place when stepping past a limit. */}
      <CheckValue id={`${id}-check`} shown={implausible} />
    </div>
  );
}
