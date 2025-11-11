// ========================================
// DATA STORE - Mock data with localStorage persistence
// ========================================

const LibraryData = (function() {
    'use strict';

    const STORAGE_KEY = 'library_data';
    const DATA_VERSION = '2.0.0'; // MAJOR UPDATE: Sửa tất cả lỗi đồng bộ dữ liệu
    const FINE_PER_DAY = 5000; // VND
    const RESERVATION_HOURS = 48;
    const LOST_BOOK_PROCESSING_FEE = 50000; // VND

    // Reader type configurations
    const READER_TYPES = {
        student: { label: 'Sinh viên', loanDays: 30, maxBooks: 10 },
        teacher: { label: 'Giảng viên', loanDays: 90, maxBooks: 15 },
        staff: { label: 'Nhân viên', loanDays: 60, maxBooks: 15 }
    };

    // Book status types - CHỈ cho đầu sách, KHÔNG cho lượt mượn
    const BOOK_STATUSES = {
        AVAILABLE: 'available',     // Còn sách
        UNAVAILABLE: 'unavailable', // Hết sách
        RESERVED: 'reserved',       // Đang được đặt trước
        DAMAGED: 'damaged',         // Hỏng
        LOST: 'lost',              // Mất
        MAINTENANCE: 'maintenance', // Bảo trì
        RETIRED: 'retired'         // Thanh lý
    };

    // Default mock data
    const defaultData = {
        users: [
            { id: 1, name: 'Thủ thư chính', email: 'librarian@lib.com', password: 'Admin@123', role: 'librarian', twoFactorEnabled: true },
            { id: 2, name: 'Kế toán', email: 'accountant@lib.com', password: 'Acc@123456', role: 'accountant', twoFactorEnabled: true },
            { id: 3, name: 'Nguyễn Văn A', email: 'reader1@example.com', password: 'Reader@123', role: 'reader', readerId: 'SV001', readerType: 'student', phone: '0901234567', registeredDate: '2024-01-15', status: 'active', emailVerified: true },
            { id: 4, name: 'Trần Thị B', email: 'reader2@example.com', password: 'Reader@123', role: 'reader', readerId: 'NV001', readerType: 'staff', phone: '0902234567', registeredDate: '2024-02-20', status: 'active', emailVerified: true },
            { id: 5, name: 'Lê Văn C', email: 'reader3@example.com', password: 'Reader@123', role: 'reader', readerId: 'GV001', readerType: 'teacher', phone: '0903234567', registeredDate: '2024-03-10', status: 'active', emailVerified: true },
            { id: 6, name: 'Phạm Thị D', email: 'reader4@example.com', password: 'Reader@123', role: 'reader', readerId: 'SV002', readerType: 'student', phone: '0904234567', registeredDate: '2024-05-01', status: 'locked', emailVerified: true },
            { id: 7, name: 'Hoàng Văn E', email: 'reader5@example.com', password: 'Reader@123', role: 'reader', readerId: 'SV003', readerType: 'student', phone: '0905234567', registeredDate: '2024-06-15', status: 'active', emailVerified: true }
        ],
        books: [
            { id: 1, bookCode: 'CNTT-TECH-001', title: 'Lập trình Python cơ bản', author: 'Nguyễn Văn X', isbn: '978-0-001-001', genre: 'Công nghệ', department: 'CNTT', year: 2023, publisher: 'NXB Thống Kê', language: 'Tiếng Việt', quantity: 5, price: 150000, location: 'A1-01', importDate: '2024-01-10', description: 'Sách học Python từ cơ bản đến nâng cao', cover: '📘', status: 'available' },
            { id: 2, bookCode: 'VH-NOVEL-001', title: 'Harry Potter và Hòn đá Phù thủy', author: 'J.K. Rowling', isbn: '978-0-001-002', genre: 'Tiểu thuyết', department: 'Văn học', year: 2020, publisher: 'NXB Trẻ', language: 'Tiếng Việt', quantity: 1, price: 200000, location: 'B2-15', importDate: '2024-01-15', description: 'Phần đầu tiên của series Harry Potter', cover: '📗', status: 'available' },
            { id: 3, bookCode: 'VH-NOVEL-002', title: 'Nhà giả kim', author: 'Paulo Coelho', isbn: '978-0-001-003', genre: 'Tiểu thuyết', department: 'Văn học', year: 2019, publisher: 'NXB Hội Nhà Văn', language: 'Tiếng Việt', quantity: 0, price: 120000, location: 'B2-16', importDate: '2024-02-01', description: 'Câu chuyện về hành trình tìm kiếm ước mơ', cover: '📕', status: 'unavailable' },
            { id: 4, bookCode: 'KNS-SKILL-001', title: 'Đắc nhân tâm', author: 'Dale Carnegie', isbn: '978-0-001-004', genre: 'Kỹ năng sống', department: 'Kỹ năng sống', year: 2021, publisher: 'NXB Tổng Hợp', language: 'Tiếng Việt', quantity: 8, price: 90000, location: 'C3-05', importDate: '2024-02-10', description: 'Nghệ thuật giao tiếp và ứng xử', cover: '📙', status: 'available' },
            { id: 5, bookCode: 'LS-HIST-001', title: 'Sapiens: Lược sử loài người', author: 'Yuval Noah Harari', isbn: '978-0-001-005', genre: 'Lịch sử', department: 'Lịch sử', year: 2022, publisher: 'NXB Tri Thức', language: 'Tiếng Việt', quantity: 4, price: 180000, location: 'D1-20', importDate: '2024-03-01', description: 'Lịch sử tiến hóa của loài người', cover: '📔', status: 'available' },
            { id: 6, bookCode: 'KNS-SKILL-002', title: 'Tôi tài giỏi, bạn cũng thế', author: 'Adam Khoo', isbn: '978-0-001-006', genre: 'Kỹ năng sống', department: 'Kỹ năng sống', year: 2020, publisher: 'NXB Trẻ', language: 'Tiếng Việt', quantity: 6, price: 110000, location: 'C3-06', importDate: '2024-03-15', description: 'Phát triển bản thân và kỹ năng học tập', cover: '📓', status: 'available' },
            { id: 7, bookCode: 'CNTT-TECH-002', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0-001-007', genre: 'Công nghệ', department: 'CNTT', year: 2021, publisher: 'NXB Thông Tin', language: 'Tiếng Anh', quantity: 1, price: 250000, location: 'A1-02', importDate: '2024-04-01', description: 'Nghệ thuật viết code sạch', cover: '📘', status: 'available' },
            { id: 8, bookCode: 'VH-NOVEL-003', title: 'Mắt biếc', author: 'Nguyễn Nhật Ánh', isbn: '978-0-001-008', genre: 'Tiểu thuyết', department: 'Văn học', year: 2018, publisher: 'NXB Trẻ', language: 'Tiếng Việt', quantity: 3, price: 85000, location: 'B2-17', importDate: '2024-04-10', description: 'Câu chuyện tình yêu tuổi học trò', cover: '📗', status: 'available' },
            { id: 9, bookCode: 'TL-PSYCH-001', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '978-0-001-009', genre: 'Tâm lý học', department: 'Tâm lý', year: 2020, publisher: 'NXB Tri Thức', language: 'Tiếng Anh', quantity: 2, price: 220000, location: 'E2-10', importDate: '2024-05-01', description: 'Về cách thức tư duy của con người', cover: '📕', status: 'available' },
            { id: 10, bookCode: 'KD-BIZ-001', title: 'The Lean Startup', author: 'Eric Ries', isbn: '978-0-001-010', genre: 'Kinh doanh', department: 'Kinh doanh', year: 2022, publisher: 'NXB Lao Động', language: 'Tiếng Việt', quantity: 4, price: 160000, location: 'F1-05', importDate: '2024-05-15', description: 'Phương pháp khởi nghiệp tinh gọn', cover: '📙', status: 'available' },
            { id: 11, bookCode: 'CNTT-TECH-003', title: 'Design Patterns', author: 'Gang of Four', isbn: '978-0-001-011', genre: 'Công nghệ', department: 'CNTT', year: 2019, publisher: 'NXB Thông Tin', language: 'Tiếng Anh', quantity: 2, price: 280000, location: 'A1-03', importDate: '2024-06-01', description: 'Các mẫu thiết kế phần mềm', cover: '📔', status: 'available' },
            { id: 12, bookCode: 'KNS-SKILL-003', title: 'Tuổi trẻ đáng giá bao nhiêu', author: 'Rosie Nguyễn', isbn: '978-0-001-012', genre: 'Kỹ năng sống', department: 'Kỹ năng sống', year: 2021, publisher: 'NXB Hội Nhà Văn', language: 'Tiếng Việt', quantity: 7, price: 95000, location: 'C3-07', importDate: '2024-06-10', description: 'Về giá trị của tuổi trẻ', cover: '📓', status: 'available' },
            { id: 13, bookCode: 'KNS-SKILL-004', title: 'Cà phê cùng Tony', author: 'Tony Buổi Sáng', isbn: '978-0-001-013', genre: 'Kỹ năng sống', department: 'Kỹ năng sống', year: 2020, publisher: 'NXB Trẻ', language: 'Tiếng Việt', quantity: 5, price: 88000, location: 'C3-08', importDate: '2024-07-01', description: 'Những bài học cuộc sống', cover: '📘', status: 'available' },
            { id: 14, bookCode: 'VH-NOVEL-004', title: '1984', author: 'George Orwell', isbn: '978-0-001-014', genre: 'Tiểu thuyết', department: 'Văn học', year: 2019, publisher: 'NXB Văn Học', language: 'Tiếng Việt', quantity: 3, price: 135000, location: 'B2-18', importDate: '2024-07-15', description: 'Tiểu thuyết phản địa đàng nổi tiếng', cover: '📗', status: 'available' },
            { id: 15, bookCode: 'VH-NOVEL-005', title: 'Đường hầm mùa hạ', author: 'Nguyễn Nhật Ánh', isbn: '978-0-001-015', genre: 'Tiểu thuyết', department: 'Văn học', year: 2018, publisher: 'NXB Trẻ', language: 'Tiếng Việt', quantity: 4, price: 92000, location: 'B2-19', importDate: '2024-08-01', description: 'Câu chuyện về tình bạn', cover: '📕', status: 'available' }
        ],
        loans: [
            { id: 1, readerId: 'SV001', bookId: 2, borrowDate: '2025-10-01', dueDate: '2025-10-31', returnDate: null, status: 'borrowed', renewCount: 0, renewalApproved: true, physicalConditionBorrow: 'Tốt' },
            { id: 2, readerId: 'GV001', bookId: 4, borrowDate: '2025-09-05', dueDate: '2025-12-04', returnDate: '2025-10-18', status: 'returned', renewCount: 0, renewalApproved: true, physicalConditionBorrow: 'Tốt', physicalConditionReturn: 'Tốt' },
            { id: 3, readerId: 'SV001', bookId: 7, borrowDate: '2025-09-20', dueDate: '2025-10-20', returnDate: null, status: 'overdue', renewCount: 0, renewalApproved: true, physicalConditionBorrow: 'Tốt' },
            { id: 4, readerId: 'NV001', bookId: 3, borrowDate: '2025-10-10', dueDate: '2025-12-09', returnDate: null, status: 'borrowed', renewCount: 1, renewalApproved: true, physicalConditionBorrow: 'Tốt' },
            { id: 5, readerId: 'GV001', bookId: 8, borrowDate: '2025-10-12', dueDate: '2026-01-10', returnDate: null, status: 'borrowed', renewCount: 0, renewalApproved: true, physicalConditionBorrow: 'Tốt' },
            { id: 6, readerId: 'SV002', bookId: 5, borrowDate: '2025-09-15', dueDate: '2025-10-15', returnDate: '2025-10-20', status: 'returned', renewCount: 0, renewalApproved: true, physicalConditionBorrow: 'Tốt', physicalConditionReturn: 'Tốt' }
        ],
        fines: [
            { id: 1, readerId: 'SV001', bookId: 7, loanId: 3, type: 'overdue', overdueDays: 22, amount: 110000, status: 'unpaid', note: 'Quá hạn 22 ngày (từ 20/10/2025)', createdDate: '2025-11-11' },
            { id: 2, readerId: 'SV002', bookId: 5, loanId: 6, type: 'overdue', overdueDays: 5, amount: 25000, status: 'paid', note: 'Trả muộn 5 ngày', createdDate: '2025-10-20', paidDate: '2025-10-25' },
            { id: 3, readerId: 'GV001', bookId: 4, loanId: 2, type: 'overdue', overdueDays: 3, amount: 15000, status: 'paid', note: 'Đã thanh toán', createdDate: '2025-10-12', paidDate: '2025-10-15' }
        ],
        reservations: [
            { id: 1, readerId: 'SV003', bookId: 2, reserveDate: '2025-11-10T10:00:00', expiryDate: '2025-11-12T10:00:00', status: 'active', notified: true },
            { id: 2, readerId: 'NV001', bookId: 9, reserveDate: '2025-11-08T14:30:00', expiryDate: '2025-11-10T14:30:00', status: 'expired', notified: true }
        ],
        notifications: [
            { id: 1, userId: 7, type: 'reservation_ready', title: 'Sách đã sẵn sàng', message: 'Sách "Harry Potter và Hòn đá Phù thủy" đã sẵn sàng để bạn đến lấy. Vui lòng đến trước 12/11/2025 10:00.', date: '2025-11-10T10:05:00', read: false },
            { id: 2, userId: 3, type: 'due_reminder', title: 'Nhắc nhở trả sách', message: 'Bạn còn 2 ngày cho đến khi hết hạn mượn sách "Harry Potter và Hòn đá Phù thủy". Vui lòng trả đúng hạn để tránh phí phạt.', date: '2025-10-29T09:00:00', read: false },
            { id: 3, userId: 3, type: 'overdue', title: 'Quá hạn trả sách', message: 'Sách "Clean Code" đã quá hạn trả từ 20/10/2025. Phí phạt hiện tại: 110,000 VND. Vui lòng trả sách sớm nhất.', date: '2025-10-21T08:00:00', read: false },
            { id: 4, userId: 4, type: 'reservation_confirmed', title: 'Xác nhận đặt sách', message: 'Bạn đã đặt trước thành công sách "Thinking, Fast and Slow". Chúng tôi sẽ thông báo khi sách sẵn sàng.', date: '2025-11-08T14:32:00', read: true },
            { id: 5, userId: 3, type: 'email_verification', title: 'Xác thực email thành công', message: 'Tài khoản của bạn đã được xác thực. Bạn có thể bắt đầu sử dụng thư viện.', date: '2024-01-15T10:00:00', read: true }
        ],
        activityLogs: [],
        systemConfig: {
            finePerDay: 5000,
            lostBookProcessingFee: 50000,
            damagedBookFinePercent: { minor: 50, major: 100 },
            reservationHours: 48,
            dueReminderDays: 3,
            sessionTimeout: { librarian: 120, accountant: 120, reader: 30 }
        }
    };

    let data = null;
    let currentUser = null;

    // Initialize data
    function init() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const parsedData = JSON.parse(stored);
                // Kiểm tra version - nếu khác thì reset data
                if (parsedData.version !== DATA_VERSION) {
                    console.warn('⚠️ Phát hiện data cũ (version không khớp) - Tự động reset về mặc định');
                    data = JSON.parse(JSON.stringify(defaultData));
                    data.version = DATA_VERSION;
                } else {
                    data = parsedData;
                }
            } catch (e) {
                console.error('❌ Lỗi parse localStorage - Reset về mặc định');
                data = JSON.parse(JSON.stringify(defaultData));
                data.version = DATA_VERSION;
            }
        } else {
            data = JSON.parse(JSON.stringify(defaultData));
            data.version = DATA_VERSION;
        }
        updateLoanStatuses(); // Update overdue status
        save();
    }

    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function reset() {
        data = JSON.parse(JSON.stringify(defaultData));
        data.version = DATA_VERSION;
        save();
    }

    // Update loan statuses based on current date
    function updateLoanStatuses() {
        const now = new Date();
        data.loans.forEach(loan => {
            if (loan.status === 'borrowed' && new Date(loan.dueDate) < now) {
                loan.status = 'overdue';
            }
        });
        // Update reservation statuses
        data.reservations.forEach(res => {
            if (res.status === 'active' && new Date(res.expiryDate) < now) {
                res.status = 'expired';
            }
        });
    }

    // ========================================
    // AUTH
    // ========================================
    function validatePassword(password) {
        // Tối thiểu 8 ký tự, chữ hoa, chữ thường, số
        if (password.length < 8) return { valid: false, message: 'Mật khẩu phải có ít nhất 8 ký tự' };
        if (!/[A-Z]/.test(password)) return { valid: false, message: 'Mật khẩu phải có ít nhất 1 chữ hoa' };
        if (!/[a-z]/.test(password)) return { valid: false, message: 'Mật khẩu phải có ít nhất 1 chữ thường' };
        if (!/[0-9]/.test(password)) return { valid: false, message: 'Mật khẩu phải có ít nhất 1 số' };
        return { valid: true };
    }

    function login(email, password) {
        // Tất cả đều đăng nhập bằng EMAIL
        const user = data.users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Kiểm tra tài khoản bị khóa
            if (user.role === 'reader' && user.status === 'locked') {
                return { success: false, message: 'Tài khoản đã bị khóa. Vui lòng liên hệ thủ thư.' };
            }
            
            // Log activity
            logActivity(user.id, 'login', `Đăng nhập thành công từ ${user.role}`);
            currentUser = user;
            return { success: true, user, requires2FA: user.twoFactorEnabled };
        }
        return { success: false, message: 'Email hoặc mật khẩu không đúng' };
    }

    function register(userData) {
        // Validate password
        const passwordCheck = validatePassword(userData.password);
        if (!passwordCheck.valid) {
            return { success: false, message: passwordCheck.message };
        }

        if (data.users.find(u => u.email === userData.email)) {
            return { success: false, message: 'Email đã tồn tại' };
        }
        
        const newId = Math.max(...data.users.map(u => u.id)) + 1;
        
        // Generate readerId based on type (default student)
        const readerType = userData.readerType || 'student';
        const prefix = readerType === 'student' ? 'SV' : readerType === 'teacher' ? 'GV' : 'NV';
        const existingIds = data.users
            .filter(u => u.readerId && u.readerId.startsWith(prefix))
            .map(u => parseInt(u.readerId.substring(2)))
            .filter(n => !isNaN(n));
        const nextNumber = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;
        const readerId = prefix + String(nextNumber).padStart(3, '0');
        
        const user = {
            id: newId,
            name: userData.name,
            email: userData.email,
            password: userData.password,
            phone: userData.phone || '',
            role: 'reader',
            readerId: readerId,
            readerType: readerType,
            registeredDate: new Date().toISOString().split('T')[0],
            status: 'active',
            emailVerified: false, // Cần xác thực email
            twoFactorEnabled: false
        };
        
        data.users.push(user);
        save();
        
        // Create notification for email verification
        sendNotification(user.id, 'email_verification', 
            'Xác thực email', 
            'Vui lòng kiểm tra email để xác thực tài khoản của bạn.'
        );
        
        return { success: true, user, message: 'Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.' };
    }

    function logout() {
        currentUser = null;
    }

    function getCurrentUser() {
        return currentUser;
    }
    
    // ========================================
    // UC 0.2: Khôi phục mật khẩu
    // ========================================
    function requestPasswordReset(email) {
        const user = data.users.find(u => u.email === email);
        if (!user) {
            return { success: false, message: 'Email không tồn tại trong hệ thống' };
        }
        
        // Mock: Tạo token (trong thực tế sẽ là random string)
        const token = 'reset_' + Date.now() + '_' + user.id;
        const expiryTime = new Date();
        expiryTime.setHours(expiryTime.getHours() + 1); // Token hết hạn sau 1 giờ
        
        // Lưu token vào user
        user.resetPasswordToken = token;
        user.resetPasswordExpiry = expiryTime.toISOString();
        save();
        
        // Mock: "Gửi email" (thực tế sẽ gọi email service)
        console.log(`[MOCK EMAIL] Gửi đến ${email}: Link reset mật khẩu: http://localhost/reset-password?token=${token}`);
        
        logActivity(user.id, 'request_password_reset', `Yêu cầu đặt lại mật khẩu`);
        
        return { 
            success: true, 
            message: 'Email khôi phục mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư.',
            token // Chỉ để test, production không trả về
        };
    }
    
    function validateResetToken(token) {
        const user = data.users.find(u => u.resetPasswordToken === token);
        if (!user) {
            return { valid: false, message: 'Liên kết không hợp lệ' };
        }
        
        const now = new Date();
        const expiry = new Date(user.resetPasswordExpiry);
        
        if (now > expiry) {
            return { valid: false, message: 'Liên kết đã hết hạn. Vui lòng yêu cầu lại.' };
        }
        
        return { valid: true, user };
    }
    
    function resetPassword(token, newPassword) {
        const validation = validateResetToken(token);
        if (!validation.valid) {
            return { success: false, message: validation.message };
        }
        
        // Validate password strength
        const passwordCheck = validatePassword(newPassword);
        if (!passwordCheck.valid) {
            return { success: false, message: passwordCheck.message };
        }
        
        const user = validation.user;
        user.password = newPassword;
        user.resetPasswordToken = null;
        user.resetPasswordExpiry = null;
        save();
        
        logActivity(user.id, 'password_reset', 'Đặt lại mật khẩu thành công');
        
        return { success: true, message: 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập với mật khẩu mới.' };
    }

    // ========================================
    // BOOKS
    // ========================================
    // Theo UC 1.1: Không tự sinh mã sách, Thủ thư tự nhập hoặc để trống

    function getBooks(filter = {}) {
        updateLoanStatuses(); // Cập nhật trạng thái mới nhất
        let books = [...data.books];
        
        if (filter.search) {
            const s = filter.search.toLowerCase();
            books = books.filter(b => 
                b.title.toLowerCase().includes(s) ||
                b.author.toLowerCase().includes(s) ||
                b.isbn.includes(s) ||
                (b.bookCode && b.bookCode.toLowerCase().includes(s))
            );
        }
        
        if (filter.genre) {
            books = books.filter(b => b.genre === filter.genre);
        }
        
        if (filter.status) {
            books = books.filter(b => {
                if (filter.status === 'available') {
                    return b.status === 'available' && b.quantity > 0;
                } else if (filter.status === 'unavailable') {
                    return b.quantity === 0 || (b.status !== 'available' && b.status !== 'reserved');
                } else {
                    return b.status === filter.status;
                }
            });
        }
        
        return books.map(b => ({
            ...b,
            status: b.status || (b.quantity > 0 ? 'available' : 'unavailable')
        }));
    }

    function getBook(id) {
        updateLoanStatuses(); // Cập nhật trạng thái mới nhất
        const book = data.books.find(b => b.id === id);
        if (book) {
            return {
                ...book,
                status: book.status || (book.quantity > 0 ? 'available' : 'unavailable')
            };
        }
        return null;
    }

    function addBook(bookData) {
        // UC 1.1: ID tự tăng, bookCode do Thủ thư nhập (có thể để trống)
        const newId = Math.max(...data.books.map(b => b.id)) + 1;
        
        // Kiểm tra ISBN trùng (nếu có nhập)
        if (bookData.isbn && data.books.find(b => b.isbn === bookData.isbn)) {
            return { success: false, message: 'ISBN đã tồn tại trong hệ thống' };
        }
        
        const book = {
            id: newId,
            bookCode: bookData.bookCode || `BOOK-${newId}`, // Thủ thư tự nhập hoặc dùng ID
            title: bookData.title,
            author: bookData.author,
            isbn: bookData.isbn || '',
            genre: bookData.genre,
            department: bookData.department || bookData.genre,
            year: bookData.year || new Date().getFullYear(),
            publisher: bookData.publisher || '',
            language: bookData.language || 'Tiếng Việt',
            quantity: parseInt(bookData.quantity) || 1,
            price: parseInt(bookData.price) || 0,
            location: bookData.location || '', // Vị trí trên kệ (Call Number) do Thủ thư nhập
            importDate: new Date().toISOString().split('T')[0],
            description: bookData.description || '',
            cover: bookData.cover || '📚',
            status: 'available'
        };
        
        data.books.push(book);
        save();
        logActivity(currentUser?.id, 'add_book', `Thêm sách: ${book.title} (ID: ${book.id})`);
        return { success: true, book };
    }

    function updateBook(id, bookData) {
        const index = data.books.findIndex(b => b.id === id);
        if (index !== -1) {
            const oldBook = {...data.books[index]};
            
            // Convert số lượng và giá sang number nếu là string
            if (bookData.quantity !== undefined) {
                bookData.quantity = parseInt(bookData.quantity) || 0;
            }
            if (bookData.price !== undefined) {
                bookData.price = parseInt(bookData.price) || 0;
            }
            if (bookData.year !== undefined) {
                bookData.year = parseInt(bookData.year);
            }
            
            data.books[index] = { ...data.books[index], ...bookData };
            
            // Tự động cập nhật status dựa CHUNG vào quantity (multi-copy model)
            // Chỉ áp dụng nếu không phải trạng thái đặc biệt (damaged/lost/maintenance)
            if (data.books[index].status !== 'damaged' && 
                data.books[index].status !== 'lost' && 
                data.books[index].status !== 'maintenance' &&
                data.books[index].status !== 'retired') {
                
                if (data.books[index].quantity === 0) {
                    data.books[index].status = 'unavailable';
                } else if (data.books[index].quantity > 0) {
                    data.books[index].status = 'available';
                }
            }
            
            save();
            logActivity(currentUser?.id, 'update_book', `Cập nhật sách: ${oldBook.title} -> ${bookData.title || oldBook.title}`);
            return { success: true, book: data.books[index] };
        }
        return { success: false, message: 'Không tìm thấy sách' };
    }
    
    function hasActiveLoans(bookId) {
        return data.loans.some(l => l.bookId === bookId && (l.status === 'borrowed' || l.status === 'overdue'));
    }

    function deleteBook(id) {
        const hasActiveLoans = data.loans.some(l => l.bookId === id && (l.status === 'borrowed' || l.status === 'overdue'));
        if (hasActiveLoans) {
            return { success: false, message: 'Không thể xóa sách đang được mượn' };
        }
        const index = data.books.findIndex(b => b.id === id);
        if (index !== -1) {
            const book = data.books[index];
            data.books.splice(index, 1);
            save();
            logActivity(currentUser?.id, 'delete_book', `Xóa sách: ${book.title} (${book.bookCode})`);
            return { success: true };
        }
        return { success: false, message: 'Không tìm thấy sách' };
    }

    function getGenres() {
        return [...new Set(data.books.map(b => b.genre))];
    }

    function getDepartments() {
        return [...new Set(data.books.map(b => b.department))];
    }

    // ========================================
    // READERS
    // ========================================
    function getReaders() {
        return data.users.filter(u => u.role === 'reader').map(r => {
            const activeLoans = data.loans.filter(l => l.readerId === r.readerId && (l.status === 'borrowed' || l.status === 'overdue')).length;
            const readerConfig = READER_TYPES[r.readerType] || READER_TYPES.student;
            
            return {
                ...r,
                loanCount: activeLoans,
                maxBooks: readerConfig.maxBooks,
                fineCount: data.fines.filter(f => f.readerId === r.readerId && f.status === 'unpaid').length,
                readerTypeLabel: readerConfig.label
            };
        });
    }

    function getReader(readerId) {
        const reader = data.users.find(u => u.readerId === readerId);
        if (!reader) return null;
        
        const loans = data.loans.filter(l => l.readerId === readerId).map(l => ({
            ...l,
            book: data.books.find(b => b.id === l.bookId)
        }));
        
        const fines = data.fines.filter(f => f.readerId === readerId).map(f => ({
            ...f,
            book: data.books.find(b => b.id === f.bookId)
        }));
        
        const readerConfig = READER_TYPES[reader.readerType] || READER_TYPES.student;
        
        return { 
            ...reader, 
            loans, 
            fines,
            maxBooks: readerConfig.maxBooks,
            loanDays: readerConfig.loanDays,
            readerTypeLabel: readerConfig.label
        };
    }

    function updateReaderProfile(readerId, updates) {
        const reader = data.users.find(u => u.readerId === readerId);
        if (!reader) return { success: false, message: 'Không tìm thấy độc giả' };
        
        // Only allow updating certain fields
        const allowedFields = ['name', 'phone', 'email'];
        allowedFields.forEach(field => {
            if (updates[field] !== undefined) {
                reader[field] = updates[field];
            }
        });
        
        save();
        logActivity(reader.id, 'update_profile', 'Cập nhật thông tin cá nhân');
        return { success: true, reader };
    }

    function toggleReaderStatus(readerId) {
        const reader = data.users.find(u => u.readerId === readerId);
        if (reader) {
            reader.status = reader.status === 'active' ? 'locked' : 'active';
            save();
            logActivity(currentUser?.id, 'toggle_reader_status', `${reader.status === 'locked' ? 'Khóa' : 'Mở khóa'} độc giả: ${reader.name}`);
            return { success: true, reader };
        }
        return { success: false, message: 'Không tìm thấy độc giả' };
    }

    // ========================================
    // LOANS
    // ========================================
    function borrowBook(readerId, isbn) {
        updateLoanStatuses(); // Cập nhật trạng thái trước khi mượn
        
        const reader = data.users.find(u => u.readerId === readerId);
        if (!reader) {
            return { success: false, message: 'Không tìm thấy độc giả' };
        }
        if (reader.status === 'locked') {
            return { success: false, message: 'Tài khoản độc giả đã bị khóa' };
        }
        
        const book = data.books.find(b => b.isbn === isbn);
        if (!book) {
            return { success: false, message: 'Không tìm thấy sách' };
        }
        
        // KIỂM TRA STATUS TRƯỚC (ngăn mượn sách Hỏng/Mất/Bảo trì)
        if (book.status !== 'available') {
            const statusMessages = {
                'unavailable': 'Sách đã hết',
                'damaged': 'Sách đang hỏng, không thể mượn',
                'lost': 'Sách đã mất, không thể mượn',
                'maintenance': 'Sách đang bảo trì, không thể mượn',
                'retired': 'Sách đã thanh lý, không thể mượn'
            };
            return { success: false, message: statusMessages[book.status] || 'Sách hiện không có sẵn' };
        }
        
        if (book.quantity <= 0) {
            return { success: false, message: 'Sách đã hết' };
        }
        
        // Check unpaid fines
        const unpaidFines = data.fines.filter(f => f.readerId === readerId && f.status === 'unpaid');
        if (unpaidFines.length > 0) {
            return { success: false, message: 'Độc giả còn nợ phí phạt chưa thanh toán' };
        }
        
        // Check book limit based on reader type
        const readerConfig = READER_TYPES[reader.readerType] || READER_TYPES.student;
        const activeLoans = data.loans.filter(l => 
            l.readerId === readerId && 
            (l.status === 'borrowed' || l.status === 'overdue')
        ).length;
        
        if (activeLoans >= readerConfig.maxBooks) {
            return { success: false, message: `Đã đạt giới hạn mượn sách (${readerConfig.maxBooks} cuốn cho ${readerConfig.label})` };
        }
        
        // Check if book is reserved by someone else
        const activeReservation = data.reservations.find(r => 
            r.bookId === book.id && 
            r.status === 'active' && 
            r.readerId !== readerId
        );
        if (activeReservation) {
            return { success: false, message: 'Sách đã được đặt trước bởi độc giả khác' };
        }
        
        const newId = data.loans.length > 0 ? Math.max(...data.loans.map(l => l.id)) + 1 : 1;
        const borrowDate = new Date();
        const dueDate = new Date(borrowDate);
        dueDate.setDate(dueDate.getDate() + readerConfig.loanDays);
        
        const loan = {
            id: newId,
            readerId,
            bookId: book.id,
            borrowDate: borrowDate.toISOString().split('T')[0],
            dueDate: dueDate.toISOString().split('T')[0],
            returnDate: null,
            status: 'borrowed',
            renewCount: 0,
            renewalApproved: true,
            physicalConditionBorrow: 'Tốt', // UC 3.1: Tình trạng vật lý khi cho mượn (Mới, Tốt, Hỏng nhẹ)
            physicalConditionReturn: null   // UC 3.2: Tình trạng vật lý khi trả
        };
        
        data.loans.push(loan);
        book.quantity--;
        
        // Cập nhật status nếu hết sách
        if (book.quantity === 0) {
            book.status = 'unavailable';
        }
        
        // Dọn dẹp reservation của chính người này (nếu có)
        const myReservation = data.reservations.find(r => 
            r.bookId === book.id && 
            r.readerId === readerId && 
            r.status === 'active'
        );
        if (myReservation) {
            myReservation.status = 'fulfilled'; // Đã hoàn thành
        }
        
        save();
        
        logActivity(currentUser?.id, 'borrow_book', `${reader.name} mượn sách: ${book.title}`);
        
        // Send due reminder notification (3 days before)
        scheduleDueReminder(reader.id, book.title, dueDate);
        
        return { 
            success: true, 
            loan,
            dueDate: dueDate.toISOString().split('T')[0],
            currentLoans: activeLoans + 1,
            maxBooks: readerConfig.maxBooks
        };
    }

    function returnBook(isbn, physicalCondition = 'Tốt') {
        updateLoanStatuses(); // Cập nhật trạng thái trước khi trả
        
        // UC 3.2: Thủ thư kiểm tra tình trạng vật lý khi trả so với lúc mượn
        const book = data.books.find(b => b.isbn === isbn);
        if (!book) {
            return { success: false, message: 'Không tìm thấy sách' };
        }
        
        const loan = data.loans.find(l => 
            l.bookId === book.id && 
            (l.status === 'borrowed' || l.status === 'overdue')
        );
        
        if (!loan) {
            return { success: false, message: 'Không tìm thấy giao dịch mượn cho sách này' };
        }
        
        const returnDate = new Date();
        const dueDate = new Date(loan.dueDate);
        let fine = null;
        
        // Luồng B: Trả muộn
        if (returnDate > dueDate) {
            const overdueDays = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
            const amount = overdueDays * FINE_PER_DAY;
            
            const newFineId = data.fines.length > 0 ? Math.max(...data.fines.map(f => f.id)) + 1 : 1;
            fine = {
                id: newFineId,
                readerId: loan.readerId,
                bookId: book.id,
                loanId: loan.id,
                type: 'overdue',
                overdueDays,
                amount,
                status: 'unpaid',
                note: `Quá hạn ${overdueDays} ngày`,
                createdDate: returnDate.toISOString().split('T')[0]
            };
            data.fines.push(fine);
        }
        
        // Luồng C: Kiểm tra tình trạng sách hỏng/mất
        loan.physicalConditionReturn = physicalCondition;
        
        if (physicalCondition === 'Hỏng' || physicalCondition === 'Mất') {
            const damageFineId = data.fines.length > 0 ? Math.max(...data.fines.map(f => f.id)) + 1 : 1;
            const damageAmount = physicalCondition === 'Mất' 
                ? book.price + LOST_BOOK_PROCESSING_FEE // 100% giá + 50k phí xử lý
                : Math.floor(book.price * 0.5); // Hỏng: 50% giá
            
            const damageFine = {
                id: damageFineId,
                readerId: loan.readerId,
                bookId: book.id,
                loanId: loan.id,
                type: physicalCondition === 'Mất' ? 'lost' : 'damaged',
                amount: damageAmount,
                status: 'unpaid',
                note: physicalCondition === 'Mất' ? 'Mất sách' : 'Sách bị hỏng',
                createdDate: returnDate.toISOString().split('T')[0]
            };
            data.fines.push(damageFine);
            
            // Cập nhật trạng thái sách
            if (physicalCondition === 'Mất') {
                book.status = 'lost';
            } else {
                book.status = 'damaged';
            }
            
            fine = fine ? { ...fine, damageAmount } : damageFine;
        }
        
        loan.returnDate = returnDate.toISOString().split('T')[0];
        loan.status = 'returned';
        
        // Luồng A: Chỉ tăng số lượng nếu sách không bị mất
        if (physicalCondition !== 'Mất') {
            book.quantity++;
            
            // Cập nhật status về available nếu có sách và không bị hỏng
            if (physicalCondition !== 'Hỏng' && book.quantity > 0) {
                book.status = 'available';
            }
        }
        
        save();
        
        logActivity(currentUser?.id, 'return_book', 
            `Trả sách: ${book.title} (Tình trạng: ${physicalCondition})${fine ? ` - Phạt: ${fine.amount} VND` : ''}`);
        
        return { success: true, loan, fine, physicalConditionChanged: loan.physicalConditionBorrow !== physicalCondition };
    }

    function renewLoan(loanId, approvedBy = null) {
        const loan = data.loans.find(l => l.id === loanId);
        if (!loan) {
            return { success: false, message: 'Không tìm thấy giao dịch mượn' };
        }
        if (loan.status !== 'borrowed') {
            return { success: false, message: 'Chỉ có thể gia hạn sách đang mượn' };
        }
        if (loan.renewCount >= 2) {
            return { success: false, message: 'Đã đạt số lần gia hạn tối đa (2 lần)' };
        }
        
        // Check if book is reserved
        const book = data.books.find(b => b.id === loan.bookId);
        const hasReservation = data.reservations.some(r => 
            r.bookId === loan.bookId && 
            r.status === 'active'
        );
        
        if (hasReservation) {
            return { success: false, message: 'Sách đã được đặt trước, không thể gia hạn' };
        }
        
        // Renewal must be approved by librarian
        if (!approvedBy && currentUser?.role !== 'librarian') {
            return { success: false, message: 'Gia hạn cần được thủ thư phê duyệt' };
        }
        
        const reader = data.users.find(u => u.readerId === loan.readerId);
        const readerConfig = READER_TYPES[reader?.readerType] || READER_TYPES.student;
        
        const dueDate = new Date(loan.dueDate);
        dueDate.setDate(dueDate.getDate() + Math.floor(readerConfig.loanDays / 2)); // Gia hạn 1/2 thời gian ban đầu
        loan.dueDate = dueDate.toISOString().split('T')[0];
        loan.renewCount++;
        loan.renewalApproved = true;
        
        if (loan.status === 'overdue') {
            loan.status = 'borrowed';
        }
        
        save();
        logActivity(currentUser?.id, 'renew_loan', `Gia hạn sách: ${book?.title} cho ${reader?.name}`);
        
        return { success: true, loan };
    }

    function getLoans(filter = {}) {
        updateLoanStatuses(); // Cập nhật trạng thái mới nhất
        let loans = data.loans.map(l => ({
            ...l,
            book: data.books.find(b => b.id === l.bookId),
            reader: data.users.find(u => u.readerId === l.readerId)
        }));
        
        if (filter.status) {
            loans = loans.filter(l => l.status === filter.status);
        }
        if (filter.readerId) {
            loans = loans.filter(l => l.readerId === filter.readerId);
        }
        
        return loans;
    }

    // ========================================
    // FINES
    // ========================================
    function getFines(filter = {}) {
        updateLoanStatuses(); // Cập nhật trạng thái mới nhất
        let fines = data.fines.map(f => ({
            ...f,
            book: data.books.find(b => b.id === f.bookId),
            reader: data.users.find(u => u.readerId === f.readerId)
        }));
        
        if (filter.readerId) {
            fines = fines.filter(f => f.readerId === filter.readerId);
        }
        
        if (filter.status) {
            fines = fines.filter(f => f.status === filter.status);
        }
        
        return fines;
    }

    function updateFineStatus(fineId, status, note = '') {
        const fine = data.fines.find(f => f.id === fineId);
        if (fine) {
            fine.status = status;
            if (note) fine.note = note;
            if (status === 'paid') fine.paidDate = new Date().toISOString().split('T')[0];
            save();
            logActivity(currentUser?.id, 'update_fine_status', `Cập nhật phạt #${fineId}: ${status}`);
            return { success: true, fine };
        }
        return { success: false, message: 'Không tìm thấy khoản phạt' };
    }

    function createFine(readerId, bookId, loanId, type, amount, note = '') {
        const newFineId = data.fines.length > 0 ? Math.max(...data.fines.map(f => f.id)) + 1 : 1;
        const fine = {
            id: newFineId,
            readerId,
            bookId,
            loanId,
            type, // 'overdue', 'lost', 'damaged'
            overdueDays: type === 'overdue' ? Math.ceil(amount / FINE_PER_DAY) : 0,
            amount,
            status: 'unpaid',
            note,
            createdDate: new Date().toISOString().split('T')[0]
        };
        data.fines.push(fine);
        save();
        
        // Send notification to reader
        const reader = data.users.find(u => u.readerId === readerId);
        if (reader) {
            sendNotification(reader.id, 'fine_created', 'Thông báo phạt', 
                `Bạn có khoản phạt mới: ${note}. Số tiền: ${amount.toLocaleString('vi-VN')} VND`);
        }
        
        return { success: true, fine };
    }

    // ========================================
    // RESERVATIONS
    // ========================================
    function reserveBook(readerId, bookId) {
        const reader = data.users.find(u => u.readerId === readerId);
        if (!reader || reader.status === 'locked') {
            return { success: false, message: 'Tài khoản không hợp lệ' };
        }
        
        const book = data.books.find(b => b.id === bookId);
        if (!book) {
            return { success: false, message: 'Không tìm thấy sách' };
        }
        
        const existingReservation = data.reservations.find(r => 
            r.readerId === readerId && r.bookId === bookId && r.status === 'active'
        );
        if (existingReservation) {
            return { success: false, message: 'Bạn đã đặt trước sách này rồi' };
        }
        
        const newId = data.reservations.length > 0 ? Math.max(...data.reservations.map(r => r.id)) + 1 : 1;
        const reserveDate = new Date();
        const expiryDate = new Date(reserveDate);
        expiryDate.setHours(expiryDate.getHours() + RESERVATION_HOURS);
        
        const reservation = {
            id: newId,
            readerId,
            bookId,
            reserveDate: reserveDate.toISOString(),
            expiryDate: expiryDate.toISOString(),
            status: 'active'
        };
        
        data.reservations.push(reservation);
        save();
        
        return { success: true, reservation, expiryDate: expiryDate.toLocaleString('vi-VN') };
    }

    function getReservations(readerId = null) {
        let reservations = data.reservations.map(r => ({
            ...r,
            book: data.books.find(b => b.id === r.bookId),
            reader: data.users.find(u => u.readerId === r.readerId)
        }));
        
        if (readerId) {
            reservations = reservations.filter(r => r.readerId === readerId);
        }
        
        return reservations;
    }

    // ========================================
    // NOTIFICATIONS
    // ========================================
    function sendNotification(userId, type, title, message) {
        const newId = data.notifications.length > 0 ? Math.max(...data.notifications.map(n => n.id)) + 1 : 1;
        const notification = {
            id: newId,
            userId,
            type,
            title,
            message,
            date: new Date().toISOString(),
            read: false
        };
        data.notifications.push(notification);
        save();
    }

    function scheduleDueReminder(userId, bookTitle, dueDate) {
        // In a real system, this would schedule emails
        // For prototype, we create notification 3 days before
        const due = new Date(dueDate);
        const now = new Date();
        const daysUntilDue = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
        
        if (daysUntilDue <= 3 && daysUntilDue > 0) {
            sendNotification(userId, 'due_reminder', 'Nhắc nhở trả sách',
                `Bạn còn ${daysUntilDue} ngày cho đến khi hết hạn mượn sách "${bookTitle}". Vui lòng trả đúng hạn để tránh phí phạt.`);
        }
    }

    function checkAndSendDueReminders() {
        // Check all active loans and send reminders
        const now = new Date();
        data.loans.filter(l => l.status === 'borrowed').forEach(loan => {
            const dueDate = new Date(loan.dueDate);
            const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
            
            if (daysUntilDue > 0 && daysUntilDue <= 3) {
                const reader = data.users.find(u => u.readerId === loan.readerId);
                const book = data.books.find(b => b.id === loan.bookId);
                
                if (reader && book) {
                    // Check if reminder already sent today
                    const today = now.toISOString().split('T')[0];
                    const hasReminderToday = data.notifications.some(n => 
                        n.userId === reader.id && 
                        n.type === 'due_reminder' &&
                        n.date.startsWith(today) &&
                        n.message.includes(book.title)
                    );
                    
                    if (!hasReminderToday) {
                        sendNotification(reader.id, 'due_reminder', 'Nhắc nhở trả sách',
                            `Bạn còn ${daysUntilDue} ngày cho đến khi hết hạn mượn sách "${book.title}". Vui lòng trả đúng hạn để tránh phí phạt.`);
                    }
                }
            }
        });
    }

    function getNotifications(userId) {
        return data.notifications
            .filter(n => n.userId === userId)
            .sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    function markNotificationRead(notifId) {
        const notif = data.notifications.find(n => n.id === notifId);
        if (notif) {
            notif.read = true;
            save();
        }
    }

    // ========================================
    // ACTIVITY LOGGING
    // ========================================
    function logActivity(userId, action, description) {
        if (!userId) return;
        
        const user = data.users.find(u => u.id === userId);
        // Only log for librarian and accountant
        if (!user || (user.role !== 'librarian' && user.role !== 'accountant')) return;
        
        const log = {
            id: data.activityLogs.length + 1,
            userId,
            userName: user.name,
            userRole: user.role,
            action,
            description,
            timestamp: new Date().toISOString(),
            ipAddress: '127.0.0.1' // Mock IP
        };
        
        data.activityLogs.push(log);
        
        // Keep only last 1000 logs
        if (data.activityLogs.length > 1000) {
            data.activityLogs = data.activityLogs.slice(-1000);
        }
        
        save();
    }

    function getActivityLogs(filter = {}) {
        let logs = [...data.activityLogs];
        
        if (filter.userId) {
            logs = logs.filter(l => l.userId === filter.userId);
        }
        if (filter.action) {
            logs = logs.filter(l => l.action === filter.action);
        }
        if (filter.startDate) {
            logs = logs.filter(l => new Date(l.timestamp) >= new Date(filter.startDate));
        }
        if (filter.endDate) {
            logs = logs.filter(l => new Date(l.timestamp) <= new Date(filter.endDate));
        }
        
        return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    // ========================================
    // SYSTEM CONFIGURATION
    // ========================================
    function getSystemConfig() {
        return data.systemConfig;
    }

    function updateSystemConfig(config) {
        if (!currentUser || currentUser.role !== 'librarian') {
            return { success: false, message: 'Chỉ thủ thư mới có quyền cấu hình hệ thống' };
        }
        
        data.systemConfig = { ...data.systemConfig, ...config };
        save();
        logActivity(currentUser.id, 'update_config', 'Cập nhật cấu hình hệ thống');
        return { success: true, config: data.systemConfig };
    }

    function getReaderTypes() {
        return READER_TYPES;
    }

    // ========================================
    // REPORTS
    // ========================================
    function getStatistics(startDate = null, endDate = null) {
        const now = new Date();
        const start = startDate ? new Date(startDate) : new Date(now.getFullYear(), now.getMonth() - 6, 1);
        const end = endDate ? new Date(endDate) : now;
        
        const loansInRange = data.loans.filter(l => {
            const d = new Date(l.borrowDate);
            return d >= start && d <= end;
        });
        
        const returnsInRange = data.loans.filter(l => {
            if (!l.returnDate) return false;
            const d = new Date(l.returnDate);
            return d >= start && d <= end;
        });
        
        const finesInRange = data.fines.filter(f => {
            const loan = data.loans.find(l => l.id === f.loanId);
            if (!loan || !loan.returnDate) return false;
            const d = new Date(loan.returnDate);
            return d >= start && d <= end;
        });
        
        // Monthly stats
        const monthlyStats = {};
        for (let d = new Date(start); d <= end; d.setMonth(d.getMonth() + 1)) {
            const key = d.toISOString().substring(0, 7); // YYYY-MM
            monthlyStats[key] = { borrows: 0, returns: 0, fines: 0 };
        }
        
        loansInRange.forEach(l => {
            const key = l.borrowDate.substring(0, 7);
            if (monthlyStats[key]) monthlyStats[key].borrows++;
        });
        
        returnsInRange.forEach(l => {
            const key = l.returnDate.substring(0, 7);
            if (monthlyStats[key]) monthlyStats[key].returns++;
        });
        
        finesInRange.forEach(f => {
            const loan = data.loans.find(l => l.id === f.loanId);
            if (loan && loan.returnDate) {
                const key = loan.returnDate.substring(0, 7);
                if (monthlyStats[key]) monthlyStats[key].fines += f.amount;
            }
        });
        
        // Popular books
        const bookBorrowCount = {};
        data.loans.forEach(l => {
            bookBorrowCount[l.bookId] = (bookBorrowCount[l.bookId] || 0) + 1;
        });
        const popularBooks = Object.entries(bookBorrowCount)
            .map(([bookId, count]) => ({
                book: data.books.find(b => b.id === parseInt(bookId)),
                count
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
        
        // Active readers
        const readerBorrowCount = {};
        data.loans.forEach(l => {
            readerBorrowCount[l.readerId] = (readerBorrowCount[l.readerId] || 0) + 1;
        });
        const activeReaders = Object.entries(readerBorrowCount)
            .map(([readerId, count]) => ({
                reader: data.users.find(u => u.readerId === readerId),
                count
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
        
        return {
            monthlyStats,
            popularBooks,
            activeReaders,
            totalBorrows: loansInRange.length,
            totalReturns: returnsInRange.length,
            totalFines: data.fines.reduce((sum, f) => sum + f.amount, 0), // Tổng tất cả phạt
            unpaidFines: data.fines.filter(f => f.status === 'unpaid').reduce((sum, f) => sum + f.amount, 0)
        };
    }

    // Initialize on load
    init();

    // Public API
    return {
        // Auth
        login,
        register,
        logout,
        getCurrentUser,
        validatePassword,
        requestPasswordReset,
        validateResetToken,
        resetPassword,
        
        // Books
        getBooks,
        getBook,
        addBook,
        updateBook,
        deleteBook,
        getGenres,
        getDepartments,
        
        // Readers
        getReaders,
        getReader,
        updateReaderProfile,
        toggleReaderStatus,
        getReaderTypes,
        
        // Loans
        borrowBook,
        returnBook,
        renewLoan,
        getLoans,
        
        // Fines
        getFines,
        updateFineStatus,
        createFine,
        
        // Reservations
        reserveBook,
        getReservations,
        
        // Notifications
        getNotifications,
        markNotificationRead,
        sendNotification,
        checkAndSendDueReminders,
        
        // Reports
        getStatistics,
        
        // System
        getSystemConfig,
        updateSystemConfig,
        getActivityLogs,
        
        // Utilities
        save,
        reset,
        
        // Constants
        READER_TYPES,
        BOOK_STATUSES,
        FINE_PER_DAY,
        LOST_BOOK_PROCESSING_FEE
    };
})();
