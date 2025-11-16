# HƯỚNG DẪN SỬ DỤNG HỆ THỐNG QUẢN LÝ THƯ VIỆN

## 🚀 BƯỚC 1: ĐĂNG NHẬP

### Tài khoản demo có sẵn:

1. **Thủ thư (Librarian)** - Quyền cao nhất
   - Email: `librarian@ptit.edu.vn`
   - Password: `Librarian123`
   - Có thể: Thêm/sửa/xóa sách, quản lý độc giả, tạo phiếu mượn/trả

2. **Độc giả (Reader)** - Quyền hạn chế
   - Email: `reader@ptit.edu.vn`  
   - Password: `Reader123`
   - Có thể: Xem sách, xem sách đang mượn, đặt trước sách

3. **Kế toán (Accountant)** - Chỉ xem báo cáo
   - Email: `accountant@ptit.edu.vn`
   - Password: `Accountant123`
   - Có thể: Xem báo cáo, thống kê

## 📚 BƯỚC 2: QUẢN LÝ SÁCH (Thủ thư)

### Thêm đầu sách mới
1. Click menu **"📚 Quản lý sách"**
2. Click nút **"+ Thêm đầu sách"**
3. Điền thông tin:
   - Tên sách
   - Tác giả
   - Thể loại
   - Năm xuất bản
   - ISBN (10 hoặc 13 số)
   - Nhà xuất bản
   - Ngôn ngữ
   - Giá bìa
   - Ảnh bìa (emoji, ví dụ: 📕)
4. Click **"Lưu"**

### Thêm bản sách (copy)
1. Click vào **thẻ sách** để xem chi tiết
2. Click **"+ Thêm bản sách"**
3. Điền:
   - Mã bản sách (ví dụ: BC030)
   - Vị trí kệ (ví dụ: A1-05)
   - Tình trạng (Mới/Tốt/Hỏng nhẹ/Hỏng nặng)
4. Click **"Lưu"**

### Sửa/Xóa sách
1. Click vào **thẻ sách** → Trong modal chi tiết:
   - **"Sửa đầu sách"** - Sửa thông tin chung (không sửa được ISBN)
   - **"Sửa"** (ở bảng bản sách) - Sửa vị trí, tình trạng, trạng thái
   - **"Xóa"** (ở bảng bản sách) - Xóa bản sách (chỉ khi không đang mượn)

### Tìm kiếm sách
- Gõ vào ô tìm kiếm: tên sách, tác giả, ISBN, hoặc mã sách
- Kết quả hiện ngay lập tức

## 👥 BƯỚC 3: QUẢN LÝ ĐỘC GIẢ (Thủ thư)

### Thêm độc giả mới
1. Click menu **"👥 Quản lý độc giả"**
2. Click **"+ Thêm độc giả"**
3. Điền:
   - Mã độc giả (SV001, GV001, NV001...)
   - Họ tên
   - Email (phải đúng format)
   - Số điện thoại (10 số, bắt đầu 0)
   - Loại độc giả:
     - **Sinh viên:** 30 ngày, tối đa 10 cuốn
     - **Giảng viên:** 90 ngày, tối đa 15 cuốn
     - **Nhân viên:** 60 ngày, tối đa 15 cuốn
   - Mật khẩu (>= 8 ký tự, có chữ hoa, thường, số)
4. Click **"Lưu"**

### Xem chi tiết độc giả
1. Click **"Chi tiết"** ở hàng độc giả
2. Xem được:
   - Thông tin cá nhân
   - Số sách đang mượn
   - Tổng lượt mượn
   - Phí phạt chưa thanh toán
   - Lịch sử mượn trả (10 gần nhất)

### Sửa/Khóa tài khoản
- **"Sửa"**: Sửa tên, email, phone, loại độc giả (không sửa được mã)
- **"Khóa"**: Khóa tài khoản (độc giả không thể mượn sách)
- **"Kích hoạt"**: Mở khóa tài khoản

## 📋 BƯỚC 4: MƯỢN TRẢ SÁCH (Thủ thư)

