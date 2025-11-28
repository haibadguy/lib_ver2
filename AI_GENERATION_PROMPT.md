# PROMPT TẠO HỆ THỐNG QUẢN LÝ THƯ VIỆN

## YÊU CẦU TỔNG QUAN

Hãy tạo một hệ thống quản lý thư viện hoàn chỉnh chạy trên trình duyệt (Single Page Application) sử dụng **HTML, CSS, JavaScript thuần (Vanilla JS)**, không dùng framework. Dữ liệu lưu trữ bằng **localStorage**. Dự án phải có **4000-10000 dòng code**, được chia thành 6 files chính.

---

## CẤU TRÚC DỰ ÁN

```
library-prototype/
│
├── index.html          (~80-100 dòng)   - Giao diện chính, không chứa logic
├── style.css           (~500-800 dòng)  - CSS hoàn chỉnh, responsive
├── data.js             (~800-1200 dòng) - Database mock data đầy đủ
├── utils.js            (~300-500 dòng)  - Hàm tiện ích, validation
├── ui.js               (~1800-2500 dòng) - Rendering UI, forms, modals
└── app.js              (~400-600 dòng)  - Authentication, routing, session
```

**Tổng: 3880-5780 dòng** (chưa kể comments và spacing)

---

## CHI TIẾT TỪNG FILE

### 1. INDEX.HTML (~80-100 dòng)

```html
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hệ thống Quản lý Thư viện</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <!-- Login Screen -->
        <div id="loginScreen" class="login-screen">
            <div class="login-box">
                <h2>🏛️ Hệ thống Quản lý Thư viện</h2>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="loginEmail" placeholder="Nhập email">
                </div>
                <div class="form-group">
                    <label>Mật khẩu</label>
                    <input type="password" id="loginPassword" placeholder="Nhập mật khẩu">
                </div>
                <button class="btn" onclick="app.login()">Đăng nhập</button>
                <button class="btn btn-secondary" onclick="app.showRegisterModal()">Đăng ký tài khoản mới</button>
                
                <div style="margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 6px; font-size: 13px;">
                    <strong>Tài khoản demo:</strong><br>
                    📚 Thủ thư: <code>librarian@ptit.edu.vn</code> / <code>Librarian123</code><br>
                    💰 Kế toán: <code>accountant@ptit.edu.vn</code> / <code>Accountant123</code><br>
                    👨‍🎓 Sinh viên: <code>reader@ptit.edu.vn</code> / <code>Reader123</code><br>
                    👨‍🏫 Giảng viên: <code>khoa.nv@ptit.edu.vn</code> / <code>Teacher123</code><br>
                    👔 Nhân viên: <code>oanh.hv@ptit.edu.vn</code> / <code>Staff123</code>
                </div>
            </div>
        </div>

        <!-- Main App -->
        <div id="mainApp" class="hidden">
            <!-- Header -->
            <div class="header">
                <h1>
                    <span>📚</span>
                    <span>Hệ thống Quản lý Thư viện</span>
                </h1>
                <div class="user-info">
                    <div>
                        <div style="font-weight: 600;" id="userName">Admin</div>
                        <div style="font-size: 12px; opacity: 0.9;" id="userRole">Thủ thư</div>
                    </div>
                    <div class="user-avatar" id="userAvatar">A</div>
                    <button class="logout-btn" onclick="app.logout()">Đăng xuất</button>
                </div>
            </div>

            <div class="main-layout">
                <!-- Sidebar -->
                <div class="sidebar" id="sidebar">
                    <!-- Menu items sẽ được generate bởi JS -->
                </div>

                <!-- Content -->
                <div class="content" id="content">
                    <!-- Content sẽ được load vào đây -->
                </div>
            </div>
        </div>
    </div>

    <!-- Modal -->
    <div id="modal" class="modal">
        <div class="modal-content" id="modalContent">
            <!-- Modal content sẽ được load vào đây -->
        </div>
    </div>

    <!-- Scripts - ĐÚNG THỨ TỰ -->
    <script src="data.js"></script>
    <script src="utils.js"></script>
    <script src="ui.js"></script>
    <script src="app.js"></script>
</body>
</html>
```

**Yêu cầu:**
- Clean HTML, không chứa logic
- Có màn hình login và main app
- Modal để hiển thị forms
- Load scripts đúng thứ tự

---

### 2. STYLE.CSS (~500-800 dòng)

**Yêu cầu chi tiết:**

#### 2.1. CSS Variables & Reset
```css
:root {
    --primary-color: #2563eb;
    --success-color: #16a34a;
    --danger-color: #dc2626;
    --warning-color: #f59e0b;
    --info-color: #0891b2;
    --text-color: #1f2937;
    --border-color: #e5e7eb;
    --bg-light: #f9fafb;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
```

