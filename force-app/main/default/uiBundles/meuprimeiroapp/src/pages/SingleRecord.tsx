import { useEffect, useState } from 'react';
import { createDataSDK, gql } from '@salesforce/sdk-data';

// 1. Defina a interface para o estado do componente
interface ContactState {
  name: string | null;
  title: string | null;
  picture?: string; // Adicionado para evitar erro na linha 48
}

// 2. Defina a estrutura da resposta da UI API (para evitar o erro de 'uiapi' não existir)
interface GraphQLResponse {
  data: {
    uiapi: {
      query: {
        Contact: {
          edges: Array<{
            node: {
              Name: { value: string };
              Title: { value: string };
            };
          }>;
        };
      };
    };
  };
}

const QUERY = gql`
  query GetContact {
    uiapi {
      query {
        Contact(first: 1) {
          edges {
            node {
              Name { value }
              Title { value }
            }
          }
        }
      }
    }
  }
`;

export default function SingleRecord() {
  // 3. Inicialize o useState com a interface definida
  const [contact, setContact] = useState<ContactState | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const sdk = await createDataSDK();
        
        // 4. Verificação de segurança para o SDK
        if (!sdk || !sdk.graphql) {
          console.error("SDK não inicializado");
          return;
        }

        // 5. Use o Type Casting (as GraphQLResponse) para o TS reconhecer a árvore uiapi
        const response = await sdk.graphql({ query: QUERY }) as GraphQLResponse;
        
        const record = response.data?.uiapi?.query?.Contact?.edges[0]?.node;
        
        if (record) {
          setContact({
            name: record.Name?.value || 'Sem Nome',
            title: record.Title?.value || 'Sem Cargo'
          });
        }
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
      }
    };
    fetchData();
  }, []);

  if (!contact) return <p>Loading...</p>;

  return (
    <div style={{ border: '1px solid #ccc', padding: '1rem' }}>
      {/* O erro de 'never' sumiu porque definimos ContactState */}
      {contact.picture && (
        <img src={contact.picture} alt={contact.name ?? 'Contact'} width="50" />
      )}
      <h1>{contact.name}</h1>
      <p>{contact.title}</p>
    </div>
  );
}