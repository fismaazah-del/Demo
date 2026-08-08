import { Doughnut } from 'react-chartjs-2';
import type { ConfidenceLevelKey } from '../api/types';

const LEVEL_COLOR: Record<ConfidenceLevelKey, string> = {
  LOW: '#f87171',
  MODERATE: '#fbbf24',
  HIGH: '#a3e635',
  VERY_HIGH: '#22c55e',
};

const LEVEL_LABEL: Record<ConfidenceLevelKey, string> = {
  LOW: 'Low Confidence',
  MODERATE: 'Moderate Confidence',
  HIGH: 'High Confidence',
  VERY_HIGH: 'Very High Confidence',
};

export function ConfidenceGauge({ score, level }: { score: number; level: ConfidenceLevelKey }) {
  const data = {
    labels: ['Score', 'Remaining'],
    datasets: [
      {
        data: [score, 100 - score],
        backgroundColor: [LEVEL_COLOR[level], '#e2e8f0'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-40 w-40">
        <Doughnut
          data={data}
          options={{
            cutout: '75%',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { enabled: false } },
          }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-slate-900">{score}</span>
          <span className="text-xs text-slate-500">/ 100</span>
        </div>
      </div>
      <span className="mt-2 text-sm font-semibold" style={{ color: LEVEL_COLOR[level] }}>
        {LEVEL_LABEL[level]}
      </span>
    </div>
  );
}
