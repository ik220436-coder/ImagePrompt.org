import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { submitContactForm } from '../lib/api';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-200 dark:border-[#232334] pb-6">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          ImagePrompt.org · Effective December 2026
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111118] dark:text-white">
          Privacy Policy
        </h1>
      </div>

      <div className="space-y-6 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            1. Overview
          </h2>
          <p>
            ImagePrompt.org is a 100% free AI image-to-prompt and text-to-prompt web platform. We do not require account registration, payment information, or personal profiles to use any tool on this website.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            2. Uploaded Images & Prompt Processing
          </h2>
          <p>
            When you upload an image or submit text for prompt generation, your input is transmitted securely over HTTPS to our server and forwarded to the Google AI Studio Gemini API solely to perform the visual analysis or prompt enhancement you requested. ImagePrompt.org does not maintain a permanent cloud gallery of your uploaded images.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            3. Local Browser Storage (IndexedDB & localStorage)
          </h2>
          <p>
            Your Prompt History, theme preference (light/dark mode), and selected prompt output language are stored locally inside your own browser using IndexedDB and localStorage. You can inspect, delete individual records, or clear your entire history at any time from the Prompt History tab.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            4. Feedback & Contact Submissions
          </h2>
          <p>
            If you voluntarily submit feedback, a bug report, or a contact inquiry, we use the information you provide only to troubleshoot issues, improve ImagePrompt.org, or respond to your message. We never sell or rent visitor information.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            5. Data Safety Reminder
          </h2>
          <p>
            Please avoid uploading confidential personal documents, government IDs, or private sensitive media into any online AI analysis tool.
          </p>
        </section>
      </div>
    </article>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-slate-200 dark:border-[#232334] pb-6">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          ImagePrompt.org · Effective December 2026
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111118] dark:text-white">
          Terms and Conditions
        </h1>
      </div>

      <div className="space-y-6 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            1. Free Access Model
          </h2>
          <p>
            All tools on ImagePrompt.org are provided free of charge with no subscriptions, paid tiers, or credit fees. Because AI requests rely on the Google AI Studio Gemini API Free Tier, service availability is subject to upstream free-tier rate limits.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            2. User Content & Rights
          </h2>
          <p>
            You retain all rights to the images you upload and the text prompts you generate or edit on ImagePrompt.org. You agree to upload only images that you have the legal right to use and to refrain from submitting unlawful, abusive, or harmful content.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            3. Prompt Formatting Options
          </h2>
          <p>
            Formatting presets such as Flux, Midjourney, and Stable Diffusion structure prompt text to match common community conventions. ImagePrompt.org is an independent free prompt-engineering platform and is not affiliated with or endorsed by third-party image generator vendors.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
            4. Service Provided As-Is
          </h2>
          <p>
            ImagePrompt.org is provided on an "as-is" and "as-available" basis. While we strive for accurate, grounded visual descriptions, AI-generated prompts should always be reviewed before commercial or publication use.
          </p>
        </section>
      </div>
    </article>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await submitContactForm({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccessMsg(res.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111118] dark:text-white">
          Contact ImagePrompt.org
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Questions about prompt formatting, technical support, or accessibility? Send us a direct message below.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-200/80 dark:border-[#232334] text-sm text-slate-600 dark:text-slate-300">
          <div className="w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-[#111118] dark:text-white">Direct Support</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              support@imageprompt.org · Replies typically within 1–2 business days
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="How can we help?"
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details of your question or request..."
              className="w-full p-3.5 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600 resize-y"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-800 dark:text-red-200"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-sm text-emerald-800 dark:text-emerald-200"
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? 'Sending Message...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};
