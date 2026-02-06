'use client'

import React, { useEffect, useState } from 'react'
import { supabase, Brand } from '@/lib/supabase'

const Icons = {
    Plus: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <line x1="12" x2="12" y1="5" y2="19" /><line x1="5" x2="19" y1="12" y2="12" />
        </svg>
    ),
    Zap: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 14.5L12 3v9.5h8L12 21v-9.5H4z" />
        </svg>
    ),
    Search: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
    ),
    Hash: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <line x1="4" x2="20" y1="9" y2="9" /><line x1="4" x2="20" y1="15" y2="15" /><line x1="10" x2="8" y1="3" y2="21" /><line x1="16" x2="14" y1="3" y2="21" />
        </svg>
    ),
    Calendar: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <rect height="18" rx="2" ry="2" width="18" x="3" y="4" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" />
        </svg>
    )
}

export default function BrandsPage() {
    const [brands, setBrands] = useState<Brand[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [showAddModal, setShowAddModal] = useState(false)
    const [newBrandName, setNewBrandName] = useState('')

    useEffect(() => {
        fetchBrands()
    }, [])

    async function fetchBrands() {
        setLoading(true)
        try {
            // "自社ブランドは空にして手動で追加する形" implies showing only manually added brands
            const { data, error } = await supabase
                .from('brand')
                .select('*')
                .eq('is_manual', true) // Only show manual brands
                .order('brand_name', { ascending: true })

            if (error) throw error
            setBrands(data || [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    async function addBrand() {
        if (!newBrandName.trim()) return
        setLoading(true)
        try {
            const { error } = await supabase
                .from('brand')
                .insert({
                    brand_name: newBrandName.trim(),
                    status: 'ACTIVE',
                    is_manual: true // Mark as manual
                })

            if (error) throw error
            setNewBrandName('')
            setShowAddModal(false)
            fetchBrands()
        } catch (err) {
            console.error(err)
            alert('ブランドの追加に失敗しました')
        } finally {
            setLoading(false)
        }
    }

    const filteredBrands = brands.filter(b =>
        b.brand_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.brand_code?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">ブランド管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>Inventory</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Brands</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Icons.Search />
                        </div>
                        <input
                            type="text"
                            placeholder="Search brands..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-slate-100 dark:bg-slate-900 border-none rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 w-64 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500 transition-all shadow-inner"
                        />
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                    >
                        <Icons.Plus />
                        新規追加
                    </button>
                </div>
            </header>

            <div className="p-8 overflow-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Synchronizing brands...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Brand Name</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Code</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Registered</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredBrands.map((brand) => (
                                        <tr key={brand.brand_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-400 group-hover:text-indigo-500 transition-colors">
                                                        <Icons.Zap />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                                                        {brand.brand_name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                {brand.brand_code && (
                                                    <div className="flex items-center gap-2">
                                                        <Icons.Hash />
                                                        <span className="font-mono text-xs font-bold text-slate-500">{brand.brand_code}</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-5">
                                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${brand.status === 'ACTIVE'
                                                    ? 'bg-emerald-500/10 text-emerald-600'
                                                    : 'bg-slate-500/10 text-slate-500'
                                                    }`}>
                                                    {brand.status}
                                                </span>
                                            </td>
                                            <td className="p-5 pr-8 text-right">
                                                <div className="flex items-center justify-end gap-2 text-slate-400">
                                                    <Icons.Calendar />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">
                                                        {new Date(brand.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredBrands.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="p-10 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">
                                                No brands found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Overlay */}
            {showAddModal && (
                <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 animate-in zoom-in-95 duration-300">
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-8">新規ブランド登録</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Brand Name</label>
                                <input
                                    type="text"
                                    placeholder="Enter brand name..."
                                    value={newBrandName}
                                    onChange={(e) => setNewBrandName(e.target.value)}
                                    className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 transition-all shadow-inner"
                                />
                            </div>
                        </div>
                        <div className="flex gap-4 mt-10">
                            <button onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest">Cancel</button>
                            <button onClick={addBrand} className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/30 transition-all text-xs uppercase tracking-widest">Register</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
