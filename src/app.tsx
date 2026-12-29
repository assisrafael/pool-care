import { Frame } from './frame.tsx';
import { Home } from './home.tsx';
import { LanguageProvider } from './i18n.tsx';

export function App() {
  return (
    <LanguageProvider>
      <Frame>
        <Home />
      </Frame>
    </LanguageProvider>
  );
}
