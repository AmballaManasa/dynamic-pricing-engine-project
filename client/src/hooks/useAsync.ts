import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '@/utils/errors'

type UseAsyncOptions = {
  immediate?: boolean
}

export function useAsync<T>(
  asyncFn: () => Promise<T>,
  options: UseAsyncOptions = { immediate: true },
) {
  const immediate = options.immediate !== false
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState<string | null>(null)
  const asyncFnRef = useRef(asyncFn)

  useEffect(() => {
    asyncFnRef.current = asyncFn
  }, [asyncFn])

  const run = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await asyncFnRef.current()
      setData(result)
      return result
    } catch (err) {
      const message = getErrorMessage(err)
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!immediate) {
      return
    }

    let active = true

    const load = async () => {
      setLoading(true)
      setError(null)

      try {
        const result = await asyncFnRef.current()
        if (active) {
          setData(result)
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [asyncFn, immediate])

  return { data, loading, error, execute: run, setData }
}
