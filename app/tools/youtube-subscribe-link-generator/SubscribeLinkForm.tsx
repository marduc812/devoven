'use client';

import { useState, type FormEvent } from 'react';
import { createSubscribeLink } from './subscribeLink';

import {
  btnClass,
  btnSecondaryClass,
  errorClass,
  hintClass,
  inputClass,
  labelClass,
  paneClass,
} from '@/Components/MainView/MainPanel/formControls';

export default function SubscribeLinkForm() {
  const [channel, setChannel] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [status, setStatus] = useState('');
  const showHandlePrefix = !channel.includes('/');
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
    <div className="max-w-3xl">
      <form onSubmit={generate}>
        <label className={labelClass} htmlFor="youtube-channel">YouTube handle or channel URL</label>
        <div className="flex">
          {showHandlePrefix && (
            <span className="flex items-center border border-r-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-700" aria-hidden="true">@</span>
          )}
          <input
            id="youtube-channel"
            className={`${inputClass} min-w-0`}
            value={channel}
            onChange={(event) => {
              setChannel(event.target.value.trimStart().replace(/^@/, ''));
              setLink(null);
              setError(false);
              setStatus('');
            }}
            placeholder="YouTubeCreators"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={error}
            aria-describedby={error ? 'youtube-channel-error' : 'youtube-channel-hint'}
          />
        </div>
        {error ? (
          <p id="youtube-channel-error" role="alert" className={`mt-1 ${errorClass}`}>Enter a YouTube handle or channel URL.</p>
        ) : (
          <p id="youtube-channel-hint" className={hintClass}>Enter your handle or paste your channel URL.</p>
        )}
        <button type="submit" className={`mt-4 ${btnClass}`}>
          Generate subscribe link
        </button>
      </form>

      {link && (
        <div className="mt-6 space-y-4 border-t border-gray-200 pt-5">
          <div>
            <label htmlFor="youtube-subscribe-link" className={labelClass}>Subscribe link</label>
            <div className="flex items-start gap-2">
              <input id="youtube-subscribe-link" className={`${paneClass} min-w-0`} value={link} readOnly onFocus={(event) => event.target.select()} />
              <button type="button" className={btnSecondaryClass} onClick={() => copy(link, 'Link')} aria-label="Copy subscribe link">Copy</button>
            </div>
            <a href={link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm underline underline-offset-2">Open in YouTube</a>
          </div>
          <div>
            <label htmlFor="youtube-subscribe-html" className={labelClass}>HTML code snippet</label>
            <div className="flex items-start gap-2">
              <textarea id="youtube-subscribe-html" className={`${paneClass} min-w-0`} rows={3} value={html} readOnly onFocus={(event) => event.target.select()} />
              <button type="button" className={btnSecondaryClass} onClick={() => copy(html, 'HTML')} aria-label="Copy HTML snippet">Copy</button>
            </div>
          </div>
        </div>
      )}
      <p role="status" className={hintClass}>{status}</p>
    </div>
  );
}
