'use client'

import { useState } from 'react'
import { bulkApprove, bulkReject, bulkUpdate } from '@/lib/product-operations'
import { ProductError, formatError } from '@/lib/product-errors'

interface BulkActionsProps {
  selectedIds: number[]
  onSuccess: () => void
  onError: (error: string) => void
}

export default function BulkActions({ selectedIds, onSuccess, onError }: BulkActionsProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [action, setAction] = useState<'approve' | 'reject' | 'edit' | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [editData, setEditData] = useState<{ brand_id?: number; category_id?: number }>({})

  if (selectedIds.length === 0) {
    return null
  }

  const handleApprove = async () => {
    setIsProcessing(true)
    try {
      const result = await bulkApprove(selectedIds, 'admin', '一括承認')
      if (result.failed.length > 0) {
        onError(`${result.success}件成功、${result.failed.length}件失敗`)
      } else {
        onSuccess()
      }
    } catch (error) {
      const formatted = formatError(error)
      onError(formatted.message)
    } finally {
      setIsProcessing(false)
      setAction(null)
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      onError('却下理由を入力してください')
      return
    }
    setIsProcessing(true)
    try {
      const result = await bulkReject(selectedIds, 'admin', rejectReason)
      if (result.failed.length > 0) {
        onError(`${result.success}件成功、${result.failed.length}件失敗`)
      } else {
        onSuccess()
        setRejectReason('')
      }
    } catch (error) {
      const formatted = formatError(error)
      onError(formatted.message)
    } finally {
      setIsProcessing(false)
      setAction(null)
    }
  }

  const handleEdit = async () => {
    if (!editData.brand_id && !editData.category_id) {
      onError('変更する項目を選択してください')
      return
    }
    setIsProcessing(true)
    try {
      const result = await bulkUpdate(selectedIds, editData)
      if (result.failed.length > 0) {
        onError(`${result.success}件成功、${result.failed.length}件失敗`)
      } else {
        onSuccess()
        setEditData({})
      }
    } catch (error) {
      const formatted = formatError(error)
      onError(formatted.message)
    } finally {
      setIsProcessing(false)
      setAction(null)
    }
  }

  return (
    <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 z-50 min-w-[400px]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-black text-slate-900 dark:text-white">
          {selectedIds.length}件の商品を選択中
        </h3>
        <button
          onClick={() => setAction(null)}
          className="text-slate-400 hover:text-slate-600"
        >
          ✕
        </button>
      </div>

      {action === null && (
        <div className="flex gap-2">
          <button
            onClick={() => setAction('approve')}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all"
          >
            一括承認
          </button>
          <button
            onClick={() => setAction('reject')}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all"
          >
            一括却下
          </button>
          <button
            onClick={() => setAction('edit')}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all"
          >
            一括編集
          </button>
        </div>
      )}

      {action === 'approve' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            選択した{selectedIds.length}件の商品を承認しますか？
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleApprove}
              disabled={isProcessing}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all disabled:opacity-50"
            >
              {isProcessing ? '処理中...' : '承認する'}
            </button>
            <button
              onClick={() => setAction(null)}
              className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      {action === 'reject' && (
        <div className="space-y-4">
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
            却下理由
          </label>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white"
            rows={3}
            placeholder="却下理由を入力してください"
          />
          <div className="flex gap-2">
            <button
              onClick={handleReject}
              disabled={isProcessing || !rejectReason.trim()}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all disabled:opacity-50"
            >
              {isProcessing ? '処理中...' : '却下する'}
            </button>
            <button
              onClick={() => {
                setAction(null)
                setRejectReason('')
              }}
              className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      {action === 'edit' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
            変更する項目を選択してください
          </p>
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              ブランドID（変更する場合のみ入力）
            </label>
            <input
              type="number"
              value={editData.brand_id || ''}
              onChange={(e) => setEditData({ ...editData, brand_id: e.target.value ? parseInt(e.target.value) : undefined })}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white"
              placeholder="ブランドID"
            />
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              カテゴリID（変更する場合のみ入力）
            </label>
            <input
              type="number"
              value={editData.category_id || ''}
              onChange={(e) => setEditData({ ...editData, category_id: e.target.value ? parseInt(e.target.value) : undefined })}
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white"
              placeholder="カテゴリID"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleEdit}
              disabled={isProcessing || (!editData.brand_id && !editData.category_id)}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all disabled:opacity-50"
            >
              {isProcessing ? '処理中...' : '更新する'}
            </button>
            <button
              onClick={() => {
                setAction(null)
                setEditData({})
              }}
              className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
