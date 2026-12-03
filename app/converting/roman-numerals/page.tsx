import type { Metadata } from 'next';
import { RomanNumerals } from '@/Components/Functions/RomanNumeralsTools';
import { toolMetadata } from '@/lib/seo';

export const metadata: Metadata = toolMetadata('/converting/roman-numerals', {
  title: 'Roman Numeral Converter: Numbers to Roman and Back',
  description: 'Convert numbers to Roman numerals or Roman numerals to numbers, 1 to 3999. Shows the steps, with charts for 1–100 and years such as 2026 (MMXXVI).',
});

export default function Page() {
  return <RomanNumerals />;
}
