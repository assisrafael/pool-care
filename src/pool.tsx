import { useRef, useState } from 'preact/hooks';
import { Confirm } from './confirm.tsx';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { DEFAULT_TEST_DAYS } from './due.ts';
import { useHeader } from './frame.tsx';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { parseNumber, toInputText, translateNumber } from './numbers.ts';
import { VolumeText } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';

type Shape = Pool['shape'];
type Field = 'length' | 'width' | 'diameter' | 'shallow' | 'deep' | 'litres';
type Values = Record<Field, string>;
type Problem = 'missing' | 'invalid' | 'shallower';

const fieldsOf: Record<Shape, readonly Field[]> = {
  rectangle: ['length', 'width', 'shallow', 'deep'],
  round: ['diameter', 'shallow', 'deep'],
  oval: ['length', 'width', 'shallow', 'deep'],
  litres: ['litres'],
};
const shapes = Object.keys(fieldsOf) as Shape[];

function initialValues(pool: Pool | undefined, language: Language): Values {
  const values: Values = {
    length: '',
    width: '',
    diameter: '',
    shallow: '',
    deep: '',
    litres: '',
  };
  const saved = (pool ?? {}) as Partial<Record<Field, number>>;
  for (const field of Object.keys(values) as Field[]) {
    const value = saved[field];
    if (value !== undefined) values[field] = toInputText(value, language);
  }
  return values;
}

/** Rewrites the numbers typed in one language so they mean the same in the other. */
function translate(values: Values, from: Language, to: Language): Values {
  const result = { ...values };
  for (const field of Object.keys(result) as Field[]) {
    result[field] = translateNumber(result[field], from, to);
  }
  return result;
}

/** A whole number of days, up to a year. */
function readDays(typed: string): number | undefined {
  const days = Number(typed.trim());
  return Number.isInteger(days) && days >= 1 && days <= 365 ? days : undefined;
}

function read(shape: Shape, values: Values, language: Language, indoor: boolean) {
  const numbers: Partial<Record<Field, number>> = {};
  const problems: Partial<Record<Field, Problem>> = {};
  for (const field of fieldsOf[shape]) {
    const value = parseNumber(values[field], language);
    if (values[field].trim() === '') problems[field] = 'missing';
    else if (value === undefined || value <= 0) problems[field] = 'invalid';
    else numbers[field] = value;
  }
  const { shallow, deep } = numbers;
  if (shallow !== undefined && deep !== undefined && deep < shallow) problems.deep = 'shallower';

  const valid = Object.keys(problems).length === 0;
  const pool = valid ? ({ shape, ...numbers, ...(indoor && { indoor }) } as Pool) : undefined;
  return { pool, problems, volume: pool && poolVolume(pool) };
}

/** What is in the form before it is saved. */
export interface PoolDraft {
  name: string;
  shape: Shape;
  typed: { language: Language; values: Values };
  indoor: boolean;
  testDays: string;
}

interface Props {
  /** The saved pool, when there is one. */
  pool: Pool | undefined;
  /** The saved name, empty for a pool that was given none. */
  name: string;
  nameRequired: boolean;
  title: string;
  /** False when the pool could not be stored, which leaves the form as it is. */
  onSave: (pool: Pool, name: string) => boolean;
  /** Given when this pool can be removed. False when it could not be, which leaves it as it was. */
  onRemove?: (() => boolean) | undefined;
  /** Absent on first use: there is nothing to go back to. */
  onBack?: (() => void) | undefined;
  /** Given on first use, so the language can be changed before there is a pool. */
  onSettings?: (() => void) | undefined;
  /** What the form starts with, when it was left without saving. */
  draft?: PoolDraft | undefined;
  onDraft?: (draft: PoolDraft) => void;
}