#### 2.2. Layout Components
- `.container` - full width/height
- `.login-screen` - centered login box
- `.main-layout` - flexbox với sidebar + content
- `.sidebar` - 250px width, fixed
- `.content` - flex-grow: 1
- `.header` - sticky top bar

#### 2.3. UI Components
- **Buttons**: `.btn`, `.btn-primary`, `.btn-success`, `.btn-danger`, `.btn-warning`, `.btn-secondary`, `.btn-small`
- **Cards**: `.card`, `.card-header`, `.card-body`
- **Forms**: `.form-group`, `.form-row`, input styles
- **Tables**: `.table-container`, responsive table
- **Badges**: `.badge`, `.badge-success`, `.badge-danger`, etc.
- **Stats Grid**: `.stats-grid`, `.stat-card`
- **Book Grid**: `.book-grid`, `.book-card`
- **Alerts**: `.alert`, `.alert-success`, `.alert-danger`
- **Modal**: `.modal`, `.modal-content`, `.modal-header`, `.modal-footer`

#### 2.4. Responsive Design
```css
@media (max-width: 768px) {
    .sidebar { width: 60px; }
    .stats-grid { grid-template-columns: 1fr; }
    .book-grid { grid-template-columns: 1fr; }
}
```

#### 2.5. Utility Classes
- `.hidden { display: none; }`
- `.mt-20 { margin-top: 20px; }`
- `.text-center { text-align: center; }`

**Tổng: 500-800 dòng CSS đẹp, responsive, modern**

---

### 3. DATA.JS (~800-1200 dòng)

**Cấu trúc:**

```javascript
const DB = {
    init() {
        if (!localStorage.getItem('library_initialized')) {
            this.resetData();
            localStorage.setItem('library_initialized', 'true');
        }
    },

    resetData() {
        const defaultData = {
            users: [...],        // 17 users (1 librarian, 1 accountant, 8 students, 3 teachers, 2 staff, 2 inactive)
            bookTitles: [...],   // 12 đầu sách (Java, Python, JS, Clean Code, Design Patterns, Oracle, MySQL, Network, Security, Soft skills x2)
            bookCopies: [...],   // 67 bản sách (BC001-BC067) với đầy đủ trạng thái
            borrowings: [...],   // 16 phiếu mượn (12 active, 4 returned)
            fines: [...],        // 2 phiếu phạt
            reservations: [...], // 2 đặt trước
            activityLogs: [...], // Activity logs
            notifications: []
        };
        
        Object.keys(defaultData).forEach(key => {
            localStorage.setItem(`library_${key}`, JSON.stringify(defaultData[key]));
        });
    },

    // CRUD operations
    get(tableName) { /* ... */ },
    find(tableName, condition) { /* ... */ },
    filter(tableName, condition) { /* ... */ },
    add(tableName, data) { /* ... */ },
    update(tableName, id, data) { /* ... */ },
    delete(tableName, id) { /* ... */ },
    generateId(tableName, prefix) { /* ... */ },
    updateBookCopiesCount(titleId) { /* ... */ },
    addLog(userId, action, description, metadata) { /* ... */ }
};

// Auto init
DB.init();
```

#### 3.1. Users Data (17 users)
```javascript
users: [
    // Librarian (1)
    { id: 'U001', name: 'Nguyễn Văn Thủ', email: 'librarian@ptit.edu.vn', password: 'Librarian123', role: 'librarian', ... },
    
    // Accountant (1)
    { id: 'U002', name: 'Lê Văn Toán', email: 'accountant@ptit.edu.vn', password: 'Accountant123', role: 'accountant', ... },
    
    // Students (8) - SV001-SV008
    { id: 'SV001', name: 'Trần Thị Lan', email: 'reader@ptit.edu.vn', password: 'Reader123', role: 'reader', readerType: 'student', ... },
    // ... 7 students nữa (2 ACTIVE, 6 ACTIVE, 1 INACTIVE)
    
    // Teachers (3) - GV001-GV003
    { id: 'GV001', name: 'TS. Nguyễn Văn Khoa', email: 'khoa.nv@ptit.edu.vn', password: 'Teacher123', role: 'reader', readerType: 'teacher', ... },
    // ... 2 teachers nữa
    
    // Staff (2) - NV001-NV002
    { id: 'NV001', name: 'Hoàng Văn Oanh', email: 'oanh.hv@ptit.edu.vn', password: 'Staff123', role: 'reader', readerType: 'staff', ... }
    // ... 1 staff nữa
]
```