### Tạo phiếu mượn
1. Click menu **"📋 Quản lý mượn trả"**
2. Click **"+ Tạo phiếu mượn"**
3. Nhập:
   - **Mã độc giả** (ví dụ: SV001)
     - Hệ thống sẽ kiểm tra và hiển thị thông tin độc giả
   - **Mã bản sách** (ví dụ: BC001)
     - Hệ thống sẽ kiểm tra trạng thái sách
4. Click **"Tạo phiếu mượn"**

**Hệ thống tự động:**
- ✅ Kiểm tra độc giả có bị khóa không
- ✅ Kiểm tra có phí phạt chưa thanh toán không
- ✅ Kiểm tra đã mượn đủ số cuốn tối đa chưa
- ✅ Kiểm tra sách có sẵn không
- ✅ Tính hạn trả theo loại độc giả
- ✅ Gửi email xác nhận (giả lập)

### Trả sách
1. Tìm phiếu mượn trong danh sách
2. Click **"Trả sách"**
3. Chọn **tình trạng sách khi trả:**
   - **Tốt** - Không phạt
   - **Hỏng nhẹ** - Phạt 50% giá bìa
   - **Hỏng nặng** - Phạt 300% giá bìa
   - **Mất sách** - Phạt 300% giá bìa
4. Hệ thống tự động tính:
   - Phí trả muộn: 5,000đ/ngày (nếu quá hạn)
   - Phí hư hỏng (theo tình trạng)
   - **Tổng phí phạt** (hiển thị real-time)
5. Click **"Xác nhận trả sách"**

**Sau khi trả:**
- ✅ Tạo phiếu phạt tự động (nếu có)
- ✅ Cập nhật trạng thái sách
- ✅ Xử lý hàng đợi đặt trước (nếu có):
  - Thông báo người đầu tiên
  - Cho 48 giờ để lấy sách

### Gia hạn sách
1. Tìm phiếu mượn cần gia hạn
2. Click **"Gia hạn"** (nút chỉ hiện khi đủ điều kiện)
3. Xác nhận

**Điều kiện gia hạn:**
- ✅ Chỉ gia hạn được 1 lần
- ✅ Phải còn >= 2 ngày đến hạn
- ✅ Không có người đặt trước sách này
- ✅ Gia hạn thêm 7 ngày

### Đặt trước sách (Độc giả)
1. Click vào sách **hết bản** (availableCopies = 0)
2. Click **"Đặt trước"**
3. Hệ thống sẽ:
   - Xếp vào hàng đợi
   - Hiển thị vị trí trong hàng đợi
   - Thông báo email khi có sách (48h)

## 📊 BƯỚC 5: XEM BÁO CÁO

### Dashboard (Trang chủ)
- **Tổng số sách** - Tổng bản sách trong thư viện
- **Sách có sẵn** - Số sách có thể mượn
- **Đang mượn** - Số sách đang được mượn
- **Quá hạn** - Số sách trả muộn
- **Thống kê phí phạt** (chỉ librarian/accountant)
- **Sách mượn gần đây** (5 gần nhất)

### Báo cáo mượn trả
1. Click menu **"📊 Báo cáo"**
2. Click **"📋 Báo cáo mượn trả"**
3. Xem danh sách tất cả phiếu mượn
4. Click **"📥 Xuất Excel"** để tải về

### Báo cáo vi phạm
1. Click **"⚠️ Báo cáo vi phạm"**
2. Xem:
   - Tổng vi phạm
   - Số phiếu chưa thanh toán
   - Tổng nợ
   - Danh sách chi tiết
3. Xuất Excel

### Báo cáo tồn kho
1. Click **"📦 Báo cáo tồn kho"**
2. Xem số lượng sách theo trạng thái:
   - Có sẵn
   - Đang mượn
   - Đã đặt
   - Hư hỏng
   - Mất
   - Bảo trì
3. Xuất Excel

### Báo cáo doanh thu
1. Click **"💰 Báo cáo doanh thu"**
2. Xem doanh thu theo tháng:
   - Tổng doanh thu
   - Đã thu
   - Chưa thu
3. Xuất Excel

## 👤 CHỨC NĂNG CHO ĐỘC GIẢ

