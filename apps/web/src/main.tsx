import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { App, ItemDetailPage } from './App';
import './styles.css';
import './search-ui.css';

const HighlightPreview = lazy(() =>
  import('./HighlightPreview').then((module) => ({ default: module.HighlightPreview })),
);

const itemMatch = window.location.pathname.match(/^\/items\/([^/]+)\/?$/);
const page =
  window.location.pathname === '/preview/highlights' ? (
    <Suspense
      fallback={
        <main className="highlight-preview">
          <p>Đang tải bản preview...</p>
        </main>
      }
    >
      <HighlightPreview />
    </Suspense>
  ) : itemMatch ? (
    <ItemDetailPage slug={decodeURIComponent(itemMatch[1])} />
  ) : (
    <App />
  );
createRoot(document.getElementById('root')!).render(<StrictMode>{page}</StrictMode>);
