import type { RouteObject } from 'react-router';
import AppLayout from '@/appLayout';
import Home from './pages/Home';
import SingleRecord from './pages/SingleRecord';
import OpportunitiesTable from './components/OpportunitiesTable';
import NotFound from './pages/NotFound';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        path: 'opp-table', // Adicione um caminho aqui
        element: <Home />,
        handle: { showInNavigation: true, label: 'Início' },
      },
      {
        path: 'single-record', // Adicione um caminho aqui
        element: <SingleRecord />,
        handle: { showInNavigation: true, label: 'Single Record'},
      },
      {
        index: true,
        element: <OpportunitiesTable />,
        handle: { showInNavigation: true, label: 'Tabela de oportunidades'},
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
];
