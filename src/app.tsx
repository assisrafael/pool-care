import { useCallback, useRef, useState } from 'preact/hooks';
import { Frame } from './frame.tsx';
import { Home } from './home.tsx';
import { LanguageProvider } from './i18n.tsx';
import { loadPool, savePool } from './pool.storage.ts';
import { PoolForm, type PoolDraft } from './pool.tsx';
import { ProductsScreen } from './products.tsx';
import { ReadingsLink, ReadingsScreen } from './readings.tsx';
import { SettingsScreen } from './settings.tsx';
import { ThemeProvider } from './theme.tsx';

type Screen = 'settings' | 'pool' | 'products' | 'readings';

/** With no pool saved, the pool screen comes first: the rest of the app needs the volume. */
function Screens() {
  const [pool, setPool] = useState(loadPool);
  // The screens opened on top of the first one, so that going back returns to the one before.
  const [opened, setOpened] = useState<Screen[]>([]);
  // What was typed on first use, kept while settings is visited.
  const draft = useRef<PoolDraft>(undefined);

  // The header needs functions that keep their identity.
  const open = useCallback((screen: Screen) => setOpened((before) => [...before, screen]), []);
  const back = useCallback(() => setOpened((before) => before.slice(0, -1)), []);
  const openSettings = useCallback(() => open('settings'), [open]);

  const screen = opened.at(-1);

  if (screen === 'settings') {
    return (
      <SettingsScreen
        pool={pool}
        onBack={back}
        onEditPool={() => open('pool')}
        onProducts={() => open('products')}
      />
    );
  }
  if (screen === 'products') return <ProductsScreen onBack={back} />;
  if (pool && screen === 'readings') return <ReadingsScreen pool={pool} onBack={back} />;
  if (pool && !screen) {
    return (
      <div class="home">
        <Home pool={pool} onEditPool={() => open('pool')} onSettings={openSettings} />
        <ReadingsLink onOpen={() => open('readings')} />
      </div>
    );
  }
  return (
    <PoolForm
      pool={pool}
      onSave={(next) => {
        savePool(next);
        setPool(next);
        back();
      }}
      onBack={screen ? back : undefined}
      onSettings={screen ? undefined : openSettings}
      draft={pool ? undefined : draft.current}
      onDraft={(next) => {
        draft.current = next;
      }}
    />
  );
}

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Frame>
          <Screens />
        </Frame>
      </LanguageProvider>
    </ThemeProvider>
  );
}
