import { Radar } from 'react-chartjs-2';
import type { DomainAverages } from '../api/types';

const DOMAIN_LABELS: Record<keyof DomainAverages, string> = {
  SELF: 'Self',
  HISTORICAL: 'Historical',
  EXTERNAL: 'External',
  PRACTICAL: 'Practical',
};

export function DomainRadarChart({ domainAverages }: { domainAverages: DomainAverages }) {
  const keys: (keyof DomainAverages)[] = ['SELF', 'HISTORICAL', 'EXTERNAL', 'PRACTICAL'];

  const data = {
    labels: keys.map((k) => DOMAIN_LABELS[k]),
    datasets: [
      {
        label: 'Evidence strength',
        data: keys.map((k) => domainAverages[k]),
        backgroundColor: 'rgba(139, 92, 246, 0.25)',
        borderColor: '#7c3aed',
        pointBackgroundColor: '#7c3aed',
      },
    ],
  };

  return (
    <Radar
      data={data}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0,
            max: 5,
            ticks: { stepSize: 1, backdropColor: 'transparent' },
            grid: { color: '#e2e8f0' },
            pointLabels: { font: { size: 11 } },
          },
        },
        plugins: { legend: { display: false } },
      }}
    />
  );
}
