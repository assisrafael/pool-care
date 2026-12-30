import { useState } from 'preact/hooks';
import { Frame } from './frame.tsx';
import { Home } from './home.tsx';
import { LanguageProvider } from './i18n.tsx';
import { loadPool, savePool } from './pool.storage.ts';
import { PoolForm } from './pool.tsx';
import { ProductsLink, ProductsScreen } from './products.tsx';
import { ReadingsLink, ReadingsScreen } from './readings.tsx';

/** With no pool saved, the pool screen comes first: the rest of the app needs the volume. */
function Screens() {
  const [pool, setPool] = useState(loadPool);
  const [editing, setEditing] = useState(false);

  const [choosing, setChoosing] = useState(false);
  const [testing, setTesting] = useState(false);

  if (choosing) return <ProductsScreen onBack={() => setChoosing(false)} />;
  if (pool && testing) return <ReadingsScreen pool={pool} onBack={() => setTesting(false)} />;
  if (pool && !editing) {
    return (
      <div class="home">
        <Home pool={pool} onEditPool={() => setEditing(true)} />
        <ReadingsLink onOpen={() => setTesting(true)} />
        <ProductsLink onOpen={() => setChoosing(true)} />
      </div>
    );
  }
  return (
    <PoolForm
      pool={pool}
      onSave={(next) => {
        savePool(next);
        setPool(next);
        setEditing(false);
      }}
      onCancel={pool ? () => setEditing(false) : undefined}
    />
  );
}

export function App() {
  return (
    <LanguageProvider>
      <Frame>
        <Screens />
      </Frame>
    </LanguageProvider>
  );
}
