import { homeMessages } from './home.messages.ts';
import { useMessages } from './i18n.tsx';

export function Home() {
  const text = useMessages(homeMessages);
  return <p>{text.intro}</p>;
}
