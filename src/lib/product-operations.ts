// 商品マスタ操作関数（楽観的ロック、一括操作など）

import { supabase, Product } from './supabase'
import { ProductError, ErrorCodes, handleSupabaseError } from './product-errors'
import { validateProductData } from './product-validation'

// 楽観的ロック付き商品更新
export async function updateProductWithLock(
  productId: number,
  data: Partial<Product>,
  currentUpdatedAt: string
): Promise<Product> {
  try {
    // バリデーション
    const validation = validateProductData(data)
    if (!validation.valid) {
      throw new ProductError(
        validation.errors.map(e => e.error).join(', '),
        ErrorCodes.VALIDATION_ERROR
      )
    }
    
    // 楽観的ロック: updated_atをチェック
    const { data: updated, error } = await supabase
      .from('product')
      .update({
        ...data,
        updated_at: new Date().toISOString()
      })
      .eq('product_id', productId)
      .eq('updated_at', currentUpdatedAt) // 楽観的ロック
      .select()
      .single()
    
    if (error) {
      throw handleSupabaseError(error, '商品の更新')
    }
    
    if (!updated) {
      throw new ProductError(
        '商品が他のユーザーによって更新されました。ページを再読み込みしてください。',
        ErrorCodes.CONCURRENT_UPDATE
      )
    }
    
    return updated
  } catch (error) {
    if (error instanceof ProductError) {
      throw error
    }
    throw handleSupabaseError(error, '商品の更新')
  }
}

// 一括承認
export async function bulkApprove(
  productIds: number[],
  approvedBy: string,
  notes?: string
): Promise<{ success: number; failed: Array<{ id: number; error: string }> }> {
  const results = { success: 0, failed: [] as Array<{ id: number; error: string }> }
  
  // トランザクション的に処理（Supabaseはトランザクションを直接サポートしないため、個別に処理）
  for (const productId of productIds) {
    try {
      // 商品のステータスを更新
      const { error: updateError } = await supabase
        .from('product')
        .update({
          status: 'APPROVED',
          approved_by: approvedBy,
          updated_at: new Date().toISOString()
        })
        .eq('product_id', productId)
      
      if (updateError) {
        results.failed.push({ id: productId, error: updateError.message })
        continue
      }
      
      // 履歴記録（ApprovalHistoryはトリガーで自動記録されるが、明示的に記録）
      const { error: historyError } = await supabase
        .from('approvalhistory')
        .insert({
          entity_type: 'PRODUCT',
          entity_id: productId,
          previous_status: 'REVIEW',
          new_status: 'APPROVED',
          approved_by: approvedBy,
          notes
        })
      
      if (historyError) {
        console.warn(`履歴記録に失敗しました (product_id: ${productId}):`, historyError)
        // 履歴記録の失敗は致命的ではないので続行
      }
      
      results.success++
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '不明なエラー'
      results.failed.push({ id: productId, error: errorMessage })
    }
  }
  
  return results
}

// 一括却下
export async function bulkReject(
  productIds: number[],
  rejectedBy: string,
  reason?: string
): Promise<{ success: number; failed: Array<{ id: number; error: string }> }> {
  const results = { success: 0, failed: [] as Array<{ id: number; error: string }> }
  
  for (const productId of productIds) {
    try {
      const { error: updateError } = await supabase
        .from('product')
        .update({
          status: 'REJECTED',
          approved_by: rejectedBy,
          updated_at: new Date().toISOString()
        })
        .eq('product_id', productId)
      
      if (updateError) {
        results.failed.push({ id: productId, error: updateError.message })
        continue
      }
      
      // 履歴記録
      await supabase
        .from('approvalhistory')
        .insert({
          entity_type: 'PRODUCT',
          entity_id: productId,
          previous_status: 'REVIEW',
          new_status: 'REJECTED',
          approved_by: rejectedBy,
          notes: reason
        })
      
      results.success++
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '不明なエラー'
      results.failed.push({ id: productId, error: errorMessage })
    }
  }
  
  return results
}

// 一括編集（ブランド、カテゴリなど）
export async function bulkUpdate(
  productIds: number[],
  updates: Partial<Product>
): Promise<{ success: number; failed: Array<{ id: number; error: string }> }> {
  const results = { success: 0, failed: [] as Array<{ id: number; error: string }> }
  
  // バリデーション
  const validation = validateProductData(updates)
  if (!validation.valid) {
    // 全商品に対してエラーを返す
    return {
      success: 0,
      failed: productIds.map(id => ({
        id,
        error: validation.errors.map(e => e.error).join(', ')
      }))
    }
  }
  
  for (const productId of productIds) {
    try {
      const { error } = await supabase
        .from('product')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('product_id', productId)
      
      if (error) {
        results.failed.push({ id: productId, error: error.message })
      } else {
        results.success++
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '不明なエラー'
      results.failed.push({ id: productId, error: errorMessage })
    }
  }
  
  return results
}

// 商品取得（エラーハンドリング付き）
export async function getProduct(productId: number): Promise<Product> {
  const { data, error } = await supabase
    .from('product')
    .select('*')
    .eq('product_id', productId)
    .single()
  
  if (error) {
    if (error.code === 'PGRST116') {
      throw new ProductError(
        '商品が見つかりません',
        ErrorCodes.PRODUCT_NOT_FOUND
      )
    }
    throw handleSupabaseError(error, '商品の取得')
  }
  
  if (!data) {
    throw new ProductError(
      '商品が見つかりません',
      ErrorCodes.PRODUCT_NOT_FOUND
    )
  }
  
  return data
}

// 商品作成（エラーハンドリング付き）
export async function createProduct(product: Partial<Product>): Promise<Product> {
  // バリデーション
  const validation = validateProductData(product)
  if (!validation.valid) {
    throw new ProductError(
      validation.errors.map(e => e.error).join(', '),
      ErrorCodes.VALIDATION_ERROR
    )
  }
  
  const { data, error } = await supabase
    .from('product')
    .insert(product)
    .select()
    .single()
  
  if (error) {
    throw handleSupabaseError(error, '商品の作成')
  }
  
  if (!data) {
    throw new ProductError(
      '商品の作成に失敗しました',
      ErrorCodes.CREATE_FAILED
    )
  }
  
  return data
}

// 商品削除（エラーハンドリング付き）
export async function deleteProduct(productId: number): Promise<void> {
  const { error } = await supabase
    .from('product')
    .delete()
    .eq('product_id', productId)
  
  if (error) {
    throw handleSupabaseError(error, '商品の削除')
  }
}
