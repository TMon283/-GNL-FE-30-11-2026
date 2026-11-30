// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
// Xoá đoạn return bên dưới khi bắt đầu làm bài.
export default function App() {
    return <>
      <header className="site-header">BookNest Admin</header>

      <main>
        <h1>Sản phẩm</h1>
        <button type="button" data-testid="add-button">Thêm sản phẩm</button>
      </main>

      <Routes>
        <Route path="/" element={<Navigate to="/products" replace />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/new" element={<ProductEditorPage />} />
        <Route path="/products/:id/edit" element={<ProductEditorPage />} />
      </Routes>
    </>
}
