import { useState } from 'preact/hooks';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { parseNumber } from './numbers.ts';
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

// No thousands separator, so that the text reads back as the same number.
function toText(value: number, language: Language): string {
  return value.toLocaleString(language, { useGrouping: false, maximumFractionDigits: 20 });
}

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
    if (value !== undefined) values[field] = toText(value, language);
  }
  return values;
}

/** Rewrites the numbers typed in one language so they mean the same in the other. */
function translate(values: Values, from: Language, to: Language): Values {
  if (from === to) return values;
  const result = { ...values };
  for (const field of Object.keys(result) as Field[]) {
    const value = parseNumber(result[field], from);
    if (value !== undefined) result[field] = toText(value, to);
  }
  return result;
}

function read(shape: Shape, values: Values, language: Language) {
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
  const pool = valid ? ({ shape, ...numbers } as Pool) : undefined;
  return { pool, problems, volume: pool && poolVolume(pool) };
}

interface Props {
  /** The saved pool, when there is one. */
  pool: Pool | undefined;
  onSave: (pool: Pool) => void;
  /** Absent on first use: there is nothing to go back to. */
  onCancel?: (() => void) | undefined;
}

export function PoolForm({ pool: saved, onSave, onCancel }: Props) {
  const { language } = useLanguage();
  const text = useMessages(poolMessages);
  const [shape, setShape] = useState<Shape>(saved?.shape ?? 'rectangle');
  const [typed, setTyped] = useState(() => ({ language, values: initialValues(saved, language) }));
  // Messages appear from the first try to save, then follow what is typed.
  const [tried, setTried] = useState(false);

  const values = translate(typed.values, typed.language, language);
  const { pool, problems, volume } = read(shape, values, language);

  function submit(event: Event) {
    event.preventDefault();
    if (pool && volume !== undefined) {
      onSave(pool);
      return;
    }
    setTried(true);
    const first = fieldsOf[shape].find((field) => problems[field]);
    if (first) document.getElementById(`pool-${first}`)?.focus();
  }

  return (
    <form class="pool-form" noValidate onSubmit={submit}>
      <h2>{text.title}</h2>
      {!saved && <p>{text.firstUse}</p>}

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
                setShape(option);
                setTried(false);
              }}
            />
            {text.shapes[option]}
          </label>
        ))}
      </fieldset>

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
                setTyped({
                  language,
                  values: { ...values, [field]: event.currentTarget.value },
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

      <div class="actions">
        <button type="submit">{text.save}</button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            {text.cancel}
          </button>
        )}
      </div>
    </form>
  );
}
