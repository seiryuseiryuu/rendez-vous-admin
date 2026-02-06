'use client'

import { useState, useEffect } from 'react'
import { supabase, Brand, Category } from '@/lib/supabase'
import { SearchFilter, SavedSearch, saveSearchCondition, getSavedSearchConditions, deleteSavedSearchCondition } from '@/lib/product-search'

interface AdvancedSearchProps {
  filter: SearchFilter
  onFilterChange: (filter: SearchFilter) => void
  onClose: () => void
}

export default function AdvancedSearch({ filter, onFilterChange, onClose }: AdvancedSearchProps) {
  const [localFilter, setLocalFilter] = useState<SearchFilter>(filter)
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [languages, setLanguages] = useState<{ lang_code: string, lang_name: string }[]>([])
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([])
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [searchName, setSearchName] = useState('')

  useEffect(() => {
    fetchData()
    setSavedSearches(getSavedSearchConditions())
  }, [])

  async function fetchData() {
    const [brandsResult, categoriesResult, languagesResult] = await Promise.all([
      supabase.from('brand').select('*').order('brand_name'),
      supabase.from('category').select('*').order('category_name'),
      supabase.from('language').select('lang_code, lang_name').eq('is_active', true).order('lang_code')
    ])
    if (brandsResult.data) setBrands(brandsResult.data)
    if (categoriesResult.data) setCategories(categoriesResult.data)
    if (languagesResult.data) setLanguages(languagesResult.data)
  }

  const handleApply = () => {
    onFilterChange(localFilter)
  }

  const handleSave = () => {
    if (searchName.trim()) {
      saveSearchCondition(searchName, localFilter)
      setSavedSearches(getSavedSearchConditions())
      setShowSaveDialog(false)
      setSearchName('')
    }
  }

  const handleLoadSaved = (saved: SavedSearch) => {
    setLocalFilter(saved.filter)
  }

  const handleDeleteSaved = (index: number) => {
    deleteSavedSearchCondition(index)
    setSavedSearches(getSavedSearchConditions())
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">高度な検索</h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* 基本検索 */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              ASIN
            </label>
            <input
              type="text"
              value={localFilter.asin || ''}
              onChange={(e) => setLocalFilter({ ...localFilter, asin: e.target.value })}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm"
              placeholder="ASINで検索"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              商品名
            </label>
            <input
              type="text"
              value={localFilter.title || ''}
              onChange={(e) => setLocalFilter({ ...localFilter, title: e.target.value })}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm"
              placeholder="商品名で検索"
            />
          </div>

          {/* 翻訳対象言語 */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              翻訳対象言語 (Target Language)
            </label>
            <select
              value={localFilter.targetLang || ''}
              onChange={(e) => setLocalFilter({ ...localFilter, targetLang: e.target.value })}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm"
            >
              <option value="">指定なし (No Translation)</option>
              {languages.map(lang => (
                <option key={lang.lang_code} value={lang.lang_code}>
                  {lang.lang_name} ({lang.lang_code})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-slate-500 mt-1 ml-1">
              ※ここで指定した言語に翻訳ワークフローが実行されます。
            </p>
          </div>

          {/* ブランド・カテゴリ */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                ブランド
              </label>
              <select
                multiple
                value={localFilter.brandIds?.map(String) || []}
                onChange={(e) => {
                  const selected = Array.from(e.target.selectedOptions, option => parseInt(option.value))
                  setLocalFilter({ ...localFilter, brandIds: selected })
                }}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm h-32"
              >
                {brands.map(brand => (
                  <option key={brand.brand_id} value={brand.brand_id}>
                    {brand.brand_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                カテゴリ
              </label>
              <select
                multiple
                value={localFilter.categoryIds?.map(String) || []}
                onChange={(e) => {
                  const selected = Array.from(e.target.selectedOptions, option => parseInt(option.value))
                  setLocalFilter({ ...localFilter, categoryIds: selected })
                }}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm h-32"
              >
                {categories.map(category => (
                  <option key={category.category_id} value={category.category_id}>
                    {category.category_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* ステータス */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              ステータス
            </label>
            <div className="flex flex-wrap gap-2">
              {['PENDING', 'REVIEW', 'APPROVED', 'REJECTED', 'PUBLISHED', 'ARCHIVED', 'RETRY'].map(status => (
                <label key={status} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localFilter.status?.includes(status) || false}
                    onChange={(e) => {
                      const current = localFilter.status || []
                      if (e.target.checked) {
                        setLocalFilter({ ...localFilter, status: [...current, status] })
                      } else {
                        setLocalFilter({ ...localFilter, status: current.filter(s => s !== status) })
                      }
                    }}
                    className="rounded"
                  />
                  <span className="text-sm">{status}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 価格範囲 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                最低価格（円）
              </label>
              <input
                type="number"
                value={localFilter.priceMin || ''}
                onChange={(e) => setLocalFilter({ ...localFilter, priceMin: e.target.value ? parseInt(e.target.value) : undefined })}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                最高価格（円）
              </label>
              <input
                type="number"
                value={localFilter.priceMax || ''}
                onChange={(e) => setLocalFilter({ ...localFilter, priceMax: e.target.value ? parseInt(e.target.value) : undefined })}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm"
              />
            </div>
          </div>

          {/* 日付範囲 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                作成日（開始）
              </label>
              <input
                type="date"
                value={localFilter.createdFrom || ''}
                onChange={(e) => setLocalFilter({ ...localFilter, createdFrom: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                作成日（終了）
              </label>
              <input
                type="date"
                value={localFilter.createdTo || ''}
                onChange={(e) => setLocalFilter({ ...localFilter, createdTo: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm"
              />
            </div>
          </div>

          {/* 保存済み検索条件 */}
          {savedSearches.length > 0 && (
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                保存済み検索条件
              </label>
              <div className="space-y-2">
                {savedSearches.map((saved, index) => (
                  <div key={index} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                    <button
                      onClick={() => handleLoadSaved(saved)}
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-bold"
                    >
                      {saved.name}
                    </button>
                    <button
                      onClick={() => handleDeleteSaved(index)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      削除
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* アクションボタン */}
          <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={handleApply}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-3 rounded-xl text-sm uppercase tracking-widest transition-all"
            >
              検索を適用
            </button>
            <button
              onClick={() => setShowSaveDialog(true)}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-black px-6 py-3 rounded-xl text-sm uppercase tracking-widest transition-all"
            >
              保存
            </button>
            <button
              onClick={() => {
                setLocalFilter({})
                onFilterChange({})
              }}
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-black px-6 py-3 rounded-xl text-sm uppercase tracking-widest transition-all"
            >
              リセット
            </button>
          </div>
        </div>
      </div>

      {/* 保存ダイアログ */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-60">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 min-w-[400px]">
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4">検索条件を保存</h3>
            <input
              type="text"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              placeholder="検索条件の名前"
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={!searchName.trim()}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-4 py-2 rounded-xl text-sm disabled:opacity-50"
              >
                保存
              </button>
              <button
                onClick={() => {
                  setShowSaveDialog(false)
                  setSearchName('')
                }}
                className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black px-4 py-2 rounded-xl text-sm"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