export function PoolForm({
  pool: saved,
  name: savedName,
  nameRequired,
  title,
  onSave,
  onRemove,
  onBack,
  onSettings,
  draft,
  onDraft,
}: Props) {
  const { language } = useLanguage();
  const text = useMessages(poolMessages);
  const [{ name, shape, typed, indoor, testDays }, setForm] = useState<PoolDraft>(
    () =>
      draft ?? {
        name: savedName,
        shape: saved?.shape ?? 'rectangle',
        typed: { language, values: initialValues(saved, language) },
        indoor: saved?.indoor ?? false,
        testDays: String(saved?.testDays ?? DEFAULT_TEST_DAYS),
      },
  );
  // On first use the header keeps the app name, and the title stays on the page.
  useHeader({ title: onBack && title, onBack, onSettings });
  // Messages appear from the first try to save, then follow what is typed.
  const [tried, setTried] = useState(false);
  const [refused, setRefused] = useState(false);
  // A second press before the screen is gone must not save again.
  const stored = useRef(false);
  // Whether the question before removing the pool is shown, and whether removing it failed.
  const [asking, setAsking] = useState(false);
  const [kept, setKept] = useState(false);
  const nameMissing = nameRequired && name.trim() === '';

  const values = translate(typed.values, typed.language, language);
  const { pool, problems, volume } = read(shape, values, language, indoor);
  const days = readDays(testDays);
  const daysProblem = days === undefined && (testDays.trim() === '' ? 'missing' : 'days');

  function change(changes: Partial<PoolDraft>) {
    const next = { name, shape, typed, indoor, testDays, ...changes };
    setForm(next);
    onDraft?.(next);
  }

  function submit(event: Event) {
    event.preventDefault();
    if (stored.current) return;
    if (!nameMissing && pool && volume !== undefined && days !== undefined) {
      const timed = days === DEFAULT_TEST_DAYS ? pool : { ...pool, testDays: days };
      stored.current = onSave(timed, name.trim());
      setRefused(!stored.current);
      return;
    }
    setTried(true);
    const first = nameMissing
      ? 'name'
      : (fieldsOf[shape].find((field) => problems[field]) ?? (daysProblem && 'days'));
    if (first) document.getElementById(`pool-${first}`)?.focus();
  }

  return (
    <form class="pool-form" noValidate onSubmit={submit}>
      {!onBack && <h2>{title}</h2>}
      {!onBack && !saved && <p>{text.firstUse}</p>}

      <div class="measures">
        <div class="field">
          <label for="pool-name">{nameRequired ? text.name : text.optionalName}</label>
          <input
            id="pool-name"
            type="text"
            autoComplete="off"
            maxLength={30}
            value={name}
            required={nameRequired}
            aria-invalid={tried && nameMissing ? 'true' : undefined}
            aria-describedby={tried && nameMissing ? 'pool-name-error' : undefined}
            onInput={(event) => change({ name: event.currentTarget.value })}
          />
          {tried && nameMissing && (
            <p class="error" id="pool-name-error">
              {text.errors.missing}
            </p>
          )}
        </div>
      </div>

      <fieldset>
        <legend>{text.shape}</legend>
        {shapes.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name="shape"
              value={option}
              checked={option === shape}
              onChange={() => {
                change({ shape: option });
                setTried(false);
              }}
            />
            {text.shapes[option]}
          </label>
        ))}
      </fieldset>

      <div class="measures">
        {fieldsOf[shape].map((field) => {
          const problem = tried ? problems[field] : undefined;
          return (
            <div class="field" key={field}>
              <label for={`pool-${field}`}>{text.fields[field]}</label>
              <input
                id={`pool-${field}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                maxLength={12}
                value={values[field]}
                aria-invalid={problem ? 'true' : undefined}
                aria-describedby={problem ? `pool-${field}-error` : undefined}
                onInput={(event) =>
                  change({
                    typed: { language, values: { ...values, [field]: event.currentTarget.value } },
                  })
                }
              />
              {problem && (
                <p class="error" id={`pool-${field}-error`}>
                  {text.errors[problem]}
                </p>
              )}
            </div>
          );
        })}

        <p class="volume" role="status">
          {volume === undefined ? (
            text.noVolume
          ) : (
            <>
              {text.volume}: <VolumeText volume={volume} />
            </>
          )}
        </p>
      </div>

      <label class="check">
        <input
          type="checkbox"
          checked={indoor}
          onChange={(event) => change({ indoor: event.currentTarget.checked })}
        />
        {text.indoor}
      </label>

      {/* Only for a pool already there: a new one starts with the default. */}
      {saved && (
        <div class="measures">
          <div class="field">
            <label for="pool-days">{text.testDays}</label>
            <input
              id="pool-days"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={testDays}
              aria-invalid={tried && daysProblem ? 'true' : undefined}
              aria-describedby={tried && daysProblem ? 'pool-days-error' : undefined}
              onInput={(event) => change({ testDays: event.currentTarget.value })}
            />
            {tried && daysProblem && (
              <p class="error" id="pool-days-error">
                {text.errors[daysProblem]}
              </p>
            )}
          </div>
        </div>
      )}

      {refused && (
        <p class="error" role="alert">
          {text.notStored}
        </p>
      )}

      <div class="actions">
        <button type="submit">{text.save}</button>
      </div>

      {onRemove && (
        <button type="button" class="remove-pool" onClick={() => setAsking(true)}>
          {text.remove}
        </button>
      )}
      {kept && (
        <p class="error" role="alert">
          {text.notRemoved}
        </p>
      )}
      {asking && onRemove && (
        <Confirm
          // The saved name, not one typed and not saved.
          question={text.removeQuestion(savedName || text.defaultName)}
          yes={text.removeYes}
          no={text.removeNo}
          onYes={() => {
            setAsking(false);
            const removed = onRemove();
            // Saving what is still on screen must not bring anything back.
            stored.current = removed;
            setKept(!removed);
          }}
          onNo={() => setAsking(false)}
        />
      )}
    </form>
  );
}
