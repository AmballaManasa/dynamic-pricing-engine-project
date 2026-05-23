import { useState, useEffect, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Tooltip from '@mui/material/Tooltip'
import CircularProgress from '@mui/material/CircularProgress'
import Switch from '@mui/material/Switch'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Slider from '@mui/material/Slider'

// Icons
import CalculateIcon from '@mui/icons-material/Calculate'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import HelpIcon from '@mui/icons-material/Help'
import GavelIcon from '@mui/icons-material/Gavel'
import QueryStatsIcon from '@mui/icons-material/QueryStats'
import RefreshIcon from '@mui/icons-material/Refresh'
import WarningIcon from '@mui/icons-material/Warning'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import SecurityIcon from '@mui/icons-material/Security'
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment'
import InfoIcon from '@mui/icons-material/Info'

// Recharts
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'

import { useAsync } from '@/hooks/useAsync'
import { fetchProducts } from '@/api/products'
import {
  fetchPricingRules,
  fetchDynamicPrice,
  simulatePrice
} from '@/api/pricing'
import type { PricingRule, SimulationRequest, SimulationResponse } from '@/types/pricing'
import { LoadingBox } from '@/components/common/LoadingBox'
import { PageHeader } from '@/components/common/PageHeader'
import { PageMotion } from '@/components/common/PageMotion'
import { getErrorMessage } from '@/utils/errors'

export function PricingSimulatorPage() {
  const [searchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') || 'dashboard'

  // Backend data fetching
  const {
    data: products,
    loading: productsLoading,
    error: productsError,
    execute: reloadProducts
  } = useAsync(fetchProducts)

  const {
    data: initialRules,
    loading: rulesLoading,
    error: rulesError,
    execute: reloadRules
  } = useAsync(fetchPricingRules)

  // Pricing rules local state (to allow toggling active/inactive)
  const [rules, setRules] = useState<PricingRule[]>([])
  useEffect(() => {
    if (initialRules) {
      setRules(initialRules)
    }
  }, [initialRules])

  // Recalculating state for product catalog
  const [calcLoading, setCalcLoading] = useState<Record<number, boolean>>({})
  const [dynPrices, setDynPrices] = useState<Record<number, number>>({})

  // Dynamic Rule violations alert list
  const [selectedAlertFilter, setSelectedAlertFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'>('ALL')
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'WARNING', time: '2026-05-22 23:15', msg: 'Competitor dropped prices on Wireless Headphones to $120.00. Rule auto-floor preserved price at $135.00.', item: 'Wireless Headphones' },
    { id: 2, type: 'CRITICAL', time: '2026-05-22 22:42', msg: 'Stock depleted below minimum boundary for Mechanical Gaming Keyboard. Aggressive Liquidation strategy paused.', item: 'Mechanical Gaming Keyboard' },
    { id: 3, type: 'INFO', time: '2026-05-22 21:10', msg: 'Surge activity threshold exceeded. Weekend Premium multiplier boosted item demand calculations by +15%.', item: 'Ergonomic Office Chair' },
    { id: 4, type: 'WARNING', time: '2026-05-22 18:30', msg: 'Competitor price for UltraWide Monitor rose by $45.00. Tracking engine auto-increased pricing rules by $12.00.', item: 'UltraWide Gaming Monitor' },
    { id: 5, type: 'INFO', time: '2026-05-22 15:12', msg: 'Time decay parameter active. Remaining stock of Smart Wearable Watch reduced in baseline values.', item: 'Smart Wearable Watch' }
  ])

  // Mock Strategy Profile Parameters state
  const [weekendMarkup, setWeekendMarkup] = useState<number>(12)
  const [weekendDemandScore, setWeekendDemandScore] = useState<number>(65)
  const [liquidationStockTrigger, setLiquidationStockTrigger] = useState<number>(10)
  const [liquidationDiscount, setLiquidationDiscount] = useState<number>(25)

  // Simulation Sandbox Sandbox fields
  const [basePrice, setBasePrice] = useState<string>('100.00')
  const [stock, setStock] = useState<string>('50')
  const [demandScore, setDemandScore] = useState<string>('40')
  const [competitorPrice, setCompetitorPrice] = useState<string>('95.00')
  const [hoursToEvent, setHoursToEvent] = useState<string>('24')
  const [strategyProfile, setStrategyProfile] = useState<string>('Weekend Premium')
  const [priceFloor, setPriceFloor] = useState<string>('50.00')
  const [priceCeiling, setPriceCeiling] = useState<string>('200.00')

  const [result, setResult] = useState<SimulationResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Recharts mock datasets
  const chartPriceTrend = [
    { name: 'Mon', Base: 100, Dynamic: 95, Competitor: 98 },
    { name: 'Tue', Base: 100, Dynamic: 105, Competitor: 99 },
    { name: 'Wed', Base: 100, Dynamic: 110, Competitor: 95 },
    { name: 'Thu', Base: 100, Dynamic: 88, Competitor: 89 },
    { name: 'Fri', Base: 100, Dynamic: 120, Competitor: 115 },
    { name: 'Sat', Base: 100, Dynamic: 135, Competitor: 110 },
    { name: 'Sun', Base: 100, Dynamic: 128, Competitor: 105 }
  ]

  const chartDemandScore = [
    { score: '0-20', avgShift: -15 },
    { score: '21-40', avgShift: -5 },
    { score: '41-60', avgShift: 8 },
    { score: '61-80', avgShift: 18 },
    { score: '81-100', avgShift: 32 }
  ]

  const chartRuleImpact = [
    { name: 'Competitor Match', weight: 45, activations: 128 },
    { name: 'Surge Demand', weight: 35, activations: 95 },
    { name: 'Inventory Threshold', weight: 30, activations: 64 },
    { name: 'Decay Timer', weight: 20, activations: 32 }
  ]

  // Action: Recalculate price
  const handleRecalcPrice = async (productId: number) => {
    setCalcLoading((prev) => ({ ...prev, [productId]: true }))
    try {
      const res = await fetchDynamicPrice(productId)
      setDynPrices((prev) => ({ ...prev, [productId]: res.dynamicPrice }))
      toast.success(`Pricing rules applied! Final price is $${res.dynamicPrice.toFixed(2)}`)
    } catch (err) {
      toast.error(`Recalculation failed: ${getErrorMessage(err)}`)
    } finally {
      setCalcLoading((prev) => ({ ...prev, [productId]: false }))
    }
  }

  // Toggle Rule Status
  const handleToggleRule = (ruleId?: number) => {
    if (!ruleId) return
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, isActive: !r.isActive } : r))
    )
    const rule = rules.find((r) => r.id === ruleId)
    toast.success(`Rule "${rule?.ruleName}" status toggled successfully.`)
  }

  // Simulation reset
  const handleReset = () => {
    setBasePrice('100.00')
    setStock('50')
    setDemandScore('40')
    setCompetitorPrice('95.00')
    setHoursToEvent('24')
    setStrategyProfile('Weekend Premium')
    setPriceFloor('50.00')
    setPriceCeiling('200.00')
    setResult(null)
    setError(null)
  }

  // Run Simulation submit
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const payload: SimulationRequest = {
      basePrice: parseFloat(basePrice) || 0,
      stock: parseInt(stock) || 0,
      demandScore: parseInt(demandScore) || 0,
      competitorPrice: competitorPrice ? parseFloat(competitorPrice) : undefined,
      hoursToEvent: hoursToEvent ? parseInt(hoursToEvent) : undefined,
      strategyProfile: strategyProfile || undefined,
      priceFloor: priceFloor ? parseFloat(priceFloor) : undefined,
      priceCeiling: priceCeiling ? parseFloat(priceCeiling) : undefined
    }

    try {
      const response = await simulatePrice(payload)
      setResult(response)
      toast.success('Simulation run completed!')
      
      // Proactively append simulated trace violation warning to mock alert log if floor is hit
      if (response.logs.some(line => line.toLowerCase().includes('boundary') || line.toLowerCase().includes('floor') || line.toLowerCase().includes('ceiling'))) {
        setAlerts(prev => [
          {
            id: Date.now(),
            type: 'WARNING',
            time: new Date().toISOString().replace('T', ' ').substring(0, 16),
            msg: `Simulation Boundary Alert: Final simulated price reached safety limit boundary (${response.finalPrice.toFixed(2)}).`,
            item: 'Hypothetical Sandbox Item'
          },
          ...prev
        ])
      }
    } catch (err) {
      const message = getErrorMessage(err, 'Failed to execute dynamic pricing simulation')
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveStrategy = (profileName: string) => {
    toast.success(`${profileName} strategy profiles config updated successfully.`)
  }

  return (
    <PageMotion>
      <PageHeader
        title={
          activeTab === 'dashboard' ? 'Pricing Manager Control Center' :
          activeTab === 'products' ? 'Inventory Live Rules Catalog' :
          activeTab === 'rules' ? 'Pricing Engine Rules Configurator' :
          activeTab === 'strategies' ? 'Dynamic Strategy Profiles Editor' :
          activeTab === 'simulator' ? 'Rule Sandbox Simulation' :
          activeTab === 'analytics' ? 'Competitor & Price Trends Analytics' :
          'Dynamic Threshold Alerts'
        }
        description="Monitor rules engine state, update strategies, simulate hypothetical market surge conditions, and trigger dynamic calculations."
      />

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6">
          {/* Key Pricing Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}>
              <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden h-full">
                <div className="absolute right-[-5%] top-[-5%] w-16 h-16 bg-blue-500/5 rounded-full blur-xl" />
                <div>
                  <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Active Rules Engine</Typography>
                  <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">{rulesLoading ? '...' : rules.length} Rules</Typography>
                  <span className="text-[10px] text-indigo-500 font-semibold mt-1 block">Tuned & Running Optimally</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 flex items-center justify-center border border-blue-100 dark:border-blue-900/20">
                  <GavelIcon />
                </div>
              </Paper>
            </motion.div>

            <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}>
              <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden h-full">
                <div className="absolute right-[-5%] top-[-5%] w-16 h-16 bg-emerald-500/5 rounded-full blur-xl" />
                <div>
                  <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Boundary Safety Caps</Typography>
                  <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">100% Floor</Typography>
                  <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">0 Cost-Bypass Breaches</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/20">
                  <SecurityIcon />
                </div>
              </Paper>
            </motion.div>

            <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}>
              <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden h-full">
                <div className="absolute right-[-5%] top-[-5%] w-16 h-16 bg-amber-500/5 rounded-full blur-xl" />
                <div>
                  <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Dynamic Price Shift</Typography>
                  <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">+8.4% Avg</Typography>
                  <span className="text-[10px] text-amber-500 font-semibold mt-1 block">Versus baseline catalog price</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center border border-amber-100 dark:border-amber-900/20">
                  <TrendingUpIcon />
                </div>
              </Paper>
            </motion.div>

            <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}>
              <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden h-full">
                <div className="absolute right-[-5%] top-[-5%] w-16 h-16 bg-purple-500/5 rounded-full blur-xl" />
                <div>
                  <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Active Strategy</Typography>
                  <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">Weekend Pr.</Typography>
                  <span className="text-[10px] text-purple-500 font-semibold mt-1 block">A/B Traffic split: 100% active</span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 flex items-center justify-center border border-purple-100 dark:border-purple-900/20">
                  <QueryStatsIcon />
                </div>
              </Paper>
            </motion.div>
          </div>

          {/* Real-time Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="col-span-1 lg:col-span-8 flex flex-col"
            >
              <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex flex-col min-h-[360px] shadow-sm h-full">
                <div className="flex justify-between items-center mb-4">
                  <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200">Real-Time Competitor Dynamic Match Curve</Typography>
                  <span className="text-[10px] font-bold px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 border border-indigo-100 dark:border-indigo-900/40">LIVE CALCULATIONS</span>
                </div>
                <div className="flex-1 min-h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartPriceTrend}>
                      <defs>
                        <linearGradient id="colorDyn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff' }} />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px', fontWeight: 600 }} />
                      <Area type="monotone" dataKey="Dynamic" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorDyn)" />
                      <Line type="monotone" dataKey="Competitor" stroke="#e11d48" strokeWidth={2} strokeDasharray="5 5" />
                      <Line type="monotone" dataKey="Base" stroke="#64748b" strokeWidth={1.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Paper>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="col-span-1 lg:col-span-4 flex flex-col"
            >
              <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex flex-col min-h-[360px] shadow-sm h-full">
                <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200 mb-4">Rule Impact Contribution Weight</Typography>
                <div className="flex-1 min-h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartRuleImpact}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} angle={-15} textAnchor="end" height={50} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff' }} />
                      <Bar dataKey="weight" name="Priority Weight" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Paper>
            </motion.div>
          </div>

          {/* High Demand Inventory Table subset */}
          <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200">High Demand Pricing Hotlist</Typography>
                <Typography variant="caption" className="text-gray-400 font-medium">Items currently experiencing high demand factors, showing their calculated real-time rates.</Typography>
              </div>
              <Button size="small" variant="outlined" onClick={() => reloadProducts()} className="normal-case border-slate-200 dark:border-slate-800 gap-1.5 font-bold">
                <RefreshIcon sx={{ fontSize: 16 }} /> Refresh
              </Button>
            </div>

            {productsError && <Alert severity="error">{productsError}</Alert>}
            {productsLoading && <CircularProgress size={28} className="mx-auto block my-6" />}

            {!productsLoading && products && (
              <TableContainer className="rounded-xl border border-slate-100 dark:border-slate-800/80">
                <Table size="small">
                  <TableHead className="bg-slate-50 dark:bg-slate-900/30">
                    <TableRow>
                      <TableCell className="font-bold text-slate-500">Product</TableCell>
                      <TableCell className="font-bold text-slate-500">Category</TableCell>
                      <TableCell className="font-bold text-slate-500">Base Price</TableCell>
                      <TableCell className="font-bold text-slate-500">Calculated Dynamic Price</TableCell>
                      <TableCell className="font-bold text-slate-500">Stock</TableCell>
                      <TableCell className="font-bold text-slate-500">Demand Factor</TableCell>
                      <TableCell className="font-bold text-slate-500">Competitor Price</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.slice(0, 5).map((p) => {
                      const calculatedPrice = dynPrices[p.id!] || p.currentPrice || p.basePrice
                      const isShifted = Math.abs(calculatedPrice - p.basePrice) > 0.01

                      return (
                        <TableRow key={p.id} hover>
                          <TableCell className="font-bold text-gray-800 dark:text-gray-200">{p.name}</TableCell>
                          <TableCell className="text-gray-500 text-xs">{p.category}</TableCell>
                          <TableCell className="font-semibold text-gray-450">${p.basePrice.toFixed(2)}</TableCell>
                          <TableCell className="font-black text-indigo-600 dark:text-indigo-400">
                            ${calculatedPrice.toFixed(2)}
                            {isShifted && (
                              <span className={`text-[10px] ml-1.5 font-bold ${calculatedPrice >= p.basePrice ? 'text-rose-500' : 'text-emerald-500'}`}>
                                ({calculatedPrice >= p.basePrice ? '+' : ''}{((calculatedPrice - p.basePrice) / p.basePrice * 100).toFixed(0)}%)
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-gray-700 dark:text-gray-300 font-semibold">{p.stock}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold">{p.demandScore}/100</span>
                              {p.demandScore! > 60 && (
                                <LocalFireDepartmentIcon className="text-rose-500" sx={{ fontSize: 16 }} />
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-450 italic">
                            {p.competitorPrice ? `$${p.competitorPrice.toFixed(2)}` : 'N/A'}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </div>
      )}

      {/* PRODUCTS LIVE CATALOG TAB */}
      {activeTab === 'products' && (
        <div className="flex flex-col gap-6">
          <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Catalog Pricing Engine Watch</Typography>
                <Typography variant="caption" className="text-gray-400 font-medium">Trigger instant rules-engine recalculation calls for any listing in the catalog database.</Typography>
              </div>
              <Button size="small" variant="outlined" onClick={() => reloadProducts()} className="normal-case border-slate-200 dark:border-slate-800 gap-1 font-bold">
                <RefreshIcon sx={{ fontSize: 15 }} /> Reload
              </Button>
            </div>

            {productsError && <Alert severity="error">{productsError}</Alert>}
            {productsLoading && <LoadingBox message="Loading real-time product inventories..." />}

            {!productsLoading && products && (
              <TableContainer className="rounded-xl border border-slate-100 dark:border-slate-800/80">
                <Table>
                  <TableHead className="bg-slate-50 dark:bg-slate-900/30">
                    <TableRow>
                      <TableCell className="font-bold text-slate-500">Product Name</TableCell>
                      <TableCell className="font-bold text-slate-500">Category</TableCell>
                      <TableCell className="font-bold text-slate-500">Base Price</TableCell>
                      <TableCell className="font-bold text-slate-500">Demand Score</TableCell>
                      <TableCell className="font-bold text-slate-500">Stock</TableCell>
                      <TableCell className="font-bold text-slate-500">Dynamic Shifted Rate</TableCell>
                      <TableCell align="right" className="font-bold text-slate-500">Rule Trigger</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((p) => {
                      const dynamicCalc = dynPrices[p.id!] || p.currentPrice || p.basePrice
                      const priceDiff = dynamicCalc - p.basePrice
                      const hasCalculated = dynPrices[p.id!] !== undefined

                      return (
                        <TableRow key={p.id} hover>
                          <TableCell className="font-extrabold text-gray-850 dark:text-gray-200">{p.name}</TableCell>
                          <TableCell className="text-gray-500 text-xs font-semibold uppercase">{p.category}</TableCell>
                          <TableCell className="font-semibold text-gray-700 dark:text-gray-300">${p.basePrice.toFixed(2)}</TableCell>
                          <TableCell className="font-semibold">{p.demandScore}/100</TableCell>
                          <TableCell className="font-semibold">{p.stock}</TableCell>
                          <TableCell className="font-black text-indigo-600 dark:text-indigo-400">
                            ${dynamicCalc.toFixed(2)}
                            {Math.abs(priceDiff) >= 0.01 && (
                              <span className={`text-[10px] ml-1.5 px-1.5 py-0.5 rounded font-bold ${priceDiff > 0 ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'}`}>
                                {priceDiff > 0 ? '+' : ''}{((priceDiff / p.basePrice) * 100).toFixed(0)}%
                              </span>
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              variant={hasCalculated ? 'outlined' : 'contained'}
                              disabled={calcLoading[p.id!]}
                              onClick={() => handleRecalcPrice(p.id!)}
                              className={`normal-case text-xs font-bold rounded-lg ${hasCalculated ? 'border-indigo-400 text-indigo-500' : 'bg-gradient-to-r from-blue-600 to-indigo-600'}`}
                            >
                              {calcLoading[p.id!] ? <CircularProgress size={16} /> : hasCalculated ? 'Re-Run Rule' : 'Calculate'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </div>
      )}

      {/* PRICING RULES CONFIGURATOR TAB */}
      {activeTab === 'rules' && (
        <div className="flex flex-col gap-6">
          <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-5">
              <div>
                <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Rule-Based Pricing Pipeline</Typography>
                <Typography variant="caption" className="text-gray-400 font-medium">Verify priority-ranked criteria. Switch live rules on/off to update safety triggers instantly.</Typography>
              </div>
              <Button size="small" variant="outlined" onClick={() => reloadRules()} className="normal-case border-slate-200 dark:border-slate-800 gap-1 font-bold">
                <RefreshIcon sx={{ fontSize: 15 }} /> Reload
              </Button>
            </div>

            {rulesError && <Alert severity="error">{rulesError}</Alert>}
            {rulesLoading && <LoadingBox message="Loading rule hierarchies..." />}

            {!rulesLoading && rules && (
              <div className="flex flex-col gap-4">
                {rules.map((rule) => (
                  <Paper
                    key={rule.id}
                    elevation={0}
                    className={`p-5 rounded-2xl border transition-all duration-200 ${rule.isActive ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30' : 'border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 opacity-70'}`}
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex gap-3.5 items-start">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${rule.isActive ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 border-indigo-100 dark:border-indigo-900/30' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                          <GavelIcon sx={{ fontSize: 20 }} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-sm text-gray-800 dark:text-gray-200">{rule.ruleName}</span>
                            <span className="text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-full uppercase bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                              {rule.type}
                            </span>
                          </div>

                          <Typography variant="caption" className="text-gray-400 font-medium block mt-1 leading-relaxed">
                            Condition: When <b>{rule.conditionField}</b> {rule.conditionOperator === 'GREATER_THAN' ? '>' : rule.conditionOperator === 'LESS_THAN' ? '<' : '=='} {rule.conditionValue}
                            &nbsp;➔ Apply <b>{rule.actionType === 'PERCENTAGE_MARKUP' ? 'Percentage Markup' : rule.actionType === 'PERCENTAGE_DISCOUNT' ? 'Percentage Discount' : 'Fixed Adjustment'}</b> of <b>{rule.actionValue}%</b>
                          </Typography>
                        </div>
                      </div>

                      <div className="flex items-center justify-between w-full sm:w-auto gap-6 border-t sm:border-t-0 border-slate-50 dark:border-slate-800 pt-3 sm:pt-0">
                        <div className="flex flex-col sm:items-end">
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Priority Rank</span>
                          <span className="text-sm font-extrabold text-gray-700 dark:text-gray-300">Weight: {rule.weight}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${rule.isActive ? 'text-indigo-500' : 'text-gray-400'}`}>
                            {rule.isActive ? 'Active Pipeline' : 'Deactivated'}
                          </span>
                          <Switch
                            checked={rule.isActive || false}
                            onChange={() => handleToggleRule(rule.id)}
                            color="primary"
                          />
                        </div>
                      </div>
                    </div>
                  </Paper>
                ))}
              </div>
            )}
          </Paper>
        </div>
      )}

      {/* STRATEGIC PROFILES EDITOR */}
      {activeTab === 'strategies' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* WEEKEND PREMIUM STRATEGY CARD */}
            <Paper elevation={0} className="p-6 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex flex-col gap-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/20">
                  <QueryStatsIcon />
                </div>
                <div>
                  <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Weekend Premium Configuration</Typography>
                  <Typography variant="caption" className="text-gray-400 font-semibold block">Increases margins dynamically during high-activity weekend windows.</Typography>
                </div>
              </div>

              <Divider />

              <div className="flex flex-col gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Weekend Baseline Markup Multiplier</span>
                    <span className="text-sm font-black text-indigo-500">+{weekendMarkup}%</span>
                  </div>
                  <Slider
                    value={weekendMarkup}
                    onChange={(_, val) => setWeekendMarkup(val as number)}
                    min={1}
                    max={40}
                    step={1}
                    valueLabelDisplay="auto"
                  />
                  <span className="text-[10px] text-gray-400 leading-normal block">Markup applied to products that qualify under holiday rules.</span>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Demand Score Minimum Threshold</span>
                    <span className="text-sm font-black text-indigo-500">{weekendDemandScore}/100</span>
                  </div>
                  <Slider
                    value={weekendDemandScore}
                    onChange={(_, val) => setWeekendDemandScore(val as number)}
                    min={10}
                    max={95}
                    step={5}
                    valueLabelDisplay="auto"
                  />
                  <span className="text-[10px] text-gray-400 leading-normal block">Only products scoring above this threshold trigger weekend pricing surge markup.</span>
                </div>

                <div className="flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80 mt-2">
                  <div>
                    <span className="text-xs font-bold text-gray-850 dark:text-gray-200 block">Friday Warm-up Trigger</span>
                    <span className="text-[10px] text-gray-400 leading-normal">Activate strategy adjustments beginning 12:00 PM on Friday.</span>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>

              <Button
                variant="contained"
                onClick={() => handleSaveStrategy('Weekend Premium')}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl font-bold py-2 normal-case mt-3 shadow-md"
              >
                Apply Weekend Profile Rules
              </Button>
            </Paper>

            {/* AGGRESSIVE LIQUIDATION STRATEGY CARD */}
            <Paper elevation={0} className="p-6 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex flex-col gap-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center border border-rose-100 dark:border-rose-900/20">
                  <LocalFireDepartmentIcon />
                </div>
                <div>
                  <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Aggressive Liquidation Config</Typography>
                  <Typography variant="caption" className="text-gray-400 font-semibold block">Applies rapid decay and high discount factors to overstocked items.</Typography>
                </div>
              </div>

              <Divider />

              <div className="flex flex-col gap-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Overstock Minimum Stock Limit</span>
                    <span className="text-sm font-black text-rose-500">{liquidationStockTrigger} Items</span>
                  </div>
                  <Slider
                    value={liquidationStockTrigger}
                    onChange={(_, val) => setLiquidationStockTrigger(val as number)}
                    min={5}
                    max={150}
                    step={5}
                    valueLabelDisplay="auto"
                  />
                  <span className="text-[10px] text-gray-400 leading-normal block">Products with stock levels ABOVE this limit trigger discounts automatically.</span>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Baseline Liquidation Discount Factor</span>
                    <span className="text-sm font-black text-rose-500">-{liquidationDiscount}%</span>
                  </div>
                  <Slider
                    value={liquidationDiscount}
                    onChange={(_, val) => setLiquidationDiscount(val as number)}
                    min={5}
                    max={60}
                    step={5}
                    valueLabelDisplay="auto"
                  />
                  <span className="text-[10px] text-gray-400 leading-normal block">Discount applied to rapidly liquidating items to restore baseline inventory storage levels.</span>
                </div>

                <div className="flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80 mt-2">
                  <div>
                    <span className="text-xs font-bold text-gray-850 dark:text-gray-200 block">Competitor Undercut Modifier</span>
                    <span className="text-[10px] text-gray-400 leading-normal">Auto-undercut closest match by extra 2% up to boundary limit.</span>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>

              <Button
                variant="contained"
                onClick={() => handleSaveStrategy('Aggressive Liquidation')}
                className="bg-gradient-to-r from-rose-500 to-amber-500 rounded-xl font-bold py-2 normal-case mt-3 shadow-md border-0"
              >
                Apply Liquidation Rules
              </Button>
            </Paper>
          </div>
        </div>
      )}

      {/* RULES SANDBOX SIMULATOR TAB */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Parameters Form Panel */}
          <Paper
            elevation={0}
            component="form"
            onSubmit={handleSubmit}
            className="col-span-1 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900/40 lg:col-span-5 shadow-sm"
          >
            <div className="mb-4 flex items-center justify-between">
              <Typography variant="h6" className="font-bold text-gray-800 dark:text-gray-200">
                Sandbox Simulation Parameters
              </Typography>
              <Button
                size="small"
                startIcon={<RestartAltIcon />}
                onClick={handleReset}
                className="normal-case text-gray-500 hover:text-blue-600"
              >
                Reset Inputs
              </Button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label="Base Price ($)"
                  type="number"
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }}
                  size="small"
                  fullWidth
                />
                <TextField
                  label="Competitor Price ($)"
                  type="number"
                  value={competitorPrice}
                  onChange={(e) => setCompetitorPrice(e.target.value)}
                  slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
                  size="small"
                  fullWidth
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label="Stock Level"
                  type="number"
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  slotProps={{ htmlInput: { min: 0, step: 1 } }}
                  size="small"
                  fullWidth
                />
                <TextField
                  label="Demand Score (0-100)"
                  type="number"
                  required
                  value={demandScore}
                  onChange={(e) => setDemandScore(e.target.value)}
                  slotProps={{ htmlInput: { min: 0, max: 100, step: 1 } }}
                  size="small"
                  fullWidth
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label="Hours to Event (Decay)"
                  type="number"
                  value={hoursToEvent}
                  onChange={(e) => setHoursToEvent(e.target.value)}
                  slotProps={{ htmlInput: { min: 0, step: 1 } }}
                  size="small"
                  fullWidth
                  helperText="For time decay rules"
                />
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
                  <MenuItem value="Static">Static (Bypassed)</MenuItem>
                </TextField>
              </div>

              <Divider className="my-1" />

              <Typography variant="subtitle2" className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                Safety Boundaries 
                <Tooltip title="Guarantees prices remain within strict cost limits and legal margins.">
                  <HelpIcon className="text-gray-400 cursor-help" sx={{ fontSize: 16 }} />
                </Tooltip>
              </Typography>

              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label="Price Floor ($)"
                  type="number"
                  value={priceFloor}
                  onChange={(e) => setPriceFloor(e.target.value)}
                  slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
                  size="small"
                  fullWidth
                />
                <TextField
                  label="Price Ceiling ($)"
                  type="number"
                  value={priceCeiling}
                  onChange={(e) => setPriceCeiling(e.target.value)}
                  slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
                  size="small"
                  fullWidth
                />
              </div>

              <Button
                type="submit"
                variant="contained"
                startIcon={<CalculateIcon />}
                disabled={loading}
                className="mt-2 py-2 normal-case font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                fullWidth
              >
                {loading ? 'Executing Engine trace...' : 'Run Simulation'}
              </Button>
            </div>
          </Paper>

          {/* Results & Rule Engine Log Panel */}
          <div className="col-span-1 lg:col-span-7 flex flex-col gap-6">
            {error && <Alert severity="error" className="rounded-xl">{error}</Alert>}

            {loading && (
              <Paper elevation={0} className="p-8 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center min-h-[300px]">
                <LoadingBox message="Tracing active pricing strategies in live rule pipeline..." />
              </Paper>
            )}

            {!loading && !result && (
              <Paper
                elevation={0}
                className="flex flex-col items-center justify-center p-8 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl min-h-[350px] text-center"
              >
                <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/40 text-indigo-500 flex items-center justify-center mb-4 animate-pulse">
                  <CalculateIcon sx={{ fontSize: 32 }} />
                </div>
                <Typography variant="h6" className="font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Awaiting Sandbox Triggers
                </Typography>
                <Typography variant="body2" className="text-gray-500 max-w-sm text-xs">
                  Supply custom product configurations on the left form layout and click <b>Run Simulation</b> to monitor rule-level decisions.
                </Typography>
              </Paper>
            )}

            {!loading && result && (
              <Paper
                elevation={0}
                className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl flex flex-col gap-5 shadow-sm"
              >
                {/* Top Summary Stats */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 dark:bg-slate-900/20 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
                  <div>
                    <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">
                      Base Value vs Output Calculated Price
                    </Typography>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xl line-through text-gray-400 font-semibold">${result.basePrice.toFixed(2)}</span>
                      <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">${result.finalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/30">
                    Net pricing shift: {result.finalPrice >= result.basePrice ? '+' : ''}{((result.finalPrice - result.basePrice) / (result.basePrice || 1) * 100).toFixed(1)}%
                  </div>
                </div>

                {/* Step-by-Step Rule Execution Logs */}
                <div>
                  <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200 mb-3 uppercase tracking-wide text-xs">
                    Rule Pipeline Conflict Resolution Trace Log
                  </Typography>
                  
                  <div className="rounded-xl bg-slate-950 text-gray-100 p-4 font-mono text-xs overflow-x-auto flex flex-col gap-2.5 max-h-[380px] border border-slate-900 shadow-inner">
                    {result.logs && result.logs.length > 0 ? (
                      result.logs.map((logLine, index) => {
                        let colorClass = 'text-gray-300'
                        let prefix = '•'
                        
                        if (logLine.includes('started')) {
                          colorClass = 'text-blue-400 font-bold'
                          prefix = '🚀'
                        } else if (logLine.includes('Rule matches')) {
                          colorClass = 'text-emerald-400 font-semibold'
                          prefix = '✅'
                        } else if (logLine.includes('bypassed') || logLine.includes('bypasses')) {
                          colorClass = 'text-gray-500'
                          prefix = '⚠️'
                        } else if (logLine.includes('boundary triggered')) {
                          colorClass = 'text-amber-400 font-bold'
                          prefix = '🛑'
                        } else if (logLine.includes('finalized')) {
                          colorClass = 'text-indigo-300 font-black border-t border-slate-900 pt-2.5 mt-1.5'
                          prefix = '💎'
                        }

                        return (
                          <div key={index} className={`flex gap-2.5 items-start ${colorClass}`}>
                            <span>{prefix}</span>
                            <span className="leading-relaxed">{logLine}</span>
                          </div>
                        )
                      })
                    ) : (
                      <div className="text-gray-500 italic text-center py-4">No execution logs available.</div>
                    )}
                  </div>
                </div>
              </Paper>
            )}
          </div>
        </div>
      )}

      {/* ANALYTICS HISTORICAL TRENDS TAB */}
      {activeTab === 'analytics' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl min-h-[350px] shadow-sm">
              <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200 mb-4">Demand Score Score Impact Curve</Typography>
              <div className="min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartDemandScore}>
                    <defs>
                      <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                    <XAxis dataKey="score" stroke="#94a3b8" fontSize={11} label={{ value: 'Demand Score Range', position: 'insideBottom', offset: -5 }} />
                    <YAxis stroke="#94a3b8" fontSize={11} label={{ value: 'Average Price Shift (%)', angle: -90, position: 'insideLeft' }} />
                    <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff' }} />
                    <Area type="monotone" dataKey="avgShift" name="Avg Price Shift %" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorDemand)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl min-h-[350px] shadow-sm">
              <Typography variant="subtitle1" className="font-bold text-gray-800 dark:text-gray-200 mb-4">Active Rule Rule Triggers Distribution</Typography>
              <div className="min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartRuleImpact}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-800" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} angle={-10} textAnchor="end" height={45} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <ChartTooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #1e293b', color: '#fff' }} />
                    <Bar dataKey="activations" name="Live Engine Trigger Hits" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Paper>
          </div>
        </div>
      )}

      {/* THRESHOLD SAFETY ALERTS TAB */}
      {activeTab === 'alerts' && (
        <div className="flex flex-col gap-6">
          <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-2xl shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
              <div>
                <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Dynamic pricing boundary alerts</Typography>
                <Typography variant="caption" className="text-gray-400 font-medium">Auto-logged incidents where safety margins, price caps, or strategy multipliers altered calculations.</Typography>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['ALL', 'CRITICAL', 'WARNING', 'INFO'].map((filter) => (
                  <Button
                    key={filter}
                    size="small"
                    variant={selectedAlertFilter === filter ? 'contained' : 'outlined'}
                    onClick={() => setSelectedAlertFilter(filter as any)}
                    className={`normal-case text-xs font-bold rounded-lg ${selectedAlertFilter === filter ? 'bg-indigo-600' : 'border-slate-200 dark:border-slate-800 text-gray-500'}`}
                  >
                    {filter}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {alerts
                .filter((alert) => selectedAlertFilter === 'ALL' || alert.type === selectedAlertFilter)
                .map((alert) => {
                  const isCritical = alert.type === 'CRITICAL'
                  const isWarning = alert.type === 'WARNING'

                  return (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row gap-3.5 items-start justify-between ${
                        isCritical ? 'bg-rose-50/30 dark:bg-rose-950/10 border-rose-100 dark:border-rose-900/30' :
                        isWarning ? 'bg-amber-50/30 dark:bg-amber-950/10 border-amber-100 dark:border-amber-900/30' :
                        'bg-slate-50/50 dark:bg-slate-900/20 border-slate-100 dark:border-slate-800/80'
                      }`}
                    >
                      <div className="flex gap-3 items-start">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          isCritical ? 'bg-rose-100/60 dark:bg-rose-950/40 text-rose-500' :
                          isWarning ? 'bg-amber-100/60 dark:bg-amber-950/40 text-amber-500' :
                          'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500'
                        }`}>
                          {isCritical ? <WarningIcon sx={{ fontSize: 18 }} /> :
                           isWarning ? <WarningIcon sx={{ fontSize: 18 }} /> :
                           <InfoIcon sx={{ fontSize: 18 }} />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded ${
                              isCritical ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400' :
                              isWarning ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400' :
                              'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                            }`}>
                              {alert.type}
                            </span>
                            <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200">
                              Item context: {alert.item}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mt-1.5 font-medium">{alert.msg}</p>
                        </div>
                      </div>

                      <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap self-end sm:self-start mt-1.5 sm:mt-0">
                        {alert.time}
                      </span>
                    </div>
                  )
                })}
            </div>
          </Paper>
        </div>
      )}
    </PageMotion>
  )
}
