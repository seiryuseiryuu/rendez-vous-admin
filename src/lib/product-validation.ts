// 商品マスタバリデーション関数

export interface ValidationResult {
  valid: boolean
  error?: string
  field?: string
}

// ASIN検証関数
export function validateASIN(asin: string): ValidationResult {
  if (!asin || asin.trim().length === 0) {
    return { valid: false, error: 'ASINは必須です', field: 'asin' }
  }
  
  const normalizedASIN = asin.toUpperCase().trim()
  
  if (normalizedASIN.length !== 10) {
    return { valid: false, error: 'ASINは10文字である必要があります', field: 'asin' }
  }
  
  if (!/^[A-Z0-9]{10}$/.test(normalizedASIN)) {
    return { valid: false, error: 'ASINは英数字のみ使用可能です', field: 'asin' }
  }
  
  return { valid: true }
}

// ASIN正規化関数（大文字変換、空白削除）
export function normalizeASIN(asin: string): string {
  return asin.toUpperCase().trim().replace(/\s+/g, '')
}

// 価格検証関数
export function validatePrice(price: number | null | undefined): ValidationResult {
  if (price === null || price === undefined) {
    return { valid: false, error: '価格は必須です', field: 'price' }
  }
  
  if (isNaN(price)) {
    return { valid: false, error: '価格は数値である必要があります', field: 'price' }
  }
  
  if (price < 0) {
    return { valid: false, error: '価格は0以上である必要があります', field: 'price' }
  }
  
  if (price > 1000000) {
    return { valid: false, error: '価格は1,000,000円以下である必要があります', field: 'price' }
  }
  
  return { valid: true }
}

// 重量検証関数
export function validateWeight(weight: number | null | undefined): ValidationResult {
  if (weight === null || weight === undefined) {
    return { valid: false, error: '重量は必須です（価格計算に使用）', field: 'weight' }
  }
  
  if (isNaN(weight)) {
    return { valid: false, error: '重量は数値である必要があります', field: 'weight' }
  }
  
  if (weight <= 0) {
    return { valid: false, error: '重量は0より大きい値である必要があります', field: 'weight' }
  }
  
  if (weight > 1000) {
    return { valid: false, error: '重量は1000kg以下である必要があります', field: 'weight' }
  }
  
  return { valid: true }
}

// ステータス検証関数
export function validateStatus(status: string): ValidationResult {
  const validStatuses = ['PENDING', 'REVIEW', 'APPROVED', 'REJECTED', 'PUBLISHED', 'ARCHIVED', 'RETRY']
  
  if (!status || !validStatuses.includes(status)) {
    return { 
      valid: false, 
      error: `ステータスは以下のいずれかである必要があります: ${validStatuses.join(', ')}`, 
      field: 'status' 
    }
  }
  
  return { valid: true }
}

// 商品名検証関数
export function validateProductTitle(title: string | null | undefined): ValidationResult {
  if (!title || title.trim().length === 0) {
    return { valid: false, error: '商品名は必須です', field: 'source_title' }
  }
  
  if (title.length > 500) {
    return { valid: false, error: '商品名は500文字以内である必要があります', field: 'source_title' }
  }
  
  return { valid: true }
}

// 商品データ全体の検証
export interface ProductValidationData {
  asin?: string
  source_title?: string | null
  amazon_price_jpy?: number | null
  weight_kg?: number | null
  status?: string
}

export function validateProductData(data: ProductValidationData): {
  valid: boolean
  errors: Array<{ field: string; error: string }>
} {
  const errors: Array<{ field: string; error: string }> = []
  
  // ASIN検証
  if (data.asin !== undefined) {
    const asinResult = validateASIN(data.asin)
    if (!asinResult.valid && asinResult.error) {
      errors.push({ field: asinResult.field || 'asin', error: asinResult.error })
    }
  }
  
  // 商品名検証
  if (data.source_title !== undefined) {
    const titleResult = validateProductTitle(data.source_title)
    if (!titleResult.valid && titleResult.error) {
      errors.push({ field: titleResult.field || 'source_title', error: titleResult.error })
    }
  }
  
  // 価格検証
  if (data.amazon_price_jpy !== undefined && data.amazon_price_jpy !== null) {
    const priceResult = validatePrice(data.amazon_price_jpy)
    if (!priceResult.valid && priceResult.error) {
      errors.push({ field: priceResult.field || 'amazon_price_jpy', error: priceResult.error })
    }
  }
  
  // 重量検証
  if (data.weight_kg !== undefined && data.weight_kg !== null) {
    const weightResult = validateWeight(data.weight_kg)
    if (!weightResult.valid && weightResult.error) {
      errors.push({ field: weightResult.field || 'weight_kg', error: weightResult.error })
    }
  }
  
  // ステータス検証
  if (data.status !== undefined) {
    const statusResult = validateStatus(data.status)
    if (!statusResult.valid && statusResult.error) {
      errors.push({ field: statusResult.field || 'status', error: statusResult.error })
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

// SKU検証関数
export function validateSKU(sku: string | null | undefined): ValidationResult {
  if (!sku || sku.trim().length === 0) {
    return { valid: true } // SKUはオプショナル
  }
  
  if (sku.length > 100) {
    return { valid: false, error: 'SKUは100文字以内である必要があります', field: 'sku' }
  }
  
  // SKUは英数字、ハイフン、アンダースコアのみ許可
  if (!/^[A-Z0-9_-]+$/i.test(sku)) {
    return { valid: false, error: 'SKUは英数字、ハイフン、アンダースコアのみ使用可能です', field: 'sku' }
  }
  
  return { valid: true }
}

// URL検証関数
export function validateURL(url: string | null | undefined): ValidationResult {
  if (!url || url.trim().length === 0) {
    return { valid: true } // URLはオプショナル
  }
  
  try {
    new URL(url)
    return { valid: true }
  } catch {
    return { valid: false, error: '有効なURL形式ではありません', field: 'url' }
  }
}
