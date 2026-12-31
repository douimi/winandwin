'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export interface ListQuery<S extends string> {
  page: number
  pageSize: number
  sort: S
  dir: 'asc' | 'desc'
  search: string
}

/** State of a list paged, sorted and searched by the server. `load` must be stable. */
export function usePagedList<S extends string, Q extends ListQuery<S>, R>(
  load: (query: Q) => Promise<R>,
  initial: Q,
) {
  const [query, setQuery] = useState(initial)
  const [searchText, setSearchText] = useState(initial.search)
  const [data, setData] = useState<R | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const lastRequest = useRef(0)

  const reload = useCallback(async () => {
    const request = ++lastRequest.current
    setLoading(true)
    try {
      const result = await load(query)
      if (request !== lastRequest.current) return
      setData(result)
      setFailed(false)
    } catch {
      if (request === lastRequest.current) setFailed(true)
    } finally {
      if (request === lastRequest.current) setLoading(false)
    }
  }, [load, query])

  useEffect(() => {
    reload()
  }, [reload])

  /** Any change other than the page itself goes back to page 1. */
  const update = useCallback((patch: Partial<Q>) => {
    setQuery((current) => ({ ...current, page: 1, ...patch }))
  }, [])

  useEffect(() => {
    if (searchText === query.search) return
    const timer = setTimeout(() => update({ search: searchText } as Partial<Q>), 300)
    return () => clearTimeout(timer)
  }, [searchText, query.search, update])

  function toggleSort(field: S) {
    const dir = query.sort === field && query.dir === 'desc' ? 'asc' : 'desc'
    update({ sort: field, dir } as Partial<Q>)
  }

  return { query, update, toggleSort, searchText, setSearchText, data, loading, failed, reload }
}
