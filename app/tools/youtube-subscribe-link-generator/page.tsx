import Link from 'next/link';
import Panel from '@/Components/MainView/MainPanel/Panel';
import ToolArticle from '@/Components/MainView/MainPanel/ToolArticle';
import { toolMetadata } from '@/lib/seo';
import SubscribeLinkForm from './SubscribeLinkForm';

const title = 'Free YouTube Subscribe Link Generator';
const path = '/tools/youtube-subscribe-link-generator';
const description = 'Paste your YouTube handle or channel URL to get a shareable subscribe link and an HTML snippet for your website.';

export const metadata = toolMetadata(path, {
  title,
  description: 'Turn your YouTube handle or channel URL into a subscribe link. Copy the direct link for sharing or get an HTML snippet for your website. Free, no signup.',
});

export default function YouTubeSubscribeLinkGenerator() {
  return (
    <main>
      <Panel
        title={title}
        description={description}
        backColor="lime"
        extraElements={<SubscribeLinkForm />}
        article={
          <ToolArticle
            name={title}
            path={path}
            description={description}
            sections={[
              {
                heading: 'How to create a YouTube subscribe link',
                body: (
                  <>
                    <ol className="list-decimal space-y-1 pl-5">
                      <li>Enter your handle or paste the URL from your YouTube channel page.</li>
                      <li>Select Generate subscribe link.</li>
                      <li>Copy the link for your profile, newsletter, or video description. Use the HTML snippet in a custom HTML block on your website.</li>
                    </ol>
                    <p className="break-all font-mono text-xs">https://www.youtube.com/@YouTubeCreators?sub_confirmation=1</p>
                    <p><Link className="underline underline-offset-2" href="/tools/qr-code-generator">Create a QR code</Link> to share your subscribe link on printed material.</p>
                  </>
                ),
              },
              {
                heading: 'What happens when someone opens the link?',
                body: (
                  <p>
                    The generator adds <code>sub_confirmation=1</code> to the channel URL. YouTube can show a confirmation prompt in a desktop browser. Viewers still choose whether to subscribe. The YouTube app or a mobile browser may open the channel page directly.
                  </p>
                ),
              },
              {
                heading: 'Can I use a channel ID URL?',
                body: (
                  <p>
                    Yes. Paste the full <code>youtube.com/channel/…</code> URL. The generator also accepts older <code>/c/</code> and <code>/user/</code> channel links. <a className="underline underline-offset-2" href="https://support.google.com/youtube/answer/6180214">YouTube&apos;s guide to channel URLs</a> shows where to find yours.
                  </p>
                ),
              },
            ]}
          />
        }
      />
    </main>
  );
}
