'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { supabase, Product, Brand, Category, Asset } from '@/lib/supabase'
import TranslationModal from '@/components/TranslationModal'

// --- Professional Icons ---
const Icons = {
    Refresh: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    ),
    ExternalLink: () => (
        <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" x2="19" y1="14" y2="5" />
        </svg>
    ),
    Box: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
        </svg>
    ),
    Search: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
    ),
    More: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
        </svg>
    ),
    Zap: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
    ),
    X: () => (
        <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <line x1="18" x2="6" y1="6" y2="18" /><line x1="6" x2="18" y1="6" y2="18" />
        </svg>
    ),
    Check: () => (
        <svg fill="none" height="12" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" width="12" xmlns="http://www.w3.org/2000/svg">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

interface ProductWithDetails extends Product {
    primary_image_url?: string
    brand_name?: string
    category_name?: string
    translation_progress?: number
}

const ITEMS_PER_PAGE = 50

export default function ProductsPage() {
    const [products, setProducts] = useState<ProductWithDetails[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [page, setPage] = useState(1)
    const [hasNextPage, setHasNextPage] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
    const [isTriggering, setIsTriggering] = useState(false)

    // Selection state
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
    const [showTranslationModal, setShowTranslationModal] = useState(false)

    useEffect(() => {
        fetchProducts()
    }, [page, statusFilter])

    // Clear selection when filters change
    useEffect(() => {
        setSelectedIds(new Set())
    }, [statusFilter, page])

    async function fetchProducts() {
        setLoading(true)
        try {
            let query = supabase
                .from('product')
                .select('*', { count: 'exact' })
                .order('created_at', { ascending: false })

            if (statusFilter !== 'ALL') {
                query = query.eq('status', statusFilter)
            }

            const { data: productsData, error, count } = await query
                .range((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE - 1)

            if (error) throw error

            if (productsData) {
                const productIds = productsData.map(p => p.product_id)

                const [
                    { data: brandsData },
                    { data: categoriesData },
                    { data: assetsData },
                    { data: textCounts }
                ] = await Promise.all([
                    supabase.from('brand').select('brand_id, brand_name'),
                    supabase.from('category').select('category_id, category_name'),
                    supabase.from('asset').select('product_id, asset_url').in('product_id', productIds).eq('is_primary', true),
                    supabase.from('producttext').select('product_id, lang_code').in('product_id', productIds)
                ])

                const brandMap = new Map(brandsData?.map(b => [b.brand_id, b.brand_name]))
                const categoryMap = new Map(categoriesData?.map(c => [c.category_id, c.category_name]))
                const assetMap = new Map(assetsData?.map(a => [a.product_id, a.asset_url]))
                const countMap = new Map<number, number>()
                textCounts?.forEach(t => countMap.set(t.product_id, (countMap.get(t.product_id) || 0) + 1))

                const productsWithDetails = productsData.map(p => {
                    let imageUrl = assetMap.get(p.product_id)
                    if (!imageUrl && p.raw_attributes && typeof p.raw_attributes === 'object') {
                        const attrs = p.raw_attributes as any;
                        imageUrl = attrs.main_image_url || attrs.image_url || attrs.main_image;
                    }

                    return {
                        ...p,
                        primary_image_url: imageUrl,
                        brand_name: p.brand_id ? brandMap.get(p.brand_id) : undefined,
                        category_name: p.category_id ? categoryMap.get(p.category_id) : undefined,
                        translation_progress: countMap.get(p.product_id) || 0
                    }
                })

                setProducts(productsWithDetails)
                setHasNextPage(count ? count > page * ITEMS_PER_PAGE : false)
            }
        } catch (err) {
            console.error('Error in fetchProducts:', err)
        } finally {
            setLoading(false)
        }
    }

    async function triggerImport() {
        setIsTriggering(true)
        setMessage({ type: 'success', text: 'Amazon商品取込を開始しました' })
        try {
            const webhookUrl = process.env.NEXT_PUBLIC_N8N_WF1_WEBHOOK
            if (!webhookUrl) throw new Error('Webhook URL not configured')

            await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'IMPORT_PRODUCTS' })
            })

            setTimeout(() => {
                fetchProducts()
                setMessage(null)
                setIsTriggering(false)
            }, 5000)
        } catch (e) {
            console.error(e)
            setMessage({ type: 'error', text: '同期エラーが発生しました' })
            setIsTriggering(false)
        }
    }

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = !searchTerm ||
                p.source_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.asin?.toLowerCase().includes(searchTerm.toLowerCase())
            return matchesSearch
        })
    }, [products, searchTerm])

    // Selection handlers
    const toggleSelect = (id: number) => {
        setSelectedIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) {
                next.delete(id)
            } else {
                next.add(id)
            }
            return next
        })
    }

    const toggleSelectAll = () => {
        if (selectedIds.size === filteredProducts.length) {
            setSelectedIds(new Set())
        } else {
            setSelectedIds(new Set(filteredProducts.map(p => p.product_id)))
        }
    }

    const clearSelection = () => setSelectedIds(new Set())

    const handleTranslationComplete = () => {
        setMessage({ type: 'success', text: '翻訳が完了しました' })
        setSelectedIds(new Set())
        fetchProducts()
        setTimeout(() => setMessage(null), 3000)
    }

    const isAllSelected = filteredProducts.length > 0 && selectedIds.size === filteredProducts.length

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">商品マスタ</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>Inventory</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Products</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={triggerImport}
                        disabled={isTriggering}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs disabled:opacity-50"
                    >
                        <Icons.Refresh />
                        商品同期 (WF-1)
                    </button>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <Icons.Search />
                        </div>
                        <input
                            type="text"
                            placeholder="ASIN or Title search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-slate-100 dark:bg-slate-900 border-none rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 w-64 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 shadow-inner"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-slate-100 dark:bg-slate-900 border-none rounded-xl px-4 py-2.5 text-xs font-black text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 px-8"
                    >
                        <option value="ALL">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="TRANSLATED">Translated</option>
                        <option value="READY">Ready (Pending Approval)</option>
                        <option value="APPROVED">Approved</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="RETRY">Retry</option>
                    </select>
                </div>
            </header>

            {/* Selection Action Bar */}
            {selectedIds.size > 0 && (
                <div className="px-8 py-4 bg-indigo-600 dark:bg-indigo-700 flex items-center justify-between animate-in slide-in-from-top-2 duration-300">
                    <div className="flex items-center gap-4">
                        <span className="text-white font-black text-sm">
                            {selectedIds.size}件選択中
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowTranslationModal(true)}
                            className="bg-white text-indigo-600 font-black px-5 py-2 rounded-xl flex items-center gap-2 text-xs hover:bg-indigo-50 transition-all shadow-lg"
                        >
                            <Icons.Zap />
                            翻訳実行
                        </button>
                        <button
                            onClick={clearSelection}
                            className="bg-indigo-500 text-white font-black px-4 py-2 rounded-xl flex items-center gap-2 text-xs hover:bg-indigo-400 transition-all"
                        >
                            <Icons.X />
                            選択解除
                        </button>
                    </div>
                </div>
            )}

            <div className="p-8 overflow-auto">
                {message && (
                    <div className={`mb-6 p-4 rounded-2xl border-2 flex items-center gap-3 font-bold text-xs animate-in slide-in-from-top-2 ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : 'bg-red-500/10 border-red-500/20 text-red-600'}`}>
                        {message.text}
                    </div>
                )}

                {loading && !products.length ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Loading inventory...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                                    <th className="p-6 pl-8 w-12">
                                        <button
                                            onClick={toggleSelectAll}
                                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${isAllSelected
                                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                                : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400'
                                                }`}
                                        >
                                            {isAllSelected && <Icons.Check />}
                                        </button>
                                    </th>
                                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Info</th>
                                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category & Brand</th>
                                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Translation</th>
                                    <th className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                    <th className="p-6 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                                {filteredProducts.map((product) => (
                                    <tr key={product.product_id} className={`group hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors ${selectedIds.has(product.product_id) ? 'bg-indigo-50/50 dark:bg-indigo-900/10' : ''}`}>
                                        <td className="p-6 pl-8">
                                            <button
                                                onClick={() => toggleSelect(product.product_id)}
                                                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${selectedIds.has(product.product_id)
                                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                                    : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400'
                                                    }`}
                                            >
                                                {selectedIds.has(product.product_id) && <Icons.Check />}
                                            </button>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200/50 dark:border-slate-700 flex-shrink-0">
                                                    {product.primary_image_url ? (
                                                        <img src={product.primary_image_url} alt={product.asin} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-slate-300"><Icons.Box /></div>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 mb-1">{product.asin}</p>
                                                    <h3 className="text-sm font-black text-slate-900 dark:text-white truncate max-w-[300px]">{product.source_title}</h3>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="space-y-1">
                                                <p className="text-xs font-black text-slate-700 dark:text-slate-200 truncate max-w-[200px]">{product.category_name || '-'}</p>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{product.brand_name || '-'}</p>
                                            </div>
                                        </td>
                                        <td className="p-6 text-center">
                                            <div className="inline-flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-700">
                                                <span className="text-[10px] font-black text-slate-700 dark:text-slate-300">{product.translation_progress} / 3</span>
                                                <div className="w-8 h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                                    <div className="h-full bg-indigo-500" style={{ width: `${(product.translation_progress || 0) / 3 * 100}%` }} />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${product.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-600' :
                                                product.status === 'PENDING' ? 'bg-amber-500/10 text-amber-600' :
                                                    product.status === 'READY' ? 'bg-indigo-600/10 text-indigo-600 border border-indigo-600/20' :
                                                        product.status === 'TRANSLATED' ? 'bg-blue-500/10 text-blue-600' :
                                                            product.status === 'PUBLISHED' ? 'bg-indigo-500/10 text-indigo-600' :
                                                                'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                                }`}>
                                                {product.status}
                                            </span>
                                        </td>
                                        <td className="p-6 pr-8 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => {
                                                        setSelectedIds(new Set([product.product_id]))
                                                        setShowTranslationModal(true)
                                                    }}
                                                    className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
                                                    title="翻訳"
                                                >
                                                    <Icons.Zap />
                                                </button>
                                                <Link href={`/products/${product.product_id}`} className="text-indigo-600 hover:text-indigo-700 p-2 bg-indigo-50 rounded-xl inline-block transition-colors">
                                                    <Icons.More />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="p-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Showing {filteredProducts.length} items</p>
                            <div className="flex gap-2">
                                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-[10px] font-black text-slate-600 disabled:opacity-50 uppercase tracking-widest">Prev</button>
                                <button disabled={!hasNextPage} onClick={() => setPage(p => p + 1)} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 disabled:opacity-50 uppercase tracking-widest">Next</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Translation Modal */}
            <TranslationModal
                isOpen={showTranslationModal}
                onClose={() => setShowTranslationModal(false)}
                selectedProductIds={Array.from(selectedIds)}
                onTranslationComplete={handleTranslationComplete}
            />
        </div>
    )
}