#### 3.2. BookTitles Data (12 đầu sách)
```javascript
bookTitles: [
    // Lập trình (5 sách)
    { id: 'CNTT-LTTH-001', title: 'Lập trình hướng đối tượng với Java', author: 'Nguyễn Văn A', category: 'Lập trình', year: 2023, isbn: '9781234567890', publisher: 'NXB Khoa học', language: 'Tiếng Việt', price: 150000, coverImage: '📘', description: '...', totalCopies: 5, availableCopies: 2 },
    { id: 'CNTT-LTTH-002', title: 'Lập trình Python cho người mới bắt đầu', ..., totalCopies: 8, availableCopies: 5 },
    { id: 'CNTT-LTTH-003', title: 'JavaScript The Definitive Guide', ..., totalCopies: 3, availableCopies: 2 },
    { id: 'CNTT-LTTH-004', title: 'Clean Code - Nghệ thuật lập trình sạch', ..., totalCopies: 6, availableCopies: 4 },
    { id: 'CNTT-LTTH-005', title: 'Design Patterns - Gang of Four', ..., totalCopies: 4, availableCopies: 0 }, // HẾT SÁCH
    
    // Cơ sở dữ liệu (2 sách)
    { id: 'CNTT-CSDL-001', title: 'Cơ sở dữ liệu Oracle', ..., totalCopies: 3, availableCopies: 0 }, // HẾT SÁCH
    { id: 'CNTT-CSDL-002', title: 'MySQL từ cơ bản đến nâng cao', ..., totalCopies: 6, availableCopies: 4 },
    
    // Mạng máy tính (2 sách)
    { id: 'CNTT-MANG-001', title: 'Mạng máy tính', ..., totalCopies: 4, availableCopies: 4 },
    { id: 'CNTT-MANG-002', title: 'Bảo mật mạng máy tính', ..., totalCopies: 5, availableCopies: 3 },
    
    // Kỹ năng mềm (2 sách)
    { id: 'SOFT-SKIL-001', title: 'Đắc Nhân Tâm', ..., totalCopies: 15, availableCopies: 10 },
    { id: 'SOFT-SKIL-002', title: 'Tư duy nhanh và chậm', ..., totalCopies: 8, availableCopies: 5 }
]
```

#### 3.3. BookCopies Data (67 bản sách: BC001-BC067)
- **Java (BC001-BC005)**: 5 bản - 2 AVAILABLE, 3 BORROWED
- **Python (BC006-BC013)**: 8 bản - 5 AVAILABLE, 3 BORROWED
- **JavaScript (BC021-BC023)**: 3 bản - 2 AVAILABLE, 1 BORROWED
- **Clean Code (BC024-BC029)**: 6 bản - 4 AVAILABLE, 2 BORROWED
- **Design Patterns (BC030-BC033)**: 4 bản - 0 AVAILABLE, 4 BORROWED (HẾT)
- **Oracle (BC014-BC016)**: 3 bản - 0 AVAILABLE, 3 BORROWED (HẾT)
- **MySQL (BC034-BC039)**: 6 bản - 4 AVAILABLE, 2 BORROWED
- **Network (BC017-BC020)**: 4 bản - 4 AVAILABLE, 0 BORROWED
- **Security (BC040-BC044)**: 5 bản - 3 AVAILABLE, 2 BORROWED
- **Đắc Nhân Tâm (BC045-BC059)**: 15 bản - 10 AVAILABLE, 5 BORROWED
- **Tư duy (BC060-BC067)**: 8 bản - 5 AVAILABLE, 3 BORROWED

```javascript
bookCopies: [
    { id: 'BC001', titleId: 'CNTT-LTTH-001', location: 'A1-01', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-01-15' },
    { id: 'BC002', titleId: 'CNTT-LTTH-001', location: 'A1-02', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-01-15' },
    // ... 65 bản sách nữa
]
```

#### 3.4. Borrowings Data (16 phiếu)
```javascript
borrowings: [
    // Active (12 phiếu) - BOR001-BOR012
    { id: 'BOR001', readerId: 'SV001', copyId: 'BC002', borrowDate: '2025-10-20', dueDate: '2025-11-19', returnDate: null, status: 'BORROWED', renewalCount: 0, conditionBefore: 'GOOD' },
    { id: 'BOR002', readerId: 'SV001', copyId: 'BC003', borrowDate: '2025-10-17', dueDate: '2025-11-14', returnDate: null, status: 'BORROWED', renewalCount: 0, conditionBefore: 'GOOD' }, // QUÁ HẠN 2 NGÀY (ngày hiện tại: 2025-11-16)
    // ... 10 phiếu nữa
    
    // Returned (4 phiếu) - BOR100-BOR103
    { id: 'BOR100', readerId: 'SV001', copyId: 'BC001', borrowDate: '2025-09-01', dueDate: '2025-10-01', returnDate: '2025-09-28', status: 'RETURNED', conditionBefore: 'NEW', conditionAfter: 'GOOD' },
    // ... 3 phiếu nữa
]
```

#### 3.5. Fines Data (2 phiếu phạt)
```javascript
fines: [
    { id: 'FINE001', borrowingId: 'BOR100', readerId: 'SV001', reason: 'Trả đúng hạn nhưng hư hỏng nhẹ', amount: 100000, status: 'PAID', createdDate: '2025-09-28', paidDate: '2025-09-29' },
    { id: 'FINE002', borrowingId: 'BOR002', readerId: 'SV001', reason: 'Trả muộn 2 ngày', amount: 10000, status: 'UNPAID', createdDate: '2025-11-16', paidDate: null }
]
```

