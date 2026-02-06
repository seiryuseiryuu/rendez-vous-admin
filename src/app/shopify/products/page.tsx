'use client'

import React, { useEffect, useState } from 'react'
import { supabase, Product } from '@/lib/supabase'

const Icons = {
    Refresh: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    ),
    Box: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
        </svg>
    ),
    ShoppingCart: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
    ),
    CheckCircle: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    )
}

interface ShopifyProductRow {
    product: Product
    primary_image_url: string | null
    brand_name: string | null
}

export default function ShopifyProductsPage() {
    const [products, setProducts] = useState<ShopifyProductRow[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')

    useEffect(() => {
        fetchProducts()
    }, [])

    async function fetchProducts() {
        setLoading(true)
        try {
            const { data: productData, error } = await supabase
                .from('product')
                .select(`
                    *,
                    brand:brand_id (brand_name)
                `)
                .not('shopify_product_id', 'is', null)
                .order('updated_at', { ascending: false })
                .limit(100)

            if (error) throw error

            const rows: ShopifyProductRow[] = (productData || []).map(p => {
                let imageUrl = (p as any).primary_image_url || null
                if (!imageUrl && p.raw_attributes && typeof p.raw_attributes === 'object') {
                    imageUrl = (p.raw_attributes as any).main_image_url || (p.raw_attributes as any).image_url
                }

                return {
                    product: p,
                    primary_image_url: imageUrl,
                    brand_name: (p as any).brand?.brand_name || null
                }
            })

            setProducts(rows)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const filteredProducts = search
        ? products.filter(p =>
            p.product.source_title?.toLowerCase().includes(search.toLowerCase()) ||
            p.product.asin.toLowerCase().includes(search.toLowerCase())
        )
        : products

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Shopify 商品同期</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>Shopify Sync</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Synchronized Products</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="bg-slate-100 dark:bg-slate-900 border-none rounded-xl px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 w-64 placeholder:text-slate-400 dark:placeholder:text-slate-600"
                        />
                    </div>
                    <button
                        onClick={fetchProducts}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                    >
                        <Icons.Refresh />
                        更新
                    </button>
                </div>
            </header>

            <div className="p-8 overflow-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Loading synchronized products...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Shopify IDs</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Brand / Category</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Price</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredProducts.map((row) => (
                                        <tr key={row.product.product_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 flex-shrink-0">
                                                        {row.primary_image_url ? (
                                                            <img
                                                                src={row.primary_image_url}
                                                                alt=""
                                                                referrerPolicy="no-referrer"
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-700"><Icons.Box /></div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1">ASIN: {row.product.asin}</p>
                                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[300px]" title={row.product.source_title || undefined}>
                                                            {row.product.source_title || 'Unnamed Product'}
                                                        </h3>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <Icons.ShoppingCart />
                                                        <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-400">{row.product.shopify_product_id}</span>
                                                    </div>
                                                    {row.product.shopify_handle && (
                                                        <span className="text-[9px] font-bold text-slate-400">Handle: {row.product.shopify_handle}</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase">{row.brand_name || 'No Brand'}</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Inventory: {row.product.inventory_quantity || 0}</span>
                                                </div>
                                            </td>
                                            <td className="p-5 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-lg font-black text-slate-900 dark:text-white">
                                                        ¥{row.product.amazon_price_jpy?.toLocaleString() || '0'}
                                                    </span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase">incl. tax</span>
                                                </div>
                                            </td>
                                            <td className="p-5 pr-8 text-center">
                                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shadow-sm">
                                                    <Icons.CheckCircle />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">Synced</span>
                                                </div>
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
