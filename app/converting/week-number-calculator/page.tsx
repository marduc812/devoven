import { WeekNumberCalculator } from '@/Components/Functions/DateTimeTools';
import { getCurrentWeekSummary } from '@/Components/Functions/DateTimeTools/logic';
import type { Metadata } from 'next';
import { toolMetadata } from '@/lib/seo';

/**
 * Rebuilt hourly so the rendered HTML, title and description carry this week
 * rather than the week of the last deploy. "What week number is it" is the
 * query this page exists for, so the answer has to be in the search result.
 */
export const revalidate = 3600;

const utcToday = () => new Date().toISOString().slice(0, 10);

export function generateMetadata(): Metadata {
  const { report, lastWeek, nextWeek, range } = getCurrentWeekSummary(utcToday());

  return toolMetadata('/converting/week-number-calculator', {
    title: `Current Week Number: Week ${report.isoWeek}, ${report.isoWeekYear} (${range})`,
    description: `This week is week ${report.isoWeek} of ${report.isoWeekYear} (${range}, ISO 8601). Last week was ${lastWeek.isoWeek}, next week is ${nextWeek.isoWeek}. See US week numbers or check any date.`,
  });
}

const page = () => <WeekNumberCalculator serverToday={utcToday()} />;

export default page;
