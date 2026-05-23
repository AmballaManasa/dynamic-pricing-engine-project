import apiClient from '@/api/client'
import type { AuditLog } from '@/types/auditLog'

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const { data } = await apiClient.get<AuditLog[]>('/api/audit-logs')
  return data
}
