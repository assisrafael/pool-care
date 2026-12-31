import { useCallback, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Confirm } from './confirm.tsx';
import { goBack, goHome, goHomeThen, openScreen, replaceScreen, startHistory } from './back.ts';
import { Frame, useTabs, type Tab } from './frame.tsx';
import { GuideScreen } from './guide.tsx';
import { HistoryScreen } from './history.tsx';
import { Home } from './home.tsx';
import type { Pool } from './dosing/volume.ts';
import { LanguageProvider, useLanguage, useMessages } from './i18n.tsx';
import { nameOrder, PoolSwitcher } from './pool-switcher.tsx';
import { poolMessages } from './pool.messages.ts';
import {
  addPool,
  changePool,
  choosePool,
  FIRST_POOL,
  loadPool,
  loadPoolList,
  removePool,
  savePool,
} from './pool.storage.ts';
import { PoolForm, type PoolDraft } from './pool.tsx';
import type { Group } from './products.storage.ts';
import { AddProductScreen, ProductsScreen } from './products.tsx';
import { readingsMessages } from './readings.messages.ts';
import { ReadingsScreen } from './readings.tsx';
import { RoutineScreen } from './routine.tsx';
import { SafetyScreen } from './safety.tsx';
import { SettingsScreen } from './settings.tsx';
import { ThemeProvider } from './theme.tsx';
import { loadTreatment } from './treatment.storage.ts';
import { TreatmentScreen } from './treatment.tsx';

type Screen =
  | 'settings'
  | 'pools'
  | 'addPool'
  | 'editPool'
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

  // The pool being edited.
  const editing = useRef(FIRST_POOL);

  // Whether a new test waits for an answer, as a treatment is in progress.
  const [asking, setAsking] = useState(false);
  const text = useMessages(readingsMessages);
  const poolText = useMessages(poolMessages);
  const { language } = useLanguage();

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
  const openPools = useCallback(() => open('pools'), [open]);

  const screen = opened.at(-1);
  // The pool switcher is a drawer over home, not a screen of its own.
  const atHome = !screen || screen === 'pools';

  // The tabs show on their own three screens only, and need a saved pool.
  let tab: Tab | undefined;
  if (pool && atHome) tab = 'home';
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
    return <SettingsScreen onBack={goBack} onSafety={() => open('safety')} />;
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
  function editPool(id: string) {
    editing.current = id;
    open('editPool');
  }

  /** Saves the name and size of a pool already there, or of the first one on first use. */
  function saveChanges(id: string, next: Pool, name: string): boolean {
    const { current, pools } = loadPoolList();
    const renamed = name !== (pools.find((entry) => entry.id === id)?.name ?? '');
    if (id === current) {
      // Kept while the app is open, even when the device refuses to store it.
      savePool(next);
      setPool(next);
      if (renamed) changePool(id, { name });
      return true;
    }
    return changePool(id, { pool: next, ...(renamed && { name }) });
  }

  /** Removes a pool and shows Home. False when the device refuses, which changes nothing. */
  function remove(id: string): boolean {
    const { current, pools } = loadPoolList();
    const compare = nameOrder(language);
    const { defaultName } = poolText;
    const [next] = pools
      .filter((entry) => entry.id !== id)
      .sort((a, b) => compare(a.name ?? defaultName, b.name ?? defaultName));
    if (!removePool(id, next?.id)) return false;
    if (id === current) setPool(loadPool());
    // Leaves no entry behind, so the phone's back cannot return to the pool that is gone.
    goHome();
    return true;
  }

  if (pool && atHome) {
    return (
      <div class="home">
        <Home
          pool={pool}
          onPools={openPools}
          onEditPool={() => editPool(loadPoolList().current)}
          onSettings={openSettings}
          onTreatment={() => open('treatment')}
          onTest={startTest}
          onRoutine={() => open('routine')}
          onGuide={() => open('guide')}
        />
        {screen === 'pools' && (
          <PoolSwitcher
            onChoose={(id) => {
              if (choosePool(id)) setPool(loadPool(id));
              goBack();
            }}
            onEdit={editPool}
            onAdd={() => open('addPool')}
            onClose={goBack}
          />
        )}
        {replaceQuestion}
      </div>
    );
  }
  if (screen === 'addPool') {
    return (
      <PoolForm
        key="add"
        pool={undefined}
        name=""
        nameRequired
        title={poolText.add}
        onBack={goBack}
        onSave={(next, name) => {
          const id = addPool(name, next);
          if (id === undefined || !choosePool(id)) return false;
          setPool(next);
          goHome();
          return true;
        }}
      />
    );
  }
  // What is left is the pool being edited, or the pool to describe on first use.
  const { current, pools } = loadPoolList();
  const id = screen === 'editPool' ? editing.current : current;
  return (
    <PoolForm
      key={id}
      pool={id === current ? pool : loadPool(id)}
      name={pools.find((entry) => entry.id === id)?.name ?? ''}
      nameRequired={id !== FIRST_POOL}
      title={poolText.title}
      onSave={(next, name) => {
        const saved = saveChanges(id, next, name);
        // On first use there is no screen to go back to.
        if (saved && screen) goBack();
        return saved;
      }}
      onRemove={screen && pools.length > 1 ? () => remove(id) : undefined}
      onBack={screen ? goBack : undefined}
      onSettings={screen ? undefined : openSettings}
      draft={pool || screen ? undefined : draft.current}
      onDraft={(next) => {
        if (!screen) draft.current = next;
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
