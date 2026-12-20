import React, { useCallback, useEffect, useState } from 'react';
import {
  HistoryRecord,
  PAGE_ROUTES,
  PageId,
  PromptLanguage,
  ROUTE_TO_PAGE,
  StudioSubTab,
} from './types';
import {
  clearAllHistory,
  deleteHistoryRecord,
  getAllHistory,
  saveHistoryRecord,
} from './lib/historyStore';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AdUnit } from './components/AdUnit';
import { HomePage } from './pages/HomePage';
import { ToolsPage } from './pages/ToolsPage';
import { InspirationPage } from './pages/InspirationPage';
import { TutorialsPage } from './pages/TutorialsPage';
import { FreeFeaturesPage } from './pages/FreeFeaturesPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { ContactPage, PrivacyPolicyPage, TermsPage } from './pages/LegalAndContactPages';

const PAGE_SEO: Record<PageId, { title: string; description: string }> = {
  home: {
    title: 'ImagePrompt.org – Free AI Image to Prompt Generator',
    description:
      'Upload any image and let AI transform it into a detailed, creative and accurate image generation prompt. 100% free with ImagePrompt.org.',
  },
  'image-to-prompt': {
    title: 'Image to Prompt Generator – ImagePrompt.org',
    description:
      'Free AI Image to Prompt studio with 10 generation modes, 7 model formats, batch upload, comparison slider, and 17-point visual analysis.',
  },
  'text-to-prompt': {
    title: 'Text to Prompt Generator – ImagePrompt.org',
    description:
      'Transform a short written idea into a professional image generation prompt formatted for Flux, Midjourney, Stable Diffusion, and JSON.',
  },
  inspiration: {
    title: 'Prompt Inspiration Gallery – ImagePrompt.org',
    description:
      'Explore prompt examples across 10 categories including Photography, Cinematic, Anime, Fantasy, Architecture, and Graphic Design.',
  },
  tutorials: {
    title: 'Prompt Engineering Tutorials – ImagePrompt.org',
    description:
      'Learn how to upload images, format prompts for Midjourney, Flux, Structured, and JSON modes, and customize prompts with AI.',
  },
  'free-features': {
    title: '100% Free Features – ImagePrompt.org',
    description:
      'Discover every free AI prompt tool included on ImagePrompt.org with zero subscriptions, zero credits, and no paywalls.',
  },
  feedback: {
    title: 'Feedback & Feature Requests – ImagePrompt.org',
    description:
      'Share feedback, report bugs, suggest new prompt modes, and rate your experience on ImagePrompt.org.',
  },
  'privacy-policy': {
    title: 'Privacy Policy – ImagePrompt.org',
    description: 'Read how ImagePrompt.org handles uploaded images, browser history, and visitor privacy.',
  },
  terms: {
    title: 'Terms and Conditions – ImagePrompt.org',
    description: 'Review the terms and conditions for using ImagePrompt.org free AI prompt tools.',
  },
  contact: {
    title: 'Contact Us – ImagePrompt.org',
    description: 'Get in touch with the ImagePrompt.org team for support or questions.',
  },
};

