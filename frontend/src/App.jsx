import { RouterProvider } from 'react-router-dom';
import router from './routes/index';
import { AuthProvider } from './context/AuthContext';

/**
 * Main App Component - T040 integrated
 * Provides routing and global auth context to the application
 */
function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export default App;
