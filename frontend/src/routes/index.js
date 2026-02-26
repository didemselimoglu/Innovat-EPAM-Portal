import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from '../components/Layout';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import SubmitIdea from '../pages/SubmitIdea';
import ProtectedRoute from '../components/ProtectedRoute';

/**
 * Application route configuration - T039 integrated
 * Routes are organized by feature (auth, ideas, admin)
 */
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      // Home page
      {
        index: true,
        element: <Home />,
      },

      // Authentication routes (public)
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'register',
        element: <Register />,
      },

      // Protected routes (require authentication)
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },

      // Idea submission route (require authentication)
      {
        path: 'submit-idea',
        element: (
          <ProtectedRoute>
            <SubmitIdea />
          </ProtectedRoute>
        ),
      },

      // Admin routes (require admin role)
      // {
      //   path: 'admin',
      //   element: <ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>,
      //   children: [
      //     {
      //       path: 'ideas',
      //       element: <AdminIdeasList />,
      //     },
      //   ],
      // },
    ],
  },

  // Catch-all for 404
  // {
  //   path: '*',
  //   element: <NotFound />,
  // },
]);

export default router;
