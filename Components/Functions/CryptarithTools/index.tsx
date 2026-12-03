'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Panel from '@/Components/MainView/MainPanel/Panel';
import {
  CopyButton,
  ErrorNote,
  Field,
  PresetRow,
  SectionTitle,
  StatTile,
} from '@/Components/MainView/MainPanel/ResultUI';
import { segOff, segOn } from '@/Components/MainView/MainPanel/formControls';
import { useShareLink } from '@/Components/Functions/ShareLink';
import { parsePuzzle, solveCryptarith } from './logic';

const PRESETS = ['SEND + MORE = MONEY', 'BASE + BALL = GAMES', 'TWO + TWO = FOUR'].map(
  value => ({ label: value, value })
);

type Solution = Record<string, number>;

const toNumber = (word: string, solution: Solution) =>
  Array.from(word, ch => solution[ch]).join('');

const equation = (addends: string[], sum: string, solution: Solution) =>
  `${addends.map(w => toNumber(w, solution)).join(' + ')} = ${toNumber(sum, solution)}`;

/** One word of the column sum: each letter over the digit it stands for, right-aligned. */
function WordRow({
  word,
  width,
  solution,
  operator,
  total = false,
}: {
  word: string;
  width: number;
  solution: Solution;
  operator?: string;
  total?: boolean;
}) {
  return (
    <tr className={total ? 'border-t-2 border-gray-900' : ''}>
      <th scope="row" className="pr-3 font-mono text-lg font-normal text-gray-500">
        <span className="sr-only">{word}</span>
        <span aria-hidden="true">{operator}</span>
      </th>
      {Array.from({ length: width - word.length }, (_, i) => (
        <td key={`pad-${i}`} />
      ))}
      {Array.from(word, (letter, i) => (
        <td key={i} className="p-0.5">
          <div
            className={`w-10 sm:w-12 py-1.5 flex flex-col items-center border font-mono ${
              total ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-gray-200'
            }`}
          >
            <span className="text-[10px] font-bold text-gray-500">{letter}</span>
            <span className="text-xl font-black text-gray-900">{solution[letter]}</span>
          </div>
        </td>
      ))}
    </tr>
  );
}

export function CryptarithSolver() {
  const [input, setInput] = useState(PRESETS[0].value);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const from = p.get('from');
    if (from) setInput(from);
  }, []);

  // Mirrors the params read above, so the header's copy-link button carries them.
  useShareLink({ from: input })

  const result = useMemo(() => solveCryptarith(input), [input]);
  const words = useMemo(
    () => (input.trim() && !result.error ? parsePuzzle(input) : null),
    [input, result.error]
  );

  const change = (value: string) => {
    setInput(value);
    setSelected(0);
  };

  const { solutions, uniqueLetters } = result;
  const solution: Solution | undefined = solutions[selected] ?? solutions[0];
  const capped = solutions.length >= 50;
  const width = words ? Math.max(...[...words.addends, words.sum].map(w => w.length)) : 0;

  return (
    <Panel
      title="Cryptarithmetic Solver"
      description="Solve cryptarithmetic puzzles where letters represent unique digits. Enter a puzzle like [1 SEND + MORE = MONEY 2]. Each unique letter maps to a unique digit 0–9. Leading digits cannot be 0. Supports up to 8 unique letters."
      backColor="lime"
      extraElements={
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <Field
              label="Puzzle"
              value={input}
              onChange={change}
              placeholder="SEND + MORE = MONEY"
            />
            <PresetRow presets={PRESETS} onPick={change} />
          </div>

          {result.error && (
            <div role="alert">
              <ErrorNote>{result.error}</ErrorNote>
            </div>
          )}

          {!input.trim() && (
            <div className="border border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-sm text-gray-500">
              Enter a puzzle to see its digit assignments.
            </div>
          )}

          {words && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <StatTile
                  label="Solutions"
                  value={capped ? '50+' : solutions.length}
                  hint={
                    capped
                      ? 'showing the first 50'
                      : solutions.length === 1
                        ? 'unique'
                        : solutions.length === 0
                          ? 'no assignment works'
                          : 'pick one below'
                  }
                />
                <StatTile
                  label="Unique letters"
                  value={uniqueLetters.length}
                  hint={uniqueLetters.join(' ')}
                />
              </div>

              {solution ? (
                <div className="flex flex-col gap-3">
                  <SectionTitle
                    note={<CopyButton text={equation(words.addends, words.sum, solution)} label="equation" />}
                  >
                    {solutions.length > 1 ? `Solution ${solutions.indexOf(solution) + 1}` : 'Solution'}
                  </SectionTitle>

                  <div className="overflow-x-auto">
                    <table className="border-collapse w-fit">
                      <tbody>
                        {words.addends.map((word, i) => (
                          <WordRow
                            key={i}
                            word={word}
                            width={width}
                            solution={solution}
                            operator={i > 0 ? '+' : undefined}
                          />
                        ))}
                        <WordRow word={words.sum} width={width} solution={solution} operator="=" total />
                      </tbody>
                    </table>
                  </div>

                  <p className="font-mono text-sm text-gray-700 break-all">
                    {equation(words.addends, words.sum, solution)}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No solution. No way of giving each letter its own digit makes this sum true
                  without a leading zero.
                </p>
              )}

              {solutions.length > 1 && (
                <div className="flex flex-col gap-3">
                  <SectionTitle
                    note={
                      <CopyButton
                        text={solutions.map(s => equation(words.addends, words.sum, s)).join('\n')}
                        label="all solutions"
                        verb="copy all"
                      />
                    }
                  >
                    All solutions
                  </SectionTitle>
                  <div className="flex flex-wrap gap-1.5 max-h-64 overflow-y-auto">
                    {solutions.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={s === solution}
                        onClick={() => setSelected(i)}
                        className={`font-mono ${s === solution ? segOn : segOff}`}
                      >
                        {equation(words.addends, words.sum, s)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      }
    />
  );
}
