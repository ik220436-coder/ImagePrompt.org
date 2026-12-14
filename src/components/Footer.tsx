import React from 'react';
import { PageId } from '../types';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const link = (page: PageId, label: string) => (
    <a
      href={page === 'home' ? '/' : `/${page}`}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(page);
      }}
      className="text-sm text-slate-600 dark:text-slate-400 hover:text-violet-700 dark:hover:text-violet-400 transition-colors"
    >
      {label}
    </a>
  );

  return (
    <footer className="border-t border-slate-200 dark:border-[#232334] bg-white dark:bg-[#0D0D14] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80 dark:border-[#232334]">
          <div className="md:col-span-5 space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="inline-flex items-center gap-2.5"
            >
              <span className="w-8 h-8 rounded-lg bg-violet-700 dark:bg-violet-600 flex items-center justify-center text-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" />
                  <circle cx="9.5" cy="9.5" r="2" fill="currentColor" />
                  <path d="M5 17L10.5 12L14 15.5L16.5 13L19 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-[#111118] dark:text-white">
                ImagePrompt.org
              </span>
            </a>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              A 100% free AI image-to-prompt and text-to-prompt studio. Analyze visual details accurately and format prompts for Flux, Midjourney, Stable Diffusion, JSON, and structured workflows without paywalls or subscriptions.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              Free forever · No credits required · Local browser prompt history
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-[#111118] dark:text-white">AI Tools</h3>
            <ul className="space-y-2.5">
              <li>{link('image-to-prompt', 'Image to Prompt')}</li>
              <li>{link('text-to-prompt', 'Text to Prompt')}</li>
              <li>{link('free-features', 'Free Features')}</li>
              <li>{link('inspiration', 'Inspiration')}</li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-[#111118] dark:text-white">Resources</h3>
            <ul className="space-y-2.5">
              <li>{link('tutorials', 'Tutorials')}</li>
              <li>{link('feedback', 'Feedback')}</li>
              <li>{link('contact', 'Contact Us')}</li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-[#111118] dark:text-white">Legal & Trust</h3>
            <ul className="space-y-2.5">
              <li>{link('privacy-policy', 'Privacy Policy')}</li>
              <li>{link('terms', 'Terms and Conditions')}</li>
              <li>{link('home', 'Home')}</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-500">
          <p>© {new Date().getFullYear()} ImagePrompt.org. All tools are 100% free for every visitor.</p>
          <p>Powered by Google AI Studio Gemini Free Tier</p>
        </div>
      </div>
    </footer>
  );
};
