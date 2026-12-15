import { useEffect, useState } from 'react'
import { getStorageKey } from '../lib/util.js'

export default function useLocalStorage(key, initial) {
  const storageKey = getStorageKey(key)

  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      return raw !== null ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value))
    } catch {
      // Penyimpanan penuh/ditolak.
    }
  }, [storageKey, value])

  return [value, setValue]
}