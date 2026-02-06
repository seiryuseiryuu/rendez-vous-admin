'use client'

import React, { useEffect, useState } from 'react'
import { supabase, ExchangeRate } from '@/lib/supabase'

const Icons = {
    Refresh: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    ),
    Globe: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" /><line x1="2" x2="22" y1="12" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    ),
    TrendingUp: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
        </svg>
    )
}

export default function RatesPage() {
    const [rates, setRates] = useState<ExchangeRate[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            const { data, error } = await supabase.from('exchangerate').select('*').order('from_currency', { ascending: true })
            if (error) throw error
            setRates(data || [])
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
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">為替レート管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>System Settings</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Exchange Rates</span>
                    </div>
                </div>

                <button
                    onClick={fetchData}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                >
                    <Icons.Refresh />
                    取得・更新
                </button>
            </header>

            <div className="p-8 overflow-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Updating rates...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Currency</th>
                                        <th className="p-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">-</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Currency</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Rate</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Source</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Last Updated</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rates.map((rate) => (
                                        <tr key={rate.rate_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-600">
                                                        <Icons.Globe />
                                                    </div>
                                                    <span className="text-xl font-black text-slate-900 dark:text-white">{rate.from_currency}</span>
                                                </div>
                                            </td>
                                            <td className="p-5 text-center">
                                                <span className="text-slate-300 dark:text-slate-700 font-black text-lg">→</span>
                                            </td>
                                            <td className="p-5">
                                                <span className="text-xl font-black text-slate-900 dark:text-white">{rate.to_currency}</span>
                                            </td>
                                            <td className="p-5 text-right">
                                                <div className="inline-flex flex-col items-end">
                                                    <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">
                                                        {rate.rate.toFixed(4)}
                                                    </span>
                                                    <div className="flex items-center gap-1 text-[8px] font-black text-emerald-500 uppercase">
                                                        <Icons.TrendingUp />
                                                        STABLE
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full uppercase tracking-widest">
                                                    {rate.source || 'Manual'}
                                                </span>
                                            </td>
                                            <td className="p-5 pr-8 text-right">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">
                                                    {new Date(rate.fetched_at || rate.created_at).toLocaleString()}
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
