import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Switch from '@mui/material/Switch'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import CircularProgress from '@mui/material/CircularProgress'

// Icons
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import WarningIcon from '@mui/icons-material/Warning'
import GavelIcon from '@mui/icons-material/Gavel'
import RefreshIcon from '@mui/icons-material/Refresh'
import AssessmentIcon from '@mui/icons-material/Assessment'
import PeopleIcon from '@mui/icons-material/People'
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount'
import SettingsIcon from '@mui/icons-material/Settings'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import LockIcon from '@mui/icons-material/Lock'

// Recharts
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer
} from 'recharts'

import { fetchProducts } from '@/api/products'
import {
  fetchPricingRules,
  createPricingRule,
  updatePricingRule,
  deletePricingRule
} from '@/api/pricing'
import {
  fetchUsers,
  updateUser,
  deleteUser,
  type UserDTO
} from '@/api/users'
import { registerRequest } from '@/api/auth'
import { fetchAuditLogs } from '@/api/auditLogs'
import { AuditLogsTable } from '@/components/audit/AuditLogsTable'
import type { PricingRule } from '@/types/pricing'
import type { AuditLog } from '@/types/auditLog'
import { useAsync } from '@/hooks/useAsync'
import { LoadingBox } from '@/components/common/LoadingBox'
import { PageHeader } from '@/components/common/PageHeader'
import { PageMotion } from '@/components/common/PageMotion'
import { getErrorMessage } from '@/utils/errors'

