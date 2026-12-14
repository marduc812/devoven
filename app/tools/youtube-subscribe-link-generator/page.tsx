import Link from 'next/link';
import { toolMetadata } from '@/lib/seo';
import SubscribeLinkForm from './SubscribeLinkForm';

const title = 'Free YouTube Subscribe Link Generator';

export const metadata = toolMetadata('/tools/youtube-subscribe-link-generator', {
  title,
  description: 'Turn your YouTube handle or channel URL into a subscribe link. Copy the direct link for sharing or get an HTML snippet for your website. Free, no signup.',
});

export default function YouTubeSubscribeLinkGenerator() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-slate-900 sm:px-8 sm:py-14 dark:text-slate-100">
      <header className="mb-7">
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
          Paste your YouTube handle to create a subscribe link you can share and an HTML snippet you can add to your website.
        </p>
      </header>

      <SubscribeLinkForm />

      <article className="mt-10 max-w-3xl space-y-6 text-slate-700 dark:text-slate-300">
        <section>
          <h2 className="mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100">How to create a YouTube subscribe link</h2>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Copy the @handle or URL from your YouTube channel page.</li>
            <li>Paste it into the generator and select Generate subscribe link.</li>
            <li>Copy the link for your profile, newsletter, or video description. Use the HTML snippet in a custom HTML block on your website.</li>
          </ol>
          <p className="mt-3 break-all text-sm">
            Example link <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">https://www.youtube.com/@YouTubeCreators?sub_confirmation=1</code>
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100">What happens when someone opens the link?</h2>
          <p>
            The generator adds <code>sub_confirmation=1</code> to the channel URL. YouTube can show a confirmation prompt in a desktop browser. Viewers still choose whether to subscribe. The YouTube app or a mobile browser may open the channel page directly.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100">Can I use a channel ID URL?</h2>
          <p>
            Yes. Paste the full <code>youtube.com/channel/…</code> URL. The generator also accepts older <code>/c/</code> and <code>/user/</code> channel links. <a className="underline underline-offset-2" href="https://support.google.com/youtube/answer/6180214">YouTube&apos;s guide to channel URLs</a> shows where to find yours.
          </p>
        </section>

        <p><Link className="underline underline-offset-2" href="/tools/qr-code-generator">Create a QR code</Link> if you want to share your subscribe link on printed material.</p>
      </article>
    </main>
  );
}
