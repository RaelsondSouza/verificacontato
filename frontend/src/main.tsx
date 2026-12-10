import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import { Layout, savedTheme } from './components/Layout';
import { Spinner } from './components/ui';
import { HomePage } from './pages/HomePage';
import { ReportPage } from './pages/ReportPage';
import { CommunityPage } from './pages/CommunityPage';
import { AssistantPage } from './pages/AssistantPage';
import { ProtectionPage } from './pages/ProtectionPage';
import { AboutPage, PrivacyPage, NotFoundPage } from './pages/InfoPages';

// Aplica o tema salvo antes do primeiro desenho da página (evita piscar no tema errado).
document.documentElement.dataset.tema = savedTheme();
import { ContestPage } from './pages/ContestPage';

// O painel administrativo é carregado à parte: o site público fica mais leve.
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<div className="p-8"><Spinner label="Carregando painel…" /></div>}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="denunciar" element={<ReportPage />} />
          <Route path="comunidade" element={<CommunityPage />} />
          <Route path="ajuda" element={<AssistantPage />} />
          <Route path="protecao" element={<ProtectionPage />} />
          <Route path="sobre" element={<AboutPage />} />
          <Route path="privacidade" element={<PrivacyPage />} />
          <Route path="contestar" element={<ContestPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
