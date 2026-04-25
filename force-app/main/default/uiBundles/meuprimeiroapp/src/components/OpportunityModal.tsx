import { useState, useEffect } from 'react'
import type { Opportunity } from '../types/opportunity'
import type { CreateOpportunityInput, UpdateOpportunityInput } from '../types/opportunity'

interface Props {
  mode: 'create' | 'edit'
  opportunity?: Opportunity
  onClose: () => void
  onCreate?: (input: CreateOpportunityInput) => Promise<void>
  onUpdate?: (input: UpdateOpportunityInput) => Promise<void>
}

const STAGES = [
  'Prospecting',
  'Qualification',
  'Needs Analysis',
  'Value Proposition',
  'Id. Decision Makers',
  'Perception Analysis',
  'Proposal/Price Quote',
  'Negotiation/Review',
  'Closed Won',
  'Closed Lost',
]

export default function OpportunityModal({
  mode,
  opportunity,
  onClose,
  onCreate,
  onUpdate,
}: Props) {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [closeDate, setCloseDate] = useState('')
  const [stageName, setStageName] = useState(STAGES[0])
  const [saving, setSaving] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)

  useEffect(() => {
    if (mode === 'edit' && opportunity) {
      setName(opportunity.Name)
      setAmount(opportunity.Amount !== null ? String(opportunity.Amount) : '')
    }
  }, [mode, opportunity])

  const handleSubmit = async () => {
    if (!name.trim()) {
      setFieldError('O nome é obrigatório.')
      return
    }
    if (mode === 'create' && !closeDate) {
      setFieldError('A data de fechamento é obrigatória.')
      return
    }

    setSaving(true)
    setFieldError(null)
    try {
      if (mode === 'create' && onCreate) {
        await onCreate({
          Name: name.trim(),
          Amount: amount ? parseFloat(amount) : undefined,
          CloseDate: closeDate,
          StageName: stageName,
        })
      } else if (mode === 'edit' && onUpdate && opportunity) {
        await onUpdate({
          Id: opportunity.Id,
          Name: name.trim(),
          Amount: amount ? parseFloat(amount) : undefined,
        })
      }
      onClose()
    } catch {
      // error handled by hook
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'create' ? 'Nova Oportunidade' : 'Editar Oportunidade'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {fieldError && <p className="field-error">{fieldError}</p>}

          <label className="field-label">
            Nome *
            <input
              className="field-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Proposta Acme Corp"
            />
          </label>

          <label className="field-label">
            Valor (R$)
            <input
              className="field-input"
              type="number"
              min={0}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
            />
          </label>

          {mode === 'create' && (
            <>
              <label className="field-label">
                Data de Fechamento *
                <input
                  className="field-input"
                  type="date"
                  value={closeDate}
                  onChange={(e) => setCloseDate(e.target.value)}
                />
              </label>

              <label className="field-label">
                Estágio *
                <select
                  className="field-input"
                  value={stageName}
                  onChange={(e) => setStageName(e.target.value)}
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  )
}