function getPageFromPathname(pathname: string): PageId {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return ROUTE_TO_PAGE[clean] || 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    getPageFromPathname(window.location.pathname)
  );
  const [studioTab, setStudioTab] = useState<StudioSubTab>(() =>
    getPageFromPathname(window.location.pathname) === 'text-to-prompt' ? 'text' : 'single'
  );

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('imageprompt_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [language, setLanguage] = useState<PromptLanguage>(() => {
    try {
      const saved = localStorage.getItem('imageprompt_language') as PromptLanguage | null;
      return saved || 'English';
    } catch {
      return 'English';
    }
  });

  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loadedRecord, setLoadedRecord] = useState<HistoryRecord | null>(null);
  const [loadedSampleUrl, setLoadedSampleUrl] = useState<string | null>(null);
  const [loadedTextIdea, setLoadedTextIdea] = useState<string>('');
  const [incomingBatchFiles, setIncomingBatchFiles] = useState<File[]>([]);

  // Apply Tailwind dark class to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('imageprompt_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist language choice
  useEffect(() => {
    try {
      localStorage.setItem('imageprompt_language', language);
    } catch {
      // ignore
    }
  }, [language]);

  // Dynamic SEO document title and meta description
  useEffect(() => {
    const seo = PAGE_SEO[currentPage];
    document.title = seo.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', seo.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', seo.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', seo.description);
  }, [currentPage]);

  // Load IndexedDB history on startup
  useEffect(() => {
    getAllHistory()
      .then((records) => setHistory(records))
      .catch(() => setHistory([]));
  }, []);

  // Browser back/forward routing support
  useEffect(() => {
    const onPopState = () => {
      const nextPage = getPageFromPathname(window.location.pathname);
      setCurrentPage(nextPage);
      if (nextPage === 'text-to-prompt') setStudioTab('text');
      else if (nextPage === 'image-to-prompt') setStudioTab('single');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((page: PageId, subTab?: StudioSubTab) => {
    setCurrentPage(page);
    if (subTab) {
      setStudioTab(subTab);
    } else if (page === 'text-to-prompt') {
      setStudioTab('text');
    } else if (page === 'image-to-prompt') {
      setStudioTab('single');
    }

    const targetUrl = PAGE_ROUTES[page] || '/';
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSaveHistory = useCallback(async (record: HistoryRecord) => {
    setHistory((prev) => [record, ...prev.filter((r) => r.id !== record.id)]);
    await saveHistoryRecord(record);
  }, []);

  const handleDeleteHistory = useCallback(async (id: string) => {
    setHistory((prev) => prev.filter((r) => r.id !== id));
    await deleteHistoryRecord(id);
  }, []);

  const handleClearHistory = useCallback(async () => {
    setHistory([]);
    await clearAllHistory();
  }, []);

  const handleOpenHistoryRecord = useCallback(
    (record: HistoryRecord) => {
      setLoadedSampleUrl(null);
      setLoadedTextIdea('');
      setLoadedRecord(record);
      if (record.kind === 'text') {
        navigate('text-to-prompt', 'text');
      } else {
        navigate('image-to-prompt', 'single');
      }
    },
    [navigate]
  );

  const handleSwitchToBatchWithFiles = useCallback(
    (files?: File[]) => {
      if (files && files.length > 0) {
        setIncomingBatchFiles(files);
      }
      navigate('image-to-prompt', 'batch');
    },
    [navigate]
  );

  const handleOpenInspirationSample = useCallback(
    (imageUrl: string) => {
      setLoadedRecord(null);
      setLoadedTextIdea('');
      setLoadedSampleUrl(imageUrl);
      navigate('image-to-prompt', 'single');
    },
    [navigate]
  );

  const handleUseInTextToPrompt = useCallback(
    (promptText: string) => {
      setLoadedRecord(null);
      setLoadedSampleUrl(null);
      setLoadedTextIdea(promptText);
      navigate('text-to-prompt', 'text');
    },
    [navigate]
  );

  const handleStudioTabChange = useCallback((tab: StudioSubTab) => {
    setStudioTab(tab);
    const nextPage: PageId = tab === 'text' ? 'text-to-prompt' : 'image-to-prompt';
    setCurrentPage(nextPage);
    const targetUrl = PAGE_ROUTES[nextPage];
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
  }, []);

  const handleClearLoaded = useCallback(() => {
    setLoadedRecord(null);
    setLoadedSampleUrl(null);
    setLoadedTextIdea('');
  }, []);

  const handleClearIncomingBatch = useCallback(() => {
    setIncomingBatchFiles([]);
  }, []);

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FAFAFC] dark:bg-[#0A0A10] text-[#111118] dark:text-[#F4F4F8] transition-colors duration-150">
      <Navbar
        currentPage={currentPage}
        onNavigate={(page) => navigate(page)}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        language={language}
        onLanguageChange={setLanguage}
      />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-xl border border-slate-200/80 dark:border-[#232334] bg-white/80 dark:bg-[#12121B]/80 px-3 py-2.5">
            <AdUnit
              adKey="d9277771f6c6ad6eb641e6694c3158ab"
              width={468}
              height={60}
              title="Top Advertisement"
            />
          </div>
        </div>

        {currentPage === 'home' && (
          <HomePage
            language={language}
            onLanguageChange={setLanguage}
            onNavigate={navigate}
            onSaveHistory={handleSaveHistory}
            onSwitchToBatchWithFiles={handleSwitchToBatchWithFiles}
            onOpenInspirationSample={handleOpenInspirationSample}
          />
        )}

        {(currentPage === 'image-to-prompt' || currentPage === 'text-to-prompt') && (
          <ToolsPage
            activeTab={studioTab}
            onTabChange={handleStudioTabChange}
            language={language}
            onLanguageChange={setLanguage}
            history={history}
            onSaveHistory={handleSaveHistory}
            onDeleteHistory={handleDeleteHistory}
            onClearHistory={handleClearHistory}
            onOpenHistoryRecord={handleOpenHistoryRecord}
            loadedRecord={loadedRecord}
            loadedSampleUrl={loadedSampleUrl}
            loadedTextIdea={loadedTextIdea}
            incomingBatchFiles={incomingBatchFiles}
            onSwitchToBatchWithFiles={handleSwitchToBatchWithFiles}
            onClearLoaded={handleClearLoaded}
            onClearIncomingBatch={handleClearIncomingBatch}
          />
        )}

        {currentPage === 'inspiration' && (
          <InspirationPage
            onUseInTextToPrompt={handleUseInTextToPrompt}
            onAnalyzeImageInStudio={handleOpenInspirationSample}
          />
        )}

        {currentPage === 'tutorials' && <TutorialsPage onNavigate={navigate} />}

        {currentPage === 'free-features' && <FreeFeaturesPage onNavigate={navigate} />}

        {currentPage === 'feedback' && <FeedbackPage />}

        {currentPage === 'privacy-policy' && <PrivacyPolicyPage />}

        {currentPage === 'terms' && <TermsPage />}

        {currentPage === 'contact' && <ContactPage />}
      </main>

      <Footer onNavigate={(page) => navigate(page)} />
    </div>
  );
}