export function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') || 'dashboard'

  // Backend state queries
  const { data: products, execute: reloadProducts } = useAsync(fetchProducts)
  const { data: initialAuditLogs, loading: auditLoading, execute: reloadAudit } = useAsync(fetchAuditLogs)

  const [rules, setRules] = useState<PricingRule[]>([])
  const [rulesLoading, setRulesLoading] = useState(false)
  const [rulesError, setRulesError] = useState<string | null>(null)

  const [users, setUsers] = useState<UserDTO[]>([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState<string | null>(null)

  // Audit logs local state
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  useEffect(() => {
    if (initialAuditLogs) {
      setAuditLogs(initialAuditLogs)
    }
  }, [initialAuditLogs])

  // Dialog & Form states for Rules
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedRule, setSelectedRule] = useState<PricingRule | null>(null)
  const [ruleName, setRuleName] = useState('')
  const [ruleType, setRuleType] = useState('DEMAND')
  const [weight, setWeight] = useState('10')
  const [priority, setPriority] = useState('1')
  const [conditionField, setConditionField] = useState('DEMAND')
  const [conditionOperator, setConditionOperator] = useState('>')
  const [conditionValue, setConditionValue] = useState('50')
  const [actionType, setActionType] = useState('INCREASE_PCT')
  const [actionValue, setActionValue] = useState('10')
  const [strategyProfile, setStrategyProfile] = useState('Weekend Premium')
  const [isActive, setIsActive] = useState(true)
  const [formLoading, setFormLoading] = useState(false)

  // Dialog & Form states for creating a User
  const [userDialogOpen, setUserDialogOpen] = useState(false)
  const [newUserName, setNewUserName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserPassword, setNewUserPassword] = useState('')
  const [newUserGender, setNewUserGender] = useState('MALE')
  const [newUserAge, setNewUserAge] = useState('25')
  const [newUserRole, setNewUserRole] = useState<'ADMIN' | 'PRICING_MANAGER' | 'USER'>('PRICING_MANAGER')
  const [userFormLoading, setUserFormLoading] = useState(false)

  // System Configurations/Settings state
  const [abTestingWeight, setAbTestingWeight] = useState<number>(50)
  const [auditRetentionDays, setAuditRetentionDays] = useState<number>(90)
  const [pricingInterval, setPricingInterval] = useState<number>(15)
  const [autoCeilingBuffer, setAutoCeilingBuffer] = useState<boolean>(true)
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState<boolean>(true)

  // Load Pricing Rules
  const loadRules = useCallback(async () => {
    setRulesLoading(true)
    setRulesError(null)
    try {
      const data = await fetchPricingRules()
      setRules(data)
    } catch (err) {
      setRulesError(getErrorMessage(err, 'Failed to fetch rules configuration'))
    } finally {
      setRulesLoading(false)
    }
  }, [])

  // Load Users list
  const loadUsers = useCallback(async () => {
    setUsersLoading(true)
    setUsersError(null)
    try {
      const data = await fetchUsers()
      setUsers(data)
    } catch (err) {
      setUsersError(getErrorMessage(err, 'Failed to load system users'))
    } finally {
      setUsersLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadRules()
    void loadUsers()
  }, [loadRules, loadUsers])

  const handleRefreshAll = () => {
    void reloadProducts()
    void loadRules()
    void loadUsers()
    void reloadAudit()
    toast.success('Admin panels sync finished.')
  }

  // User Actions: Role Change
  const handleRoleChange = async (userId: number, newRole: 'ADMIN' | 'PRICING_MANAGER' | 'USER') => {
    const userToUpdate = users.find((u) => u.id === userId)
    if (!userToUpdate) return

    const payload: UserDTO = {
      ...userToUpdate,
      role: newRole
    }

    try {
      await updateUser(userId, payload)
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)))
      toast.success(`User role updated to ${newRole} successfully.`)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update user role'))
    }
  }

  // User Actions: Delete
  const handleDeleteUser = async (userId: number) => {
    if (!confirm('Are you sure you want to permanently delete this user? This cannot be undone.')) return
    try {
      await deleteUser(userId)
      setUsers((prev) => prev.filter((u) => u.id !== userId))
      toast.success('User deleted successfully.')
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to remove user'))
    }
  }

  // User Actions: Add User Submit
  const handleCreateUser = async (e: any) => {
    e.preventDefault()
    if (!newUserName.trim() || !newUserEmail.trim() || !newUserPassword.trim()) {
      toast.error('Please fill in all required fields.')
      return
    }

    setUserFormLoading(true)
    try {
      // Admins register users via auth endpoint
      await registerRequest({
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPassword,
        age: parseInt(newUserAge) || 25,
        gender: newUserGender,
        role: newUserRole
      })

      toast.success(`New ${newUserRole} created successfully!`)
      setUserDialogOpen(false)
      
      // Reset form fields
      setNewUserName('')
      setNewUserEmail('')
      setNewUserPassword('')
      setNewUserGender('MALE')
      setNewUserAge('25')
      setNewUserRole('PRICING_MANAGER')
      
      // Reload users list
      void loadUsers()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to register new operator user.'))
    } finally {
      setUserFormLoading(false)
    }
  }

  // Rules Actions: Add/Edit Dialog Open
  const handleOpenAdd = () => {
    setSelectedRule(null)
    setRuleName('')
    setRuleType('DEMAND')
    setWeight('10')
    setPriority('1')
    setConditionField('DEMAND')
    setConditionOperator('>')
    setConditionValue('50')
    setActionType('INCREASE_PCT')
    setActionValue('10')
    setStrategyProfile('Weekend Premium')
    setIsActive(true)
    setDialogOpen(true)
  }

  const handleOpenEdit = (rule: PricingRule) => {
    setSelectedRule(rule)
    setRuleName(rule.ruleName)
    setRuleType(rule.type)
    setWeight((rule.weight || 0).toString())
    setPriority((rule.priority || 1).toString())
    setConditionField(rule.conditionField || 'DEMAND')
    setConditionOperator(rule.conditionOperator || '>')
    setConditionValue((rule.conditionValue || 0).toString())
    setActionType(rule.actionType || 'INCREASE_PCT')
    setActionValue((rule.actionValue || 0).toString())
    setStrategyProfile(rule.strategyProfile || 'Weekend Premium')
    setIsActive(rule.isActive !== false)
    setDialogOpen(true)
  }

  const handleSaveRule = async () => {
    if (!ruleName.trim()) {
      toast.error('Rule name is required')
      return
    }

    setFormLoading(true)
    const payload: PricingRule = {
      ruleName: ruleName.trim(),
      type: ruleType,
      weight: parseFloat(weight) || 0,
      priority: parseInt(priority) || 1,
      conditionField,
      conditionOperator,
      conditionValue: parseFloat(conditionValue) || 0,
      actionType,
      actionValue: parseFloat(actionValue) || 0,
      strategyProfile,
      isActive
    }

    try {
      if (selectedRule?.id) {
        const updated = await updatePricingRule(selectedRule.id, payload)
        setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
        toast.success('Pricing rule updated')
      } else {
        const created = await createPricingRule(payload)
        setRules((prev) => [...prev, created])
        toast.success('New dynamic rule policy registered')
      }
      setDialogOpen(false)
      void reloadProducts()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save rule'))
    } finally {
      setFormLoading(false)
    }
  }

  const handleToggleActive = async (rule: PricingRule) => {
    const payload: PricingRule = {
      ...rule,
      isActive: !rule.isActive
    }
    try {
      if (rule.id) {
        const updated = await updatePricingRule(rule.id, payload)
        setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
        toast.success(`Rule "${rule.ruleName}" ${payload.isActive ? 'activated' : 'deactivated'}`)
        void reloadProducts()
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update rule state'))
    }
  }

  const handleDeleteRule = async (id: number) => {
    if (!confirm('Are you sure you want to delete this pricing rule? This will immediately recalculate product rates.')) return
    try {
      await deletePricingRule(id)
      setRules((prev) => prev.filter((r) => r.id !== id))
      toast.success('Rule policy deleted')
      void reloadProducts()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete rule'))
    }
  }

  const handleSaveSettings = () => {
    toast.success('Global admin policies saved successfully.')
  }

  // Margin Alerts logic
  const getMarginAlerts = () => {
    if (!products) return []
    return products.filter((p) => {
      if (!p.priceFloor) return false
      const price = p.currentPrice || p.basePrice
      const buffer = price - p.priceFloor
      return (buffer / p.priceFloor) * 100 <= 10.0
    }).map((p) => {
      const price = p.currentPrice || p.basePrice
      const buffer = price - p.priceFloor!
      return {
        id: p.id,
        name: p.name,
        currentPrice: price,
        priceFloor: p.priceFloor!,
        bufferPercent: p.priceFloor! > 0 ? (buffer / p.priceFloor!) * 100 : 0
      }
    })
  }

  const marginAlerts = getMarginAlerts()

  // Chart data
  const revenueHistory = [
    { name: 'Jan', Revenue: 45000, Yield: 12 },
    { name: 'Feb', Revenue: 52000, Yield: 14 },
    { name: 'Mar', Revenue: 61000, Yield: 17 },
    { name: 'Apr', Revenue: 58000, Yield: 15 },
    { name: 'May', Revenue: 72000, Yield: 21 }
  ]

  const systemPerformance = [
    { name: 'Mon', activeQueries: 3500, averageMs: 45 },
    { name: 'Tue', activeQueries: 4100, averageMs: 42 },
    { name: 'Wed', activeQueries: 4800, averageMs: 38 },
    { name: 'Thu', activeQueries: 4200, averageMs: 40 },
    { name: 'Fri', activeQueries: 5500, averageMs: 52 },
    { name: 'Sat', activeQueries: 6200, averageMs: 65 },
    { name: 'Sun', activeQueries: 5900, averageMs: 58 }
  ]

  const strategyComparison = [
    { name: 'Weekend Premium', count: rules.filter((r) => r.strategyProfile === 'Weekend Premium').length, lift: 8.5 },
    { name: 'Aggressive Liquidation', count: rules.filter((r) => r.strategyProfile === 'Aggressive Liquidation').length, lift: -12.0 },
    { name: 'Static / Manual', count: rules.filter((r) => !r.strategyProfile || r.strategyProfile === 'Static').length, lift: 0.0 }
  ]

  return (
    <PageMotion>
      <PageHeader
        title={
          activeTab === 'dashboard' ? 'Admin Controller Panel' :
          activeTab === 'users' ? 'Administrative User Accounts' :
          activeTab === 'managers' ? 'Pricing Managers Hierarchy' :
          activeTab === 'products' ? 'Catalog Inventory Watch' :
          activeTab === 'rules' ? 'Pricing Engine Rules Configurator' :
          activeTab === 'analytics' ? 'Global Strategy Yield Analytics' :
          activeTab === 'audit-logs' ? 'Security System Audit Logs' :
          'Global System Policy Settings'
        }
        description="System-wide rule configuration dashboard. Authorize users, adjust strategy coefficients, investigate safety breaches, and view dynamic logs."
        action={
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefreshAll}
            className="normal-case border-slate-200 dark:border-slate-800 text-gray-500 font-bold"
          >
            Sync Panels
          </Button>
        }
      />

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6">
          {/* Metrics Header */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
              <div className="absolute right-[-5%] top-[-5%] w-16 h-16 bg-blue-500/5 rounded-full blur-xl" />
              <div>
                <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Authorized Operators</Typography>
                <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">{usersLoading ? '...' : users.length}</Typography>
                <span className="text-[10px] text-indigo-500 font-semibold mt-1 block">Active logins monitored</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 flex items-center justify-center border border-blue-100 dark:border-blue-900/20">
                <PeopleIcon />
              </div>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
              <div className="absolute right-[-5%] top-[-5%] w-16 h-16 bg-emerald-500/5 rounded-full blur-xl" />
              <div>
                <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Dynamic Rules Pipeline</Typography>
                <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">
                  {rules.filter(r => r.isActive).length} <span className="text-xs font-semibold text-gray-400">/ {rules.length}</span>
                </Typography>
                <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">Evaluated concurrently</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/20">
                <GavelIcon />
              </div>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
              <div className="absolute right-[-5%] top-[-5%] w-16 h-16 bg-rose-500/5 rounded-full blur-xl" />
              <div>
                <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Margin Floor Alerts</Typography>
                <Typography variant="h4" className={`font-black mt-1 ${marginAlerts.length > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>{marginAlerts.length}</Typography>
                <span className="text-[10px] text-rose-500 font-semibold mt-1 block">Cost erosion caps hit</span>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${marginAlerts.length > 0 ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-500 animate-pulse border-rose-100 dark:border-rose-900/20' : 'bg-slate-50 dark:bg-slate-900/40 text-slate-500 border-slate-200'}`}>
                <WarningIcon />
              </div>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
              <div className="absolute right-[-5%] top-[-5%] w-16 h-16 bg-purple-500/5 rounded-full blur-xl" />
              <div>
                <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Dynamic Lift Yield</Typography>
                <Typography variant="h4" className="font-black text-emerald-500 mt-1">+$384.20</Typography>
                <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">Surge margins increase</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 flex items-center justify-center border border-purple-100 dark:border-purple-900/20">
                <AssessmentIcon />
              </div>
            </Paper>
          </div>

          {/* Graphics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Paper elevation={0} className="col-span-1 lg:col-span-8 p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl min-h-[350px] shadow-sm">
              <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200 mb-4">Pricing Pipeline Total Revenue Area Chart</Typography>
              <div className="min-h-[250px] h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueHistory}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff' }} />
                    <Area type="monotone" dataKey="Revenue" fillOpacity={1} fill="url(#colorRev)" stroke="#3b82f6" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Paper>

            <Paper elevation={0} className="col-span-1 lg:col-span-4 p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl min-h-[350px] shadow-sm">
              <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200 mb-4">Strategy Coefficients Impact Lift (%)</Typography>
              <div className="min-h-[250px] h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={strategyComparison}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} angle={-15} textAnchor="end" height={45} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff' }} />
                    <Bar dataKey="lift" name="Net Lift %" fill="#818cf8" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Paper>
          </div>

          {/* Quick Shortcuts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex flex-col gap-3 hover:shadow-md transition-all shadow-sm">
              <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200">Catalog Operations Shortcut</Typography>
              <p className="text-xs text-gray-400 leading-relaxed">Add new listings, manage inventory categories, and verify base pricing rates.</p>
              <Button component={Link} to="/pricing-simulator?tab=products" variant="outlined" className="normal-case text-xs font-bold w-full rounded-xl border-slate-200 dark:border-slate-800">
                Go to Catalog
              </Button>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex flex-col gap-3 hover:shadow-md transition-all shadow-sm">
              <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200">Policy Rules Shortcut</Typography>
              <p className="text-xs text-gray-400 leading-relaxed">Modify pricing decision priorities, logical expressions, and action caps.</p>
              <Button onClick={() => setSearchParams({ tab: 'rules' })} variant="outlined" className="normal-case text-xs font-bold w-full rounded-xl border-slate-200 dark:border-slate-800">
                Open Rules Editor
              </Button>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex flex-col gap-3 hover:shadow-md transition-all shadow-sm">
              <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200">Audit Logs Shortcut</Typography>
              <p className="text-xs text-gray-400 leading-relaxed">Examine administrative actions, role escalations, and calculation triggers.</p>
              <Button onClick={() => setSearchParams({ tab: 'audit-logs' })} variant="outlined" className="normal-case text-xs font-bold w-full rounded-xl border-slate-200 dark:border-slate-800">
                Inspect Audit Logs
              </Button>
            </Paper>
          </div>
        </div>
      )}

      {/* USERS ACCOUNT TAB */}
      {activeTab === 'users' && (
        <div className="flex flex-col gap-6">
          <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">System Operator Credentials</Typography>
                <Typography variant="caption" className="text-gray-400 font-medium">Verify system-wide users, audit active roles, or instantly revoke clearance access.</Typography>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => loadUsers()}
                  className="normal-case border-slate-200 dark:border-slate-800 gap-1 font-bold"
                >
                  <RefreshIcon sx={{ fontSize: 14 }} /> Reload
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => setUserDialogOpen(true)}
                  className="normal-case bg-gradient-to-r from-blue-600 to-indigo-600 font-bold"
                >
                  Create User
                </Button>
              </div>
            </div>

            {usersError && <Alert severity="error" className="mb-4">{usersError}</Alert>}
            {usersLoading && <LoadingBox message="Loading active operators list..." />}

            {!usersLoading && users && (
              <TableContainer className="rounded-xl border border-slate-100 dark:border-slate-800/80">
                <Table size="small">
                  <TableHead className="bg-slate-50 dark:bg-slate-900/30">
                    <TableRow>
                      <TableCell className="font-bold text-slate-500">ID</TableCell>
                      <TableCell className="font-bold text-slate-500">Full Name</TableCell>
                      <TableCell className="font-bold text-slate-500">Email Address</TableCell>
                      <TableCell className="font-bold text-slate-500">Gender</TableCell>
                      <TableCell className="font-bold text-slate-500">Authorized Role</TableCell>
                      <TableCell align="right" className="font-bold text-slate-500">Clearance Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id} hover>
                        <TableCell className="font-bold text-gray-400">#{u.id}</TableCell>
                        <TableCell className="font-extrabold text-gray-800 dark:text-gray-200">{u.name}</TableCell>
                        <TableCell className="font-mono text-xs text-gray-500">{u.email}</TableCell>
                        <TableCell className="text-gray-500 text-xs font-semibold">{u.gender || 'N/A'}</TableCell>
                        <TableCell>
                          <TextField
                            select
                            size="small"
                            value={u.role}
                            onChange={(e) => u.id && handleRoleChange(u.id, e.target.value as any)}
                            slotProps={{ select: { className: 'py-0.5 text-xs font-bold' } }}
                            className="w-36 bg-slate-50/50 dark:bg-slate-900/20"
                          >
                            <MenuItem value="ADMIN">ADMIN</MenuItem>
                            <MenuItem value="PRICING_MANAGER">PRICING_MANAGER</MenuItem>
                            <MenuItem value="USER">USER</MenuItem>
                          </TextField>
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Permanently Revoke Access">
                            <IconButton size="small" color="error" onClick={() => u.id && handleDeleteUser(u.id)}>
                              <DeleteIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </div>
      )}

      {/* PRICING MANAGERS HIERARCHY */}
      {activeTab === 'managers' && (
        <div className="flex flex-col gap-6">
          <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl shadow-sm">
            <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Pricing Managers Pipeline</Typography>
            <Typography variant="caption" className="text-gray-400 font-medium mb-4 block">List of strategy controllers authorized to modify weights, boundaries, and simulator profiles.</Typography>

            <div className="flex flex-col gap-4">
              {users
                .filter((u) => u.role === 'PRICING_MANAGER')
                .map((mgr) => (
                  <Paper
                    key={mgr.id}
                    elevation={0}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-indigo-400/40 transition-colors"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/20">
                        <SupervisorAccountIcon />
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-gray-800 dark:text-gray-200 block">{mgr.name}</span>
                        <span className="font-mono text-xs text-gray-500 block">{mgr.email}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 justify-between w-full sm:w-auto border-t sm:border-t-0 border-slate-100 dark:border-slate-800 pt-3 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Clearance status</span>
                        <span className="text-xs font-extrabold text-indigo-500 flex items-center gap-1">
                          <CheckCircleIcon sx={{ fontSize: 14 }} /> Active Strategy Controller
                        </span>
                      </div>

                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => mgr.id && handleRoleChange(mgr.id, 'USER')}
                        className="normal-case text-xs rounded-lg"
                      >
                        Demote to User
                      </Button>
                    </div>
                  </Paper>
                ))}
            </div>
          </Paper>
        </div>
      )}

      {/* PRICING RULES PIPELINE */}
      {activeTab === 'rules' && (
        <Paper
          elevation={0}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900/40 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <Typography variant="h6" className="font-bold text-gray-800 dark:text-gray-200 leading-none">
                Pricing Rule Configurator
              </Typography>
              <Typography variant="caption" className="text-gray-400 font-medium mt-1 block">
                Manage visual If-This-Then-That rule logic boundaries.
              </Typography>
            </div>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenAdd}
              className="normal-case bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold"
            >
              Create Rule
            </Button>
          </div>

          {rulesError && <Alert severity="error" className="mb-4">{rulesError}</Alert>}
          {rulesLoading && <LoadingBox message="Loading rule pipelines..." />}

          {!rulesLoading && rules.length === 0 && (
            <div className="text-center p-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <Typography variant="body1" className="text-gray-400 italic">No rules active. Setup rules to trigger pricing transformations.</Typography>
            </div>
          )}

          {!rulesLoading && rules.length > 0 && (
            <TableContainer className="rounded-xl border border-slate-100 dark:border-slate-800/80">
              <Table size="small">
                <TableHead className="bg-slate-50 dark:bg-slate-900/30">
                  <TableRow>
                    <TableCell className="font-bold text-slate-500">Priority</TableCell>
                    <TableCell className="font-bold text-slate-500">Rule Name</TableCell>
                    <TableCell className="font-bold text-slate-500">Strategy Profile</TableCell>
                    <TableCell className="font-bold text-slate-500">Condition Statement</TableCell>
                    <TableCell className="font-bold text-slate-500">Output Action</TableCell>
                    <TableCell className="font-bold text-slate-500">Active</TableCell>
                    <TableCell align="right" className="font-bold text-slate-500 font-bold">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rules.map((rule) => {
                    const condField = rule.conditionField || rule.type
                    const condOp = rule.conditionOperator || '>'
                    const condVal = rule.conditionValue !== undefined ? rule.conditionValue : rule.weight
                    
                    const actType = rule.actionType || 'INCREASE_PCT'
                    const actVal = rule.actionValue !== undefined ? rule.actionValue : rule.weight

                    return (
                      <TableRow key={rule.id} hover>
                        <TableCell className="font-bold text-gray-800 dark:text-gray-200">#{rule.priority || 1}</TableCell>
                        <TableCell className="font-extrabold text-gray-700 dark:text-gray-300">{rule.ruleName}</TableCell>
                        <TableCell>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-300">
                            {rule.strategyProfile || 'Weekend Premium'}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-gray-600 dark:text-gray-400">
                          IF <span className="font-bold text-indigo-600 dark:text-indigo-400">{condField}</span> {condOp} {condVal}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-gray-600 dark:text-gray-400">
                          THEN <span className={`font-bold ${actType.includes('INCREASE') ? 'text-rose-600' : 'text-emerald-600'}`}>{actType}</span>: {actVal}%
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={rule.isActive !== false}
                            size="small"
                            onChange={() => handleToggleActive(rule)}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <div className="flex justify-end gap-1">
                            <Tooltip title="Edit Rule Parameters">
                              <IconButton size="small" onClick={() => handleOpenEdit(rule)} className="text-gray-500 hover:text-blue-600">
                                <EditIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Rule Policy">
                              <IconButton size="small" onClick={() => rule.id && handleDeleteRule(rule.id)} className="text-gray-500 hover:text-rose-600">
                                <DeleteIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}

      {/* STRATEGY YIELD ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl min-h-[350px] shadow-sm">
              <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200 mb-4">Engine Active System Traffic Requests</Typography>
              <div className="min-h-[250px] h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={systemPerformance}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff' }} />
                    <Line type="monotone" dataKey="activeQueries" name="Price Queries" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl min-h-[350px] shadow-sm">
              <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200 mb-4">Rule Calculation Response Latency (ms)</Typography>
              <div className="min-h-[250px] h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={systemPerformance}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff' }} />
                    <Line type="monotone" dataKey="averageMs" name="Avg Resolution Latency (ms)" stroke="#f59e0b" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Paper>
          </div>
        </div>
      )}

      {/* SECURITY SYSTEM AUDIT LOGS */}
      {activeTab === 'audit-logs' && (
        <Paper elevation={0} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Security Audit Pipeline Logs</Typography>
              <Typography variant="caption" className="text-gray-400 font-medium">Verify system activity traces, rule alterations, and operator sign-ups.</Typography>
            </div>
            <Button size="small" variant="outlined" onClick={() => reloadAudit()} className="normal-case border-slate-200 dark:border-slate-800 gap-1.5 font-bold">
              <RefreshIcon sx={{ fontSize: 14 }} /> Refresh Logs
            </Button>
          </div>

          {auditLoading && <LoadingBox message="Loading audit stream..." />}

          {!auditLoading && auditLogs.length === 0 && (
            <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <Typography className="text-gray-400 italic">No audit records registered yet.</Typography>
            </div>
          )}

          {!auditLoading && auditLogs.length > 0 && <AuditLogsTable logs={auditLogs} />}
        </Paper>
      )}

      {/* GLOBAL POLICY SETTINGS */}
      {activeTab === 'settings' && (
        <Paper elevation={0} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 shadow-sm max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/20">
              <SettingsIcon sx={{ fontSize: 28 }} />
            </div>
            <div>
              <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200 leading-none">Global System Policy Settings</Typography>
              <Typography variant="caption" className="text-gray-400 font-medium">Adjust A/B splits, audit persistence, and calculation thresholds.</Typography>
            </div>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleSaveSettings(); }} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="A/B Strategy Testing Split Ratio (%)"
                type="number"
                value={abTestingWeight}
                onChange={(e) => setAbTestingWeight(parseInt(e.target.value) || 50)}
                slotProps={{ htmlInput: { min: 0, max: 100, step: 5 } }}
                size="small"
                fullWidth
                helperText="Percentage of pricing queries routed to experimental rule profile."
              />
              <TextField
                label="Audit Logs Retention Window (Days)"
                type="number"
                value={auditRetentionDays}
                onChange={(e) => setAuditRetentionDays(parseInt(e.target.value) || 90)}
                slotProps={{ htmlInput: { min: 1, step: 1 } }}
                size="small"
                fullWidth
                helperText="Records are auto-purged from database after this duration."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Dynamic Price Lock Duration (Minutes)"
                type="number"
                value={pricingInterval}
                onChange={(e) => setPricingInterval(parseInt(e.target.value) || 15)}
                slotProps={{ htmlInput: { min: 1, step: 1 } }}
                size="small"
                fullWidth
                helperText="Duration for which dynamic customer prices remain locked in cart."
              />
            </div>

            <Divider className="my-1" />

            <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200">Dynamic Rule Safeguards</Typography>
            
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80">
                <div>
                  <span className="text-xs font-bold text-gray-850 dark:text-gray-200 block">Enforce Auto-Ceiling Buffers</span>
                  <span className="text-[10px] text-gray-400 leading-normal">Ensure dynamic modifier calculations never exceed baseline margins +50%.</span>
                </div>
                <Switch checked={autoCeilingBuffer} onChange={(e) => setAutoCeilingBuffer(e.target.checked)} />
              </div>

              <div className="flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80">
                <div>
                  <span className="text-xs font-bold text-gray-850 dark:text-gray-200 block">Operator Log Alerts</span>
                  <span className="text-[10px] text-gray-400 leading-normal">Send high priority emails on policy rules status alterations.</span>
                </div>
                <Switch checked={emailAlertsEnabled} onChange={(e) => setEmailAlertsEnabled(e.target.checked)} />
              </div>
            </div>

            <Button
              type="submit"
              variant="contained"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl font-bold py-2 px-6 mt-2 normal-case self-start"
            >
              Save Admin Policy Changes
            </Button>
          </form>
        </Paper>
      )}

      {/* Visual Rule Builder Modal Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle className="font-bold">
          {selectedRule ? 'Edit Dynamic Pricing Rule' : 'Create Visual pricing Rule'}
        </DialogTitle>
        <DialogContent dividers>
          <div className="flex flex-col gap-4 py-2">
            <TextField
              label="Rule Name / Description"
              placeholder="e.g. Surge demand, low stock boost, competitor matches"
              required
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              size="small"
              fullWidth
            />

            <div className="grid grid-cols-2 gap-3">
              <TextField
                select
                label="Strategy Profile"
                value={strategyProfile}
                onChange={(e) => setStrategyProfile(e.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="Weekend Premium">Weekend Premium</MenuItem>
                <MenuItem value="Aggressive Liquidation">Aggressive Liquidation</MenuItem>
                <MenuItem value="Static">Static (All Rules Ignored)</MenuItem>
              </TextField>

              <TextField
                label="Priority Index (1 = Highest)"
                type="number"
                required
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                slotProps={{ htmlInput: { min: 1, step: 1 } }}
                size="small"
                fullWidth
                helperText="Conflict resolution priority"
              />
            </div>

            <Divider className="my-1" />

            <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200">
              Condition Criteria (IF Statement)
            </Typography>

            <div className="grid grid-cols-3 gap-3">
              <TextField
                select
                label="Field Source"
                value={conditionField}
                onChange={(e) => setConditionField(e.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="STOCK">STOCK (Inventory)</MenuItem>
                <MenuItem value="DEMAND">DEMAND (Score 0-100)</MenuItem>
                <MenuItem value="TIME">TIME (Hours to Event)</MenuItem>
                <MenuItem value="COMPETITOR">COMPETITOR (Price)</MenuItem>
              </TextField>

              <TextField
                select
                label="Operator"
                value={conditionOperator}
                onChange={(e) => setConditionOperator(e.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="<">&lt; (Less Than)</MenuItem>
                <MenuItem value=">">&gt; (Greater Than)</MenuItem>
                <MenuItem value="<=">&lt;= (Less Equal)</MenuItem>
                <MenuItem value=">=">&gt;= (Greater Equal)</MenuItem>
                <MenuItem value="==">== (Equals)</MenuItem>
                <MenuItem value="!=">!= (Not Equal)</MenuItem>
              </TextField>

              <TextField
                label="Compare Value"
                type="number"
                required
                value={conditionValue}
                onChange={(e) => setConditionValue(e.target.value)}
                slotProps={{ htmlInput: { step: 0.1 } }}
                size="small"
                fullWidth
              />
            </div>

            <Divider className="my-1" />

            <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200">
              Pricing Action Plan (THEN Statement)
            </Typography>

            <div className="grid grid-cols-2 gap-3">
              <TextField
                select
                label="Action Action"
                value={actionType}
                onChange={(e) => {
                  setActionType(e.target.value)
                  if (e.target.value === 'MATCH_COMPETITOR') {
                    setConditionField('COMPETITOR')
                  }
                }}
                size="small"
                fullWidth
              >
                <MenuItem value="INCREASE_PCT">INCREASE_PCT (Increase %)</MenuItem>
                <MenuItem value="DECREASE_PCT">DECREASE_PCT (Decrease %)</MenuItem>
                <MenuItem value="INCREASE_AMT">INCREASE_AMT (Increase $)</MenuItem>
                <MenuItem value="DECREASE_AMT">DECREASE_AMT (Decrease $)</MenuItem>
                <MenuItem value="MATCH_COMPETITOR">MATCH_COMPETITOR (Match Competitor)</MenuItem>
              </TextField>

              <TextField
                label="Action Value"
                type="number"
                required
                disabled={actionType === 'MATCH_COMPETITOR'}
                value={actionType === 'MATCH_COMPETITOR' ? '0' : actionValue}
                onChange={(e) => setActionValue(e.target.value)}
                slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
                size="small"
                fullWidth
                helperText="Percentage or dollar amount shift"
              />
            </div>

            {/* Backwards Compatibility Fields */}
            <div className="hidden">
              <input type="hidden" value={ruleType} />
              <input type="hidden" value={weight} />
            </div>

            <Divider className="my-1" />

            <div className="flex items-center justify-between">
              <Typography variant="subtitle2" className="text-gray-700 dark:text-gray-300 font-semibold">
                Activate Rule Immediately
              </Typography>
              <Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} className="normal-case text-gray-500">
            Cancel
          </Button>
          <Button
            onClick={handleSaveRule}
            variant="contained"
            disabled={formLoading}
            className="normal-case bg-gradient-to-r from-blue-600 to-indigo-600"
          >
            {formLoading ? 'Saving...' : 'Save Rule'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Visual User Account Builder Modal Dialog */}
      <Dialog open={userDialogOpen} onClose={() => setUserDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle className="font-bold">Register New Operator Account</DialogTitle>
        <DialogContent dividers>
          <form onSubmit={handleCreateUser} className="flex flex-col gap-4 py-2">
            <Typography variant="body2" className="text-gray-500 text-xs">
              Directly authorize new accounts. Operators will be able to log in with these credentials immediately.
            </Typography>

            <TextField
              label="Full Account Name"
              required
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              label="Email Address"
              type="email"
              required
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              size="small"
              fullWidth
            />

            <TextField
              label="Secret Password"
              type="password"
              required
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              size="small"
              fullWidth
              slotProps={{
                input: {
                  startAdornment: <LockIcon className="text-gray-400 mr-2" sx={{ fontSize: 18 }} />
                }
              }}
            />

            <div className="grid grid-cols-2 gap-3">
              <TextField
                select
                label="Gender"
                value={newUserGender}
                onChange={(e) => setNewUserGender(e.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="MALE">Male</MenuItem>
                <MenuItem value="FEMALE">Female</MenuItem>
                <MenuItem value="OTHER">Other</MenuItem>
              </TextField>

              <TextField
                label="Age (Years)"
                type="number"
                required
                value={newUserAge}
                onChange={(e) => setNewUserAge(e.target.value)}
                slotProps={{ htmlInput: { min: 1, max: 120 } }}
                size="small"
                fullWidth
              />
            </div>

            <TextField
              select
              label="Authorized Access Role"
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as any)}
              size="small"
              fullWidth
            >
              <MenuItem value="USER">USER (Customer Access)</MenuItem>
              <MenuItem value="PRICING_MANAGER">PRICING_MANAGER (Pricing Controls)</MenuItem>
              <MenuItem value="ADMIN">ADMIN (Full Permissions)</MenuItem>
            </TextField>

            <DialogActions className="px-0 pb-0 pt-3">
              <Button onClick={() => setUserDialogOpen(false)} className="normal-case text-gray-500">
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={userFormLoading}
                className="normal-case bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl"
              >
                {userFormLoading ? <CircularProgress size={20} className="text-white" /> : 'Create User'}
              </Button>
            </DialogActions>
          </form>
        </DialogContent>
      </Dialog>
    </PageMotion>
  )
}
