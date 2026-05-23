import { useState, useEffect, useCallback } from 'react'
import { toast } from 'react-toastify'
import { useSearchParams } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import CircularProgress from '@mui/material/CircularProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Switch from '@mui/material/Switch'
import LocalMallIcon from '@mui/icons-material/LocalMall'
import LockIcon from '@mui/icons-material/Lock'
import LockOpenIcon from '@mui/icons-material/LockOpen'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import WhatshotIcon from '@mui/icons-material/Whatshot'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import InventoryIcon from '@mui/icons-material/Inventory'
import DeleteIcon from '@mui/icons-material/Delete'
import CreditCardIcon from '@mui/icons-material/CreditCard'

import { useAuth } from '@/hooks/useAuth'
import { useAsync } from '@/hooks/useAsync'
import {
  fetchProducts,
  purchaseProduct,
  lockProductPrice,
  fetchActiveLocks,
  unlockProductPrice,
  subscribeToPriceDropAlert
} from '@/api/products'
import type { Product, CartLock } from '@/types/product'
import { LoadingBox } from '@/components/common/LoadingBox'
import { PageHeader } from '@/components/common/PageHeader'
import { PageMotion } from '@/components/common/PageMotion'
import { getErrorMessage } from '@/utils/errors'

export function UserDashboardPage() {
  const { user } = useAuth()
  const username = user?.email || 'guest'

  const { data: products, loading: productsLoading, error: productsError, execute: reloadProducts } = useAsync(fetchProducts)
  const [locks, setLocks] = useState<CartLock[]>([])
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') || 'dashboard'
  
  // Search query for catalog
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  // Price Drop Alert modal state
  const [alertOpen, setAlertOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [alertEmail, setAlertEmail] = useState(user?.email || '')
  const [alertPrice, setAlertPrice] = useState('')
  const [alertLoading, setAlertLoading] = useState(false)

  // Purchase/Lock action load state per product id
  const [actionLoaders, setActionLoaders] = useState<Record<number, boolean>>({})

  // Mock list of custom alerts configured
  const [savedAlerts, setSavedAlerts] = useState<any[]>([
    { id: 101, name: 'Premium Wireless Headphones', targetPrice: 150.00, currentPrice: 189.99, email: user?.email || 'user@example.com', date: '2026-05-21' },
    { id: 102, name: 'Mechanical Gaming Keyboard', targetPrice: 85.00, currentPrice: 99.99, email: user?.email || 'user@example.com', date: '2026-05-22' }
  ])

  // Mock profile parameters
  const [profileName, setProfileName] = useState(user?.name || 'User')
  const [profileEmail, setProfileEmail] = useState(user?.email || 'user@example.com')
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(true)
  const [smsAlertsEnabled, setSmsAlertsEnabled] = useState(false)
  const [lockReminders, setLockReminders] = useState(true)

  // Fetch locks for this user
  const loadLocks = useCallback(async () => {
    if (!username) return
    try {
      const activeLocks = await fetchActiveLocks(username)
      setLocks(activeLocks)
    } catch (err) {
      console.error('Failed to load active cart locks', err)
    }
  }, [username])

  useEffect(() => {
    void loadLocks()
  }, [loadLocks])

  // Timer updater effect to ticks down countdown locks locally
  const [, setTimeTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeTick((t) => t + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Action helpers
  const handleLockPrice = async (productId: number) => {
    setActionLoaders((prev) => ({ ...prev, [productId]: true }))
    try {
      const lock = await lockProductPrice(productId, username)
      setLocks((prev) => {
        const filtered = prev.filter((l) => l.productId !== productId)
        return [...filtered, lock]
      })
      toast.success('Price locked successfully for 15 minutes!')
      void reloadProducts()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to lock price'))
    } finally {
      setActionLoaders((prev) => ({ ...prev, [productId]: false }))
    }
  }

  const handleUnlockPrice = async (productId: number) => {
    setActionLoaders((prev) => ({ ...prev, [productId]: true }))
    try {
      await unlockProductPrice(productId, username)
      setLocks((prev) => prev.filter((l) => l.productId !== productId))
      toast.success('Price unlocked.')
      void reloadProducts()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to release lock'))
    } finally {
      setActionLoaders((prev) => ({ ...prev, [productId]: false }))
    }
  }

  const handlePurchase = async (productId: number) => {
    setActionLoaders((prev) => ({ ...prev, [productId]: true }))
    try {
      await purchaseProduct(productId, username)
      setLocks((prev) => prev.filter((l) => l.productId !== productId))
      toast.success('Purchase completed successfully!')
      void reloadProducts()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to complete transaction'))
    } finally {
      setActionLoaders((prev) => ({ ...prev, [productId]: false }))
    }
  }

  // Price alerts
  const handleOpenAlert = (product: Product) => {
    setSelectedProduct(product)
    setAlertPrice((product.currentPrice || product.basePrice).toFixed(2))
    setAlertOpen(true)
  }

  const handleAlertSubmit = async () => {
    if (!selectedProduct?.id) return
    const targetPrice = parseFloat(alertPrice)
    if (!targetPrice || targetPrice <= 0) {
      toast.error('Please enter a valid target price')
      return
    }

    setAlertLoading(true)
    try {
      await subscribeToPriceDropAlert({
        email: alertEmail,
        productId: selectedProduct.id,
        targetPrice,
        isTriggered: false
      })
      
      // Proactively add to saved list locally
      setSavedAlerts((prev) => [
        ...prev,
        {
          id: Date.now(),
          name: selectedProduct.name,
          targetPrice,
          currentPrice: selectedProduct.currentPrice || selectedProduct.basePrice,
          email: alertEmail,
          date: new Date().toISOString().split('T')[0]
        }
      ])
      
      toast.success(`Subscribed to alert when price falls below $${targetPrice.toFixed(2)}`)
      setAlertOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err, 'Subscription failed'))
    } finally {
      setAlertLoading(false)
    }
  }

  const handleDeleteAlert = (alertId: number) => {
    setSavedAlerts((prev) => prev.filter((a) => a.id !== alertId))
    toast.success('Alert subscription removed.')
  }

  // Local helper to calculate lock countdown
  const getLockCountdown = (lock: CartLock) => {
    const lockTime = new Date(lock.lockedAt).getTime()
    const now = new Date().getTime()
    const diffMs = lockTime + 15 * 60 * 1000 - now
    if (diffMs <= 0) return 'Expired'
    const minutes = Math.floor(diffMs / 60000)
    const seconds = Math.floor((diffMs % 60000) / 1000)
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
  }

  const handleProfileSave = (e: any) => {
    e.preventDefault()
    toast.success('Profile settings updated successfully!')
  }

  // Filter products by search and category selection
  const getFilteredProducts = () => {
    if (!products) return []
    return products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            product.category.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }

  const filteredProductsList = getFilteredProducts()
  const categories = products ? ['All', ...Array.from(new Set(products.map(p => p.category)))] : ['All']

  // Render proper tabs content
  return (
    <PageMotion>
      <PageHeader
        title={
          activeTab === 'dashboard' ? 'Welcome Back, Storefront Overview' :
          activeTab === 'products' ? 'Explore Real-Time Products' :
          activeTab === 'cart' ? 'Active Price Locks & Cart' :
          activeTab === 'orders' ? 'Your Order History' :
          activeTab === 'alerts' ? 'Manage Price Drop Subscriptions' :
          'Profile Security Settings'
        }
        description="Experience dynamic real-time catalog pricing. Secure exclusive 15-minute price locks, register price drop alerts, or place orders instantly."
      />

      {/* RENDER TAB 1: OVERVIEW DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6">
          {/* Welcome & Stats Counters Grid */}
          <div className="bg-gradient-to-r from-indigo-900 to-indigo-950 p-6 rounded-2xl border border-indigo-800 text-white relative overflow-hidden shadow-xl mb-1">
            <div className="absolute right-[-10%] top-[-30%] w-64 h-64 rounded-full bg-indigo-500/10 blur-[100px]" />
            <Typography variant="h5" className="font-extrabold mb-1">Welcome back, {profileName}!</Typography>
            <Typography variant="body2" className="text-indigo-200 max-w-xl leading-relaxed">
              The Dynamic Pricing Engine is active. Item pricing adapts in real-time based on live demand shifts, active strategy thresholds, and competitor benchmarks. Lock your price to shield from surge variations!
            </Typography>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-xl flex items-center justify-between shadow-sm">
              <div>
                <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Available Products</Typography>
                <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">{products?.length || 0}</Typography>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 flex items-center justify-center">
                <InventoryIcon />
              </div>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-xl flex items-center justify-between shadow-sm">
              <div>
                <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Locked Items (Cart)</Typography>
                <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">{locks.length}</Typography>
              </div>
              <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center">
                <LockIcon />
              </div>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-xl flex items-center justify-between shadow-sm">
              <div>
                <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Total Orders placed</Typography>
                <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">3</Typography>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center">
                <ReceiptLongIcon />
              </div>
            </Paper>

            <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-xl flex items-center justify-between shadow-sm">
              <div>
                <Typography variant="caption" className="text-gray-400 font-bold uppercase tracking-wider block">Price Drop Alerts</Typography>
                <Typography variant="h4" className="font-black text-gray-800 dark:text-gray-100 mt-1">{savedAlerts.length}</Typography>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 flex items-center justify-center">
                <NotificationsActiveIcon />
              </div>
            </Paper>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Recommended Products grid subset */}
            <div className="col-span-1 lg:col-span-8 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <Typography variant="h6" className="font-bold text-gray-800 dark:text-gray-200">Recommended Hot Deals</Typography>
                <Button size="small" variant="text" onClick={() => setSearchParams({ tab: 'products' })} className="normal-case text-indigo-500 font-bold">View Catalog</Button>
              </div>

              {productsLoading && <CircularProgress size={24} className="mx-auto my-6" />}
              
              {!productsLoading && products && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {products.slice(0, 4).map((product) => {
                    const price = product.currentPrice || product.basePrice
                    const diff = price - product.basePrice

                    return (
                      <Paper key={product.id} elevation={0} className="p-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/20 rounded-xl flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div>
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{product.category}</span>
                            {diff < 0 && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30">DROP DEAL</span>
                            )}
                          </div>
                          <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200 mt-1 line-clamp-1">{product.name}</Typography>
                        </div>

                        <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-50 dark:border-slate-900">
                          <span className="text-lg font-black text-gray-900 dark:text-gray-100">${price.toFixed(2)}</span>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => setSearchParams({ tab: 'products' })}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 py-0.5 px-3 normal-case text-xs rounded-lg"
                          >
                            Deal Details
                          </Button>
                        </div>
                      </Paper>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Dynamic feed of changes */}
            <Paper elevation={0} className="col-span-1 lg:col-span-4 p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-xl flex flex-col">
              <Typography variant="h6" className="font-bold text-gray-800 dark:text-gray-200 mb-3">Live Feed Alerts</Typography>
              <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[300px] pr-1">
                <div className="p-3 bg-indigo-50/20 dark:bg-indigo-950/10 border-l-4 border-indigo-500 rounded-r-lg text-xs leading-relaxed">
                  <span className="font-bold text-gray-800 dark:text-gray-200 block">Surge Pricing Alert</span>
                  High demand score detected on select products. Prices adjusted to optimize inventory levels.
                </div>
                <div className="p-3 bg-emerald-50/20 dark:bg-emerald-950/10 border-l-4 border-emerald-500 rounded-r-lg text-xs leading-relaxed">
                  <span className="font-bold text-gray-800 dark:text-gray-200 block">Weekend Strategy Ends</span>
                  Holiday strategy deactivated. Standard rule models have restored default baseline floor caps.
                </div>
                <div className="p-3 bg-amber-50/20 dark:bg-amber-950/10 border-l-4 border-amber-500 rounded-r-lg text-xs leading-relaxed">
                  <span className="font-bold text-gray-800 dark:text-gray-200 block">Fast Expiry Notice</span>
                  Lock price now to preserve current discounts for up to 15 minutes before rule refresh!
                </div>
              </div>
            </Paper>
          </div>
        </div>
      )}

      {/* RENDER TAB 2: SEARCHABLE CATALOG PRODUCTS */}
      {activeTab === 'products' && (
        <div className="flex flex-col gap-6">
          {/* Filters Bar */}
          <Paper elevation={0} className="p-4 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-xl flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm">
            <TextField
              label="Search products..."
              variant="outlined"
              size="small"
              className="w-full sm:max-w-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="flex gap-2 flex-wrap justify-end w-full sm:w-auto">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  size="small"
                  variant={selectedCategory === cat ? 'contained' : 'outlined'}
                  onClick={() => setSelectedCategory(cat)}
                  className={`normal-case rounded-lg text-xs py-1 px-3 ${selectedCategory === cat ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'border-slate-200 dark:border-slate-800'}`}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </Paper>

          {productsError && (
            <Alert severity="error">
              {productsError}{' '}
              <Button size="small" onClick={() => void reloadProducts()}>Retry</Button>
            </Alert>
          )}

          {productsLoading && <LoadingBox message="Loading dynamic catalog..." />}

          {!productsLoading && filteredProductsList.length === 0 && (
            <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <Typography className="text-gray-400 italic">No products matched your criteria.</Typography>
            </div>
          )}

          {/* Grid View */}
          {!productsLoading && filteredProductsList.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProductsList.map((product) => {
                const hasActiveLock = locks.some((l) => l.productId === product.id)
                const lockedItem = locks.find((l) => l.productId === product.id)
                const isLowStock = product.stock !== null && product.stock > 0 && product.stock <= 5
                const isOutOfStock = product.stock === null || product.stock <= 0
                const dynPrice = product.currentPrice || product.basePrice
                const basePrice = product.basePrice
                const priceDifference = dynPrice - basePrice

                return (
                  <Paper
                    key={product.id}
                    elevation={0}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200"
                  >
                    {isLowStock && (
                      <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-950/50 rounded-lg p-2 flex items-center gap-1.5 text-xs font-semibold animate-pulse">
                        <WhatshotIcon sx={{ fontSize: 16 }} />
                        <span>Hurry! Only {product.stock} Left at this Price!</span>
                      </div>
                    )}
                    {isOutOfStock && (
                      <div className="bg-slate-100 dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800 rounded-lg p-2 flex items-center gap-1.5 text-xs font-semibold">
                        <span>Sold Out</span>
                      </div>
                    )}

                    <div>
                      <span className="text-[10px] text-gray-400 uppercase tracking-wide font-bold">{product.category}</span>
                      <Typography variant="h6" className="font-bold text-gray-800 dark:text-gray-200 leading-snug mt-0.5">{product.name}</Typography>

                      <div className="flex justify-between items-end mt-4">
                        <div>
                          <span className="text-[11px] text-gray-400 block font-medium">Customer Price:</span>
                          <div className="flex items-baseline gap-1.5 mt-0.5">
                            <span className="text-xl font-black text-gray-900 dark:text-gray-100">
                              ${hasActiveLock && lockedItem ? lockedItem.lockedPrice.toFixed(2) : dynPrice.toFixed(2)}
                            </span>
                            {!hasActiveLock && Math.abs(priceDifference) >= 0.01 && (
                              <span className="text-xs line-through text-gray-400">${basePrice.toFixed(2)}</span>
                            )}
                          </div>
                        </div>

                        {!hasActiveLock && Math.abs(priceDifference) >= 0.01 && (
                          <div className={`flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded ${priceDifference > 0 ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'}`}>
                            {priceDifference > 0 ? <TrendingUpIcon sx={{ fontSize: 14 }} /> : <TrendingDownIcon sx={{ fontSize: 14 }} />}
                            <span>{priceDifference > 0 ? '+' : ''}{((priceDifference / basePrice) * 100).toFixed(0)}%</span>
                          </div>
                        )}

                        {hasActiveLock && (
                          <div className="flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400">
                            <LockIcon sx={{ fontSize: 12 }} />
                            <span>Locked</span>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-gray-500 border-t border-slate-50 dark:border-slate-900/60 pt-2.5">
                        <div className="flex justify-between border-r border-slate-100 dark:border-slate-800 pr-2">
                          <span>Stock:</span>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">{product.stock}</span>
                        </div>
                        <div className="flex justify-between pl-1">
                          <span>Demand:</span>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">{product.demandScore}/100</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 mt-1">
                      <div className="grid grid-cols-2 gap-2">
                        {hasActiveLock ? (
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<LockOpenIcon />}
                            disabled={actionLoaders[product.id!]}
                            onClick={() => handleUnlockPrice(product.id!)}
                            className="py-1.5 normal-case font-semibold text-xs rounded-xl"
                          >
                            Unlock
                          </Button>
                        ) : (
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<LockIcon />}
                            disabled={isOutOfStock || actionLoaders[product.id!]}
                            onClick={() => handleLockPrice(product.id!)}
                            className="py-1.5 normal-case font-semibold text-xs border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300 rounded-xl"
                          >
                            Lock Price
                          </Button>
                        )}

                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<LocalMallIcon />}
                          disabled={isOutOfStock || actionLoaders[product.id!]}
                          onClick={() => handlePurchase(product.id!)}
                          className="py-1.5 normal-case font-semibold text-xs bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl"
                        >
                          Buy Now
                        </Button>
                      </div>

                      <Button
                        size="small"
                        variant="text"
                        startIcon={<NotificationsActiveIcon />}
                        disabled={isOutOfStock}
                        onClick={() => handleOpenAlert(product)}
                        className="py-1 normal-case text-[11px] text-gray-500 hover:text-indigo-500"
                      >
                        Set Price Alert
                      </Button>
                    </div>
                  </Paper>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* RENDER TAB 3: CART & ACTIVE LOCKS */}
      {activeTab === 'cart' && (
        <div className="flex flex-col gap-6">
          {locks.length === 0 ? (
            <Paper elevation={0} className="p-12 border border-slate-200 dark:border-slate-800 text-center rounded-xl bg-white dark:bg-slate-900/20">
              <ShoppingCartIcon sx={{ fontSize: 48 }} className="text-gray-300 mb-3" />
              <Typography variant="h6" className="font-bold text-gray-700 dark:text-gray-300">Your Cart is Empty</Typography>
              <Typography variant="body2" className="text-gray-400 max-w-sm mx-auto mt-1 leading-normal">
                No pricing locks are currently held. Search the catalog and lock an item's price to shield from real-time surge shifts!
              </Typography>
              <Button
                variant="contained"
                onClick={() => setSearchParams({ tab: 'products' })}
                className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 normal-case rounded-xl font-bold py-2 px-6 shadow-md"
              >
                Find Products
              </Button>
            </Paper>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Locks list */}
              <div className="col-span-1 lg:col-span-8 flex flex-col gap-4">
                <Typography variant="h6" className="font-bold text-gray-800 dark:text-gray-200">Locked Price Items</Typography>
                
                <div className="flex flex-col gap-4">
                  {locks.map((lock) => {
                    const product = products?.find((p) => p.id === lock.productId)
                    const countdown = getLockCountdown(lock)
                    const isExpired = countdown === 'Expired'

                    return (
                      <Paper
                        key={lock.id}
                        elevation={0}
                        className="bg-white dark:bg-slate-900/40 p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/40">
                            <LockIcon />
                          </div>
                          <div>
                            <Typography variant="subtitle1" className="font-extrabold text-gray-800 dark:text-gray-200 leading-snug">
                              {product?.name || `Product #${lock.productId}`}
                            </Typography>
                            <span className="text-[11px] text-gray-400 font-bold block uppercase mt-0.5">{product?.category || 'Category'}</span>
                          </div>
                        </div>

                        <div className="flex flex-row sm:flex-col items-baseline sm:items-end justify-between w-full sm:w-auto gap-1 border-t sm:border-t-0 border-slate-50 dark:border-slate-900 pt-3 sm:pt-0">
                          <span className="text-xs text-gray-400">Locked Price</span>
                          <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">${lock.lockedPrice.toFixed(2)}</span>
                        </div>

                        <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                          <div className={`flex items-center gap-1 text-xs font-semibold ${isExpired ? 'text-rose-500 animate-pulse' : 'text-amber-600'}`}>
                            <AccessTimeIcon sx={{ fontSize: 16 }} />
                            <span>{countdown}</span>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              disabled={actionLoaders[lock.productId]}
                              onClick={() => handleUnlockPrice(lock.productId)}
                              className="py-1.5 px-3 text-xs normal-case rounded-lg"
                            >
                              Release
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<LocalMallIcon sx={{ fontSize: 14 }} />}
                              disabled={isExpired || actionLoaders[lock.productId]}
                              onClick={() => handlePurchase(lock.productId)}
                              className="py-1.5 px-4 text-xs normal-case rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600"
                            >
                              Buy
                            </Button>
                          </div>
                        </div>
                      </Paper>
                    )
                  })}
                </div>
              </div>

              {/* Order Checkout Card */}
              <div className="col-span-1 lg:col-span-4">
                <Paper elevation={0} className="p-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 rounded-xl flex flex-col gap-4 shadow-sm">
                  <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Checkout Summary</Typography>
                  <Divider />
                  
                  <div className="flex flex-col gap-2.5 text-sm">
                    {locks.map((lock) => {
                      const product = products?.find((p) => p.id === lock.productId)
                      return (
                        <div key={lock.id} className="flex justify-between text-gray-600 dark:text-gray-400">
                          <span className="line-clamp-1">{product?.name || `Item #${lock.productId}`}</span>
                          <span className="font-semibold text-gray-800 dark:text-gray-200">${lock.lockedPrice.toFixed(2)}</span>
                        </div>
                      )
                    })}

                    <Divider className="my-1" />

                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>
                      <span>${locks.reduce((sum, l) => sum + l.lockedPrice, 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Dynamic Lock Discount</span>
                      <span className="text-emerald-500 font-medium">-$0.00 (Standard)</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Estimated Shipping</span>
                      <span className="text-emerald-500 font-semibold">FREE</span>
                    </div>

                    <Divider className="my-1.5" />

                    <div className="flex justify-between text-base font-extrabold text-gray-900 dark:text-gray-100">
                      <span>Total Amount</span>
                      <span>${locks.reduce((sum, l) => sum + l.lockedPrice, 0).toFixed(2)}</span>
                    </div>
                  </div>

                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<CreditCardIcon />}
                    onClick={() => {
                      toast.success('Mock checkout processed successfully!')
                      setLocks([])
                    }}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 normal-case rounded-xl font-bold py-2.5 mt-2"
                  >
                    Place Mock Order
                  </Button>
                </Paper>
              </div>
            </div>
          )}
        </div>
      )}

      {/* RENDER TAB 4: ORDERS HISTORY */}
      {activeTab === 'orders' && (
        <Paper elevation={0} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
          <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200 mb-4">Transaction History</Typography>
          
          <TableContainer className="rounded-xl border border-slate-100 dark:border-slate-800/80">
            <Table>
              <TableHead className="bg-slate-50 dark:bg-slate-900/30">
                <TableRow>
                  <TableCell className="font-bold text-slate-500">Order ID</TableCell>
                  <TableCell className="font-bold text-slate-500">Purchase Date</TableCell>
                  <TableCell className="font-bold text-slate-500">Products Ordered</TableCell>
                  <TableCell className="font-bold text-slate-500">Total Charged</TableCell>
                  <TableCell className="font-bold text-slate-500">Fulfillment Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow hover>
                  <TableCell className="font-bold text-indigo-500">ORD-9872</TableCell>
                  <TableCell>2026-05-20</TableCell>
                  <TableCell className="font-semibold text-gray-700 dark:text-gray-300">Premium Wireless Headphones</TableCell>
                  <TableCell className="font-black text-gray-800 dark:text-gray-200">$189.99</TableCell>
                  <TableCell>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                      Delivered
                    </span>
                  </TableCell>
                </TableRow>
                <TableRow hover>
                  <TableCell className="font-bold text-indigo-500">ORD-9610</TableCell>
                  <TableCell>2026-05-18</TableCell>
                  <TableCell className="font-semibold text-gray-700 dark:text-gray-300">Mechanical Gaming Keyboard</TableCell>
                  <TableCell className="font-black text-gray-800 dark:text-gray-200">$99.99</TableCell>
                  <TableCell>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                      Delivered
                    </span>
                  </TableCell>
                </TableRow>
                <TableRow hover>
                  <TableCell className="font-bold text-indigo-500">ORD-9403</TableCell>
                  <TableCell>2026-05-12</TableCell>
                  <TableCell className="font-semibold text-gray-700 dark:text-gray-300">Ergonomic Office Chair</TableCell>
                  <TableCell className="font-black text-gray-800 dark:text-gray-200">$249.99</TableCell>
                  <TableCell>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                      Delivered
                    </span>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* RENDER TAB 5: MANAGED PRICE DROP ALERTS */}
      {activeTab === 'alerts' && (
        <Paper elevation={0} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200">Active Price Subscriptions</Typography>
              <Typography variant="caption" className="text-gray-400 font-medium">Get notified automatically via email when the pricing engine drops rules below your target thresholds.</Typography>
            </div>
            <Button
              variant="outlined"
              size="small"
              onClick={() => setSearchParams({ tab: 'products' })}
              className="normal-case border-slate-200 dark:border-slate-800 font-semibold"
            >
              Add Alert
            </Button>
          </div>

          {savedAlerts.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <Typography className="text-gray-400 italic">No price alerts registered. Configure one in the products tab!</Typography>
            </div>
          ) : (
            <TableContainer className="rounded-xl border border-slate-100 dark:border-slate-800/80">
              <Table size="small">
                <TableHead className="bg-slate-50 dark:bg-slate-900/30">
                  <TableRow>
                    <TableCell className="font-bold text-slate-500">Product Name</TableCell>
                    <TableCell className="font-bold text-slate-500">Current Price</TableCell>
                    <TableCell className="font-bold text-slate-500">Target Trigger</TableCell>
                    <TableCell className="font-bold text-slate-500">Notification Email</TableCell>
                    <TableCell className="font-bold text-slate-500">Configured Date</TableCell>
                    <TableCell align="right" className="font-bold text-slate-500">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {savedAlerts.map((alert) => (
                    <TableRow key={alert.id} hover>
                      <TableCell className="font-semibold text-gray-800 dark:text-gray-200">{alert.name}</TableCell>
                      <TableCell className="font-bold text-gray-700 dark:text-gray-300">${alert.currentPrice.toFixed(2)}</TableCell>
                      <TableCell className="font-black text-indigo-600 dark:text-indigo-400">${alert.targetPrice.toFixed(2)}</TableCell>
                      <TableCell className="font-mono text-xs text-gray-500">{alert.email}</TableCell>
                      <TableCell className="text-gray-500">{alert.date}</TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          color="error"
                          startIcon={<DeleteIcon sx={{ fontSize: 14 }} />}
                          onClick={() => handleDeleteAlert(alert.id)}
                          className="normal-case min-w-0 py-0.5 text-xs"
                        >
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}

      {/* RENDER TAB 6: PROFILE PARAMETERS */}
      {activeTab === 'profile' && (
        <Paper elevation={0} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 p-6 shadow-sm max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center">
              <AccountCircleIcon sx={{ fontSize: 28 }} />
            </div>
            <div>
              <Typography variant="h6" className="font-extrabold text-gray-800 dark:text-gray-200 leading-none">Customer Account Profile</Typography>
              <Typography variant="caption" className="text-gray-400 font-medium">Configure contact methods and storefront notification settings.</Typography>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Full Name"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                size="small"
                fullWidth
                required
              />
              <TextField
                label="Notification Email Address"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                size="small"
                fullWidth
                required
                type="email"
              />
            </div>

            <Divider className="my-1" />

            <Typography variant="subtitle2" className="font-bold text-gray-800 dark:text-gray-200">Alert Notifications Settings</Typography>
            
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80">
                <div>
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block">Email Notifications</span>
                  <span className="text-[11px] text-gray-400 leading-normal">Send automated emails immediately when a pricing drop trigger gets resolved.</span>
                </div>
                <Switch checked={emailAlertsEnabled} onChange={(e) => setEmailAlertsEnabled(e.target.checked)} />
              </div>

              <div className="flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80">
                <div>
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block">SMS Alerts (Mock)</span>
                  <span className="text-[11px] text-gray-400 leading-normal">Subscribe mobile number to instant surge rule active text broadcasts.</span>
                </div>
                <Switch checked={smsAlertsEnabled} onChange={(e) => setSmsAlertsEnabled(e.target.checked)} />
              </div>

              <div className="flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80">
                <div>
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block">Lock Reminders</span>
                  <span className="text-[11px] text-gray-400 leading-normal">Warn 2 minutes before locked prices in cart are scheduled to expire.</span>
                </div>
                <Switch checked={lockReminders} onChange={(e) => setLockReminders(e.target.checked)} />
              </div>
            </div>

            <Button
              type="submit"
              variant="contained"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl font-bold py-2 px-6 mt-2 normal-case self-start"
            >
              Save Profile Changes
            </Button>
          </form>
        </Paper>
      )}

      {/* Set Target Alert Dialog Modal */}
      <Dialog open={alertOpen} onClose={() => setAlertOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle className="font-bold">Set Price Drop Target Alert</DialogTitle>
        <DialogContent dividers>
          {selectedProduct && (
            <div className="flex flex-col gap-4 py-2">
              <Typography variant="body2" className="text-gray-500 text-xs">
                We'll notify you via email as soon as the dynamic pricing engine adjusts the price for <b>{selectedProduct.name}</b> at or below your target price.
              </Typography>
              
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-gray-400 font-medium">Current Price:</span>
                <span className="text-base font-black text-gray-850 dark:text-gray-200">
                  ${(selectedProduct.currentPrice || selectedProduct.basePrice).toFixed(2)}
                </span>
              </div>

              <TextField
                label="Your Notification Email"
                type="email"
                required
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                size="small"
                fullWidth
              />

              <TextField
                label="Target Notification Price ($)"
                type="number"
                required
                value={alertPrice}
                onChange={(e) => setAlertPrice(e.target.value)}
                slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }}
                size="small"
                fullWidth
                helperText="Triggers email drop notification immediately when price reaches this point."
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAlertOpen(false)} className="normal-case text-gray-500">
            Cancel
          </Button>
          <Button
            onClick={handleAlertSubmit}
            variant="contained"
            disabled={alertLoading}
            className="normal-case bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl"
          >
            {alertLoading ? <CircularProgress size={20} className="text-white" /> : 'Subscribe Alerts'}
          </Button>
        </DialogActions>
      </Dialog>
    </PageMotion>
  )
}

