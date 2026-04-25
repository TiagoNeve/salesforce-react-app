import { createDataSDK, gql } from '@salesforce/sdk-data'
import type {
  QueryOpportunitiesResponse,
  CreateOpportunityInput,
  UpdateOpportunityInput,
  CreateOpportunityResponse,
  UpdateOpportunityResponse,
  DeleteOpportunityResponse,
} from '../types/opportunity'

// ---------------------------------------------------------------------------
// Raw response shapes (Salesforce wraps scalars in { value })
// ---------------------------------------------------------------------------
interface RawFieldValue<T> { value: T }

interface RawOwner {
  Id: string
  Name: RawFieldValue<string>
}

interface RawOpportunityNode {
  Id: string
  Name: RawFieldValue<string>
  Amount: RawFieldValue<number | null>
  Owner: RawOwner
}

interface RawOpportunityEdge { node: RawOpportunityNode }

interface RawOpportunityConnection {
  totalCount: number
  pageInfo: QueryOpportunitiesResponse['uiapi']['query']['Opportunity']['pageInfo']
  edges: RawOpportunityEdge[]
}

interface RawQueryOpportunitiesResponse {
  data: {
    uiapi: {
      query: {
        Opportunity: RawOpportunityConnection
      }
    }
  }
}

interface RawCreateOpportunityResponse {
  data: {
    uiapi: {
      OpportunityCreate: {
        Record: { Id: string } | null
      }
    }
  }
}


interface RawUpdateOpportunityResponse {
  data: {
    uiapi: {
      OpportunityUpdate: {
        Record: { Id: string } | null
      }
    }
  }
}

interface RawDeleteOpportunityResponse {
  data: {
    uiapi: {
      OpportunityDelete: {
        Id: string
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Shared SDK initializer
// ---------------------------------------------------------------------------
let sdkPromise: ReturnType<typeof createDataSDK> | null = null

async function getSDK() {
  if (!sdkPromise) {
    sdkPromise = createDataSDK()
  }
  const sdk = await sdkPromise
  if (!sdk || !sdk.graphql) {
    throw new Error('Salesforce SDK não inicializado corretamente.')
  }
  return sdk
}

// ---------------------------------------------------------------------------
// QUERY – list opportunities
// ---------------------------------------------------------------------------
export const QUERY_OPPORTUNITIES = gql`
  query GetOpportunities($first: Int, $after: String) {
    uiapi {
      query {
        Opportunity(first: $first, after: $after, orderBy: { Name: { order: ASC } }) {
          totalCount
          pageInfo {
            hasNextPage
            hasPreviousPage
            startCursor
            endCursor
          }
          edges {
            node {
              Id
              Name { value }
              Amount { value }
              Owner {
                Id
                Name { value }
              }
            }
          }
        }
      }
    }
  }
`

export async function queryOpportunities(
  first = 20,
  after?: string
): Promise<QueryOpportunitiesResponse> {
  const sdk = await getSDK()

  const response = await sdk.graphql!({
    query: QUERY_OPPORTUNITIES,
    variables: {
      first,
      after
    },
  }) as RawQueryOpportunitiesResponse

  return flattenOpportunityResponse(response.data)
}

// ---------------------------------------------------------------------------
// MUTATION – create opportunity
// Docs: RecordCreate com OpportunityCreateInput, campos diretos no input
// ---------------------------------------------------------------------------
const CREATE_OPPORTUNITY = gql`
  mutation CreateOpportunity($Name: String!, $Amount: Currency, $CloseDate: Date!, $StageName: Picklist!) {
    uiapi {
      OpportunityCreate(input: {
        Opportunity: {
          Name: $Name
          Amount: $Amount
          CloseDate: $CloseDate
          StageName: $StageName
        }
      }) {
        Record {
          Id
        }
      }
    }
  }
`

export async function createOpportunity(
  input: CreateOpportunityInput
): Promise<CreateOpportunityResponse> {
  const sdk = await getSDK()

  const response = await sdk.graphql!({
    query: CREATE_OPPORTUNITY,
    variables: {
      Name: input.Name,
      Amount: input.Amount,
      CloseDate: input.CloseDate,
      StageName: input.StageName,
    },
  }) as RawCreateOpportunityResponse

  return { uiapi: response.data.uiapi }
}

export async function updateOpportunity(
  data: UpdateOpportunityInput
): Promise<UpdateOpportunityResponse> {
  const sdk = await getSDK()

  // ---------------------------------------------------------------------------
  // MUTATION – update opportunity
  // Docs: RecordUpdate com OpportunityUpdateInput, Id obrigatório no input
  // ---------------------------------------------------------------------------
  const UPDATE_OPPORTUNITY = gql`
    mutation UpdateOpportunity( $Name: String, $Amount: Currency, $StageName: Picklist, $CloseDate: Date) {
      uiapi {
        OpportunityUpdate(input: {
          Id: "${data.Id}"
          Opportunity: {
            Name: $Name
            Amount: $Amount
            StageName: $StageName
            CloseDate: $CloseDate
          }
        }) {
          Record {
            Id
          }
        }
      }
    }
  `

  const response = await sdk.graphql!({
    query: UPDATE_OPPORTUNITY,
    variables: {
      ...(data.Name !== undefined && { Name: data.Name }),
      ...(data.Amount !== undefined && { Amount: data.Amount }),
      ...(data.StageName !== undefined && { StageName: data.StageName }),
      ...(data.CloseDate !== undefined && { CloseDate: data.CloseDate }),
    },
  }) as RawUpdateOpportunityResponse

  return { uiapi: response.data.uiapi }
}

export async function deleteOpportunity(
  id: string
): Promise<DeleteOpportunityResponse> {
  const sdk = await getSDK()

  // ---------------------------------------------------------------------------
  // MUTATION – delete opportunity
  // Docs: RecordDelete com OpportunityDeleteInput, retorna apenas Id
  // ---------------------------------------------------------------------------
  const DELETE_OPPORTUNITY = gql`
    mutation DeleteOpportunity {
      uiapi {
        OpportunityDelete(input: { Id: "${id}" }) {
          Id
        }
      }
    }
  `

  const response = await sdk.graphql!({
    query: DELETE_OPPORTUNITY
  }) as RawDeleteOpportunityResponse

  return { uiapi: response.data.uiapi }
}

// ---------------------------------------------------------------------------
// Helper – flatten Salesforce { value } wrappers
// ---------------------------------------------------------------------------
function flattenOpportunityResponse(
  raw: RawQueryOpportunitiesResponse['data']
): QueryOpportunitiesResponse {
  const conn = raw.uiapi.query.Opportunity
  return {
    uiapi: {
      query: {
        Opportunity: {
          totalCount: conn.totalCount,
          pageInfo: conn.pageInfo,
          edges: conn.edges.map((e) => ({
            node: {
              Id: e.node.Id,
              Name: e.node.Name.value,
              Amount: e.node.Amount?.value ?? null,
              Owner: {
                Id: e.node.Owner.Id,
                Name: e.node.Owner.Name.value,
              },
            },
          })),
        },
      },
    },
  }
}