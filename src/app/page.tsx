'use client';
import dynamic from 'next/dynamic';

// The whole game lives in the browser (saves are local), so skip server rendering.
const App = dynamic(() => import('@/components/App'), { ssr: false, loading: () => <p className="grid min-h-screen place-items-center">Loading…</p> });

export default function Page() {
  return <App />;
}
