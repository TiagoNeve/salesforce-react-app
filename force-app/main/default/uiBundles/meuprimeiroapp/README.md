# OpportunitiesTable

Componente principal do app. Renderiza a listagem completa de Oportunidades do Salesforce com suporte a busca, ordenação, paginação incremental e as operações de CRUD (criar, editar e excluir).

---

## Localização

```
src/components/OpportunitiesTable.tsx
```

---

## Dependências diretas

| Módulo | Descrição |
|---|---|
| `useOpportunities` | Hook que encapsula toda a comunicação com a GraphQL API do Salesforce |
| `OpportunityModal` | Modal reutilizado para criação e edição de oportunidades |
| `ConfirmDialog` | Diálogo de confirmação antes de executar o delete |
| `formatCurrency` | Utilitário para formatar o campo `Amount` em moeda |

---

## Hook: `useOpportunities`

Localizado em `src/hooks/useOpportunities.ts`, este hook centraliza o estado e as chamadas à API. O componente consome os seguintes retornos:

| Retorno | Tipo | Descrição |
|---|---|---|
| `opportunities` | `Opportunity[]` | Lista de registros carregados |
| `loading` | `boolean` | Indica carregamento em progresso |
| `totalCount` | `number` | Total de registros no org |
| `hasNextPage` | `boolean` | Indica se há mais páginas disponíveis |
| `fetchNext` | `() => void` | Carrega a próxima página (cursor-based, `PAGE_SIZE = 20`) |
| `refresh` | `() => void` | Reinicia a listagem do início |
| `create` | `(input) => Promise<void>` | Cria uma nova oportunidade |
| `update` | `(input) => Promise<void>` | Atualiza nome e valor de uma oportunidade existente |
| `remove` | `(id: string) => Promise<void>` | Exclui uma oportunidade pelo Id |

---

## Estado interno do componente

| Estado | Tipo | Descrição |
|---|---|---|
| `showCreate` | `boolean` | Controla a visibilidade do modal de criação |
| `editTarget` | `Opportunity \| null` | Oportunidade selecionada para edição |
| `deleteTarget` | `Opportunity \| null` | Oportunidade selecionada para exclusão |
| `sortKey` | `'Name' \| 'Amount' \| 'Owner'` | Coluna de ordenação ativa |
| `sortDir` | `'asc' \| 'desc'` | Direção da ordenação |
| `search` | `string` | Texto do filtro de busca |

---

## Funcionalidades

### Busca
Filtro client-side aplicado sobre os registros já carregados. Compara o texto digitado contra `Name` e `Owner.Name` (case-insensitive).

```tsx
const filtered = opportunities.filter((o) => {
  const q = search.toLowerCase()
  return (
    o.Name.toLowerCase().includes(q) ||
    o.Owner.Name.toLowerCase().includes(q)
  )
})
```

### Ordenação
Ordenação client-side por três colunas. Clicar na mesma coluna alterna entre `asc` e `desc`. Clicar em uma coluna diferente redefine a direção para `asc`.

```tsx
const handleSort = (key: SortKey) => {
  if (sortKey === key) {
    setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
  } else {
    setSortKey(key)
    setSortDir('asc')
  }
}
```

### Paginação incremental (Load More)
Usa paginação baseada em cursor via GraphQL. O botão **"Carregar mais"** só é exibido quando `hasNextPage` é `true` e aciona `fetchNext`, que appenda os novos registros à lista existente sem substituí-la.

### Skeleton loading
Enquanto o carregamento inicial está em progresso e `filtered.length === 0`, são renderizadas 6 linhas de skeleton no lugar das linhas reais, evitando layout shift.

### Criar oportunidade
Abre `OpportunityModal` no modo `create`. Campos disponíveis: Nome, Valor, Data de Fechamento e Estágio. Nome e Data de Fechamento são obrigatórios.

### Editar oportunidade
Abre `OpportunityModal` no modo `edit` com os dados da linha selecionada pré-preenchidos. Na edição, apenas Nome e Valor podem ser alterados.

### Excluir oportunidade
Abre `ConfirmDialog` com a mensagem `Excluir "<nome>"? Esta ação não pode ser desfeita.` A exclusão só é executada após confirmação explícita do usuário.

---

## Estrutura visual

```
┌─────────────────────────────────────────────┐
│  Header: título + botão "Nova Oportunidade" │
├─────────────────────────────────────────────┤
│  Toolbar: campo de busca + contador         │
├─────────────────────────────────────────────┤
│  Tabela:                                    │
│  #  │ Nome ↕  │ Valor ↕  │ Responsável ↕  │ Ações │
│  ── │ ─────── │ ──────── │ ────────────── │ ───── │
│  1  │ ...     │ R$ ...   │ ◉ Fulano       │ ✏ 🗑  │
├─────────────────────────────────────────────┤
│  [Carregar mais]  (se hasNextPage = true)   │
└─────────────────────────────────────────────┘
```

---

## Modais

### `OpportunityModal`

Localizado em `src/components/OpportunityModal.tsx`. Utilizado em dois modos:

**Modo `create`**
```tsx
<OpportunityModal
  mode="create"
  onClose={() => setShowCreate(false)}
  onCreate={create}
/>
```

**Modo `edit`**
```tsx
<OpportunityModal
  mode="edit"
  opportunity={editTarget}
  onClose={() => setEditTarget(null)}
  onUpdate={update}
/>
```

Estágios disponíveis (definidos internamente no modal):
`Prospecting`, `Qualification`, `Needs Analysis`, `Value Proposition`, `Id. Decision Makers`, `Perception Analysis`, `Proposal/Price Quote`, `Negotiation/Review`, `Closed Won`, `Closed Lost`

---

### `ConfirmDialog`

Localizado em `src/components/ConfirmDialog.tsx`. Exibido antes de qualquer exclusão.

```tsx
<ConfirmDialog
  message={`Excluir "${deleteTarget.Name}"? Esta ação não pode ser desfeita.`}
  onCancel={() => setDeleteTarget(null)}
  onConfirm={async () => {
    await remove(deleteTarget.Id)
    setDeleteTarget(null)
  }}
/>
```

---

## Tipo `Opportunity`

```ts
interface Opportunity {
  Id: string
  Name: string
  Amount: number | null
  Owner: {
    Name: string
  }
}
```