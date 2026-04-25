import { useState } from 'react'
import { useOpportunities } from '../hooks/useOpportunities'
import type { Opportunity } from '../types/opportunity'
import { formatCurrency } from '../utils/format'
import OpportunityModal from './OpportunityModal'
import ConfirmDialog from './ConfirmDialog'

type SortKey = 'Name' | 'Amount' | 'Owner'
type SortDir = 'asc' | 'desc'

export default function OpportunitiesTable() {
  const { opportunities, loading, totalCount, hasNextPage, fetchNext, refresh, create, update, remove } =
    useOpportunities()

  const [showCreate, setShowCreate] = useState(false)
  const [editTarget, setEditTarget] = useState<Opportunity | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Opportunity | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('Name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [search, setSearch] = useState('')

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sortIcon = (key: SortKey) => {
    if (sortKey !== key) return <span className="sort-icon inactive">↕</span>
    return <span className="sort-icon">{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  const filtered = opportunities
    .filter((o) => {
      const q = search.toLowerCase()
      return (
        o.Name.toLowerCase().includes(q) ||
        o.Owner.Name.toLowerCase().includes(q)
      )
    })
    .sort((a, b) => {
      let cmp = 0
      if (sortKey === 'Name') cmp = a.Name.localeCompare(b.Name)
      else if (sortKey === 'Amount') cmp = (a.Amount ?? 0) - (b.Amount ?? 0)
      else if (sortKey === 'Owner') cmp = a.Owner.Name.localeCompare(b.Owner.Name)
      return sortDir === 'asc' ? cmp : -cmp
    })

  return (
    <div className="page">
      {/* ── Header ── */}
      <header className="page-header">
        <div className="header-left">
          <span className="logo-mark">◆</span>
          <div>
            <h1 className="page-title">Oportunidades</h1>
            <p className="page-sub">Salesforce · GraphQL API</p>
          </div>
        </div>
        <div className="header-right">
          <button className="btn btn-ghost icon-btn" onClick={refresh} title="Atualizar" disabled={loading}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
              <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
            </svg>
          </button>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            + Nova Oportunidade
          </button>
        </div>
      </header>

      {/* ── Toolbar ── */}
      <div className="toolbar">
        <div className="search-wrap">
          <svg className="search-icon" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
          <input
            className="search-input"
            type="text"
            placeholder="Buscar por nome ou responsável…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="record-count">
          {loading && opportunities.length === 0 ? '…' : `${totalCount} registros`}
        </span>
      </div>

      {/* ── Error banner ── */}
      {/* {error && (
        <div className="error-banner">
          <strong>Erro:</strong> {error}
        </div>
      )} */}

      {/* ── Table ── */}
      <div className="table-wrap">
        <table className="opp-table">
          <thead>
            <tr>
              <th className="th-index">#</th>
              <th className="th-sortable" onClick={() => handleSort('Name')}>
                Nome {sortIcon('Name')}
              </th>
              <th className="th-sortable th-right" onClick={() => handleSort('Amount')}>
                Valor {sortIcon('Amount')}
              </th>
              <th className="th-sortable" onClick={() => handleSort('Owner')}>
                Responsável {sortIcon('Owner')}
              </th>
              <th className="th-actions">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading && filtered.length === 0 ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="skeleton-row">
                  <td><span className="skel" style={{ width: 24 }} /></td>
                  <td><span className="skel" style={{ width: `${60 + Math.random() * 120}px` }} /></td>
                  <td><span className="skel" style={{ width: 80 }} /></td>
                  <td><span className="skel" style={{ width: 100 }} /></td>
                  <td><span className="skel" style={{ width: 60 }} /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-state">
                  <span>Nenhuma oportunidade encontrada</span>
                </td>
              </tr>
            ) : (
              filtered.map((opp, idx) => (
                <tr key={opp.Id} className="opp-row">
                  <td className="td-index">{idx + 1}</td>
                  <td className="td-name">
                    <span className="opp-name">{opp.Name}</span>
                    <span className="opp-id">{opp.Id}</span>
                  </td>
                  <td className="td-amount">
                    <span className={opp.Amount !== null ? 'amount-value' : 'amount-empty'}>
                      {formatCurrency(opp.Amount)}
                    </span>
                  </td>
                  <td className="td-owner">
                    <span className="owner-avatar">
                      {opp.Owner.Name.charAt(0).toUpperCase()}
                    </span>
                    {opp.Owner.Name}
                  </td>
                  <td className="td-actions">
                    <button
                      className="action-btn edit"
                      title="Editar"
                      onClick={() => setEditTarget(opp)}
                    >
                      <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </button>
                    <button
                      className="action-btn delete"
                      title="Excluir"
                      onClick={() => setDeleteTarget(opp)}
                    >
                      <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Load more ── */}
      {hasNextPage && (
        <div className="load-more-wrap">
          <button className="btn btn-ghost" onClick={fetchNext} disabled={loading}>
            {loading ? 'Carregando…' : 'Carregar mais'}
          </button>
        </div>
      )}

      {/* ── Modals ── */}
      {showCreate && (
        <OpportunityModal
          mode="create"
          onClose={() => setShowCreate(false)}
          onCreate={create}
        />
      )}

      {editTarget && (
        <OpportunityModal
          mode="edit"
          opportunity={editTarget}
          onClose={() => setEditTarget(null)}
          onUpdate={update}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          message={`Excluir "${deleteTarget.Name}"? Esta ação não pode ser desfeita.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={async () => {
            await remove(deleteTarget.Id)
            setDeleteTarget(null)
          }}
        />
      )}
    </div>
  )
}