#### 3.6. Reservations Data
```javascript
reservations: [
    { id: 'RES001', readerId: 'SV002', titleId: 'CNTT-CSDL-001', reserveDate: '2025-11-01', notifyDate: null, status: 'WAITING', position: 1 },
    { id: 'RES002', readerId: 'SV003', titleId: 'CNTT-CSDL-001', reserveDate: '2025-11-03', notifyDate: null, status: 'WAITING', position: 2 }
]
```

**Tổng data.js: 800-1200 dòng**

---

### 4. UTILS.JS (~300-500 dòng)

```javascript
const Utils = {
    // Date functions
    formatDate(dateString) { /* Format to Vietnamese */ },
    daysBetween(date1, date2) { /* Calculate days */ },
    
    // Overdue calculation - QUAN TRỌNG
    getOverdueDays(dueDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);
        
        if (today <= due) return 0;
        
        const diffTime = today - due;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },
    
    // Fine calculation - QUAN TRỌNG
    calculateFine(dueDate, condition = 'GOOD', bookPrice = 0, returnDate = null) {
        let fine = 0;
        
        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);
        
        const returnDay = returnDate ? new Date(returnDate) : new Date();
        returnDay.setHours(0, 0, 0, 0);
        
        // Overdue fine: 5000đ/day
        if (returnDay > due) {
            const diffTime = returnDay - due;
            const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            fine += overdueDays * 5000;
        }
        
        // Damage fine
        if (condition === 'FAIR') {
            fine += bookPrice * 0.5; // 50% for light damage
        } else if (condition === 'POOR' || condition === 'LOST') {
            fine += bookPrice * 3; // 300% for heavy damage or lost
        }
        
        return Math.round(fine);
    },
    
    // Format currency
    formatCurrency(amount) { /* Vietnamese format */ },
    
    // Validation functions
    validateEmail(email) { /* Regex validation */ },
    validatePassword(password) { /* Min 8 chars, uppercase, lowercase, number */ },
    validatePhone(phone) { /* Vietnamese phone format */ },
    
    // ISBN validation - QUAN TRỌNG
    validateISBN(isbn) {
        const cleanISBN = isbn.replace(/[-\s]/g, '');
        if (!/^\d+$/.test(cleanISBN)) return false;
        return cleanISBN.length === 10 || cleanISBN.length === 13;
    },
    
    // Reader limits
    getReaderLimits(readerType) {
        const limits = {
            student: { maxBooks: 10, borrowDays: 30 },
            teacher: { maxBooks: 15, borrowDays: 90 },
            staff: { maxBooks: 15, borrowDays: 60 }
        };
        return limits[readerType] || limits.student;
    },
    
    // Badge functions
    getStatusBadge(status) { /* HTML badge */ },
    getConditionBadge(condition) { /* HTML badge */ },
    
    // Export to Excel (CSV)
    exportToCSV(data, filename) { /* Export logic */ },
    
    // Alert
    showAlert(message, type = 'success') { /* Show notification */ },
    
    // OTP
    generateOTP() { /* 6-digit OTP */ },
    
    // Renewal check - QUAN TRỌNG
    canRenew(borrowing) {
        if (borrowing.renewalCount >= 1) return false;
        
        const bookCopy = DB.find('bookCopies', c => c.id === borrowing.copyId);
        if (!bookCopy) return false;
        
        const reservations = DB.filter('reservations', r => 
            r.titleId === bookCopy.titleId && r.status === 'WAITING'
        );
        
        return reservations.length === 0;
    },
    
    // Email simulation
    sendEmail(to, subject, content) { /* Console log + add to notifications */ },
    
    // Due date reminder
    checkDueDatesAndNotify() {
        const borrowings = DB.filter('borrowings', b => b.status === 'BORROWED');
        const today = new Date();
        
        borrowings.forEach(borrowing => {
            const dueDate = new Date(borrowing.dueDate);
            const daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
            
            if (daysLeft <= 3 && daysLeft >= 0) {
                const reader = DB.find('users', u => u.id === borrowing.readerId);
                const bookCopy = DB.find('bookCopies', c => c.id === borrowing.copyId);
                const bookTitle = DB.find('bookTitles', t => t.id === bookCopy.titleId);
                
                if (reader && bookTitle) {
                    this.sendEmail(reader.email, 'Nhắc hạn trả sách', 
                        `Bạn còn ${daysLeft} ngày cho đến khi hết hạn mượn sách "${bookTitle.title}".`);
                }
            }
        });
    }
};
```

**Tổng utils.js: 300-500 dòng**

---

### 5. UI.JS (~1800-2500 dòng) - FILE LỚN NHẤT

**Cấu trúc:**

