import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
  redirect,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { HomePage } from '@/pages/HomePage'
import { Dashboard } from '@/pages/Dashboard';
import { GroupsPage } from '@/pages/GroupsPage';
import { GroupDetail } from '@/pages/GroupDetail';
import { Settings } from '@/pages/Settings';
import { Login } from '@/pages/Login';
import { Signup } from '@/pages/Signup';
const queryClient = new QueryClient();
const protectedLoader = () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    return redirect('/login');
  }
  return null;
};
const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/login",
    element: <Login />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/signup",
    element: <Signup />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/dashboard",
    element: <Dashboard />,
    errorElement: <RouteErrorBoundary />,
    loader: protectedLoader,
  },
  {
    path: "/groups",
    element: <GroupsPage />,
    errorElement: <RouteErrorBoundary />,
    loader: protectedLoader,
  },
  {
    path: "/groups/:id",
    element: <GroupDetail />,
    errorElement: <RouteErrorBoundary />,
    loader: protectedLoader,
  },
  {
    path: "/settings",
    element: <Settings />,
    errorElement: <RouteErrorBoundary />,
    loader: protectedLoader,
  },
]);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>,
)