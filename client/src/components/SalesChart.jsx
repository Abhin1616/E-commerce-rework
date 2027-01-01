import { Bar } from 'react-chartjs-2';
import { BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

export default function SalesChart({ labels, values, format }) {
    return (
        <div className="h-72">
            <Bar aria-label={labels.map((l, i) => `${l}: ${format(values[i])}`).join(', ')} role="img"
                data={{ labels, datasets: [{ data: values, backgroundColor: '#9C5A25', hoverBackgroundColor: '#2A1A12', borderRadius: 6, maxBarThickness: 36 }] }}
                options={{
                    maintainAspectRatio: false,
                    // Hovering anywhere above a day shows it, even when its bar is empty.
                    interaction: { mode: 'index', intersect: false },
                    plugins: { tooltip: { callbacks: { label: (c) => format(c.parsed.y) } } },
                    scales: { x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkipPadding: 12 } }, y: { beginAtZero: true, suggestedMax: 5, border: { display: false }, ticks: { precision: 0 } } },
                }} />
        </div>
    );
}