```javascript
const UI = {
    // ==================== DASHBOARD ====================
    renderDashboard() {
        // CHỈ THỦ THƯ VÀ KẾ TOÁN mới thấy thống kê
        // Độc giả không thấy dashboard
        
        if (user.role === 'librarian' || user.role === 'accountant') {
            // Hiển thị:
            // - Stats grid: Tổng số sách, Sách có sẵn, Đang mượn, Quá hạn
            // - Thống kê phí phạt
            // - Sách mượn gần đây
        }
    },
    
    // ==================== QUẢN LÝ SÁCH ====================
    renderBookManagement() {
        // Book grid với search
        // CHỈ THỦ THƯ mới thấy nút thêm/sửa/xóa
    },
    
    renderBookGrid(books) {
        // Grid cards hiển thị:
        // - Cover image (emoji)
        // - Title, Author
        // - Mã sách
        // - SỐ CÓ SẴN (không hiển thị tổng bản)
    },
    
    searchBooks() { /* Tìm kiếm theo title, author, isbn, id */ },
    
    showBookDetail(bookId) {
        // Modal hiển thị:
        // - Thông tin đầu sách
        // - SỐ SÁCH CÓ SẴN (màu xanh/đỏ, không hiển thị tổng)
        // - CHỈ THỦ THƯ: Danh sách bản sách chi tiết
        // - ĐỘC GIẢ:
        //   + Nếu CÓ SẴN: Nút "Đặt sách" (xanh)
        //   + Nếu HẾT: Nút "Đặt trước" (xanh nhạt)
    },
    
    // Book CRUD (chỉ Librarian)
    showAddBookModal() { /* Form thêm đầu sách */ },
    saveNewBook(event) {
        // Validate ISBN (10 hoặc 13 số)
        // Check duplicate ISBN
        // Add to DB
    },
    showEditBookModal(bookId) { /* Form sửa (không cho sửa ISBN) */ },
    deleteBookTitle(bookId) {
        // Check có bản sách không
        // Check có reservations không
        // Xóa nếu OK
    },
    
    // Copy CRUD
    showAddCopyModal(titleId) { /* Form thêm bản sách */ },
    saveCopy(event) { /* Check duplicate copy ID */ },
    showEditCopyModal(copyId) { /* Form sửa bản sách */ },
    deleteCopy(copyId) { /* Check đang mượn không */ },
    
    // ==================== QUẢN LÝ ĐỘC GIẢ ====================
    renderReaderManagement() {
        // Table với search
        // Hiển thị: Mã, Tên, Email, Loại, Số sách đang mượn, Trạng thái
        // Actions: Xem chi tiết, Sửa, Khóa/Kích hoạt
    },
    
    searchReaders() { /* Search */ },
    showReaderDetail(readerId) {
        // Modal hiển thị:
        // - Thông tin độc giả
        // - Lịch sử mượn
        // - Phí phạt
    },
    showAddReaderModal() { /* Form thêm độc giả */ },
    saveReader(event) {
        // Validate email, phone, password
        // Check duplicate email
        // Generate ID theo loại (SV, GV, NV)
    },
    showEditReaderModal(readerId) { /* Form sửa */ },
    toggleReaderStatus(readerId) { /* Khóa/Kích hoạt */ },
    
    // ==================== QUẢN LÝ MƯỢN TRẢ ====================
    renderBorrowingManagement() {
        // Table với filter (Tất cả, Đang mượn, Đã trả)
        // Nút "Tạo phiếu mượn"
    },
    
    showCreateBorrowingModal() {
        // Form chọn độc giả + bản sách
    },
    
    processBorrowing(event) {
        // Validate:
        // - Độc giả bị khóa?
        // - Có phí phạt chưa thanh toán?
        // - Đã mượn đủ giới hạn?
        // - Sách available?
        // Tạo phiếu mượn
        // Update copy status
        // Send email
    },
    
    showReturnModal(borrowingId) {
        // Form trả sách:
        // - Chọn tình trạng sách sau khi trả
        // - Tự động tính phí (hiển thị preview)
    },
    
    processReturn(event) {
        // Tính phí = phí trễ + phí hư hỏng
        // Dùng returnDate (không phải hôm nay)
        // Tạo fine nếu > 0
        // Update copy status
        // Check reservations → notify
    },
    
    renewBook(borrowingId) {
        // Check:
        // - Đã gia hạn chưa?
        // - Có người đặt trước không?
        // - Còn >= 2 ngày?
        // - KHÔNG QUÁ HẠN?
        // Gia hạn thêm 7 ngày
    },
    
    // ==================== ĐẶT SÁCH (READER) ====================
    requestBook(titleId) {
        // Khi CÓ SẴN sách
        // Tạo reservation với priority
        // Email xác nhận (48h lấy sách)
    },
    
    reserveBook(titleId) {
        // Khi HẾT sách
        // Check đã đặt chưa?
        // Tạo reservation xếp hàng đợi
        // Email xác nhận
    },
    
    cancelReservation(reservationId) {
        // Hủy đặt trước
        // Update vị trí hàng đợi
    },
    
    // ==================== SÁCH CỦA TÔI (READER) ====================
    renderMyBooks() {
        // Hiển thị:
        // 1. Thông tin mượn sách:
        //    - Loại độc giả
        //    - Đang mượn: X / Y cuốn
        //    - CÒN CÓ THỂ MƯỢN: Z cuốn (màu xanh/đỏ, SIZE LỚN)
        //    - Thời gian mượn
        // 2. Sách đang mượn (table)
        // 3. Sách đã đặt trước (table với nút hủy)
    },
    
    // ==================== BÁO CÁO ====================
    renderReports() {
        // 4 nút chọn loại báo cáo
    },
    
    showBorrowingReport() {
        // Table + Export Excel
    },
    
    showViolationReport() {
        // Stats + Table + Export
    },
    
    showInventoryReport() {
        // Stats + Table (KHÔNG CÓ CỘT "TỔNG BẢN")
        // Chỉ có: Mã sách, Tên, Có sẵn, Đang mượn, Đã đặt, Hư hỏng
    },
    
    showRevenueReport() {
        // Stats + Table theo tháng + Export
    },
    
    // ==================== PROFILE ====================
    renderProfile() {
        // Form sửa thông tin cá nhân
    }
};
```

