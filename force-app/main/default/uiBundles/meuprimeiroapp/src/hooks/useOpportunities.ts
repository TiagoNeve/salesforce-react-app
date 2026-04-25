import { useState, useEffect, useCallback } from 'react'
import type { Opportunity } from '../types/opportunity'
import {
  queryOpportunities,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
} from '../services/salesforceGraphQL'
import type {
  CreateOpportunityInput,
  UpdateOpportunityInput,
} from '../types/opportunity'

interface UseOpportunitiesReturn {
  opportunities: Opportunity[]
  loading: boolean
  error: string | null
  totalCount: number
  hasNextPage: boolean
  fetchNext: () => void
  refresh: () => void
  create: (input: CreateOpportunityInput) => Promise<void>
  update: (input: UpdateOpportunityInput) => Promise<void>
  remove: (id: string) => Promise<void>
}

const PAGE_SIZE = 20

export function useOpportunities(): UseOpportunitiesReturn {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [totalCount, setTotalCount] = useState(0)
  const [cursor, setCursor] = useState<string | undefined>(undefined)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const loadPage = useCallback(
    async (after?: string, append = false) => {
      setLoading(true)
      setError(null)
      try {
        const data = await queryOpportunities(PAGE_SIZE, after)
        const conn = data.uiapi.query.Opportunity
        setTotalCount(conn.totalCount)
        setHasNextPage(conn.pageInfo.hasNextPage)
        setCursor(conn.pageInfo.endCursor)
        const nodes = conn.edges.map((e) => e.node)
        setOpportunities((prev) => (append ? [...prev, ...nodes] : nodes))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // Initial load / refresh
  useEffect(() => {
    setOpportunities([])
    setCursor(undefined)
    loadPage(undefined, false)
  }, [loadPage, refreshKey])

  const fetchNext = useCallback(() => {
    if (!loading && hasNextPage && cursor) {
      loadPage(cursor, true)
    }
  }, [loading, hasNextPage, cursor, loadPage])

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), [])

  const create = useCallback(
    async (input: CreateOpportunityInput) => {
      setLoading(true)
      setError(null)
      try {
        const res = await createOpportunity(input)
        if (!res.uiapi.OpportunityCreate.Record) {
          throw new Error('Falha ao criar: nenhum registro retornado.')
        }
        refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [refresh]
  )

  const update = useCallback(
    async (input: UpdateOpportunityInput) => {
      setLoading(true)
      setError(null)
      try {
        const res = await updateOpportunity(input)
        if (!res.uiapi.OpportunityUpdate.Record) {
          throw new Error('Falha ao atualizar: nenhum registro retornado.')
        }
        refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [refresh]
  )

  const remove = useCallback(
    async (id: string) => {
      setLoading(true)
      setError(null)
      try {
        const res = await deleteOpportunity(id)
        if (!res.uiapi.OpportunityDelete.Id) {
          throw new Error('Falha ao excluir: nenhum Id retornado.')
        }
        refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [refresh]
  )

  return {
    opportunities,
    loading,
    error,
    totalCount,
    hasNextPage,
    fetchNext,
    refresh,
    create,
    update,
    remove,
  }
}
