import { useEffect, useMemo, useState } from 'react';
import { LandingView } from './components/LandingView';
import { WrappedStory } from './components/WrappedStory';
import { DEMO_WRAPPED_DATA } from './data/demoData';
import type { MaimaiWrappedData } from './types/maimai';
import { computeWrappedStats } from './utils/analytics';

export type Theme = 'dark' | 'light';

export function App() {
  const [wrappedData, setWrappedData] = useState<MaimaiWrappedData | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('maimai-wrapped-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('maimai-wrapped-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const stats = useMemo(() => {
    if (!wrappedData) return null;
    return computeWrappedStats(wrappedData);
  }, [wrappedData]);

  if (stats) {
    return (
      <WrappedStory
        stats={stats}
        isDemo={isDemo}
        theme={theme}
        onToggleTheme={toggleTheme}
        onExit={() => {
          setWrappedData(null);
          setIsDemo(false);
        }}
      />
    );
  }

  return (
    <LandingView
      theme={theme}
      onToggleTheme={toggleTheme}
      onStartWrapped={(data) => {
        setIsDemo(false);
        setWrappedData(data);
      }}
      onStartDemo={() => {
        setIsDemo(true);
        setWrappedData(DEMO_WRAPPED_DATA);
      }}
    />
  );
}

export default App;
