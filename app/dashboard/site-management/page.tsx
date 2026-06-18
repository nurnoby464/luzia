'use client'

import React, { useState } from 'react'
import BannerContent from '../component/BannerContent'
import SocialLinkContent from '../component/SocialLinkContent'
import LogoContent from '../component/LogoContent'
import FooterContent from '../component/FooterContent'
import CompanyPage from './company/CompanyPage'


type Tab = 'Header' | 'Banner' | 'Social Link' | 'Logo' | 'Footer' | "Company"

interface SubItem {
    id: string
    label: string
}

interface NavItem {
    label: string
    hasEdit?: boolean
    hasArrow?: boolean
    active?: boolean
    id: string
    subItems?: SubItem[]
}

// Initial header items with unique IDs and sub-items for Categories
const initialHeaderItems: NavItem[] = [
    { id: '1', label: 'Home', hasEdit: true },
    { id: '2', label: 'Woman', hasEdit: true },
    { id: '3', label: 'Man', hasEdit: true },
    { id: '4', label: 'Handicraft', hasEdit: true },
    { id: '5', label: 'Home decor', hasEdit: true },
    {
        id: '6',
        label: 'Categories',
        hasEdit: true,
        hasArrow: true,
        active: true,
        subItems: [
            { id: 'sub1', label: 'Home Decor' },
            { id: 'sub2', label: 'Gift Items' },
            { id: 'sub3', label: 'Western' }
        ]
    },
    { id: '7', label: "New Arrival's", hasEdit: true },
]

const tabs: Tab[] = ['Header', 'Banner', 'Social Link','Company', 'Footer']

const EditIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
)

const DeleteIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 6h18" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <line x1="10" y1="11" x2="10" y2="17" />
        <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
)

const ArrowIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6" />
    </svg>
)

// Sub-item component for editing/deleting sub-items
function EditableSubItem({ subItem, onUpdate, onDelete }: { subItem: SubItem; onUpdate: (id: string, newLabel: string) => void; onDelete: (id: string) => void }) {
    const [isEditing, setIsEditing] = useState(false)
    const [editValue, setEditValue] = useState(subItem.label)

    const handleSave = () => {
        if (editValue.trim() && editValue !== subItem.label) {
            onUpdate(subItem.id, editValue.trim())
        }
        setIsEditing(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave()
        } else if (e.key === 'Escape') {
            setEditValue(subItem.label)
            setIsEditing(false)
        }
    }

    return (
        <div className="flex items-center justify-between rounded-full px-4 py-1 w-48 border text-sm ml-8 bg-gray-50 border-gray-300">
            {isEditing ? (
                <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={handleKeyDown}
                    className="bg-transparent border-b border-current outline-none font-medium w-full"
                    autoFocus
                />
            ) : (
                <span className="font-medium text-gray-700">{subItem.label}</span>
            )}
            <div className="flex items-center gap-1">
                <button
                    onClick={() => setIsEditing(true)}
                    className="hover:scale-110 transition-transform text-gray-500"
                    title="Edit sub-item"
                >
                    <EditIcon />
                </button>
                <button
                    onClick={() => onDelete(subItem.id)}
                    className="hover:scale-110 transition-transform text-gray-500 hover:text-red-500"
                    title="Delete sub-item"
                >
                    <DeleteIcon />
                </button>
            </div>
        </div>
    )
}