### Đăng ký tài khoản mới
1. Ở màn hình đăng nhập, click **"Đăng ký tài khoản mới"**
2. Điền đầy đủ thông tin
3. Nhập OTP (giả lập, gõ bất kỳ)
4. Tài khoản được tạo tự động với vai trò **Reader**

### Xem sách đang mượn
1. Đăng nhập bằng tài khoản độc giả
2. Click menu **"📚 Sách của tôi"**
3. Xem danh sách sách đang mượn:
   - Ngày mượn
   - Hạn trả
   - Quá hạn (nếu có)

### Sửa thông tin cá nhân
1. Click vào **avatar** (góc phải trên)
2. Click **"Sửa thông tin"**
3. Thay đổi tên, email, phone
4. Click **"Lưu"**

## ⚠️ LƯU Ý QUAN TRỌNG

### Quy tắc mượn sách
| Loại độc giả | Số ngày | Số sách tối đa | Gia hạn |
|--------------|---------|----------------|---------|
| Sinh viên    | 30 ngày | 10 cuốn        | 1 lần   |
| Giảng viên   | 90 ngày | 15 cuốn        | 1 lần   |
| Nhân viên    | 60 ngày | 15 cuốn        | 1 lần   |

### Phí phạt
- **Trả muộn:** 5,000đ/ngày
- **Hỏng nhẹ:** 50% giá bìa
- **Hỏng nặng:** 300% giá bìa  
- **Mất sách:** 300% giá bìa
- **Tổng phí:** Phí trả muộn + Phí hư hỏng

### Hạn chế
- ❌ Không mượn nếu có phí phạt chưa thanh toán
- ❌ Không mượn nếu tài khoản bị khóa
- ❌ Không mượn quá giới hạn
- ❌ Gia hạn tối đa 1 lần
- ❌ Không gia hạn nếu có người đặt trước

## 🔐 BẢO MẬT

### Session timeout
- **Độc giả:** 30 phút
- **Nhân viên/Kế toán:** 120 phút
- Tự động đăng xuất khi hết thời gian

### Password
- Tối thiểu 8 ký tự
- Phải có chữ HOA
- Phải có chữ thường
- Phải có số

### Activity Logging
- Mọi thao tác của Librarian/Accountant đều được ghi nhận:
  - Thời gian
  - Người thực hiện
  - Hành động
  - Dữ liệu liên quan

## 💾 DỮ LIỆU

### Lưu trữ
- Dữ liệu lưu trong **localStorage** của trình duyệt
- Không mất khi tắt/mở lại trình duyệt
- Chỉ mất khi xóa cache

### Reset dữ liệu
1. Mở **Console** (F12)
2. Gõ: `localStorage.clear()`
3. Reload trang

### Backup/Restore
Hiện tại chưa có chức năng backup tự động. Để backup:
1. Mở Console (F12)
2. Gõ: `console.log(localStorage)`
3. Copy dữ liệu

## 🐛 XỬ LÝ LỖI

### Email/Password sai
- Kiểm tra chính xác email và password
- Phân biệt chữ HOA/thường

### Không thể mượn sách
- Kiểm tra trạng thái tài khoản (có bị khóa?)
- Kiểm tra phí phạt chưa thanh toán
- Kiểm tra đã mượn đủ số cuốn tối đa chưa
- Kiểm tra sách có sẵn không

### Không thể gia hạn
- Kiểm tra đã gia hạn chưa (tối đa 1 lần)
- Kiểm tra còn bao nhiêu ngày đến hạn (>= 2 ngày)
- Kiểm tra có người đặt trước không

### Lỗi khác
- Thử reload trang (Ctrl+F5)
- Kiểm tra Console (F12) xem có lỗi JavaScript không
- Reset dữ liệu (xem mục "Reset dữ liệu")

## 📞 HỖ TRỢ

Nếu gặp vấn đề, kiểm tra:
1. **README.md** - Tổng quan hệ thống
2. **Console (F12)** - Xem lỗi JavaScript
3. **localStorage** - Kiểm tra dữ liệu

---

**Chúc bạn sử dụng hệ thống hiệu quả! 🎉**
