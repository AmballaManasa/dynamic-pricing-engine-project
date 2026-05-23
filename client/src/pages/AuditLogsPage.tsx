import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { toast } from 'react-toastify'
import { fetchAuditLogs } from '@/api/auditLogs'
import { AuditLogsTable } from '@/components/audit/AuditLogsTable'
import { EmptyState } from '@/components/common/EmptyState'
import { LoadingBox } from '@/components/common/LoadingBox'
import { PageHeader } from '@/components/common/PageHeader'
import { PageMotion } from '@/components/common/PageMotion'
import { useAsync } from '@/hooks/useAsync'

export function AuditLogsPage() {
  const { data: logs, loading, error, execute } = useAsync(fetchAuditLogs)

  const reload = () => {
    void execute().catch(() => toast.error('Failed to refresh audit logs'))
  }

  return (
    <PageMotion>
      <PageHeader
        title="Audit Logs"
        description="Track pricing changes and product lifecycle events across the system."
        action={
          <Button
            variant="outlined"
            onClick={reload}
            disabled={loading}
            className="w-full normal-case sm:w-auto"
          >
            Refresh
          </Button>
        }
      />

      {error && (
        <Alert severity="error" className="mb-4">
          {error}{' '}
          <Button size="small" onClick={reload}>
            Retry
          </Button>
        </Alert>
      )}

      {loading && <LoadingBox message="Loading audit logs..." />}

      {!loading && !error && logs?.length === 0 && (
        <EmptyState
          title="No audit logs"
          description="System events will appear here when products or prices change."
        />
      )}

      {!loading && logs && logs.length > 0 && <AuditLogsTable logs={logs} />}
    </PageMotion>
  )
}