**Chi tiết quan trọng UI.js:**

1. **Dashboard chỉ cho Thủ thư/Kế toán**
2. **Hiển thị số sách: CHỈ SỐ CÓ SẴN, không hiển thị tổng**
3. **Book detail: Thủ thư thấy chi tiết bản sách, Độc giả không**
4. **2 nút cho độc giả: "Đặt sách" (có sẵn) + "Đặt trước" (hết)**
5. **My Books: Hiển thị rõ "Còn có thể mượn" với font lớn**
6. **Báo cáo tồn kho: KHÔNG có cột "Tổng bản"**

**Tổng ui.js: 1800-2500 dòng**

---

### 6. APP.JS (~400-600 dòng)

```javascript
const app = {
    currentUser: null,
    currentPage: 'dashboard',
    
    init() {
        this.checkSession();
        this.setupEventListeners();
    },
    
    // ==================== AUTHENTICATION ====================
    checkSession() {
        const session = localStorage.getItem('library_session');
        if (session) {
            const sessionData = JSON.parse(session);
            const sessionTime = new Date(sessionData.time);
            const now = new Date();
            const diffMinutes = (now - sessionTime) / (1000 * 60);
            
            const timeoutMinutes = sessionData.role === 'reader' ? 30 : 120;
            
            if (diffMinutes < timeoutMinutes) {
                this.currentUser = sessionData.user;
                this.showMainApp();
            } else {
                this.logout();
            }
        } else {
            this.showLoginScreen();
        }
    },
    
    login() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        const user = DB.find('users', u => 
            u.email === email && u.password === password
        );
        
        if (!user) {
            Utils.showAlert('Email hoặc mật khẩu không đúng!', 'danger');
            return;
        }
        
        if (user.status === 'INACTIVE') {
            Utils.showAlert('Tài khoản đã bị khóa!', 'danger');
            return;
        }
        
        this.currentUser = user;
        
        localStorage.setItem('library_session', JSON.stringify({
            user: user,
            role: user.role,
            time: new Date().toISOString()
        }));
        
        // Check due dates khi librarian login
        if (user.role === 'librarian') {
            Utils.checkDueDatesAndNotify();
        }
        
        this.showMainApp();
    },
    
    logout() {
        localStorage.removeItem('library_session');
        this.currentUser = null;
        this.showLoginScreen();
    },
    
    // ==================== UI CONTROL ====================
    showLoginScreen() {
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('mainApp').classList.add('hidden');
    },
    
    showMainApp() {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        
        document.getElementById('userName').textContent = this.currentUser.name;
        document.getElementById('userRole').textContent = this.getRoleLabel(this.currentUser.role);
        document.getElementById('userAvatar').textContent = this.currentUser.name.charAt(0).toUpperCase();
        
        this.renderMenu();
        
        // Navigate based on role
        if (this.currentUser.role === 'reader') {
            this.navigate('search');
        } else {
            this.navigate('dashboard');
        }
    },
    
    // ==================== MENU ====================
    renderMenu() {
        const menus = {
            librarian: [
                { id: 'dashboard', icon: '📊', label: 'Trang chủ' },
                { id: 'books', icon: '📚', label: 'Quản lý sách' },
                { id: 'readers', icon: '👥', label: 'Quản lý độc giả' },
                { id: 'borrowings', icon: '📋', label: 'Quản lý mượn trả' },
                { id: 'reports', icon: '📊', label: 'Báo cáo & Thống kê' }
            ],
            reader: [
                { id: 'search', icon: '🔍', label: 'Tra cứu sách' },
                { id: 'mybooks', icon: '📚', label: 'Sách của tôi' },
                { id: 'profile', icon: '👤', label: 'Thông tin cá nhân' }
            ],
            accountant: [
                { id: 'dashboard', icon: '📊', label: 'Trang chủ' },
                { id: 'reports', icon: '📊', label: 'Báo cáo & Thống kê' }
            ]
        };
        
        const userMenus = menus[this.currentUser.role] || menus.reader;
        const sidebar = document.getElementById('sidebar');
        
        sidebar.innerHTML = userMenus.map(menu => `
            <div class="menu-item ${menu.id === this.currentPage ? 'active' : ''}" 
                onclick="app.navigate('${menu.id}')">
                <span class="menu-icon">${menu.icon}</span>
                <span>${menu.label}</span>
            </div>
        `).join('');
    },
    
    // ==================== NAVIGATION ====================
    navigate(page) {
        this.currentPage = page;
        this.renderMenu();
        
        const content = document.getElementById('content');
        
        switch(page) {
            case 'dashboard':
                content.innerHTML = UI.renderDashboard();
                break;
            case 'books':
            case 'search':
                content.innerHTML = UI.renderBookManagement();
                break;
            case 'readers':
                content.innerHTML = UI.renderReaderManagement();
                break;
            case 'borrowings':
                content.innerHTML = UI.renderBorrowingManagement();
                break;
            case 'mybooks':
                content.innerHTML = UI.renderMyBooks();
                break;
            case 'reports':
                content.innerHTML = UI.renderReports();
                break;
            case 'profile':
                content.innerHTML = this.renderProfile();
                break;
            default:
                content.innerHTML = UI.renderDashboard();
        }
    },
    
    // ==================== MODAL ====================
    showModal(content) {
        document.getElementById('modalContent').innerHTML = content;
        document.getElementById('modal').style.display = 'flex';
    },
    
    closeModal() {
        document.getElementById('modal').style.display = 'none';
    },
    
    // ==================== REGISTER ====================
    showRegisterModal() { /* Form đăng ký */ },
    registerUser(event) { /* Validate + Create account */ }
};

// Event listeners
document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') {
        app.closeModal();
    }
});

// Auto init
app.init();
```

