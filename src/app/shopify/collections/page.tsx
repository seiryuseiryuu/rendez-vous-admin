'use client'

import React, { useEffect, useState } from 'react'
import { supabase, ShopifyCollection } from '@/lib/supabase'

const Icons = {
    Refresh: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    ),
    Layout: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <rect height="7" rx="1" ry="1" width="7" x="3" y="3" /><rect height="7" rx="1" ry="1" width="7" x="14" y="3" /><rect height="7" rx="1" ry="1" width="7" x="14" y="14" /><rect height="7" rx="1" ry="1" width="7" x="3" y="14" />
        </svg>
    )
}

export default function ShopifyCollectionsPage() {
    const [collections, setCollections] = useState<ShopifyCollection[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            const { data, error } = await supabase.from('shopify_collection').select('*').order('collection_name', { ascending: true })
            if (error) throw error
            setCollections(data || [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">コレクション管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>Shopify Sync</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Collections</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchData}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                    >
                        <Icons.Refresh />
                        同期更新
                    </button>
                </div>
            </header>

            <div className="p-8 overflow-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Synchronizing collections...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Collection Name</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Shopify Identity</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {collections.map((col) => (
                                        <tr key={col.collection_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-600">
                                                        <Icons.Layout />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-900 dark:text-white">{col.collection_name}</span>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                                    {col.collection_type || 'Manual'}
                                                </span>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex flex-col gap-1">
                                                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">ID: {col.shopify_id || 'N/A'}</span>
                                                    <span className="text-[10px] font-bold text-slate-400">Handle: {col.shopify_handle || '-'}</span>
                                                </div>
                                            </td>
                                            <td className="p-5 pr-8 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${col.is_active ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-slate-300'}`} />
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{col.is_active ? 'Active' : 'Archived'}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {collections.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="p-20 text-center text-slate-400 font-black text-xs uppercase tracking-widest">
                                                No collections found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
