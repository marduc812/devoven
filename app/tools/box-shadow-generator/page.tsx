import type { Metadata } from 'next';
import Link from 'next/link';
import Panel from '@/Components/MainView/MainPanel/Panel';
import { toolMetadata } from '@/lib/seo';
import ShadowEditor from './shadow-editor';

export const metadata: Metadata = toolMetadata('/tools/box-shadow-generator', {
  title: 'Box Shadow CSS Generator with Live Preview | DevOven',
  description: 'Generate layered and inset CSS box shadows with a live preview. Adjust offset, blur, spread, color, and opacity, then copy the box-shadow declaration.',
});

export default function Page() {
  return (
    <Panel
      title="Box Shadow CSS Generator"
      description="Test CSS box shadows in a live preview. Start with a preset or build your own layers, then copy the CSS."
      backColor="lime"
      extraElements={<ShadowEditor />}
      article={
        <section className="border-t border-gray-200 px-8 py-8 md:px-12" aria-labelledby="box-shadow-syntax">
          <div className="mx-auto max-w-6xl">
            <h2 id="box-shadow-syntax" className="text-xl font-bold text-gray-900">How CSS box shadows work</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">
              A <code>box-shadow</code> starts with horizontal and vertical offsets. Positive values move the shadow
              right and down. Blur softens the edge, while spread grows or shrinks the shadow. The color can include
              an alpha value for transparency.
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">
              Add <code>inset</code> to draw a shadow inside the box. For multiple shadows, separate each layer with
              a comma. The first layer appears on top when shadows overlap.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-700">
              <a className="underline underline-offset-4" href="https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-shadow">
                MDN box-shadow reference
              </a>
              <Link className="underline underline-offset-4" href="/converting/css-gradient">CSS gradient generator</Link>
              <Link className="underline underline-offset-4" href="/tools/css-grid">CSS grid generator</Link>
            </div>
          </div>
        </section>
      }
    />
  );
}