**Tổng app.js: 400-600 dòng**

---

## QUY ĐỊNH BUSINESS LOGIC QUAN TRỌNG

### 1. Phân quyền
| Vai trò | Menu | Quyền |
|---------|------|-------|
| **Thủ thư** | Dashboard, Quản lý sách, Quản lý độc giả, Mượn trả, Báo cáo | Full quyền CRUD |
| **Kế toán** | Dashboard, Báo cáo | Chỉ xem |
| **Độc giả** | Tra cứu sách, Sách của tôi, Thông tin cá nhân | Xem + Đặt sách |

### 2. Giới hạn mượn sách
| Loại độc giả | Số ngày | Số sách tối đa |
|--------------|---------|----------------|
| Sinh viên | 30 | 10 |
| Giảng viên | 90 | 15 |
| Nhân viên | 60 | 15 |

### 3. Phí phạt
```javascript
PHÍ PHẠT = PHÍ TRỀ + PHÍ HƯ HỎNG

PHÍ TRỀ:
- Nếu returnDate <= dueDate → 0đ
- Nếu returnDate > dueDate → (số ngày) × 5,000đ

PHÍ HƯ HỎNG:
- GOOD/NEW → 0đ
- FAIR → 50% giá bìa
- POOR/LOST → 300% giá bìa

VÍ DỤ:
- Mượn: 20/10/2025
- Hạn: 19/11/2025  
- Trả: 21/11/2025 (muộn 2 ngày)
- Tình trạng: Hỏng nhẹ (FAIR)
- Giá: 200,000đ

PHÍ = (2 × 5,000) + (200,000 × 0.5)
    = 10,000 + 100,000
    = 110,000đ
```

### 4. Gia hạn sách
- **Điều kiện:**
  - Chưa gia hạn lần nào (renewalCount < 1)
  - Không có người đặt trước
  - Còn >= 2 ngày đến hạn
  - **KHÔNG quá hạn** (daysLeft >= 0)
- **Thời gian:** Gia hạn thêm 7 ngày

### 5. Đặt sách
**2 loại:**
1. **Đặt sách** (có sẵn): Đăng ký mượn, 48h lấy sách
2. **Đặt trước** (hết sách): Xếp hàng đợi, nhận email khi có sách

### 6. Validation quan trọng
- **ISBN**: Phải 10 hoặc 13 số
- **Email**: Format chuẩn, không trùng
- **Password**: >= 8 ký tự, có hoa, thường, số
- **Phone**: 10 số, bắt đầu 0
- **Duplicate check**: ISBN, Email, Copy ID, Reader ID

