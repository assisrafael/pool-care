import { useCallback, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { goBack, goHome, openScreen, startHistory } from './back.ts';
import { Frame } from './frame.tsx';
import { GuideLink, GuideScreen } from './guide.tsx';
import { Home } from './home.tsx';
import { LanguageProvider } from './i18n.tsx';
import { loadPool, savePool } from './pool.storage.ts';
import { PoolForm, type PoolDraft } from './pool.tsx';
import type { Group } from './products.storage.ts';
import { AddProductScreen, ProductsScreen } from './products.tsx';
import { ReadingsLink, ReadingsScreen } from './readings.tsx';
import { SafetyScreen } from './safety.tsx';
import { SettingsScreen } from './settings.tsx';
import { ThemeProvider } from './theme.tsx';

type Screen = 'settings' | 'pool' | 'products' | 'addProduct' | 'readings' | 'guide' | 'safety';

/** With no pool saved, the pool screen comes first: the rest of the app needs the volume. */
function Screens() {
  const [pool, setPool] = useState(loadPool);
  // The screens opened on top of the first one, so that going back returns to the one before.
  const [opened, setOpened] = useState<Screen[]>([]);
  // What was typed on first use, kept while settings is visited.
  const draft = useRef<PoolDraft>(undefined);
  // The group the list of products to add opens at, when it was asked for one.
  const addGroup = useRef<Group>(undefined);

  useLayoutEffect(startHistory, []);

  // The header needs functions that keep their identity.
  const open = useCallback(
    (screen: Screen) =>
      openScreen(
        () => setOpened((before) => [...before, screen]),
        () => setOpened((before) => before.slice(0, -1)),
      ),
    [],
  );
  const openSettings = useCallback(() => open('settings'), [open]);

  const screen = opened.at(-1);

  if (screen === 'settings') {
    return (
      <SettingsScreen
        pool={pool}
        onBack={goBack}
        onEditPool={() => open('pool')}
        onProducts={() => open('products')}
        onSafety={() => open('safety')}
      />
    );
  }
  if (screen === 'products') {
    return (
      <ProductsScreen
        onBack={goBack}
        onAdd={(group) => {
          addGroup.current = group;
          open('addProduct');
        }}
      />
    );
  }
  if (screen === 'addProduct') {
    const group = addGroup.current;
    return <AddProductScreen {...(group && { group })} onBack={goBack} />;
  }
  if (screen === 'safety') return <SafetyScreen />;
  if (pool && screen === 'guide') {
    return (
      <GuideScreen
        pool={pool}
        onCalculate={() => open('readings')}
        onSafety={() => open('safety')}
      />
    );
  }
  if (pool && screen === 'readings') {
    return <ReadingsScreen pool={pool} initialShock={opened.includes('guide')} onClose={goHome} />;
  }
  if (pool && !screen) {
    return (
      <div class="home">
        <Home pool={pool} onEditPool={() => open('pool')} onSettings={openSettings} />
        <ReadingsLink onOpen={() => open('readings')} />
        <GuideLink onOpen={() => open('guide')} />
      </div>
    );
  }
  return (
    <PoolForm
      pool={pool}
      onSave={(next) => {
        savePool(next);
        setPool(next);
        // On first use there is no screen to go back to.
        if (screen) goBack();
      }}
      onBack={screen ? goBack : undefined}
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
