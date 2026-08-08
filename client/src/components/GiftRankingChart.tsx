import { Bar } from 'react-chartjs-2';
import type { GiftResultDto } from '../api/types';

const LEVEL_COLORS: Record<string, string> = {
  WEAK: '#cbd5e1',
  EMERGING: '#c4b5fd',
  STRONG: '#8b5cf6',
  EXCEPTIONAL: '#5b21b6',
};

export function GiftRankingChart({ giftResults }: { giftResults: GiftResultDto[] }) {
  const sorted = [...giftResults].sort((a, b) => a.rank - b.rank);

  const data = {
    labels: sorted.map((g) => g.giftName),
    datasets: [
      {
        label: 'Weighted evidence score (1-5)',
        data: sorted.map((g) => g.weightedScore),
        backgroundColor: sorted.map((g) => LEVEL_COLORS[g.evidenceLevel]),
        borderRadius: 6,
      },
    ],
  };

  return (
    <Bar
      data={data}
      options={{
        indexAxis: 'y' as const,
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { min: 0, max: 5, grid: { color: '#f1f5f9' } },
          y: { grid: { display: false } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => `${(ctx.parsed.x ?? 0).toFixed(2)} / 5 - ${sorted[ctx.dataIndex].evidenceLevel}`,
            },
          },
        },
      }}
    />
  );
}
