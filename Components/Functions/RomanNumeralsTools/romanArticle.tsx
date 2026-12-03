import React from 'react';
import ToolArticle, { ArticleSection, ArticleFaq } from '@/Components/MainView/MainPanel/ToolArticle';
import { intToRoman } from './logic';

const cell = 'border border-gray-200 px-3 py-1.5 text-left';
const head = `${cell} text-[10px] font-bold uppercase tracking-widest text-gray-500`;
const link = 'underline';

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function Grid({ numbers, columns }: { numbers: number[]; columns: string }) {
    return (
        <ul className={`grid ${columns} gap-px bg-gray-200 border border-gray-200 font-mono text-xs`}>
            {numbers.map(n => (
                <li key={n} className="bg-white px-2 py-1 flex justify-between gap-2">
                    <span className="text-gray-500">{n}</span>
                    <span className="font-bold text-gray-900">{intToRoman(n)}</span>
                </li>
            ))}
        </ul>
    );
}

const sections: ArticleSection[] = [
    {
        heading: 'Roman numeral symbols',
        body: (
            <table className="text-sm border-collapse w-full max-w-xs">
                <thead>
                    <tr>
                        <th scope="col" className={head}>Symbol</th>
                        <th scope="col" className={head}>Value</th>
                    </tr>
                </thead>
                <tbody>
                    {[1, 5, 10, 50, 100, 500, 1000].map(n => (
                        <tr key={n}>
                            <th scope="row" className={`${cell} font-mono text-gray-900`}>{intToRoman(n)}</th>
                            <td className={`${cell} text-gray-700`}>{n}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        ),
    },
    {
        heading: 'How to read and write Roman numerals',
        body: (
            <>
                <p>
                    Add the symbols from left to right, largest first: LXVI is 50 + 10 + 5 + 1 = 66.
                    A smaller symbol in front of a larger one is subtracted instead, so IV is 4 and
                    XC is 90.
                </p>
                <p>
                    Only six subtractive pairs are standard: IV (4), IX (9), XL (40), XC (90),
                    CD (400) and CM (900). I, X, C and M repeat at most three times in a row, and
                    V, L and D never repeat.
                </p>
                <p>
                    To write a number, take it one place at a time. 1987 is 1000 (M), 900 (CM),
                    80 (LXXX) and 7 (VII), which gives MCMLXXXVII.
                </p>
            </>
        ),
    },
    {
        heading: 'Roman numerals 1 to 100',
        body: <Grid numbers={range(1, 100)} columns="grid-cols-2 sm:grid-cols-4 md:grid-cols-5" />,
    },
    {
        heading: 'Years in Roman numerals',
        body: <Grid numbers={range(1980, 2039)} columns="grid-cols-2 sm:grid-cols-3" />,
    },
    {
        heading: 'Related converters',
        body: (
            <p>
                For one direction only, use{' '}
                <a className={link} href="/converting/roman-to-arabic">Roman to Arabic</a> or{' '}
                <a className={link} href="/converting/arabic-to-roman">Arabic to Roman</a>. To add,
                subtract, multiply or divide numerals, use the{' '}
                <a className={link} href="/converting/roman-calculator">Roman numeral calculator</a>.
            </p>
        ),
    },
];

const faq: ArticleFaq[] = [
    {
        question: 'What is 2026 in Roman numerals?',
        answer: `2026 is ${intToRoman(2026)}: MM is 2000, XX is 20 and VI is 6.`,
    },
    {
        question: 'What is the largest number this converter handles?',
        answer: `3999, written ${intToRoman(3999)}. Larger numbers need a bar over a symbol to multiply it by 1,000, which plain text cannot show reliably.`,
    },
    {
        question: 'Why is 4 written IV and not IIII?',
        answer: 'Standard modern notation uses subtraction so that no symbol repeats more than three times. IIII still appears on many clock faces, but this converter rejects it as non-standard.',
    },
    {
        question: 'Is there a Roman numeral for zero?',
        answer: 'No. Roman numerals have no zero and no negative numbers, so the smallest value is I.',
    },
];

export const RomanNumeralArticle = (
    <ToolArticle
        name="Roman Numeral Converter"
        path="/converting/roman-numerals"
        description="Convert numbers to Roman numerals and Roman numerals to numbers, from 1 to 3999, with the steps shown."
        category="UtilitiesApplication"
        sections={sections}
        faq={faq}
    />
);