// Add new sub-item component
function AddSubItem({ onAdd }: { onAdd: (label: string) => void }) {
    const [isAdding, setIsAdding] = useState(false)
    const [newLabel, setNewLabel] = useState('')

    const handleAdd = () => {
        if (newLabel.trim()) {
            onAdd(newLabel.trim())
            setNewLabel('')
            setIsAdding(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleAdd()
        } else if (e.key === 'Escape') {
            setIsAdding(false)
            setNewLabel('')
        }
    }

    if (!isAdding) {
        return (
            <button
                onClick={() => setIsAdding(true)}
                className="flex items-center justify-center rounded-full px-4 py-1.5 w-48 border text-sm ml-8 bg-green-100 border-green-300 text-green-700 hover:bg-green-200 transition-colors"
            >
                <span className="text-lg mr-1">+</span> Add Sub-item
            </button>
        )
    }

    return (
        <div className="flex items-center gap-2 w-48 ml-8">
            <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onBlur={handleAdd}
                onKeyDown={handleKeyDown}
                placeholder="Enter sub-item..."
                className="rounded-full px-4 py-1.5 border border-gray-300 text-sm outline-none focus:border-green-500 w-full"
                autoFocus
            />
        </div>
    )
}

// Editable NavItem component with inline editing and sub-items support
function EditableNavItem({ item, onUpdate, onDelete, onUpdateSubItem, onDeleteSubItem, onAddSubItem }: {
    item: NavItem;
    onUpdate: (id: string, newLabel: string) => void;
    onDelete: (id: string) => void;
    onUpdateSubItem: (itemId: string, subId: string, newLabel: string) => void;
    onDeleteSubItem: (itemId: string, subId: string) => void;
    onAddSubItem: (itemId: string, label: string) => void;
}) {
    const [isEditing, setIsEditing] = useState(false)
    const [editValue, setEditValue] = useState(item.label)
    const [isExpanded, setIsExpanded] = useState(false)

    const handleSave = () => {
        if (editValue.trim() && editValue !== item.label) {
            onUpdate(item.id, editValue.trim())
        }
        setIsEditing(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave()
        } else if (e.key === 'Escape') {
            setEditValue(item.label)
            setIsEditing(false)
        }
    }

    const toggleExpand = (e: React.MouseEvent) => {
        // Only toggle if clicking on the arrow button area
        if (item.hasArrow) {
            e.stopPropagation()
            setIsExpanded(!isExpanded)
        }
    }

    return (
        <div className="flex flex-col w-full">
            <div
                className={`flex items-center justify-between rounded-xl px-4 py-2 w-56 border text-sm transition-colors ${item.active
                    ? 'bg-[#e8a0b0] border-[#d4708a] text-[#6b1a2e]'
                    : 'bg-white border-[#c8d5d2] text-[#3a3a3a] hover:bg-[#f0f5f3]'
                    }`}
            >
                {isEditing ? (
                    <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={handleSave}
                        onKeyDown={handleKeyDown}
                        className="bg-transparent border-b border-current outline-none font-medium w-full"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                    />
                ) : (
                    <span className="font-medium">{item.label}</span>
                )}
                <div className="flex items-center gap-2 text-[#888]" onClick={(e) => e.stopPropagation()}>
                    {item.hasEdit && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className={`hover:scale-110 transition-transform ${item.active ? 'text-[#6b1a2e]' : 'text-[#999]'}`}
                            title="Edit item"
                        >
                            <EditIcon />
                        </button>
                    )}
                    <button
                        onClick={() => onDelete(item.id)}
                        className={`hover:scale-110 transition-transform ${item.active ? 'text-[#6b1a2e]' : 'text-[#999]'} hover:text-red-500`}
                        title="Delete item"
                    >
                        <DeleteIcon />
                    </button>
                    {item.hasArrow && (
                        <button
                            onClick={toggleExpand}
                            className={`transition-transform hover:scale-110 ${isExpanded ? 'rotate-90' : ''} ${item.active ? 'text-[#6b1a2e]' : 'text-[#999]'}`}
                            title={isExpanded ? "Collapse" : "Expand"}
                        >
                            <ArrowIcon />
                        </button>
                    )}
                </div>
            </div>

            {/* Sub-items section - only shown when expanded */}
            {item.hasArrow && isExpanded && item.subItems && item.subItems.length > 0 && (
                <div className="flex flex-col gap-2 mt-2 ml-4">
                    {item.subItems.map((subItem) => (
                        <EditableSubItem
                            key={subItem.id}
                            subItem={subItem}
                            onUpdate={(subId, newLabel) => onUpdateSubItem(item.id, subId, newLabel)}
                            onDelete={(subId) => onDeleteSubItem(item.id, subId)}
                        />
                    ))}
                    <AddSubItem onAdd={(label) => onAddSubItem(item.id, label)} />
                </div>
            )}
        </div>
    )
}

