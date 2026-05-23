import apiClient from '@/api/client'
import type { PricingResult, PricingRule, SimulationRequest, SimulationResponse } from '@/types/pricing'

export async function fetchDynamicPrice(productId: number): Promise<PricingResult> {
  const { data } = await apiClient.get<PricingResult>(`/api/pricing/${productId}`)
  return data
}

export async function fetchPricingRules(): Promise<PricingRule[]> {
  const { data } = await apiClient.get<PricingRule[]>('/api/pricing/rules')
  return data
}

export async function createPricingRule(payload: PricingRule): Promise<PricingRule> {
  const { data } = await apiClient.post<PricingRule>('/api/pricing/rules', payload)
  return data
}

export async function updatePricingRule(id: number, payload: PricingRule): Promise<PricingRule> {
  const { data } = await apiClient.put<PricingRule>(`/api/pricing/rules/${id}`, payload)
  return data
}

export async function deletePricingRule(id: number): Promise<void> {
  await apiClient.delete(`/api/pricing/rules/${id}`)
}

export async function simulatePrice(payload: SimulationRequest): Promise<SimulationResponse> {
  const { data } = await apiClient.post<SimulationResponse>('/api/pricing/simulate', payload)
  return data
}
