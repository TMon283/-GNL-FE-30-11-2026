# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Hoàng Thái Minh
- **Lớp:** HN-K24-CNTT4
- **Link repository:** https://github.com/TMon283/-GNL-FE-30-11-2026
- **Hệ điều hành (Windows/macOS):** Window
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** f4210be
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:
1. Chạy API ở chế độ chậm: npm run api:cham (q bắt đầu bằng "tieu" trễ 2,5 giây, request khác trễ 0,1 giây).
2. Dùng hook src/ai/useProductSearch_ai.js cho trang /products, chạy npm run dev.
3. Gõ "tieu" vào ô tìm kiếm, đợi request được gửi (sau 500 ms).
4. Trong vòng 2,5 giây, xoá và gõ "kham", đợi request thứ hai được gửi.
5. Chờ thêm khoảng 3 giây.

Kết quả hiển thị: 
Ô tìm kiếm và URL là "kham". Danh sách hiện đúng "Khám phá vũ trụ..." trong chốc lát,
rồi bị thay bằng các sản phẩm "Tiểu thuyết ..." của từ khoá cũ "tieu".
Phân trang tính theo total của "tieu"; loading cũng tắt sớm khi request nhanh trả về.

Kết quả đúng: 
Danh sách chỉ gồm sản phẩm khớp "kham" (Khám phá vũ trụ, Khám phá vũ trụ Plus/Mini/Pro),
phân trang theo total của "kham"; response của "tieu" về sau bị bỏ qua.


#### b) Vì sao hook hiển thị sai

Hook không huỷ hoặc bỏ qua request cũ khi tham số đổi: mỗi lần effect chạy lại, request trước vẫn tiếp tục và khi về sẽ gọi setData/setTotal. Vì vậy response nào về SAU CÙNG sẽ thắng, chứ không phải response của tham số mới nhất (race condition). Ngoài ra khi lỗi, hook hiện err.message của axios ("Request failed with status code 500") thay vì message của server.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

Cách sửa: mỗi lần effect chạy tạo một AbortController và truyền signal vào api.get; hàm cleanup gọi abort() và đặt cờ ignore = true, nên response hoặc lỗi của request cũ không còn cập nhật state. Lỗi lấy err.response.data.message. Hook có thêm reload() cho nút "Thử lại".

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Đọc yêu cầu đề, soát mã hiện có và hoàn thiện tìm kiếm, lọc, phân trang, đồng bộ URL | Trang src/pages/ProductsPage.jsx: đọc q/category/status/page từ useSearchParams, ô tìm kiếm debounce 500 ms, đổi bộ lọc thì xoá page | Sửa | Bản đầu ghi q đã trim ngược vào ô tìm kiếm nên mất dấu cách khi đang gõ; đổi thành chỉ đồng bộ ô tìm kiếm từ URL khi giá trị đã trim khác q trên URL. Thêm chuẩn hoá page=-3, page=999 | Chạy Playwright với npm run api: gõ liền "tieu" chỉ có 1 request GET /api/products?q=tieu; đổi lọc từ page=2 về trang 1; mở /products?q=truyen&category=comic&status=active&page=2 thì ô lọc và "2 / 3" đúng; Back/Forward khôi phục đúng ô tìm kiếm |
| 2 | Tìm lỗi trong src/ai/useProductSearch_ai.js và viết lại hook | src/hooks/useProductSearch.js dùng AbortController và cờ ignore trong cleanup, lấy message lỗi của server, thêm reload() | Giữ | Đúng nguyên nhân race condition: request chậm của từ khoá cũ ghi đè kết quả mới | Chạy npm run api:cham, gõ "tieu" rồi đổi nhanh sang "kham": sau 3,5 giây danh sách chỉ có sản phẩm "Khám phá..."; chạy npm run api:loi thì hiện "Lỗi máy chủ, vui lòng thử lại" và nút "Thử lại" tải lại được |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: trim trước khi gửi, nên không gửi q và không thêm q lên URL.
- page=-3, page=0, page=abc: coi là trang 1 và thay URL (replace) bằng giá trị đã chuẩn hoá.
- page=999 (vượt số trang): sau khi có total thì chuyển về trang cuối (replace, không tạo thêm lịch sử).
- status không hợp lệ trên URL: coi như "Tất cả".
- Xoá sản phẩm cuối cùng của trang cuối: tải lại, trang rỗng thì tự lùi về trang cuối mới.
- Bấm lưu nhiều lần liên tiếp: chặn bằng useRef, kết hợp disabled, nên chỉ có 1 request POST/PUT.
- Lỗi 400 có field từ server: hiện ở field-error tương ứng; lỗi khác hiện dưới form, giữ nguyên dữ liệu đã nhập.
- Sửa xong quay về đúng trang và bộ lọc trước đó (lưu location.search trong state khi bấm Sửa).
