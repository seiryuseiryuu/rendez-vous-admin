// 商品検索・フィルタ機能

import { SupabaseClient } from '@supabase/supabase-js'
import { supabase } from './supabase'

export interface SearchFilter {
  asin?: string
  title?: string
  brandIds?: number[]
  categoryIds?: number[]
  status?: string[]
  priceMin?: number
  priceMax?: number
  createdFrom?: string
  createdTo?: string
  hasTranslation?: boolean
  hasPrice?: boolean
  hasImages?: boolean
  tags?: number[]
  searchQuery?: string // 全文検索用
  targetLang?: string // 翻訳対象言語コード (例: 'ja', 'en')
}

export interface SearchOptions {
  page?: number
  pageSize?: number
  sortBy?: 'created_at' | 'updated_at' | 'amazon_price_jpy' | 'source_title'
  sortOrder?: 'asc' | 'desc'
}

export interface SearchResult {
  products: any[]
  total: number
  page: number
  pageSize: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

// 検索クエリビルダー
export function buildSearchQuery(
  client: SupabaseClient,
  filter: SearchFilter,
  options: SearchOptions = {}
) {
  const {
    page = 1,
    pageSize = 50,
    sortBy = 'created_at',
    sortOrder = 'desc'
  } = options

  let query = client
    .from('product')
    .select('*', { count: 'exact' })

  // ASIN検索
  if (filter.asin) {
    query = query.ilike('asin', `%${filter.asin}%`)
  }

  // タイトル検索
  if (filter.title) {
    query = query.ilike('source_title', `%${filter.title}%`)
  }

  // ブランドフィルタ
  if (filter.brandIds && filter.brandIds.length > 0) {
    query = query.in('brand_id', filter.brandIds)
  }

  // カテゴリフィルタ
  if (filter.categoryIds && filter.categoryIds.length > 0) {
    query = query.in('category_id', filter.categoryIds)
  }

  // ステータスフィルタ
  if (filter.status && filter.status.length > 0) {
    query = query.in('status', filter.status)
  }

  // 価格範囲フィルタ
  if (filter.priceMin !== undefined) {
    query = query.gte('amazon_price_jpy', filter.priceMin)
  }
  if (filter.priceMax !== undefined) {
    query = query.lte('amazon_price_jpy', filter.priceMax)
  }

  // 作成日範囲フィルタ
  if (filter.createdFrom) {
    query = query.gte('created_at', filter.createdFrom)
  }
  if (filter.createdTo) {
    query = query.lte('created_at', filter.createdTo)
  }

  // ソート
  query = query.order(sortBy, { ascending: sortOrder === 'asc' })

  // ページネーション
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  query = query.range(from, to)

  return query
}

// 全文検索（PostgreSQLの全文検索機能を使用）
export async function fullTextSearch(
  searchQuery: string,
  options: SearchOptions = {}
): Promise<SearchResult> {
  const {
    page = 1,
    pageSize = 50
  } = options

  // RPC関数を使用して全文検索
  const { data, error } = await supabase.rpc('search_products', {
    search_query: searchQuery
  })

  if (error) {
    console.error('全文検索エラー:', error)
    // エラー時は通常検索にフォールバック
    return searchProducts({ title: searchQuery }, options)
  }

  const total = data?.length || 0
  const from = (page - 1) * pageSize
  const to = from + pageSize
  const products = data?.slice(from, to) || []

  return {
    products,
    total,
    page,
    pageSize,
    hasNextPage: to < total,
    hasPreviousPage: page > 1
  }
}

// 通常検索
export async function searchProducts(
  filter: SearchFilter,
  options: SearchOptions = {}
): Promise<SearchResult> {
  const {
    page = 1,
    pageSize = 50
  } = options

  // 全文検索クエリがある場合は全文検索を使用
  if (filter.searchQuery && filter.searchQuery.trim().length > 0) {
    return fullTextSearch(filter.searchQuery, options)
  }

  const query = buildSearchQuery(supabase, filter, options)
  const { data, error, count } = await query

  if (error) {
    throw error
  }

  // 翻訳・画像・価格の有無をチェック（必要に応じて）
  if (filter.hasTranslation || filter.hasImages || filter.hasPrice) {
    // 追加のJOINが必要な場合はここで処理
    // 現時点では簡易実装
  }

  const total = count || 0
  const hasNextPage = page * pageSize < total
  const hasPreviousPage = page > 1

  return {
    products: data || [],
    total,
    page,
    pageSize,
    hasNextPage,
    hasPreviousPage
  }
}

// 保存済み検索条件の型定義
export interface SavedSearch {
  id?: number
  name: string
  filter: SearchFilter
  created_at?: string
  updated_at?: string
}

// 保存済み検索条件の保存（ローカルストレージ）
export function saveSearchCondition(name: string, filter: SearchFilter): void {
  const saved = getSavedSearchConditions()
  const newSearch: SavedSearch = {
    name,
    filter,
    created_at: new Date().toISOString()
  }
  saved.push(newSearch)
  localStorage.setItem('saved_product_searches', JSON.stringify(saved))
}

// 保存済み検索条件の取得
export function getSavedSearchConditions(): SavedSearch[] {
  const stored = localStorage.getItem('saved_product_searches')
  if (!stored) return []
  try {
    return JSON.parse(stored)
  } catch {
    return []
  }
}

// 保存済み検索条件の削除
export function deleteSavedSearchCondition(index: number): void {
  const saved = getSavedSearchConditions()
  saved.splice(index, 1)
  localStorage.setItem('saved_product_searches', JSON.stringify(saved))
}

// 検索条件のURLエンコード/デコード（URL共有用）
export function encodeSearchFilter(filter: SearchFilter): string {
  return btoa(JSON.stringify(filter))
}

export function decodeSearchFilter(encoded: string): SearchFilter | null {
  try {
    return JSON.parse(atob(encoded))
  } catch {
    return null
  }
}
