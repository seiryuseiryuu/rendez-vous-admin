'use client'

import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

const Icons = {
    Check: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    ),
    X: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <line x1="18" x2="6" y1="6" y2="18" /><line x1="6" x2="18" y1="6" y2="18" />
        </svg>
    ),
    Refresh: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    ),
    Clock: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
        </svg>
    ),
    Edit: () => (
        <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
        </svg>
    )
}

interface PendingItem {
    product_id: number
    asin: string
    source_title: string | null
    status: string
    created_at: string
    product_text: {
        title: string
        lang_code: string
    }[]
}

type StatusFilter = 'PENDING' | 'TRANSLATED' | 'READY' | 'APPROVED' | 'ALL'

export default function ApprovalsPage() {
    const [products, setProducts] = useState<PendingItem[]>([])
    const [loading, setLoading] = useState(true)
    const [processingId, setProcessingId] = useState<number | null>(null)
    const [retryNote, setRetryNote] = useState<string>('')
    const [showRetryModal, setShowRetryModal] = useState<number | null>(null)
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('PENDING')

    useEffect(() => {
        fetchProducts()
    }, [statusFilter])

    async function fetchProducts() {
        setLoading(true)
        try {
            let query = supabase
                .from('product')
                .select(`
                    product_id, 
                    asin, 
                    source_title, 
                    status, 
                    created_at,
                    product_text (
                        title,
                        lang_code
                    )
                `)
                .order('created_at', { ascending: false })
                .limit(50)

            if (statusFilter !== 'ALL') {
                query = query.eq('status', statusFilter)
            } else {
                query = query.in('status', ['PENDING', 'TRANSLATED', 'READY', 'APPROVED'])
            }

            const { data, error } = await query
            if (error) throw error
            setProducts(data || [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    async function approveProduct(productId: number) {
        setProcessingId(productId)
        try {
            const { error } = await supabase
                .from('product')
                .update({ status: 'APPROVED', approval_action: 'APPROVED' })
                .eq('product_id', productId)

            if (error) throw error

            await supabase.from('approvalhistory').insert({
                entity_type: 'PRODUCT',
                entity_id: productId,
                previous_status: products.find(p => p.product_id === productId)?.status || 'PENDING',
                new_status: 'APPROVED',
                notes: '承認しました'
            })
            fetchProducts()
        } catch (err) {
            console.error(err)
        } finally {
            setProcessingId(null)
        }
    }

    async function rejectProduct(productId: number) {
        setProcessingId(productId)
        try {
            const { error } = await supabase
                .from('product')
                .update({ status: 'REJECTED', approval_action: 'REJECTED' })
                .eq('product_id', productId)

            if (error) throw error

            await supabase.from('approvalhistory').insert({
                entity_type: 'PRODUCT',
                entity_id: productId,
                previous_status: products.find(p => p.product_id === productId)?.status || 'PENDING',
                new_status: 'REJECTED',
                notes: '却下しました'
            })
            fetchProducts()
        } catch (err) {
            console.error(err)
        } finally {
            setProcessingId(null)
        }
    }

    // Remand (差し戻し) - Functionally similar to Retry but specific status
    async function remandProduct(productId: number) {
        setProcessingId(productId)
        try {
            const { error } = await supabase
                .from('product')
                .update({
                    status: 'REMANDED',
                    approval_action: 'REMANDED'
                })
                .eq('product_id', productId)

            if (error) throw error

            await supabase.from('approvalhistory').insert({
                entity_type: 'PRODUCT',
                entity_id: productId,
                previous_status: products.find(p => p.product_id === productId)?.status || 'PENDING',
                new_status: 'REMANDED',
                notes: retryNote || '差し戻し (Remand)'
            })

            // Optional: Trigger notification or workflow if needed
            fetchProducts()
        } catch (e) {
            console.error(e)
        } finally {
            setProcessingId(null)
            setShowRetryModal(null)
            setRetryNote('')
        }
    }

    async function retryProduct(productId: number) {
        setProcessingId(productId)
        try {
            const { error } = await supabase
                .from('product')
                .update({
                    status: 'RETRY',
                    approval_action: 'RETRY'
                })
                .eq('product_id', productId)

            if (error) throw error

            await supabase.from('approvalhistory').insert({
                entity_type: 'PRODUCT',
                entity_id: productId,
                previous_status: products.find(p => p.product_id === productId)?.status || 'PENDING',
                new_status: 'RETRY',
                notes: retryNote || '再処理を要求しました'
            })

            const webhookUrl = process.env.NEXT_PUBLIC_N8N_RETRY_WEBHOOK
            if (webhookUrl) {
                await fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        product_id: productId,
                        action: 'RETRY',
                        note: retryNote
                    })
                })
            }
            fetchProducts()
        } catch (e) {
            console.error(e)
        } finally {
            setProcessingId(null)
            setShowRetryModal(null)
            setRetryNote('')
        }
    }

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">承認管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>Workflow</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Pending Approvals</span>
                    </div>
                </div>

                <button
                    onClick={fetchProducts}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                >
                    <Icons.Refresh />
                    更新
                </button>
            </header>

            {/* Status Filter Tabs */}
            <div className="px-8 py-4 border-b border-slate-200 dark:border-slate-800 flex gap-2">
                {(['PENDING', 'TRANSLATED', 'READY', 'APPROVED', 'ALL'] as StatusFilter[]).map((status) => (
                    <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all ${statusFilter === status
                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                    >
                        {status === 'ALL' ? '全て' : status}
                    </button>
                ))}
            </div>

            <div className="p-8 overflow-auto">
                {loading && !products.length ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Synchronizing approvals...</p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-40 gap-6">
                        <div className="w-24 h-24 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center text-emerald-500">
                            <Icons.Check />
                        </div>
                        <div className="text-center">
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">All caught up!</h3>
                            <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mt-2">No items in {statusFilter === 'ALL' ? 'queue' : statusFilter} status.</p>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Information</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Translation</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">ASIN</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Decisions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((p: PendingItem) => {
                                        // Pick the first translation if available
                                        const translation = p.product_text?.[0]
                                        return (
                                            <tr key={p.product_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                                <td className="p-5 pl-8 w-1/4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-400">
                                                            <Icons.Clock />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Source</p>
                                                            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate" title={p.source_title || ''}>
                                                                {p.source_title || 'Unnamed Product'}
                                                            </h3>
                                                            <Link href={`/products/${p.product_id}/edit`} className="text-[10px] font-black text-indigo-600 hover:text-indigo-400 uppercase tracking-widest flex items-center gap-1 mt-1 transition-colors">
                                                                <Icons.Edit /> Edit Details
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-5 w-1/4">
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">
                                                            {translation ? `Translated (${translation.lang_code})` : 'Not Translated'}
                                                        </p>
                                                        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">
                                                            {translation ? translation.title : '-'}
                                                        </h3>
                                                    </div>
                                                </td>
                                                <td className="p-5">
                                                    <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                                                        {p.asin}
                                                    </span>
                                                </td>
                                                <td className="p-5 pr-8 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => remandProduct(p.product_id)}
                                                            disabled={processingId === p.product_id}
                                                            className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500 text-amber-600 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-amber-500/20 disabled:opacity-50"
                                                        >
                                                            Remand
                                                        </button>
                                                        <button
                                                            onClick={() => rejectProduct(p.product_id)}
                                                            disabled={processingId === p.product_id}
                                                            className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-red-500/20 disabled:opacity-50"
                                                        >
                                                            Reject
                                                        </button>
                                                        <button
                                                            onClick={() => approveProduct(p.product_id)}
                                                            disabled={processingId === p.product_id}
                                                            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50"
                                                        >
                                                            Approve
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Retry/Remand Modal */}
            {showRetryModal !== null && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl transition-all border border-slate-200 dark:border-slate-800">
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-4">再処理 / 差し戻し</h2>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Reason / Note</label>
                                <textarea
                                    value={retryNote}
                                    onChange={(e) => setRetryNote(e.target.value)}
                                    placeholder="Enter reason..."
                                    className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-amber-500 transition-all resize-none h-32"
                                />
                            </div>
                        </div>
                        <div className="flex gap-4 mt-10">
                            <button onClick={() => { setShowRetryModal(null); setRetryNote(''); }} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest">Cancel</button>
                            <button onClick={() => retryProduct(showRetryModal)} disabled={processingId !== null} className="flex-1 py-4 bg-amber-600 text-white font-black rounded-2xl hover:bg-amber-700 shadow-xl shadow-amber-600/20 transition-all text-xs uppercase tracking-widest disabled:opacity-50">Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
