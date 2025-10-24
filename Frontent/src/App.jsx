import './App.css'
import {Login} from './Pages/Login/Login'
import { Register } from './Pages/Login/Register'
import {createBrowserRouter, RouterProvider} from 'react-router-dom'
import { 
  Dashboard, 
  DashboardSummary, 
  DashboardAnalytics, 
  DashboardReports, 
  DashboardSettings,
  DashboardRegistroAve,
  DashboardListadoAves,
  DashboardInventario
} from './Pages/Dashboard/Dashboard'
import { Welcome } from './Pages/Dashboard/Welcome'
import Admin from './components/Admin'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Login/>
  },
  {
    path: '/register',
    element: <Register/>
  },
  {
    path: '/dashboard',
    element: <Dashboard/>,
    children: [
      {
        path: '',
        element: <Welcome/>
      },
      {
        path: 'registro-ave',
        element: <DashboardRegistroAve/>
      },
      {
        path: 'listado-aves',
        element: <DashboardListadoAves/>
      },
      {
        path: 'inventario',
        element: <DashboardInventario/>
      },
      {
        path: 'admin',
        element: <Admin/>
      },
      {
        path: 'summary',
        element: <DashboardSummary/>
      },
      {
        path: 'analytics',
        element: <DashboardAnalytics/>
      },
      {
        path: 'reports',
        element: <DashboardReports/>
      },
      {
        path: 'settings',
        element: <DashboardSettings/>
      }
    ]
  }
])

function App() {
  return (
    <RouterProvider router={router} />
  )
}

export default App