// Add new item component
function AddNavItem({ onAdd }: { onAdd: (label: string) => void }) {
    const [isAdding, setIsAdding] = useState(false)
    const [newLabel, setNewLabel] = useState('')

    const handleAdd = () => {
        if (newLabel.trim()) {
            onAdd(newLabel.trim())
            setNewLabel('')
            setIsAdding(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleAdd()
        } else if (e.key === 'Escape') {
            setIsAdding(false)
            setNewLabel('')
        }
    }

    if (!isAdding) {
        return (
            <button
                onClick={() => setIsAdding(true)}
                className="flex items-center justify-center rounded-xl px-4 py-2 w-56 border text-sm bg-[#a8c4bc] border-[#8aaba0] text-[#294740] hover:bg-[#8aaba0] transition-colors"
            >
                <span className="text-lg mr-2">+</span> Add Item
            </button>
        )
    }

    return (
        <div className="flex items-center gap-2 w-56">
            <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onBlur={handleAdd}
                onKeyDown={handleKeyDown}
                placeholder="Enter label..."
                className="rounded-xl px-4 py-2 border text-[#294740] border-[#628f84] text-sm outline-none focus:border-[#308b75] w-full"
                autoFocus
            />
        </div>
    )
}

export default function SiteManagement() {
    const [activeTab, setActiveTab] = useState<Tab>('Header')
    const [headerItems, setHeaderItems] = useState<NavItem[]>(initialHeaderItems)

    // Header item handlers
    const handleUpdateNavItem = (id: string, newLabel: string) => {
        setHeaderItems(items =>
            items.map(item => item.id === id ? { ...item, label: newLabel } : item)
        )
    }

    const handleDeleteNavItem = (id: string) => {
        setHeaderItems(items => items.filter(item => item.id !== id))
    }

    const handleAddNavItem = (label: string) => {
        const newId = `${Date.now()}`
        const newItem: NavItem = {
            id: newId,
            label,
            hasEdit: true,
        }
        setHeaderItems([...headerItems, newItem])
    }

    // Sub-item handlers
    const handleUpdateSubItem = (itemId: string, subId: string, newLabel: string) => {
        setHeaderItems(items =>
            items.map(item =>
                item.id === itemId && item.subItems
                    ? { ...item, subItems: item.subItems.map(sub => sub.id === subId ? { ...sub, label: newLabel } : sub) }
                    : item
            )
        )
    }

    const handleDeleteSubItem = (itemId: string, subId: string) => {
        setHeaderItems(items =>
            items.map(item =>
                item.id === itemId && item.subItems
                    ? { ...item, subItems: item.subItems.filter(sub => sub.id !== subId) }
                    : item
            )
        )
    }

    const handleAddSubItem = (itemId: string, label: string) => {
        setHeaderItems(items =>
            items.map(item => {
                if (item.id === itemId) {
                    const newSubItem = { id: `sub${Date.now()}`, label }
                    return { ...item, subItems: [...(item.subItems || []), newSubItem] }
                }
                return item
            })
        )
    }

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Header':
                return (
                    <div className="flex flex-col items-start gap-1 p-2">
                        <div className="self-center">
                            <div className="bg-[#b8cfc8] border border-[#8aaba0] rounded-xl px-10 py-2 text-[#2c4a42] text-2xl font-semibold shadow-inner">
                                Header
                            </div>
                        </div>
                        {headerItems.map((item) => (
                            <EditableNavItem
                                key={item.id}
                                item={item}
                                onUpdate={handleUpdateNavItem}
                                onDelete={handleDeleteNavItem}
                                onUpdateSubItem={handleUpdateSubItem}
                                onDeleteSubItem={handleDeleteSubItem}
                                onAddSubItem={handleAddSubItem}
                            />
                        ))}
                        <AddNavItem onAdd={handleAddNavItem} />
                    </div>
                )
            case 'Banner':
                return <BannerContent />
            case 'Social Link':
                return <SocialLinkContent />
            case 'Logo':
                return <LogoContent />
            case 'Company':
                return <CompanyPage />
            case 'Footer':
                return <FooterContent />
            default:
                return null
        }
    }

    return (
        <div className="min-h-screen bg-[#d6e4de] p-6">
            <h1 className="text-black text-xl font-semibold mb-4">Site Management</h1>

            {/* Tab Bar */}
            <div className="flex gap-2 mb-4 flex-wrap">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2 rounded-xl text-sm font-medium border transition-colors ${activeTab === tab
                            ? 'bg-[#4a7a6e] text-white border-[#3a6a5e]'
                            : 'bg-[#6aab9a] text-white border-[#5a9a88] hover:bg-[#5a9a88]'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content Card */}
            <div
                className="rounded-xl bg-[#c8ddd8]/60 border border-[#a8c4bc] min-h-[420px] relative overflow-hidden"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' opacity='0.15'%3E%3Ctext x='20' y='60' font-size='40' fill='%23709e94'%3E🎵%3C/text%3E%3Ctext x='120' y='80' font-size='35' fill='%23709e94'%3E🎬%3C/text%3E%3Ctext x='240' y='50' font-size='30' fill='%23709e94'%3E🌴%3C/text%3E%3Ctext x='330' y='90' font-size='28' fill='%23709e94'%3E🎟%3C/text%3E%3Ctext x='50' y='180' font-size='32' fill='%23709e94'%3E🎸%3C/text%3E%3Ctext x='200' y='160' font-size='36' fill='%23709e94'%3E🎭%3C/text%3E%3C/svg%3E")`,
                }}
            >
                {renderTabContent()}
            </div>
        </div>
    )
}