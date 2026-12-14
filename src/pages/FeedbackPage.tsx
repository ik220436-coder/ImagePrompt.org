import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Star } from 'lucide-react';
import { submitFeedback } from '../lib/api';

type FeedbackKind = 'feedback' | 'bug' | 'feature';

export const FeedbackPage: React.FC = () => {
  const [type, setType] = useState<FeedbackKind>('feedback');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (message.trim().length < 6) {
      setErrorMsg('Please share a few words (at least 6 characters) before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitFeedback({
        type,
        rating,
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setSuccessMsg(res.message);
      setMessage('');
      setName('');
      setEmail('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111118] dark:text-white">
          Share Feedback with ImagePrompt.org
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Help us keep ImagePrompt.org fast, accurate, and free for everyone. Report a bug, suggest a new prompt mode, or rate your experience.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 sm:p-8 space-y-6"
      >
        {/* Category Selector */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Submission Type
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'feedback', label: 'General Feedback' },
                { id: 'bug', label: 'Report a Bug' },
                { id: 'feature', label: 'Suggest Feature' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setType(opt.id)}
                className={`h-10 px-3 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                  type === opt.id
                    ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                    : 'border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-slate-700 dark:text-slate-300 hover:border-violet-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Rating */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Rate Your Experience
          </span>
          <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Experience rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoverRating || rating);
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} out of 5 stars`}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1C1C2B] cursor-pointer transition-colors"
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      active
                        ? 'fill-violet-600 text-violet-600 dark:fill-violet-400 dark:text-violet-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              );
            })}
            <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {rating} / 5
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="fb-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Name (Optional)
            </label>
            <input
              id="fb-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="fb-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email (Optional)
            </label>
            <input
              id="fb-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="fb-message" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {type === 'bug'
              ? 'Describe the issue and steps to reproduce'
              : type === 'feature'
              ? 'Describe the feature or prompt mode you would like'
              : 'Your feedback'}
          </label>
          <textarea
            id="fb-message"
            required
            rows={5}
            maxLength={3000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your thoughts here..."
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
          {submitting ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
};
