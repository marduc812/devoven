'use client';

import { useState, type FormEvent } from 'react';
import { createSubscribeLink } from './subscribeLink';

const fieldClass = 'w-full min-w-0 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 dark:border-slate-600 dark:bg-slate-950';

export default function SubscribeLinkForm() {
  const [channel, setChannel] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [status, setStatus] = useState('');
  const html = link ? `<a href="${link}">Subscribe on YouTube</a>` : '';

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = createSubscribeLink(channel);
    setLink(result);
    setError(!result);
    setStatus(result ? 'Subscribe link and HTML are ready.' : '');
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(label + ' copied.');
    } catch {
      setStatus('Clipboard unavailable. Select and copy the text from the field.');
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-slate-700 dark:bg-slate-900">
      <form onSubmit={generate}>
        <label className="block text-sm font-semibold" htmlFor="youtube-channel">YouTube handle or channel URL</label>
        <input
          id="youtube-channel"
          className={`mt-2 ${fieldClass}`}
          value={channel}
          onChange={(event) => {
            setChannel(event.target.value);
            setLink(null);
            setError(false);
            setStatus('');
          }}
          placeholder="@YouTubeCreators"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error}
          aria-describedby={error ? 'youtube-channel-error' : 'youtube-channel-hint'}
        />
        {error ? (
          <p id="youtube-channel-error" role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">Enter a YouTube handle or a channel URL, such as @YouTubeCreators.</p>
        ) : (
          <p id="youtube-channel-hint" className="mt-2 text-sm text-slate-600 dark:text-slate-300">Paste your @handle or copy the URL from your channel page.</p>
        )}
        <button type="submit" className="mt-5 w-full rounded-lg bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800 sm:w-auto">
          Generate subscribe link
        </button>
      </form>

      {link && (
        <div className="mt-6 space-y-4 border-t border-slate-200 pt-5 dark:border-slate-700">
          <div>
            <label htmlFor="youtube-subscribe-link" className="text-sm font-semibold">Subscribe link</label>
            <div className="mt-2 flex items-start gap-2">
              <input id="youtube-subscribe-link" className={fieldClass} value={link} readOnly onFocus={(event) => event.target.select()} />
              <button type="button" className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800" onClick={() => copy(link, 'Link')} aria-label="Copy subscribe link">Copy</button>
            </div>
            <a href={link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm underline underline-offset-2">Open in YouTube</a>
          </div>
          <div>
            <label htmlFor="youtube-subscribe-html" className="text-sm font-semibold">HTML code snippet</label>
            <div className="mt-2 flex items-start gap-2">
              <textarea id="youtube-subscribe-html" className={`font-mono ${fieldClass}`} rows={3} value={html} readOnly onFocus={(event) => event.target.select()} />
              <button type="button" className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800" onClick={() => copy(html, 'HTML')} aria-label="Copy HTML snippet">Copy</button>
            </div>
          </div>
        </div>
      )}
      <p role="status" className="empty:mt-0 mt-3 text-sm text-slate-600 dark:text-slate-300">{status}</p>
    </div>
  );
}