### 7. Session timeout
- **Độc giả**: 30 phút
- **Nhân viên**: 120 phút

---

## YÊU CẦU HIỂN THỊ

### 1. Số lượng sách
❌ **SAI**: "Có sẵn: 2/5", "Tổng bản: 5 | Có sẵn: 2"
✅ **ĐÚNG**: "Có sẵn: 2" (màu xanh nếu >0, đỏ nếu =0)

### 2. Dashboard
- ❌ Độc giả **KHÔNG** thấy dashboard
- ✅ Chỉ Thủ thư/Kế toán mới thấy thống kê

### 3. Chi tiết sách
- **Thủ thư**: Thấy bảng chi tiết bản sách (mã, vị trí, tình trạng, trạng thái)
- **Độc giả**: CHỈ thấy "Số sách có sẵn: X", KHÔNG thấy bảng chi tiết

### 4. Sách của tôi (Reader)
```
📊 Thông tin mượn sách
- Loại độc giả: 👨‍🎓 Sinh viên
- Đang mượn: 3 / 10 cuốn
- Còn có thể mượn: 7 cuốn ← FONT TO, MÀU XANH
- Thời gian mượn: 30 ngày
```

### 5. Báo cáo tồn kho
❌ **Không có cột "Tổng bản"**
✅ Chỉ có: Mã sách | Tên | Có sẵn | Đang mượn | Đã đặt | Hư hỏng

---

## CHECKLIST CODE QUALITY

### Bắt buộc phải có:
- ✅ MVC pattern rõ ràng (Data - Utils - UI - App)
- ✅ Code sạch, có comments
- ✅ Validation đầy đủ
- ✅ Error handling
- ✅ Responsive design
- ✅ localStorage persistence
- ✅ Session management
- ✅ Activity logging (librarian/accountant)
- ✅ Email simulation (console + notifications table)
- ✅ Export Excel (CSV format)

### Không được:
- ❌ Dùng framework/library
- ❌ Hard-code values
- ❌ Duplicate code
- ❌ Global variables (ngoài DB, Utils, UI, app)
- ❌ Inline styles (dùng CSS classes)
- ❌ Alert() native (dùng custom Utils.showAlert)

---

## FLOW KIỂM TRA

### 1. Độc giả mượn sách
1. Login: `reader@ptit.edu.vn` / `Reader123`
2. Vào "Tra cứu sách" → Chọn sách Java
3. Thấy "Số sách có sẵn: 2" (màu xanh)
4. Nút "Đặt sách" (vì còn sẵn)
5. Vào "Sách của tôi"
6. Thấy "Còn có thể mượn: X cuốn" (font lớn, màu xanh)

### 2. Độc giả đặt trước
1. Tìm sách "Oracle" hoặc "Design Patterns"
2. Thấy "Số sách có sẵn: 0" (màu đỏ)
3. Nút "Đặt trước" (vì hết sách)
4. Xếp hàng đợi

### 3. Thủ thư trả sách
1. Login: `librarian@ptit.edu.vn` / `Librarian123`
2. Vào "Quản lý mượn trả"
3. Chọn BOR002 (quá hạn 2 ngày) → Trả sách
4. Chọn tình trạng: GOOD
5. Tính phí tự động: 10,000đ (2 ngày × 5,000)
6. Xác nhận → Tạo FINE002

### 4. Gia hạn sách
1. Chọn phiếu mượn còn >= 2 ngày
2. Click "Gia hạn"
3. Kiểm tra: chưa gia hạn, không quá hạn, không có người đặt
4. Gia hạn +7 ngày

### 5. Báo cáo
1. Login kế toán: `accountant@ptit.edu.vn` / `Accountant123`
2. Vào "Báo cáo & Thống kê"
3. Xem Dashboard: Thống kê đầy đủ
4. Xem Báo cáo tồn kho: KHÔNG có cột "Tổng bản"
5. Export Excel → Download CSV

---

## KẾT QUẢ MONG ĐỢI

Sau khi hoàn thành, phải có:
- ✅ **6 files** với đúng số dòng code
- ✅ **4000-10000 dòng** tổng cộng
- ✅ **Chạy hoàn hảo** trên trình duyệt
- ✅ **Data đồng nhất** 100%
- ✅ **Business logic chính xác**
- ✅ **UI/UX đẹp**, responsive
- ✅ **Không có lỗi** trong Console
- ✅ **localStorage** hoạt động tốt

---

## LƯU Ý CUỐI CÙNG

1. **Code phải chạy ngay** khi mở `index.html`
2. **Không cần build/compile**
3. **Data mẫu phải đầy đủ** để test tất cả tính năng
4. **Comments tiếng Việt** cho dễ hiểu
5. **Tuân thủ 100%** các quy định business logic
6. **Test kỹ** tất cả edge cases

---

**BẮT ĐẦU TẠO DỰ ÁN NÀO! 🚀**
