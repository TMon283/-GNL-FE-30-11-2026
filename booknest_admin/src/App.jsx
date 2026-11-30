import { Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductEditorPage from './pages/ProductEditorPage.jsx';

export default function App() {
  return (
    <ToastProvider>
      <header className="site-header">BookNest Admin</header>
      <Routes>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/new" element={<ProductEditorPage />} />
        <Route path="/products/:id/edit" element={<ProductEditorPage />} />
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Routes>
    </ToastProvider>
  );
}
