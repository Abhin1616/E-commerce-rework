import { Bar } from 'react-chartjs-2';
import { BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

export default function SalesChart({ labels, values, format }) {
    return (
        <div className="h-72">
            <Bar aria-label={labels.map((l, i) => `${l}: ${format(values[i])}`).join(', ')} role="img"
                data={{ labels, datasets: [{ data: values, backgroundColor: '#9C5A25', hoverBackgroundColor: '#2A1A12', borderRadius: 8, maxBarThickness: 36 }] }}
                options={{
                    maintainAspectRatio: false,
                    plugins: { tooltip: { callbacks: { label: (c) => format(c.parsed.y) } } },
                    scales: { x: { grid: { display: false } }, y: { beginAtZero: true, border: { display: false }, ticks: { precision: 0 } } },
                }} />
        </div>
    );
}
