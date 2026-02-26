import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

/**
 * Main layout component - T035 integrated
 * Wraps all pages and provides common UI elements
 */
export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header/Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            © 2026 InnovatEPAM Portal. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
