import apiClient from '@/api/client'
import type { Product, ProductPayload, PriceHistory, CartLock, PriceDropAlert } from '@/types/product'

export async function fetchProducts(): Promise<Product[]> {
  const { data } = await apiClient.get<Product[]>('/api/products')
  return data
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const { data } = await apiClient.post<Product>('/api/products', payload)
  return data
}

export async function updateProduct(
  id: number,
  payload: ProductPayload,
): Promise<Product> {
  const { data } = await apiClient.put<Product>(`/api/products/${id}`, payload)
  return data
}

export async function deleteProduct(id: number): Promise<void> {
  await apiClient.delete(`/api/products/${id}`)
}

export async function purchaseProduct(id: number, username?: string): Promise<Product> {
  const url = username ? `/api/products/${id}/purchase?username=${encodeURIComponent(username)}` : `/api/products/${id}/purchase`
  const { data } = await apiClient.post<Product>(url)
  return data
}

export async function fetchPriceHistory(id: number): Promise<PriceHistory[]> {
  const { data } = await apiClient.get<PriceHistory[]>(`/api/products/${id}/history`)
  return data
}

export async function lockProductPrice(id: number, username: string): Promise<CartLock> {
  const { data } = await apiClient.post<CartLock>(`/api/products/${id}/lock?username=${encodeURIComponent(username)}`)
  return data
}

export async function fetchActiveLocks(username: string): Promise<CartLock[]> {
  const { data } = await apiClient.get<CartLock[]>(`/api/products/locks?username=${encodeURIComponent(username)}`)
  return data
}

export async function unlockProductPrice(id: number, username: string): Promise<void> {
  await apiClient.delete(`/api/products/${id}/lock?username=${encodeURIComponent(username)}`)
}

export async function subscribeToPriceDropAlert(alert: PriceDropAlert): Promise<PriceDropAlert> {
  const { data } = await apiClient.post<PriceDropAlert>('/api/alerts/subscribe', alert)
  return data
}
