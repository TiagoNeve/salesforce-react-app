export interface Owner {
  Id: string
  Name: string
}

export interface Opportunity {
  Id: string
  Name: string
  Amount: number | null
  Owner: Owner
}

export interface OpportunityEdge {
  node: Opportunity
}

export interface OpportunityConnection {
  edges: OpportunityEdge[]
  totalCount: number
  pageInfo: {
    hasNextPage: boolean
    hasPreviousPage: boolean
    startCursor: string
    endCursor: string
  }
}

export interface QueryOpportunitiesResponse {
  uiapi: {
    query: {
      Opportunity: OpportunityConnection
    }
  }
}

// DML (Create / Update / Delete) types
export interface CreateOpportunityInput {
  Name: string
  Amount?: number
  CloseDate: string   // required by Salesforce: "YYYY-MM-DD"
  StageName: string   // required by Salesforce
}

export interface UpdateOpportunityInput {
  Id: string
  Name?: string
  Amount?: number
  StageName?: string
  CloseDate?: string
}

// Mantém para Update e Delete
export interface MutationResult {
  errors: Array<{ message: string; statusCode: string }> | null
  record: { Id: string } | null
}

export interface CreateOpportunityResponse {
  uiapi: {
    OpportunityCreate: {
      Record: { Id: string } | null
    }
  }
}

export interface UpdateOpportunityResponse {
  uiapi: {
    OpportunityUpdate: {
      Record: { Id: string } | null
    }
  }
}

export interface DeleteOpportunityResponse {
  uiapi: {
    OpportunityDelete: {
      Id: string
    }
  }
}
