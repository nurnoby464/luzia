"use client";

import { useEffect, useRef, useState } from "react";
import {
    Chart,
    BarController,
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend,
} from "chart.js";

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const CHART_DATA: Record<number, { orders: number[]; canceled: number[]; returned: number[] }> = {
    2026: {
        orders: [410, 390, 520, 480, 0, 0, 0, 0, 0, 0, 0, 0],
        canceled: [32, 28, 41, 37, 0, 0, 0, 0, 0, 0, 0, 0],
        returned: [18, 15, 22, 20, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    2025: {
        orders: [320, 410, 390, 470, 510, 490, 530, 560, 480, 440, 500, 620],
        canceled: [25, 33, 28, 36, 42, 38, 45, 48, 39, 34, 41, 55],
        returned: [14, 18, 15, 20, 24, 21, 27, 30, 22, 18, 25, 35],
    },
    2024: {
        orders: [280, 360, 330, 420, 460, 440, 490, 510, 430, 400, 460, 570],
        canceled: [22, 29, 25, 33, 39, 35, 41, 44, 36, 31, 38, 50],
        returned: [12, 16, 13, 18, 22, 19, 25, 28, 20, 16, 23, 32],
    },
};

const YEARS = [2026, 2025, 2024];

const LEGEND = [
    { label: "Orders", color: "#378ADD" },
    { label: "Canceled", color: "#D85A30" },
    { label: "Returned", color: "#1D9E75" },
];

export default function BarChart() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<Chart | null>(null);
    const [selectedYear, setSelectedYear] = useState(2026);

    useEffect(() => {
        if (!canvasRef.current) return;
        const d = CHART_DATA[selectedYear];

        if (chartRef.current) chartRef.current.destroy();

        chartRef.current = new Chart(canvasRef.current, {
            type: "bar",
            data: {
                labels: MONTHS,
                datasets: [
                    {
                        label: "Orders",
                        data: d.orders,
                        backgroundColor: "#378ADD",
                        borderRadius: 4,
                        borderSkipped: false,
                    },
                    {
                        label: "Canceled",
                        data: d.canceled,
                        backgroundColor: "#D85A30",
                        borderRadius: 4,
                        borderSkipped: false,
                    },
                    {
                        label: "Returned",
                        data: d.returned,
                        backgroundColor: "#1D9E75",
                        borderRadius: 4,
                        borderSkipped: false,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}`,
                        },
                    },
                },
                scales: {
                    x: {
                        ticks: { autoSkip: false, maxRotation: 0, font: { size: 11 }, color: "#6b7280" },
                        grid: { display: false },
                        border: { display: false },
                    },
                    y: {
                        ticks: { font: { size: 11 }, color: "#6b7280" },
                        grid: { color: "rgba(107,114,128,0.15)" },
                        border: { display: false },
                    },
                },
            },
        });

        return () => {
            chartRef.current?.destroy();
        };
    }, [selectedYear]);

    return (
        <div className=" bg-white flex items-center justify-center ">
            <div className="w-full max-w-5xl bg-white rounded-xl border border-neutral-200 p-6 shadow-sm">

                {/* Header */}
                <div className="flex items-start justify-between mb-5">
                    <div>
                        <h2 className="text-base font-medium text-black">
                            Monthly overview
                        </h2>
                        <p className="text-sm text-neutral-500 mt-0.5">
                            Orders, cancellations &amp; returns
                        </p>
                    </div>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="text-sm px-3 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-black cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {YEARS.map((y) => (
                            <option key={y} value={y}>
                                {y}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-4 mb-4">
                    {LEGEND.map(({ label, color }) => (
                        <span key={label} className="flex items-center gap-1.5 text-xs text-neutral-500">
                            <span
                                className="inline-block w-2.5 h-2.5 rounded-sm"
                                style={{ backgroundColor: color }}
                            />
                            {label}
                        </span>
                    ))}
                </div>

                {/* Chart */}
                <div className="relative w-full h-72">
                    <canvas
                        ref={canvasRef}
                        role="img"
                        aria-label="Monthly bar chart showing orders, canceled items, and returned products"
                    />
                </div>
            </div>
        </div>
    );
}