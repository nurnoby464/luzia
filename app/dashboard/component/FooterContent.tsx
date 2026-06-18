'use client'

import React, { useState } from 'react'

interface FooterItem {
    id: string
    text: string
    active: boolean
}

export default function FooterContent() {
    const [footerItems, setFooterItems] = useState<FooterItem[]>([
        { id: 'f1', text: 'About Us', active: true },
        { id: 'f2', text: 'Contact', active: false },
        { id: 'f3', text: 'Privacy Policy', active: false },
        { id: 'f4', text: 'Terms of Service', active: false },
    ])

    const handleUpdate = (id: string, newText: string) => {
        setFooterItems(items =>
            items.map(item => item.id === id ? { ...item, text: newText } : item)
        )
    }

    const handleDelete = (id: string) => {
        setFooterItems(items => items.filter(item => item.id !== id))
    }

    const handleAdd = (text: string) => {
        const newId = `f${Date.now()}`
        setFooterItems([...footerItems, { id: newId, text, active: false }])
    }

    return (
        <div className="flex flex-col items-start gap-3 p-6">
            <div className="self-center mb-2">
                <div className="bg-[#b8cfc8] border border-[#8aaba0] rounded-md px-10 py-2 text-[#2c4a42] text-2xl font-semibold shadow-inner">
                    Footer
                </div>
            </div>
            {footerItems.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                    <div className={`flex items-center justify-between rounded-full px-4 py-2 w-56 border text-sm ${item.active ? 'bg-[#e8a0b0] border-[#d4708a] text-[#6b1a2e]' : 'bg-white border-[#c8d5d2] text-[#3a3a3a]'}`}>
                        <span className="font-medium">{item.text}</span>
                        <div className="flex gap-2">
                            <button onClick={() => {
                                const newText = prompt('Edit footer text:', item.text)
                                if (newText) handleUpdate(item.id, newText)
                            }} className="hover:scale-110">✏️</button>
                            <button onClick={() => handleDelete(item.id)} className="hover:scale-110 hover:text-red-500">🗑️</button>
                        </div>
                    </div>
                </div>
            ))}
            <button onClick={() => {
                const text = prompt('Enter footer text:')
                if (text) handleAdd(text)
            }} className="flex items-center justify-center rounded-full px-4 py-2 w-56 border text-sm bg-[#a8c4bc] text-white hover:bg-[#8aaba0]">
                + Add Footer Item
            </button>
        </div>
    )
}