'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '../ui/chart';

const config = { count: { label: 'Messages', color: 'var(--color-red)' } } satisfies ChartConfig;

/** Messages per week as bars. The numbers are also in a table for screen readers (see the page). */
export function MessagesChart({ weeks }: { weeks: { label: string; count: number }[] }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-48 w-full" aria-hidden>
      <BarChart data={weeks} margin={{ left: -24, right: 4, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
        <Bar dataKey="count" fill="var(--color-count)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}
