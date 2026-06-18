'use client'

import React, { useState } from 'react'

interface Logo {
    id: string
    name: string
    url: string
    active: boolean
}

export default function LogoContent() {
    const [logos, setLogos] = useState<Logo[]>([
        { id: 'l1', name: 'Main Logo', url: '/logo-main.png', active: true },
        { id: 'l2', name: 'Footer Logo', url: '/logo-footer.png', active: false },
    ])

    const handleUpdate = (id: string, newName: string, newUrl: string) => {
        setLogos(logos =>
            logos.map(logo => logo.id === id ? { ...logo, name: newName, url: newUrl } : logo)
        )
    }

    const handleDelete = (id: string) => {
        setLogos(logos => logos.filter(logo => logo.id !== id))
    }

    const handleAdd = (name: string, url: string) => {
        const newId = `l${Date.now()}`
        setLogos([...logos, { id: newId, name, url, active: false }])
    }

    return (
        <div className="flex flex-col items-start gap-3 p-6">
            <div className="self-center mb-2">
                <div className="bg-[#b8cfc8] border border-[#8aaba0] rounded-md px-10 py-2 text-[#2c4a42] text-2xl font-semibold shadow-inner">
                    Logo
                </div>
            </div>
            {logos.map((logo) => (
                <div key={logo.id} className="flex items-center gap-2">
                    <div className={`flex items-center justify-between rounded-full px-4 py-2 w-72 border text-sm ${logo.active ? 'bg-[#e8a0b0] border-[#d4708a] text-[#6b1a2e]' : 'bg-white border-[#c8d5d2] text-[#3a3a3a]'}`}>
                        <div className="flex gap-2">
                            <span className="font-medium">{logo.name}</span>
                            <span className="text-gray-500">{logo.url}</span>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => {
                                const newName = prompt('Edit logo name:', logo.name)
                                const newUrl = prompt('Edit URL:', logo.url)
                                if (newName && newUrl) handleUpdate(logo.id, newName, newUrl)
                            }} className="hover:scale-110">✏️</button>
                            <button onClick={() => handleDelete(logo.id)} className="hover:scale-110 hover:text-red-500">🗑️</button>
                        </div>
                    </div>
                </div>
            ))}
            <button onClick={() => {
                const name = prompt('Enter logo name:')
                const url = prompt('Enter image URL:')
                if (name && url) handleAdd(name, url)
            }} className="flex items-center justify-center rounded-full px-4 py-2 w-56 border text-sm bg-[#a8c4bc] text-white hover:bg-[#8aaba0]">
                + Add Logo
            </button>
        </div>
    )
}