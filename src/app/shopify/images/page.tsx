'use client'

import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const Icons = {
    Refresh: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    ),
    Image: () => (
        <svg fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg">
            <rect height="18" rx="2" ry="2" width="18" x="3" y="3" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
        </svg>
    )
}

export default function ShopifyImagesPage() {
    const [images, setImages] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('asset')
                .select(`
                    *,
                    product:product_id (asin, source_title)
                `)
                .eq('asset_type', 'IMAGE')
                .order('created_at', { ascending: false })
                .limit(50)

            if (error) throw error
            setImages(data || [])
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
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">画像同期管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>Shopify Sync</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Image Assets</span>
                    </div>
                </div>

                <button
                    onClick={fetchData}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                >
                    <Icons.Refresh />
                    更新
                </button>
            </header>

            <div className="p-8 overflow-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Loading assets...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Image Info</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Reference</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type / Order</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Primary</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Created</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {images.map((asset) => (
                                        <tr key={asset.asset_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 flex-shrink-0">
                                                        {asset.asset_url ? (
                                                            <img
                                                                src={asset.asset_url}
                                                                alt=""
                                                                referrerPolicy="no-referrer"
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-slate-400"><Icons.Image /></div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 truncate">Asset ID: {asset.asset_id}</p>
                                                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[200px]">
                                                            {asset.asset_url?.split('/').pop() || 'Unnamed Asset'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase">{asset.product?.asin || 'N/A'}</span>
                                                    <span className="text-[10px] font-bold text-slate-500 line-clamp-1">{asset.product?.source_title || 'No product linked'}</span>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex flex-col items-start gap-1">
                                                    <span className="text-[9px] font-black text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md uppercase tracking-widest">
                                                        {asset.asset_type}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-slate-400">Order: {asset.display_order}</span>
                                                </div>
                                            </td>
                                            <td className="p-5 text-center">
                                                {asset.is_primary ? (
                                                    <span className="inline-flex items-center px-2 py-1 bg-amber-500/10 text-amber-600 text-[8px] font-black uppercase rounded-lg border border-amber-500/20">PRIMARY</span>
                                                ) : (
                                                    <span className="text-slate-200 dark:text-slate-800">-</span>
                                                )}
                                            </td>
                                            <td className="p-5 pr-8 text-right">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">
                                                    {new Date(asset.created_at).toLocaleDateString()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
