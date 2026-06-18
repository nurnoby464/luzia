"use client";

import { useEffect, useRef, useState } from "react";
import { Chart, ArcElement, Tooltip, Legend, DoughnutController } from "chart.js";

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

const PRODUCTS = [
    "Jamdani sharee",
    "Cotton sharee",
    "Moshlim sharee",
    "Panjabi",
    "Handicraft",
    "Katan sharee",
    "Silk sharee",
    "Nakshi kantha",
];

const COLORS = [
    "#534AB7", "#1D9E75", "#D85A30", "#378ADD",
    "#BA7517", "#D4537E", "#639922", "#888780",
];

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const YEARLY_DATA: Record<number, number[]> = {
    2026: [1240, 980, 870, 760, 430, 390, 310, 210],
    2025: [1580, 1120, 990, 840, 520, 470, 380, 260],
    2024: [1350, 1050, 880, 720, 490, 420, 340, 230],
};

const MONTHLY_DATA: Record<number, number[][]> = {
    2026: [
        [110, 95, 78, 68, 38, 35, 28, 19], [105, 88, 74, 65, 37, 33, 27, 18], [120, 100, 82, 72, 40, 37, 30, 21], [115, 97, 80, 70, 39, 35, 29, 20],
        [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    2025: [
        [125, 98, 82, 70, 42, 38, 30, 22], [118, 92, 77, 65, 39, 35, 28, 20], [132, 105, 88, 74, 45, 41, 32, 23], [128, 101, 84, 71, 43, 39, 31, 21],
        [140, 110, 92, 78, 47, 43, 34, 24], [135, 107, 90, 76, 46, 42, 33, 23], [145, 114, 96, 81, 49, 44, 35, 25], [150, 118, 99, 84, 51, 46, 37, 26],
        [138, 109, 91, 77, 47, 43, 34, 24], [130, 103, 86, 73, 44, 40, 32, 22], [142, 112, 94, 80, 48, 44, 35, 25], [155, 122, 102, 87, 52, 47, 38, 27],
    ],
    2024: [
        [112, 88, 73, 62, 37, 34, 27, 19], [106, 83, 69, 58, 35, 32, 25, 18], [118, 93, 78, 66, 40, 36, 29, 20], [115, 90, 75, 63, 38, 35, 28, 19],
        [125, 98, 82, 70, 42, 38, 30, 21], [120, 95, 79, 67, 41, 37, 29, 20], [128, 101, 84, 72, 43, 39, 31, 22], [132, 104, 87, 74, 45, 41, 33, 23],
        [122, 96, 80, 68, 41, 37, 30, 21], [116, 91, 76, 65, 39, 35, 28, 20], [126, 99, 83, 70, 42, 38, 30, 21], [130, 102, 86, 73, 44, 40, 32, 22],
    ],
};

const YEARS = [2026, 2025, 2024];

export default function PieChart() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<Chart | null>(null);

    const [viewType, setViewType] = useState<"yearly" | "monthly">("yearly");
    const [selectedYear, setSelectedYear] = useState(2026);
    const [selectedMonth, setSelectedMonth] = useState(0);

    const getRawData = () =>
        viewType === "yearly"
            ? YEARLY_DATA[selectedYear]
            : MONTHLY_DATA[selectedYear][selectedMonth];

    const getSorted = () => {
        const raw = getRawData();
        const total = raw.reduce((a, b) => a + b, 0);
        return PRODUCTS
            .map((name, i) => ({
                name,
                color: COLORS[i],
                sales: raw[i],
                pct: total > 0 ? Math.round((raw[i] / total) * 100) : 0,
            }))
            .sort((a, b) => b.sales - a.sales);
    };

    useEffect(() => {
        if (!canvasRef.current) return;
        const sorted = getSorted();

        if (chartRef.current) chartRef.current.destroy();

        chartRef.current = new Chart(canvasRef.current, {
            type: "doughnut",
            data: {
                labels: sorted.map((d) => d.name),
                datasets: [{
                    data: sorted.map((d) => d.sales),
                    backgroundColor: sorted.map((d) => d.color),
                    borderWidth: 2,
                    borderColor: "#ffffff",
                    hoverOffset: 8,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "55%",
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => {
                                const raw = getRawData();
                                const total = raw.reduce((a, b) => a + b, 0);
                                const pct = total > 0 ? Math.round((ctx.parsed / total) * 100) : 0;
                                return ` ${ctx.label}: ${ctx.parsed.toLocaleString()} (${pct}%)`;
                            },
                        },
                    },
                },
            },
        });

        return () => { chartRef.current?.destroy(); };
    }, [viewType, selectedYear, selectedMonth]);

    const sorted = getSorted();

    return (
        <div className="bg-white flex items-center justify-center p-2">
            <div className="w-full max-w-5xl bg-white rounded-xl border border-neutral-200 shadow-sm p-6">

                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-3 mb-5">
                    <div>
                        <h2 className="text-base font-medium text-black">Product sales breakdown</h2>
                        <p className="text-xs text-neutral-500 mt-0.5">Best to least selling — sorted by share</p>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                        <select
                            value={viewType}
                            onChange={(e) => setViewType(e.target.value as "yearly" | "monthly")}
                            className="text-xs px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-black cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="yearly">Yearly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(Number(e.target.value))}
                            className="text-xs px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-black cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                        </select>
                        {viewType === "monthly" && (
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                                className="text-xs px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-black cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
                            </select>
                        )}
                    </div>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-3 mb-5">
                    {sorted.map(({ name, color, pct }) => (
                        <span key={name} className="flex items-center gap-1.5 text-xs text-neutral-500">
                            <span className="inline-block w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: color }} />
                            {name} {pct}%
                        </span>
                    ))}
                </div>

                {/* Chart + Rank list */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                    <div className="relative h-72">
                        <canvas
                            ref={canvasRef}
                            role="img"
                            aria-label="Doughnut chart showing product sales from best to least selling"
                        />
                    </div>

                    <div className="flex flex-col gap-3">
                        {sorted.map(({ name, color, pct, sales }, i) => (
                            <div key={name} className="flex flex-col gap-1">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-medium text-black">{i + 1}. {name}</span>
                                    <span className="text-xs text-neutral-500">{sales.toLocaleString()} · {pct}%</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{ width: `${pct}%`, backgroundColor: color }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}