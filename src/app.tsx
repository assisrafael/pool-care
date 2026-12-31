import { useCallback, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Confirm } from './confirm.tsx';
import { goBack, goHome, goHomeThen, openScreen, replaceScreen, startHistory } from './back.ts';
import { Frame, useTabs, type Tab } from './frame.tsx';
import { GuideLink, GuideScreen } from './guide.tsx';
import { HistoryScreen } from './history.tsx';
import { Home } from './home.tsx';
import { LanguageProvider, useMessages } from './i18n.tsx';
import { loadPool, savePool } from './pool.storage.ts';
import { PoolForm, type PoolDraft } from './pool.tsx';
import type { Group } from './products.storage.ts';
import { AddProductScreen, ProductsScreen } from './products.tsx';
import { readingsMessages } from './readings.messages.ts';
import { ReadingsLink, ReadingsScreen } from './readings.tsx';
import { RoutineScreen } from './routine.tsx';
import { SafetyScreen } from './safety.tsx';
import { SettingsScreen } from './settings.tsx';
import { ThemeProvider } from './theme.tsx';
import { loadTreatment } from './treatment.storage.ts';
import { TreatmentScreen } from './treatment.tsx';

type Screen =
  | 'settings'
  | 'pool'
  | 'products'
  | 'addProduct'
  | 'history'
  | 'readings'
  | 'retest'
  | 'guide'
  | 'safety'
  | 'treatment'
  | 'routine';

/** With no pool saved, the pool screen comes first: the rest of the app needs the volume. */
function Screens() {
  const [pool, setPool] = useState(loadPool);
  // The screens opened on top of the first one, so that going back returns to the one before.
  const [opened, setOpened] = useState<Screen[]>([]);
  // What was typed on first use, kept while settings is visited.
  const draft = useRef<PoolDraft>(undefined);
  // The purpose of the product being added, when it is already known.
  const addGroup = useRef<Group>(undefined);

  // Whether a new test waits for an answer, as a treatment is in progress.
  const [asking, setAsking] = useState(false);
  const text = useMessages(readingsMessages);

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

  // The tabs show on their own three screens only, and need a saved pool.
  let tab: Tab | undefined;
  if (pool && !screen) tab = 'home';
  else if (pool && (screen === 'history' || screen === 'products')) tab = screen;

  // History and Products are both one screen over home, however often the two are switched.
  const selectTab = useCallback(
    (next: Tab) => {
      if (next === tab) return;
      if (next === 'home') goBack();
      else if (tab === 'home') open(next);
      else replaceScreen(() => setOpened((before) => [...before.slice(0, -1), next]));
    },
    [tab, open],
  );
  useTabs(tab, selectTab);

  // The reading screens of a treatment in progress: no question, as nothing is replaced yet.
  const retest = () => open('retest');

  function startTest() {
    if (loadTreatment()) setAsking(true);
    else open('readings');
  }

  const replaceQuestion = asking && (
    <Confirm
      question={text.replaceQuestion}
      yes={text.replace}
      no={text.keep}
      onYes={() => {
        setAsking(false);
        open('readings');
      }}
      onNo={() => setAsking(false)}
    />
  );

  if (screen === 'settings') {
    return (
      <SettingsScreen
        pool={pool}
        onBack={goBack}
        onEditPool={() => open('pool')}
        onSafety={() => open('safety')}
      />
    );
  }
  if (screen === 'products') {
    return (
      <ProductsScreen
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
  if (screen === 'history') return <HistoryScreen />;
  if (screen === 'safety') return <SafetyScreen />;
  if (screen === 'treatment') {
    return <TreatmentScreen onSafety={() => open('safety')} onRetest={retest} />;
  }
  if (pool && screen === 'routine') {
    return <RoutineScreen pool={pool} onSafety={() => open('safety')} />;
  }
  if (pool && screen === 'guide') {
    return (
      <>
        <GuideScreen pool={pool} onCalculate={startTest} onSafety={() => open('safety')} />
        {replaceQuestion}
      </>
    );
  }
  if (pool && (screen === 'readings' || screen === 'retest')) {
    return (
      <ReadingsScreen
        // A retest opened from a plan starts with nothing typed.
        key={screen}
        pool={pool}
        retest={screen === 'retest'}
        initialShock={screen === 'readings' && opened.includes('guide')}
        onClose={goHome}
        // The readings behind the plan are left first, so back from the retest goes to the plan.
        onRetest={() =>
          goHomeThen(() => {
            open('treatment');
            retest();
          })
        }
      />
    );
  }
  if (pool && !screen) {
    return (
      <div class="home">
        <Home
          pool={pool}
          onEditPool={() => open('pool')}
          onSettings={openSettings}
          onTreatment={() => open('treatment')}
          onRetest={retest}
          onRoutine={() => open('routine')}
        />
        <ReadingsLink onOpen={startTest} />
        <GuideLink onOpen={() => open('guide')} />
        {replaceQuestion}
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
