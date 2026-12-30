// Saving the data to a file on the phone and bringing it back. Nothing is sent anywhere.
import { useRef, useState } from 'preact/hooks';
import { backupMessages } from './backup.messages.ts';
import { backupText, readBackup, restoreBackup, type Backup } from './backup.storage.ts';
import { Confirm } from './confirm.tsx';
import { useMessages } from './i18n.tsx';

/** Far more than the app can store, so a larger file is something else and is not read. */
const LARGEST = 10_000_000;

function fileName(): string {
  const now = new Date();
  const two = (value: number) => String(value).padStart(2, '0');
  return `pool-care-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`;
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Not at once: some browsers read the file only after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

type Message = { saved: string } | 'invalid' | 'version' | 'failed';

export function BackupCard() {
  const text = useMessages(backupMessages);
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<Message>();
  // The data of the chosen file, while waiting for the answer.
  const [chosen, setChosen] = useState<Backup>();

  function saveCopy() {
    const name = fileName();
    download(name, backupText());
    setMessage({ saved: name });
  }

  async function choose(field: HTMLInputElement) {
    const file = field.files?.[0];
    // Emptied, so that choosing the same file again is noticed.
    field.value = '';
    if (!file) return;
    setMessage(undefined);
    let result: ReturnType<typeof readBackup> = 'invalid';
    try {
      if (file.size <= LARGEST) result = readBackup(await file.text());
    } catch {
      // A file that cannot be read is refused like a damaged one.
    }
    if (typeof result === 'string') setMessage(result);
    else setChosen(result);
  }

  function restore(data: Backup) {
    setChosen(undefined);
    // Loading the page again is what makes every screen read the restored data.
    if (restoreBackup(data)) window.location.reload();
    else setMessage('failed');
  }

  return (
    <section class="card backup">
      <h2>{text.title}</h2>
      <p>{text.about}</p>
      <div class="actions">
        <button type="button" onClick={saveCopy}>
          {text.save}
        </button>
        <button type="button" onClick={() => input.current!.click()}>
          {text.restore}
        </button>
      </div>
      {/* No `accept`: some Android file pickers would then grey out the backup itself. */}
      <input ref={input} type="file" hidden onChange={(e) => void choose(e.currentTarget)} />
      {typeof message === 'string' ? (
        <p class="error" role="alert">
          {text[message]}
        </p>
      ) : (
        message && <p role="status">{text.saved(message.saved)}</p>
      )}
      {chosen && (
        <Confirm
          question={text.question}
          yes={text.replace}
          no={text.cancel}
          onYes={() => restore(chosen)}
          onNo={() => setChosen(undefined)}
        />
      )}
    </section>
  );
}
