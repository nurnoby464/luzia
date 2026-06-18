'use client'

import React, { useState } from 'react'

interface PurchaseItem {
    id: number
    name: string
    price: number
    date: string
}

const Page = () => {
    const [name, setName] = useState('Test')
    const [phone, setPhone] = useState('017343242')
    const [editingName, setEditingName] = useState(false)
    const [editingPhone, setEditingPhone] = useState(false)
    const [tempName, setTempName] = useState(name)
    const [tempPhone, setTempPhone] = useState(phone)

    const purchases: PurchaseItem[] = [
        { id: 1, name: 'Sharee', price: 3500, date: '03-01-26' },
    ]

    const handleSaveName = () => {
        setName(tempName)
        setEditingName(false)
    }

    const handleSavePhone = () => {
        setPhone(tempPhone)
        setEditingPhone(false)
    }

    return (
        <div className="flex items-center justify-center md:pt-[9%] bg-gray-100 p-4">
            <div className="bg-white border border-gray-300 rounded p-6 w-full">
                <div className="flex gap-4">

                    {/* Left Panel */}
                    <div className="flex flex-col text-gray-700 items-center gap-2 w-44 shrink-0">
                        {/* Avatar */}
                        <div className="relative">
                            <div className="w-28 h-28 rounded-full border-2 border-gray-300 bg-gray-200 flex items-center justify-center">
                                <svg viewBox="0 0 80 80" className="w-20 h-20 text-gray-400" fill="currentColor">
                                    <circle cx="40" cy="30" r="18" />
                                    <ellipse cx="40" cy="72" rx="28" ry="20" />
                                </svg>
                            </div>
                            <button className="absolute bottom-1 right-1 bg-white border border-gray-300 rounded-full w-6 h-6 flex items-center justify-center text-gray-500 hover:bg-gray-50 text-xs">
                                ✎
                            </button>
                        </div>

                        {/* Name Field */}
                        <div className="w-full">
                            {editingName ? (
                                <div className="flex gap-1">
                                    <input
                                        className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                                        value={tempName}
                                        onChange={e => setTempName(e.target.value)}
                                        autoFocus
                                    />
                                    <button
                                        onClick={handleSaveName}
                                        className="bg-gray-200 border border-gray-300 rounded px-2 py-1 text-xs hover:bg-gray-300"
                                    >
                                        ✓
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => { setTempName(name); setEditingName(true) }}
                                    className="w-full flex items-center justify-between bg-gray-200 border border-gray-300 rounded px-3 py-2 text-sm hover:bg-gray-300"
                                >
                                    <span>Name : {name}</span>
                                    <span className="text-gray-500 text-xs">✎</span>
                                </button>
                            )}
                        </div>

                        {/* Phone Field */}
                        <div className="w-full ">
                            {editingPhone ? (
                                <div className="flex gap-1">
                                    <input
                                        className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                                        value={tempPhone}
                                        onChange={e => setTempPhone(e.target.value)}
                                        autoFocus
                                    />
                                    <button
                                        onClick={handleSavePhone}
                                        className="bg-gray-200 border border-gray-300 rounded px-2 py-1 text-xs hover:bg-gray-300"
                                    >
                                        ✓
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => { setTempPhone(phone); setEditingPhone(true) }}
                                    className="w-full flex items-center justify-between bg-gray-200 border border-gray-300 rounded px-3 py-2 text-xs hover:bg-gray-300"
                                >
                                    <span>Phone No: {phone}</span>
                                    <span className="text-gray-500 text-xs">✎</span>
                                </button>
                            )}
                        </div>

                        {/* Log Out */}
                        <button className="w-full bg-gray-200 border border-gray-300 rounded px-3 py-2 text-sm hover:bg-gray-300">
                            Log Out
                        </button>
                    </div>

                    {/* Right Panel */}
                    <div className="flex-1 text-gray-700 flex flex-col gap-4">

                        {/* Purchase History Table */}
                        <div>
                            <h2 className="text-center text-base font-normal mb-2">Purchase History</h2>
                            <table className="w-full border-collapse border border-gray-300 text-sm">
                                <thead>
                                    <tr className="bg-white">
                                        <th className="border border-gray-300 px-3 py-2 font-normal text-center w-8"></th>
                                        <th className="border border-gray-300 px-3 py-2 font-normal text-center">Name</th>
                                        <th className="border border-gray-300 px-3 py-2 font-normal text-center">Price</th>
                                        <th className="border border-gray-300 px-3 py-2 font-normal text-center">Date</th>
                                        <th className="border border-gray-300 px-3 py-2 font-normal text-center">Invoice</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {purchases.map((item, index) => (
                                        <tr key={item.id}>
                                            <td className="border text-xs border-gray-300 px-3 py-2 text-center">{index + 1}</td>
                                            <td className="border text-xs border-gray-300 px-3 py-2 text-center">{item.name}</td>
                                            <td className="border text-xs border-gray-300 px-3 py-2 text-center">{item.price}</td>
                                            <td className="border text-xs border-gray-300 px-3 py-2 text-center">{item.date}</td>
                                            <td className="border text-xs border-gray-300 px-3 py-2 text-center">
                                                <button className="text-gray-700 hover:underline text-xs">Invoice</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {/* Empty rows to match design */}
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <tr key={`empty-${i}`}>
                                            <td className="border text-xs border-gray-300 px-3 py-2">&nbsp;</td>
                                            <td className="border text-xs border-gray-300 px-3 py-2"></td>
                                            <td className="border text-xs border-gray-300 px-3 py-2"></td>
                                            <td className="border border-gray-300 px-3 py-2"></td>
                                            <td className="border border-gray-300 px-3 py-2"></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Location */}
                        <div>
                            <h2 className="text-center text-base font-normal mb-2">Location</h2>
                            <div className="border border-gray-300 rounded overflow-hidden h-44">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d15000!2d2.1686!3d41.3851!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sus!4v1700000000000"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default Page