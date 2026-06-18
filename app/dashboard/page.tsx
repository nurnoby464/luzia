'use client'

import React, { useState } from 'react'
import { Bell, AlertTriangle } from 'lucide-react'
import { MdSupportAgent } from 'react-icons/md'
import BarChart from './component/Barchart'
import PieChart from './component/PieChart'

type FilterOption = 'Today' | 'Weekly' | 'Monthly'

interface DropdownCardProps {
    title: string
    value: string | number
    defaultFilter?: FilterOption
}

const DropdownCard: React.FC<DropdownCardProps> = ({ title, value, defaultFilter = 'Today' }) => {
    const [selected, setSelected] = useState<FilterOption>(defaultFilter)
    const [open, setOpen] = useState(false)

    const options: FilterOption[] = ['Today', 'Weekly', 'Monthly']

    return (
        <div className="relative bg-[#d1e7e2] rounded-md px-5 py-4 min-w-[200px] flex-1">
            <div className="flex items-center justify-between">
                <span className="text-gray-800 font-medium text-sm">
                    {title} <span className="font-semibold">{value}</span>
                </span>
                <div className="relative">
                    <button
                        onClick={() => setOpen(!open)}
                        className="flex items-center gap-1 text-xs text-gray-600 border border-gray-300 bg-white rounded px-2 py-0.5 hover:bg-gray-50"
                    >
                        {selected}
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {open && (
                        <div className="absolute right-0 top-full mt-1 z-10 bg-white border border-gray-200 rounded shadow-md min-w-[80px]">
                            {options.map((opt) => (
                                <div
                                    key={opt}
                                    onClick={() => { setSelected(opt); setOpen(false) }}
                                    className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-[#aed6f1] ${selected === opt ? 'bg-[#5dade2] text-white' : 'text-gray-700'
                                        }`}
                                >
                                    {opt}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

interface StaticCardProps {
    title: string
    value: string | number
}

const StaticCard: React.FC<StaticCardProps> = ({ title, value }) => {
    return (
        <div className="bg-[#d1e7e2]/80 backdrop-blur-md rounded-md px-5 py-4 min-w-[200px] flex-1 border border-white/30 shadow-sm">
            <span className="text-gray-800 font-medium text-sm">
                {title} <span className="font-semibold">{value}</span>
            </span>
        </div>
    )
}

const Page = () => {
    return (
        <div className="bg-white py-4 px-6">
            <div className=" text-black flex flex-col items-center ">
                {/* Header */}
                <div className="w-full max-w-5xl relative mb-8">
                    <h1 className="text-center text-2xl font-semibold text-gray-800">Dashboard</h1>

                    {/* Notification Icons */}
                    <div className="absolute right-0 top-0 flex items-center gap-3">
                        <div className="relative">
                            <Bell className="w-6 h-6 text-gray-600" />
                            <span className="absolute -top-1.5 -right-1.5 bg-gray-700 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">3</span>
                        </div>
                        <div className="relative">
                            <AlertTriangle className="w-6 h-6 text-yellow-500" />
                            <span className="absolute -top-1.5 -right-1.5 bg-yellow-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">2</span>
                        </div>
                        <div className="relative">
                            <MdSupportAgent className="w-6 h-6 text-gray-600" />
                            <span className="absolute -top-1.5 -right-1.5 bg-gray-400 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">5</span>
                        </div>
                    </div>
                </div>

                {/* Cards Grid */}
                <div className="w-full max-w-5xl flex flex-col gap-2">
                    {/* Row 1 */}
                    <div className="flex gap-4">
                        <DropdownCard title="Total Sales" value={140} defaultFilter="Today" />
                        <DropdownCard title="Total Order" value={40} defaultFilter="Weekly" />
                        <StaticCard title="Total Customer" value={2210} />
                    </div>

                    {/* Row 2 */}
                    <div className="flex gap-4">
                        <StaticCard title="Revenue" value="$140" />
                        <DropdownCard title="Cancel Order" value={2} defaultFilter="Weekly" />
                        <StaticCard title="Total Product" value={10500} />
                    </div>
                </div>
            </div>
            <PieChart />
            <BarChart />



        </div>
    )
}

export default Page