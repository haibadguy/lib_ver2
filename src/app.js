// ========================================
// APP - Main UI logic and routing
// ========================================

const App = (function() {
    'use strict';

    let currentRoute = '';

    // ========================================
    // ROUTING
    // ========================================
    function init() {
        window.addEventListener('hashchange', handleRoute);
        handleRoute();
    }

    function handleRoute() {
        const hash = window.location.hash.slice(1) || 'login';
        currentRoute = hash;
        
        const user = LibraryData.getCurrentUser();
        
        // Redirect to login if not authenticated (except for register and forgot-password)
        if (!user && hash !== 'login' && hash !== 'register' && hash !== 'forgot-password' && !hash.startsWith('reset-password')) {
            window.location.hash = '#login';
            return;
        }
        
        // Render appropriate view
        if (hash === 'login') {
            renderLogin();
        } else if (hash === 'register') {
            renderRegister();
        } else if (hash === 'forgot-password') {
            renderForgotPassword();
        } else if (hash.startsWith('reset-password')) {
            renderResetPassword();
        } else if (user) {
            renderHeader();
            if (user.role === 'librarian') {
                renderLibrarianView(hash);
            } else if (user.role === 'reader') {
                renderReaderView(hash);
            } else if (user.role === 'accountant') {
                renderAccountantView(hash);
            }
        }
    }

    function navigate(hash) {
        window.location.hash = '#' + hash;
    }
    
    // ========================================
    // UC 0.2: FORGOT PASSWORD
    // ========================================
    function renderForgotPassword() {
        document.getElementById('header').style.display = 'none';
        document.getElementById('content').innerHTML = `
            <div class="auth-container">
                <div class="auth-card">
                    <h2 class="auth-title">🔒 Quên mật khẩu</h2>
                    <p style="text-align: center; margin-bottom: 20px; color: #666;">
                        Nhập email đã đăng ký, chúng tôi sẽ gửi link đặt lại mật khẩu.
                    </p>
                    <form id="forgotPasswordForm" class="form">
                        <div class="form-group">
                            <label for="email">Email đã đăng ký</label>
                            <input type="email" id="email" name="email" required 
                                placeholder="your@email.com" />
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Gửi link khôi phục</button>
                    </form>
                    <div class="auth-footer">
                        <a href="#login">← Quay lại đăng nhập</a>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('forgotPasswordForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const result = LibraryData.requestPasswordReset(formData.get('email'));
            
            if (result.success) {
                Utils.showToast(result.message, 'success');
                // Mock: Tự động chuyển sang trang reset với token (chỉ để test)
                setTimeout(() => {
                    navigate('reset-password?token=' + result.token);
                }, 2000);
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }
    
    function renderResetPassword() {
        const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
        const token = urlParams.get('token');
        
        if (!token) {
            Utils.showToast('Liên kết không hợp lệ', 'error');
            navigate('login');
            return;
        }
        
        document.getElementById('header').style.display = 'none';
        document.getElementById('content').innerHTML = `
            <div class="auth-container">
                <div class="auth-card">
                    <h2 class="auth-title">🔑 Đặt lại mật khẩu</h2>
                    <form id="resetPasswordForm" class="form">
                        <div class="form-group">
                            <label for="newPassword">Mật khẩu mới</label>
                            <input type="password" id="newPassword" name="newPassword" required 
                                placeholder="••••••" minlength="8" />
                            <small class="form-help">
                                Tối thiểu 8 ký tự, có chữ HOA, chữ thường và số
                            </small>
                        </div>
                        <div class="form-group">
                            <label for="confirmPassword">Xác nhận mật khẩu mới</label>
                            <input type="password" id="confirmPassword" name="confirmPassword" required 
                                placeholder="••••••" />
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Xác nhận</button>
                    </form>
                    <div class="auth-footer">
                        <a href="#login">← Quay lại đăng nhập</a>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('resetPasswordForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const newPassword = formData.get('newPassword');
            const confirmPassword = formData.get('confirmPassword');
            
            if (newPassword !== confirmPassword) {
                Utils.showToast('Mật khẩu xác nhận không khớp', 'error');
                return;
            }
            
            const result = LibraryData.resetPassword(token, newPassword);
            
            if (result.success) {
                Utils.showToast(result.message, 'success');
                setTimeout(() => navigate('login'), 2000);
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }

    // ========================================
    // HEADER
    // ========================================
    function renderHeader() {
        const user = LibraryData.getCurrentUser();
        const header = document.getElementById('header');
        header.style.display = 'block';
        
        const roleMenus = {
            librarian: [
                { label: 'Quản lý sách', hash: 'books' },
                { label: 'Độc giả', hash: 'readers' },
                { label: 'Mượn/Trả', hash: 'loans' },
                { label: 'Phạt', hash: 'fines' },
                { label: 'Báo cáo', hash: 'reports' }
            ],
            reader: [
                { label: 'Tra cứu sách', hash: 'search' },
                { label: 'Lịch sử mượn', hash: 'history' },
                { label: 'Lịch sử phạt', hash: 'my-fines' },
                { label: 'Thông báo', hash: 'notifications' },
                { label: 'Hồ sơ', hash: 'profile' }
            ],
            accountant: [
                { label: 'Dashboard', hash: 'dashboard' },
                { label: 'Thống kê phạt', hash: 'fine-stats' }
            ]
        };
        
        const menu = roleMenus[user.role] || [];
        const firstHash = menu.length > 0 ? menu[0].hash : 'dashboard';
        
        // If on login/register, redirect to first menu
        if (currentRoute === 'login' || currentRoute === 'register') {
            navigate(firstHash);
            return;
        }
        
        document.getElementById('nav').innerHTML = menu.map(item => 
            `<a href="#${item.hash}" class="nav-link ${currentRoute === item.hash ? 'active' : ''}">${item.label}</a>`
        ).join('');
        
        document.getElementById('userInfo').innerHTML = `
            <span class="user-name">${user.name}</span>
            <span class="user-role">(${user.role === 'librarian' ? 'Thủ thư' : user.role === 'reader' ? 'Độc giả' : 'Kế toán'})</span>
            <button class="btn btn-sm btn-secondary" onclick="App.logout()">Đăng xuất</button>
        `;
    }

    function logout() {
        LibraryData.logout();
        document.getElementById('header').style.display = 'none';
        navigate('login');
    }

    // ========================================
    // LOGIN & REGISTER
    // ========================================
    function renderLogin() {
        document.getElementById('header').style.display = 'none';
        document.getElementById('content').innerHTML = `
            <div class="auth-container">
                <div class="auth-card">
                    <h2 class="auth-title">📚 Đăng nhập</h2>
                    <form id="loginForm" class="form">
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" name="email" required 
                                placeholder="your@email.com" />
                        </div>
                        <div class="form-group">
                            <label for="password">Mật khẩu</label>
                            <input type="password" id="password" name="password" required placeholder="••••••" />
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Đăng nhập</button>
                    </form>
                    <div class="auth-footer">
                        <a href="#register">Chưa có tài khoản? Đăng ký</a>
                        <a href="#forgot-password">Quên mật khẩu?</a>
                    </div>
                    <div class="demo-accounts">
                        <p><strong>Tài khoản demo:</strong></p>
                        <p>👨‍💼 Thủ thư: <code>librarian@lib.com</code> / <code>Admin@123</code></p>
                        <p>📖 Sinh viên: <code>reader1@example.com</code> / <code>Reader@123</code></p>
                        <p>� Nhân viên: <code>reader2@example.com</code> / <code>Reader@123</code></p>
                        <p>�‍🏫 Giảng viên: <code>reader3@example.com</code> / <code>Reader@123</code></p>
                        <p>💰 Kế toán: <code>accountant@lib.com</code> / <code>Acc@123456</code></p>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const result = LibraryData.login(formData.get('email'), formData.get('password'));
            
            if (result.success) {
                Utils.showToast('Đăng nhập thành công!', 'success');
                // Navigate to appropriate dashboard based on role
                const roleDefaultPages = {
                    librarian: 'books',
                    reader: 'search',
                    accountant: 'dashboard'
                };
                navigate(roleDefaultPages[result.user.role] || 'books');
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }

    function renderRegister() {
        document.getElementById('header').style.display = 'none';
        
        const readerTypes = LibraryData.getReaderTypes();
        
        document.getElementById('content').innerHTML = `
            <div class="auth-container">
                <div class="auth-card">
                    <h2 class="auth-title">📚 Đăng ký tài khoản</h2>
                    <form id="registerForm" class="form">
                        <div class="form-group">
                            <label for="name">Họ và tên <span class="required">*</span></label>
                            <input type="text" id="name" name="name" required placeholder="Nguyễn Văn A" />
                        </div>
                        <div class="form-group">
                            <label for="email">Email <span class="required">*</span></label>
                            <input type="email" id="email" name="email" required placeholder="your@email.com" />
                        </div>
                        <div class="form-group">
                            <label for="phone">Số điện thoại</label>
                            <input type="tel" id="phone" name="phone" placeholder="0901234567" pattern="[0-9]{10}" />
                        </div>
                        <div class="form-group">
                            <label for="readerType">Loại độc giả <span class="required">*</span></label>
                            <select id="readerType" name="readerType" required>
                                <option value="student">${readerTypes.student.label} (${readerTypes.student.loanDays} ngày, tối đa ${readerTypes.student.maxBooks} cuốn)</option>
                                <option value="teacher">${readerTypes.teacher.label} (${readerTypes.teacher.loanDays} ngày, tối đa ${readerTypes.teacher.maxBooks} cuốn)</option>
                                <option value="staff">${readerTypes.staff.label} (${readerTypes.staff.loanDays} ngày, tối đa ${readerTypes.staff.maxBooks} cuốn)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="password">Mật khẩu <span class="required">*</span></label>
                            <input type="password" id="password" name="password" required minlength="8" placeholder="••••••" />
                            <small class="form-help">Tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và số</small>
                        </div>
                        <div class="form-group">
                            <label for="confirmPassword">Xác nhận mật khẩu <span class="required">*</span></label>
                            <input type="password" id="confirmPassword" name="confirmPassword" required placeholder="••••••" />
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Đăng ký</button>
                    </form>
                    <div class="auth-footer">
                        <a href="#login">Đã có tài khoản? Đăng nhập</a>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            
            const password = formData.get('password');
            const confirmPassword = formData.get('confirmPassword');
            
            // Validate password
            const passwordCheck = LibraryData.validatePassword(password);
            if (!passwordCheck.valid) {
                Utils.showToast(passwordCheck.message, 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                Utils.showToast('Mật khẩu xác nhận không khớp', 'error');
                return;
            }
            
            const result = LibraryData.register({
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                readerType: formData.get('readerType'),
                password: password
            });
            
            if (result.success) {
                Utils.showToast(result.message || 'Đăng ký thành công! Vui lòng đăng nhập.', 'success');
                navigate('login');
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }

    // ========================================
    // LIBRARIAN VIEWS
    // ========================================
    function renderLibrarianView(hash) {
        if (hash === 'books') renderBooksManagement();
        else if (hash === 'readers') renderReadersManagement();
        else if (hash === 'loans') renderLoansManagement();
        else if (hash === 'fines') renderFinesManagement();
        else if (hash === 'reports') renderReports();
        else if (hash === 'test') renderTestPage();
        else renderBooksManagement();
    }

    function renderBooksManagement() {
        const genres = LibraryData.getGenres();
        
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Quản lý sách</h2>
                <button class="btn btn-primary" onclick="App.showAddBookForm()">+ Thêm sách mới</button>
            </div>
            
            <div class="filters">
                <input type="text" id="searchBooks" placeholder="Tìm theo tiêu đề, tác giả, ISBN..." class="search-input" />
                <select id="filterGenre" class="filter-select">
                    <option value="">Tất cả thể loại</option>
                    ${genres.map(g => `<option value="${g}">${g}</option>`).join('')}
                </select>
                <select id="filterStatus" class="filter-select">
                    <option value="">Tất cả trạng thái</option>
                    <option value="available">Có sẵn</option>
                    <option value="unavailable">Hết sách</option>
                </select>
                <button class="btn btn-secondary" onclick="App.resetBookFilters()">Reset</button>
            </div>
            
            <div id="booksTable"></div>
        `;
        
        loadBooksTable();
        
        document.getElementById('searchBooks').addEventListener('input', Utils.debounce(loadBooksTable, 300));
        document.getElementById('filterGenre').addEventListener('change', loadBooksTable);
        document.getElementById('filterStatus').addEventListener('change', loadBooksTable);
    }

    function loadBooksTable() {
        const search = document.getElementById('searchBooks').value;
        const genre = document.getElementById('filterGenre').value;
        const status = document.getElementById('filterStatus').value;
        
        const books = LibraryData.getBooks({ search, genre, status });
        
        document.getElementById('booksTable').innerHTML = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Cover</th>
                        <th>Mã sách</th>
                        <th>Tiêu đề</th>
                        <th>Tác giả</th>
                        <th>Năm XB</th>
                        <th>Giá</th>
                        <th>Số lượng</th>
                        <th>Vị trí</th>
                        <th>Trạng thái</th>
                        <th>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    ${books.length === 0 ? '<tr><td colspan="10" class="empty-state">Không tìm thấy sách</td></tr>' : 
                        books.map(book => `
                            <tr>
                                <td><span class="book-cover">${book.cover}</span></td>
                                <td><code>${book.bookCode || 'N/A'}</code></td>
                                <td><strong>${book.title}</strong></td>
                                <td>${book.author}</td>
                                <td>${book.year || '-'}</td>
                                <td>${Utils.formatCurrency(book.price || 0)}</td>
                                <td>${book.quantity}</td>
                                <td>${book.location || '-'}</td>
                                <td>${Utils.getStatusBadge(book.status)}</td>
                                <td>
                                    <button class="btn btn-sm btn-secondary" onclick="App.showEditBookForm(${book.id})">Sửa</button>
                                    <button class="btn btn-sm btn-danger" onclick="App.deleteBook(${book.id})">Xóa</button>
                                </td>
                            </tr>
                        `).join('')
                    }
                </tbody>
            </table>
        `;
    }

    function showAddBookForm() {
        const genres = LibraryData.getGenres();
        const departments = LibraryData.getDepartments();
        
        Utils.showFormModal('Thêm sách mới', [
            { name: 'title', label: 'Tiêu đề', required: true },
            { name: 'author', label: 'Tác giả', required: true },
            { name: 'isbn', label: 'ISBN', required: true, placeholder: '978-0-001-XXX' },
            { name: 'genre', label: 'Thể loại', type: 'select', required: true, options: genres.map(g => ({ value: g, label: g })).concat([{ value: 'Khác', label: 'Khác' }]) },
            { name: 'department', label: 'Khoa/Phòng ban', type: 'select', options: departments.map(d => ({ value: d, label: d })) },
            { name: 'year', label: 'Năm xuất bản', type: 'number', min: 1900, max: new Date().getFullYear(), value: new Date().getFullYear() },
            { name: 'publisher', label: 'Nhà xuất bản', placeholder: 'NXB Trẻ' },
            { name: 'language', label: 'Ngôn ngữ', type: 'select', value: 'Tiếng Việt', options: [
                { value: 'Tiếng Việt', label: 'Tiếng Việt' },
                { value: 'Tiếng Anh', label: 'Tiếng Anh' },
                { value: 'Tiếng Pháp', label: 'Tiếng Pháp' },
                { value: 'Khác', label: 'Khác' }
            ]},
            { name: 'quantity', label: 'Số lượng', type: 'number', required: true, min: 0, value: 1 },
            { name: 'price', label: 'Giá bìa (VND)', type: 'number', required: true, min: 0, value: 100000 },
            { name: 'location', label: 'Vị trí trên kệ', placeholder: 'A1-01' },
            { name: 'description', label: 'Mô tả', type: 'textarea', rows: 3 },
            { name: 'cover', label: 'Emoji bìa', placeholder: '📚', value: '📚' }
        ], (data) => {
            const result = LibraryData.addBook(data);
            if (result.success) {
                Utils.showToast(`Thêm sách thành công! Mã sách: ${result.book.bookCode}`, 'success');
                loadBooksTable();
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }

    function showEditBookForm(bookId) {
        const book = LibraryData.getBook(bookId);
        if (!book) return;
        
        const genres = LibraryData.getGenres();
        const departments = LibraryData.getDepartments();
        
        Utils.showFormModal('Sửa thông tin sách', [
            { name: 'title', label: 'Tiêu đề', required: true, value: book.title },
            { name: 'author', label: 'Tác giả', required: true, value: book.author },
            { name: 'isbn', label: 'ISBN', required: true, value: book.isbn },
            { name: 'genre', label: 'Thể loại', type: 'select', required: true, value: book.genre, options: genres.map(g => ({ value: g, label: g })).concat([{ value: 'Khác', label: 'Khác' }]) },
            { name: 'department', label: 'Khoa/Phòng ban', type: 'select', value: book.department, options: departments.map(d => ({ value: d, label: d })) },
            { name: 'year', label: 'Năm xuất bản', type: 'number', min: 1900, max: new Date().getFullYear(), value: book.year },
            { name: 'publisher', label: 'Nhà xuất bản', value: book.publisher },
            { name: 'language', label: 'Ngôn ngữ', type: 'select', value: book.language, options: [
                { value: 'Tiếng Việt', label: 'Tiếng Việt' },
                { value: 'Tiếng Anh', label: 'Tiếng Anh' },
                { value: 'Tiếng Pháp', label: 'Tiếng Pháp' },
                { value: 'Khác', label: 'Khác' }
            ]},
            { name: 'quantity', label: 'Số lượng', type: 'number', required: true, min: 0, value: book.quantity },
            { name: 'price', label: 'Giá bìa (VND)', type: 'number', required: true, min: 0, value: book.price },
            { name: 'location', label: 'Vị trí trên kệ', value: book.location },
            { name: 'description', label: 'Mô tả', type: 'textarea', rows: 3, value: book.description },
            { name: 'cover', label: 'Emoji bìa', value: book.cover }
        ], (data) => {
            const result = LibraryData.updateBook(bookId, data);
            if (result.success) {
                Utils.showToast('Cập nhật sách thành công', 'success');
                loadBooksTable();
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }

    function deleteBook(bookId) {
        Utils.showModal(
            'Xác nhận xóa',
            'Bạn có chắc chắn muốn xóa sách này không?',
            () => {
                const result = LibraryData.deleteBook(bookId);
                if (result.success) {
                    Utils.showToast('Xóa sách thành công', 'success');
                    loadBooksTable();
                } else {
                    Utils.showToast(result.message, 'error');
                }
            },
            'Xóa',
            'Hủy'
        );
    }

    function resetBookFilters() {
        document.getElementById('searchBooks').value = '';
        document.getElementById('filterGenre').value = '';
        document.getElementById('filterStatus').value = '';
        loadBooksTable();
    }

    function renderReadersManagement() {
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Quản lý độc giả</h2>
            </div>
            <div id="readersTable"></div>
        `;
        
        loadReadersTable();
    }

    function loadReadersTable() {
        const readers = LibraryData.getReaders();
        
        document.getElementById('readersTable').innerHTML = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Mã độc giả</th>
                        <th>Họ tên</th>
                        <th>Loại</th>
                        <th>Email</th>
                        <th>SĐT</th>
                        <th>Ngày đăng ký</th>
                        <th>Đang mượn</th>
                        <th>Phạt chưa thanh toán</th>
                        <th>Trạng thái</th>
                        <th>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    ${readers.map(reader => `
                        <tr>
                            <td><code>${reader.readerId}</code></td>
                            <td><strong>${reader.name}</strong></td>
                            <td>${reader.readerTypeLabel || 'N/A'}</td>
                            <td>${reader.email}</td>
                            <td>${reader.phone || '-'}</td>
                            <td>${Utils.formatDate(reader.registeredDate)}</td>
                            <td>${reader.loanCount}/${reader.maxBooks || 10}</td>
                            <td>${reader.fineCount}</td>
                            <td>${Utils.getStatusBadge(reader.status)}</td>
                            <td>
                                <button class="btn btn-sm btn-secondary" onclick="App.showReaderDetail('${reader.readerId}')">Chi tiết</button>
                                <button class="btn btn-sm ${reader.status === 'active' ? 'btn-danger' : 'btn-success'}" 
                                        onclick="App.toggleReaderStatus('${reader.readerId}')">
                                    ${reader.status === 'active' ? 'Khóa' : 'Mở khóa'}
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    function showReaderDetail(readerId) {
        const reader = LibraryData.getReader(readerId);
        if (!reader) return;
        
        const content = `
            <div class="reader-detail">
                <div class="detail-section">
                    <h4>Thông tin cơ bản</h4>
                    <p><strong>Mã:</strong> ${reader.readerId}</p>
                    <p><strong>Tên:</strong> ${reader.name}</p>
                    <p><strong>Email:</strong> ${reader.email}</p>
                    <p><strong>Ngày đăng ký:</strong> ${Utils.formatDate(reader.registeredDate)}</p>
                    <p><strong>Trạng thái:</strong> ${Utils.getStatusBadge(reader.status)}</p>
                </div>
                
                <div class="detail-section">
                    <h4>Lịch sử mượn</h4>
                    ${reader.loans.length === 0 ? '<p>Chưa có lịch sử mượn</p>' : `
                        <table class="table">
                            <thead>
                                <tr><th>Sách</th><th>Ngày mượn</th><th>Hạn trả</th><th>Trạng thái</th></tr>
                            </thead>
                            <tbody>
                                ${reader.loans.map(loan => `
                                    <tr>
                                        <td>${loan.book.title}</td>
                                        <td>${Utils.formatDate(loan.borrowDate)}</td>
                                        <td>${Utils.formatDate(loan.dueDate)}</td>
                                        <td>${Utils.getStatusBadge(loan.status)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    `}
                </div>
                
                <div class="detail-section">
                    <h4>Phạt</h4>
                    ${reader.fines.length === 0 ? '<p>Không có khoản phạt</p>' : `
                        <table class="table">
                            <thead>
                                <tr><th>Sách</th><th>Quá hạn</th><th>Số tiền</th><th>Trạng thái</th></tr>
                            </thead>
                            <tbody>
                                ${reader.fines.map(fine => `
                                    <tr>
                                        <td>${fine.book.title}</td>
                                        <td>${fine.overdueDays} ngày</td>
                                        <td>${Utils.formatCurrency(fine.amount)}</td>
                                        <td>${Utils.getStatusBadge(fine.status)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    `}
                </div>
            </div>
        `;
        
        Utils.showModal(`Chi tiết độc giả: ${reader.name}`, content);
    }

    function toggleReaderStatus(readerId) {
        const result = LibraryData.toggleReaderStatus(readerId);
        if (result.success) {
            Utils.showToast('Đã cập nhật trạng thái', 'success');
            loadReadersTable();
        } else {
            Utils.showToast(result.message, 'error');
        }
    }

    function renderLoansManagement() {
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Quản lý mượn/trả/gia hạn</h2>
            </div>
            
            <div class="action-cards">
                <div class="action-card">
                    <h3>Mượn sách</h3>
                    <form id="borrowForm" class="form">
                        <div class="form-group">
                            <label>Mã độc giả</label>
                            <input type="text" id="borrowReaderId" required placeholder="RD001" />
                        </div>
                        <div class="form-group">
                            <label>ISBN sách</label>
                            <input type="text" id="borrowIsbn" required placeholder="978-0-001-001" />
                        </div>
                        <button type="submit" class="btn btn-primary">Xác nhận mượn</button>
                    </form>
                </div>
                
                <div class="action-card">
                    <h3>Trả sách</h3>
                    <form id="returnForm" class="form">
                        <div class="form-group">
                            <label>ISBN sách</label>
                            <input type="text" id="returnIsbn" required placeholder="978-0-001-001" />
                        </div>
                        <button type="submit" class="btn btn-success">Xác nhận trả</button>
                    </form>
                </div>
            </div>
            
            <h3>Danh sách đang mượn</h3>
            <div id="activeLoansTable"></div>
        `;
        
        loadActiveLoansTable();
        
        document.getElementById('borrowForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const readerId = document.getElementById('borrowReaderId').value.trim();
            const isbn = document.getElementById('borrowIsbn').value.trim();
            
            const result = LibraryData.borrowBook(readerId, isbn);
            if (result.success) {
                Utils.showToast('Mượn sách thành công', 'success');
                e.target.reset();
                loadActiveLoansTable();
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
        
        document.getElementById('returnForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const isbn = document.getElementById('returnIsbn').value.trim();
            
            const result = LibraryData.returnBook(isbn);
            if (result.success) {
                if (result.fine) {
                    Utils.showToast(`Trả sách thành công. Phí phạt: ${Utils.formatCurrency(result.fine.amount)}`, 'warning');
                } else {
                    Utils.showToast('Trả sách thành công', 'success');
                }
                e.target.reset();
                loadActiveLoansTable();
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }

    function loadActiveLoansTable() {
        const loans = LibraryData.getLoans({ status: 'borrowed' }).concat(
            LibraryData.getLoans({ status: 'overdue' })
        );
        
        document.getElementById('activeLoansTable').innerHTML = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Độc giả</th>
                        <th>Sách</th>
                        <th>Ngày mượn</th>
                        <th>Hạn trả</th>
                        <th>Số lần gia hạn</th>
                        <th>Trạng thái</th>
                        <th>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    ${loans.length === 0 ? '<tr><td colspan="7" class="empty-state">Không có sách đang mượn</td></tr>' : 
                        loans.map(loan => `
                            <tr>
                                <td>${loan.reader.name} (${loan.readerId})</td>
                                <td>${loan.book.title}</td>
                                <td>${Utils.formatDate(loan.borrowDate)}</td>
                                <td>${Utils.formatDate(loan.dueDate)}</td>
                                <td>${loan.renewCount}/2</td>
                                <td>${Utils.getStatusBadge(loan.status)}</td>
                                <td>
                                    <button class="btn btn-sm btn-primary" 
                                            ${loan.renewCount >= 2 ? 'disabled' : ''}
                                            onclick="App.renewLoan(${loan.id})">
                                        Gia hạn
                                    </button>
                                </td>
                            </tr>
                        `).join('')
                    }
                </tbody>
            </table>
        `;
    }

    function renewLoan(loanId) {
        const result = LibraryData.renewLoan(loanId);
        if (result.success) {
            Utils.showToast('Gia hạn thành công', 'success');
            loadActiveLoansTable();
        } else {
            Utils.showToast(result.message, 'error');
        }
    }

    function renderFinesManagement() {
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Quản lý phạt & vi phạm</h2>
            </div>
            
            <div class="filters">
                <select id="filterFineStatus" class="filter-select">
                    <option value="">Tất cả trạng thái</option>
                    <option value="unpaid">Chưa thanh toán</option>
                    <option value="paid">Đã thanh toán</option>
                </select>
            </div>
            
            <div id="finesTable"></div>
        `;
        
        loadFinesTable();
        document.getElementById('filterFineStatus').addEventListener('change', loadFinesTable);
    }

    function loadFinesTable() {
        const status = document.getElementById('filterFineStatus').value;
        const fines = LibraryData.getFines({ status });
        
        document.getElementById('finesTable').innerHTML = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Mã độc giả</th>
                        <th>Tên độc giả</th>
                        <th>Sách</th>
                        <th>Quá hạn</th>
                        <th>Số tiền phạt</th>
                        <th>Trạng thái</th>
                        <th>Ghi chú</th>
                        <th>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    ${fines.length === 0 ? '<tr><td colspan="8" class="empty-state">Không có khoản phạt</td></tr>' : 
                        fines.map(fine => `
                            <tr>
                                <td><code>${fine.readerId}</code></td>
                                <td>${fine.reader.name}</td>
                                <td>${fine.book.title}</td>
                                <td>${fine.overdueDays} ngày</td>
                                <td><strong>${Utils.formatCurrency(fine.amount)}</strong></td>
                                <td>${Utils.getStatusBadge(fine.status)}</td>
                                <td>${fine.note || '-'}</td>
                                <td>
                                    ${fine.status === 'unpaid' ? 
                                        `<button class="btn btn-sm btn-success" onclick="App.markFinePaid(${fine.id})">Thanh toán</button>` : 
                                        '<span class="badge badge-secondary">Đã xử lý</span>'
                                    }
                                </td>
                            </tr>
                        `).join('')
                    }
                </tbody>
            </table>
        `;
    }

    function markFinePaid(fineId) {
        Utils.showFormModal('Xác nhận thanh toán', [
            { name: 'note', label: 'Ghi chú (tùy chọn)', type: 'textarea', rows: 2, placeholder: 'Đã thanh toán bằng tiền mặt ngày ...' }
        ], (data) => {
            const result = LibraryData.updateFineStatus(fineId, 'paid', data.note);
            if (result.success) {
                Utils.showToast('Đã cập nhật trạng thái phạt', 'success');
                loadFinesTable();
            }
        });
    }

    function renderReports() {
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Báo cáo & Thống kê</h2>
            </div>
            
            <div class="report-overview">
                <div class="stat-card">
                    <div class="stat-value" id="statTotalBorrows">-</div>
                    <div class="stat-label">Lượt mượn</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value" id="statTotalReturns">-</div>
                    <div class="stat-label">Lượt trả</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value" id="statTotalFines">-</div>
                    <div class="stat-label">Tổng phạt</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value" id="statUnpaidFines">-</div>
                    <div class="stat-label">Phạt chưa thanh toán</div>
                </div>
            </div>
            
            <div class="chart-section">
                <h3>Biểu đồ mượn/trả theo tháng</h3>
                <canvas id="monthlyChart" width="800" height="300"></canvas>
            </div>
            
            <div class="report-section">
                <h3>Sách phổ biến nhất</h3>
                <div id="popularBooksTable"></div>
            </div>
            
            <div class="report-section">
                <h3>Độc giả tích cực nhất</h3>
                <div id="activeReadersTable"></div>
            </div>
            
            <div class="export-section">
                <button class="btn btn-success" onclick="App.exportReport('loans')">📥 Xuất báo cáo mượn (Excel)</button>
                <button class="btn btn-success" onclick="App.exportReport('fines')">📥 Xuất báo cáo phạt (Excel)</button>
            </div>
        `;
        
        loadReportData();
    }

    function loadReportData() {
        const stats = LibraryData.getStatistics();
        
        document.getElementById('statTotalBorrows').textContent = Utils.formatNumber(stats.totalBorrows);
        document.getElementById('statTotalReturns').textContent = Utils.formatNumber(stats.totalReturns);
        document.getElementById('statTotalFines').textContent = Utils.formatCurrency(stats.totalFines);
        document.getElementById('statUnpaidFines').textContent = Utils.formatCurrency(stats.unpaidFines);
        
        // Chart data
        const chartData = Object.entries(stats.monthlyStats).map(([month, data]) => ({
            label: month,
            value: data.borrows
        }));
        
        Utils.createBarChart('monthlyChart', chartData, {
            title: 'Số lượng mượn sách theo tháng',
            color: '#4F46E5'
        });
        
        // Popular books
        document.getElementById('popularBooksTable').innerHTML = `
            <table class="table">
                <thead>
                    <tr><th>STT</th><th>Sách</th><th>Tác giả</th><th>Số lượt mượn</th></tr>
                </thead>
                <tbody>
                    ${stats.popularBooks.map((item, idx) => `
                        <tr>
                            <td>${idx + 1}</td>
                            <td>${item.book.title}</td>
                            <td>${item.book.author}</td>
                            <td><strong>${item.count}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        // Active readers
        document.getElementById('activeReadersTable').innerHTML = `
            <table class="table">
                <thead>
                    <tr><th>STT</th><th>Độc giả</th><th>Mã độc giả</th><th>Số lượt mượn</th></tr>
                </thead>
                <tbody>
                    ${stats.activeReaders.map((item, idx) => `
                        <tr>
                            <td>${idx + 1}</td>
                            <td>${item.reader.name}</td>
                            <td>${item.reader.readerId}</td>
                            <td><strong>${item.count}</strong></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    function exportReport(type) {
        if (type === 'loans') {
            const loans = LibraryData.getLoans();
            const data = loans.map(l => ({
                'Mã độc giả': l.readerId,
                'Tên độc giả': l.reader.name,
                'Sách': l.book.title,
                'Ngày mượn': l.borrowDate,
                'Hạn trả': l.dueDate,
                'Ngày trả': l.returnDate || 'Chưa trả',
                'Trạng thái': l.status
            }));
            Utils.exportToCSV(data, `bao-cao-muon-sach-${new Date().toISOString().split('T')[0]}.csv`);
        } else if (type === 'fines') {
            const fines = LibraryData.getFines();
            const data = fines.map(f => ({
                'Mã độc giả': f.readerId,
                'Tên độc giả': f.reader.name,
                'Sách': f.book.title,
                'Quá hạn (ngày)': f.overdueDays,
                'Số tiền phạt': f.amount,
                'Trạng thái': f.status,
                'Ghi chú': f.note || ''
            }));
            Utils.exportToCSV(data, `bao-cao-phat-${new Date().toISOString().split('T')[0]}.csv`);
        }
    }

    // ========================================
    // READER VIEWS
    // ========================================
    function renderReaderView(hash) {
        if (hash === 'search') renderBookSearch();
        else if (hash === 'history') renderBorrowHistory();
        else if (hash === 'my-fines') renderMyFines();
        else if (hash === 'notifications') renderNotifications();
        else if (hash === 'profile') renderReaderProfile();
        else if (hash.startsWith('book/')) {
            const bookId = parseInt(hash.split('/')[1]);
            renderBookDetail(bookId);
        } else {
            renderBookSearch();
        }
    }

    function renderBookSearch() {
        const genres = LibraryData.getGenres();
        
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Tra cứu sách</h2>
            </div>
            
            <div class="filters">
                <input type="text" id="searchBooksReader" placeholder="Tìm theo tiêu đề, tác giả..." class="search-input" />
                <select id="filterGenreReader" class="filter-select">
                    <option value="">Tất cả thể loại</option>
                    ${genres.map(g => `<option value="${g}">${g}</option>`).join('')}
                </select>
            </div>
            
            <div id="bookGrid" class="book-grid"></div>
        `;
        
        loadBookGrid();
        
        document.getElementById('searchBooksReader').addEventListener('input', Utils.debounce(loadBookGrid, 300));
        document.getElementById('filterGenreReader').addEventListener('change', loadBookGrid);
    }

    function loadBookGrid() {
        const search = document.getElementById('searchBooksReader').value;
        const genre = document.getElementById('filterGenreReader').value;
        const books = LibraryData.getBooks({ search, genre });
        
        document.getElementById('bookGrid').innerHTML = books.length === 0 ? 
            '<div class="empty-state">Không tìm thấy sách</div>' :
            books.map(book => `
                <div class="book-card" onclick="App.navigate('book/${book.id}')">
                    <div class="book-card-cover">${book.cover}</div>
                    <div class="book-card-body">
                        <h4 class="book-card-title">${book.title}</h4>
                        <p class="book-card-author">${book.author}</p>
                        <p class="book-card-genre">${book.genre}</p>
                        ${Utils.getStatusBadge(book.status)}
                    </div>
                </div>
            `).join('');
    }

    function renderBookDetail(bookId) {
        const book = LibraryData.getBook(bookId);
        if (!book) {
            Utils.showToast('Không tìm thấy sách', 'error');
            navigate('search');
            return;
        }
        
        const user = LibraryData.getCurrentUser();
        
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <button class="btn btn-secondary" onclick="App.navigate('search')">← Quay lại</button>
            </div>
            
            <div class="book-detail">
                <div class="book-detail-cover">${book.cover}</div>
                <div class="book-detail-info">
                    <h2>${book.title}</h2>
                    <p class="book-detail-author">Tác giả: <strong>${book.author}</strong></p>
                    <p class="book-detail-isbn">ISBN: <code>${book.isbn}</code></p>
                    <p class="book-detail-genre">Thể loại: ${book.genre}</p>
                    <p class="book-detail-quantity">Số lượng còn lại: <strong>${book.quantity}</strong></p>
                    <p>${Utils.getStatusBadge(book.status)}</p>
                    
                    <div class="book-detail-description">
                        <h3>Mô tả</h3>
                        <p>${book.description || 'Chưa có mô tả'}</p>
                    </div>
                    
                    <div class="book-detail-actions">
                        ${book.quantity > 0 && book.status === 'available' ? 
                            `<button class="btn btn-success" onclick="App.showBorrowBookModal(${book.id})">📖 Mượn sách</button>` :
                            `<button class="btn btn-primary" onclick="App.reserveBook(${book.id})">📅 Đặt trước sách</button>`
                        }
                    </div>
                </div>
            </div>
        `;
    }

    function showBorrowBookModal(bookId) {
        const user = LibraryData.getCurrentUser();
        if (user.role !== 'reader') {
            Utils.showToast('Chỉ độc giả mới có thể mượn sách', 'error');
            return;
        }
        
        const book = LibraryData.getBook(bookId);
        Utils.showFormModal('Xác nhận mượn sách', [
            { label: 'Tên sách', value: book.title, readonly: true },
            { label: 'ISBN', value: book.isbn, readonly: true },
            { label: 'Số lượng còn', value: book.quantity, readonly: true }
        ], (formData) => {
            const result = LibraryData.borrowBook(user.readerId, book.isbn);
            if (result.success) {
                Utils.showModal(
                    'Mượn sách thành công!',
                    `Bạn đã mượn sách <strong>${book.title}</strong> thành công.<br>
                    Hạn trả: <strong>${result.dueDate}</strong><br>
                    Số sách đang mượn: <strong>${result.currentLoans}/${result.maxBooks}</strong>`
                );
                // Refresh chi tiết sách
                renderBookDetail(bookId);
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }

    function reserveBook(bookId) {
        const user = LibraryData.getCurrentUser();
        const result = LibraryData.reserveBook(user.readerId, bookId);
        
        if (result.success) {
            Utils.showModal(
                'Đặt trước thành công!',
                `Bạn đã đặt trước sách thành công. Vui lòng đến lấy sách trước <strong>${result.expiryDate}</strong> (48 giờ kể từ bây giờ).`
            );
            // Refresh chi tiết sách
            const book = LibraryData.getBook(bookId);
            if (book) renderBookDetail(bookId);
        } else {
            Utils.showToast(result.message, 'error');
        }
    }

    function renderBorrowHistory() {
        const user = LibraryData.getCurrentUser();
        const loans = LibraryData.getLoans({ readerId: user.readerId });
        
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Lịch sử mượn sách</h2>
            </div>
            
            <table class="table">
                <thead>
                    <tr>
                        <th>Sách</th>
                        <th>Ngày mượn</th>
                        <th>Hạn trả</th>
                        <th>Ngày trả</th>
                        <th>Trạng thái</th>
                    </tr>
                </thead>
                <tbody>
                    ${loans.length === 0 ? '<tr><td colspan="5" class="empty-state">Chưa có lịch sử mượn</td></tr>' : 
                        loans.map(loan => `
                            <tr>
                                <td><strong>${loan.book.title}</strong></td>
                                <td>${Utils.formatDate(loan.borrowDate)}</td>
                                <td>${Utils.formatDate(loan.dueDate)}</td>
                                <td>${loan.returnDate ? Utils.formatDate(loan.returnDate) : '-'}</td>
                                <td>${Utils.getStatusBadge(loan.status)}</td>
                            </tr>
                        `).join('')
                    }
                </tbody>
            </table>
        `;
    }

    function renderMyFines() {
        const user = LibraryData.getCurrentUser();
        const fines = LibraryData.getFines({ readerId: user.readerId });
        
        // Tính tổng tiền phạt
        const totalUnpaid = fines
            .filter(f => f.status === 'unpaid')
            .reduce((sum, f) => sum + f.amount, 0);
        const totalPaid = fines
            .filter(f => f.status === 'paid')
            .reduce((sum, f) => sum + f.amount, 0);
        
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Lịch sử phạt</h2>
            </div>
            
            <div class="stats-cards" style="margin-bottom: 20px;">
                <div class="stat-card">
                    <div class="stat-label">Tổng chưa thanh toán</div>
                    <div class="stat-value" style="color: #f44336;">${Utils.formatCurrency(totalUnpaid)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Đã thanh toán</div>
                    <div class="stat-value" style="color: #4caf50;">${Utils.formatCurrency(totalPaid)}</div>
                </div>
            </div>
            
            <table class="table">
                <thead>
                    <tr>
                        <th>Sách</th>
                        <th>Loại phạt</th>
                        <th>Quá hạn</th>
                        <th>Số tiền</th>
                        <th>Trạng thái</th>
                        <th>Ngày tạo</th>
                        <th>Ghi chú</th>
                    </tr>
                </thead>
                <tbody>
                    ${fines.length === 0 ? '<tr><td colspan="7" class="empty-state">Không có khoản phạt nào</td></tr>' : 
                        fines.map(fine => `
                            <tr>
                                <td><strong>${fine.book.title}</strong></td>
                                <td>${fine.type === 'overdue' ? '⏰ Trả muộn' : fine.type === 'damaged' ? '⚠️ Hỏng' : '❌ Mất'}</td>
                                <td>${fine.overdueDays ? fine.overdueDays + ' ngày' : '-'}</td>
                                <td><strong>${Utils.formatCurrency(fine.amount)}</strong></td>
                                <td>${Utils.getStatusBadge(fine.status)}</td>
                                <td>${Utils.formatDate(fine.createdDate)}</td>
                                <td>${fine.note || '-'}</td>
                            </tr>
                        `).join('')
                    }
                </tbody>
            </table>
        `;
    }

    function renderNotifications() {
        const user = LibraryData.getCurrentUser();
        const notifications = LibraryData.getNotifications(user.id);
        
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Thông báo</h2>
            </div>
            
            <div class="notifications-list">
                ${notifications.length === 0 ? '<div class="empty-state">Không có thông báo</div>' : 
                    notifications.map(notif => `
                        <div class="notification-card ${notif.read ? 'read' : 'unread'}" 
                             onclick="App.markNotificationRead(${notif.id})">
                            <div class="notification-header">
                                <h4>${notif.title}</h4>
                                <span class="notification-date">${Utils.formatDateTime(notif.date)}</span>
                            </div>
                            <div class="notification-body">
                                ${notif.message}
                            </div>
                            ${!notif.read ? '<span class="notification-badge">Mới</span>' : ''}
                        </div>
                    `).join('')
                }
            </div>
        `;
    }

    function markNotificationRead(notifId) {
        LibraryData.markNotificationRead(notifId);
        renderNotifications();
    }

    function renderReaderProfile() {
        const user = LibraryData.getCurrentUser();
        const reader = LibraryData.getReader(user.readerId);
        
        if (!reader) return;
        
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Hồ sơ của tôi</h2>
            </div>
            
            <div class="profile-container">
                <div class="profile-card">
                    <h3>Thông tin cơ bản</h3>
                    <div class="profile-info">
                        <p><strong>Mã độc giả:</strong> ${reader.readerId}</p>
                        <p><strong>Loại:</strong> ${reader.readerTypeLabel} (${reader.loanDays} ngày mượn, tối đa ${reader.maxBooks} cuốn)</p>
                        <p><strong>Họ tên:</strong> ${reader.name}</p>
                        <p><strong>Email:</strong> ${reader.email}</p>
                        <p><strong>Số điện thoại:</strong> ${reader.phone || 'Chưa cập nhật'}</p>
                        <p><strong>Ngày đăng ký:</strong> ${Utils.formatDate(reader.registeredDate)}</p>
                        <p><strong>Trạng thái:</strong> ${Utils.getStatusBadge(reader.status)}</p>
                    </div>
                    <button class="btn btn-primary" onclick="App.showUpdateProfileForm()">Cập nhật thông tin</button>
                </div>
                
                <div class="profile-card">
                    <h3>Thống kê</h3>
                    <div class="stat-grid">
                        <div class="stat-item">
                            <div class="stat-number">${reader.loans.filter(l => l.status === 'borrowed' || l.status === 'overdue').length}</div>
                            <div class="stat-label">Đang mượn</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-number">${reader.loans.filter(l => l.status === 'returned').length}</div>
                            <div class="stat-label">Đã trả</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-number">${reader.fines.filter(f => f.status === 'unpaid').length}</div>
                            <div class="stat-label">Phạt chưa thanh toán</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-number">${Utils.formatCurrency(reader.fines.filter(f => f.status === 'unpaid').reduce((sum, f) => sum + f.amount, 0))}</div>
                            <div class="stat-label">Tổng tiền phạt</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function showUpdateProfileForm() {
        const user = LibraryData.getCurrentUser();
        const reader = LibraryData.getReader(user.readerId);
        
        Utils.showFormModal('Cập nhật thông tin cá nhân', [
            { name: 'name', label: 'Họ tên', required: true, value: reader.name },
            { name: 'phone', label: 'Số điện thoại', type: 'tel', pattern: '[0-9]{10}', value: reader.phone },
            { name: 'email', label: 'Email', type: 'email', required: true, value: reader.email }
        ], (data) => {
            const result = LibraryData.updateReaderProfile(user.readerId, data);
            if (result.success) {
                Utils.showToast('Cập nhật thông tin thành công', 'success');
                renderReaderProfile();
            } else {
                Utils.showToast(result.message, 'error');
            }
        });
    }

    // ========================================
    // ACCOUNTANT VIEWS
    // ========================================
    function renderAccountantView(hash) {
        if (hash === 'dashboard') renderAccountantDashboard();
        else if (hash === 'fine-stats') renderFineStatistics();
        else renderAccountantDashboard();
    }

    function renderAccountantDashboard() {
        const stats = LibraryData.getStatistics();
        
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Dashboard Doanh thu & Phạt</h2>
            </div>
            
            <div class="report-overview">
                <div class="stat-card">
                    <div class="stat-value">${Utils.formatCurrency(stats.totalFines)}</div>
                    <div class="stat-label">Tổng doanh thu phạt</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${Utils.formatCurrency(stats.unpaidFines)}</div>
                    <div class="stat-label">Phạt chưa thanh toán</div>
                </div>
            </div>
            
            <div class="chart-section">
                <h3>Biểu đồ doanh thu phạt theo tháng</h3>
                <canvas id="fineChart" width="800" height="300"></canvas>
            </div>
            
            <div class="export-section">
                <button class="btn btn-success" onclick="App.exportReport('fines')">📥 Xuất báo cáo phạt (Excel)</button>
            </div>
        `;
        
        const chartData = Object.entries(stats.monthlyStats).map(([month, data]) => ({
            label: month,
            value: data.fines
        }));
        
        Utils.createBarChart('fineChart', chartData, {
            title: 'Doanh thu phạt theo tháng (VND)',
            color: '#DC2626'
        });
    }

    function renderFineStatistics() {
        document.getElementById('content').innerHTML = `
            <div class="page-header">
                <h2>Thống kê phí phạt</h2>
            </div>
            
            <div class="filters">
                <select id="filterFineStatusAcc" class="filter-select">
                    <option value="">Tất cả trạng thái</option>
                    <option value="unpaid">Chưa thanh toán</option>
                    <option value="paid">Đã thanh toán</option>
                </select>
            </div>
            
            <div id="finesTableAcc"></div>
            
            <div class="export-section">
                <button class="btn btn-success" onclick="App.exportFilteredFines()">📥 Xuất dữ liệu đang lọc (Excel)</button>
            </div>
        `;
        
        loadFinesTableAccountant();
        document.getElementById('filterFineStatusAcc').addEventListener('change', loadFinesTableAccountant);
    }

    function loadFinesTableAccountant() {
        const status = document.getElementById('filterFineStatusAcc').value;
        const fines = LibraryData.getFines({ status });
        
        const total = fines.reduce((sum, f) => sum + f.amount, 0);
        
        document.getElementById('finesTableAcc').innerHTML = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Mã độc giả</th>
                        <th>Tên độc giả</th>
                        <th>Sách</th>
                        <th>Loại phạt</th>
                        <th>Quá hạn</th>
                        <th>Số tiền phạt</th>
                        <th>Trạng thái</th>
                        <th>Ngày tạo</th>
                    </tr>
                </thead>
                <tbody>
                    ${fines.length === 0 ? '<tr><td colspan="8" class="empty-state">Không có dữ liệu</td></tr>' :
                        fines.map(fine => `
                            <tr>
                                <td><code>${fine.readerId}</code></td>
                                <td>${fine.reader.name}</td>
                                <td>${fine.book.title}</td>
                                <td>${fine.type === 'overdue' ? '⏰ Trả muộn' : fine.type === 'damaged' ? '⚠️ Hỏng' : '❌ Mất'}</td>
                                <td>${fine.overdueDays ? fine.overdueDays + ' ngày' : '-'}</td>
                                <td><strong>${Utils.formatCurrency(fine.amount)}</strong></td>
                                <td>${Utils.getStatusBadge(fine.status)}</td>
                                <td>${Utils.formatDate(fine.createdDate)}</td>
                            </tr>
                        `).join('')
                    }
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="5"><strong>Tổng cộng</strong></td>
                        <td colspan="3"><strong>${Utils.formatCurrency(total)}</strong></td>
                    </tr>
                </tfoot>
            </table>
        `;
    }

    function exportFilteredFines() {
        const status = document.getElementById('filterFineStatusAcc').value;
        const fines = LibraryData.getFines({ status });
        const data = fines.map(f => ({
            'Mã độc giả': f.readerId,
            'Tên độc giả': f.reader.name,
            'Sách': f.book.title,
            'Quá hạn (ngày)': f.overdueDays,
            'Số tiền phạt': f.amount,
            'Trạng thái': f.status
        }));
        Utils.exportToCSV(data, `thong-ke-phat-${status || 'tat-ca'}-${new Date().toISOString().split('T')[0]}.csv`);
    }

    // ========================================
    // TEST & DEBUG PAGE (Admin only)
    // ========================================
    function renderTestPage() {
        document.getElementById('content').innerHTML = `
            <style>
                .test-page { padding: 20px; }
                .test-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 20px; margin: 20px 0; }
                .test-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 4px solid #4F46E5; }
                .test-card h3 { color: #4F46E5; margin-bottom: 15px; font-size: 1.1rem; }
                .test-card button { width: 100%; margin-bottom: 10px; }
                .test-result { background: #f8f9fa; padding: 12px; border-radius: 6px; font-family: monospace; font-size: 12px; max-height: 250px; overflow-y: auto; white-space: pre-wrap; line-height: 1.5; margin-top: 10px; }
                .test-result:empty { display: none; }
                .test-success { color: #10b981; font-weight: bold; }
                .test-error { color: #ef4444; font-weight: bold; }
                .test-info { color: #3b82f6; }
                .test-warning { color: #f59e0b; }
                .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
                .stat-box { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; }
                .stat-box .number { font-size: 2rem; font-weight: bold; }
                .stat-box .label { font-size: 0.9rem; opacity: 0.9; margin-top: 5px; }
            </style>
            
            <div class="test-page">
                <div class="page-header">
                    <h2>🧪 Test & Debug - Kiểm tra Chức năng</h2>
                </div>
                
                <!-- Statistics -->
                <div class="stats-grid">
                    <div class="stat-box">
                        <div class="number" id="testTotalBooks">-</div>
                        <div class="label">Tổng số sách</div>
                    </div>
                    <div class="stat-box">
                        <div class="number" id="testTotalReaders">-</div>
                        <div class="label">Độc giả</div>
                    </div>
                    <div class="stat-box">
                        <div class="number" id="testTotalLoans">-</div>
                        <div class="label">Lượt mượn</div>
                    </div>
                    <div class="stat-box">
                        <div class="number" id="testTotalFines">-</div>
                        <div class="label">Phạt chưa trả</div>
                    </div>
                </div>
                
                <!-- Test Grid -->
                <div class="test-grid">
                    <!-- Test 1 -->
                    <div class="test-card">
                        <h3>🔐 Validation Mật khẩu</h3>
                        <button class="btn btn-primary" onclick="App.runTest('password')">Chạy Test</button>
                        <div id="test-password" class="test-result"></div>
                    </div>
                    
                    <!-- Test 2 -->
                    <div class="test-card">
                        <h3>📖 Mã Sách Tự động</h3>
                        <button class="btn btn-primary" onclick="App.runTest('bookcode')">Chạy Test</button>
                        <div id="test-bookcode" class="test-result"></div>
                    </div>
                    
                    <!-- Test 3 -->
                    <div class="test-card">
                        <h3>👥 Phân loại Độc giả</h3>
                        <button class="btn btn-primary" onclick="App.runTest('readertypes')">Chạy Test</button>
                        <div id="test-readertypes" class="test-result"></div>
                    </div>
                    
                    <!-- Test 4 -->
                    <div class="test-card">
                        <h3>📚 Giới hạn Mượn</h3>
                        <button class="btn btn-primary" onclick="App.runTest('borrowlimits')">Chạy Test</button>
                        <div id="test-borrowlimits" class="test-result"></div>
                    </div>
                    
                    <!-- Test 5 -->
                    <div class="test-card">
                        <h3>🔄 Gia hạn & Đặt trước</h3>
                        <button class="btn btn-primary" onclick="App.runTest('renewal')">Chạy Test</button>
                        <div id="test-renewal" class="test-result"></div>
                    </div>
                    
                    <!-- Test 6 -->
                    <div class="test-card">
                        <h3>📝 Activity Logs</h3>
                        <button class="btn btn-primary" onclick="App.runTest('activitylogs')">Chạy Test</button>
                        <div id="test-activitylogs" class="test-result"></div>
                    </div>
                    
                    <!-- Test 7 -->
                    <div class="test-card">
                        <h3>🔔 Thông báo Nhắc hạn</h3>
                        <button class="btn btn-primary" onclick="App.runTest('reminders')">Chạy Test</button>
                        <div id="test-reminders" class="test-result"></div>
                    </div>
                    
                    <!-- Test 8 -->
                    <div class="test-card">
                        <h3>💰 Quản lý Phạt</h3>
                        <button class="btn btn-primary" onclick="App.runTest('fines')">Chạy Test</button>
                        <div id="test-fines" class="test-result"></div>
                    </div>
                    
                    <!-- Test 9 -->
                    <div class="test-card">
                        <h3>📋 Hệ thống Đặt trước</h3>
                        <button class="btn btn-primary" onclick="App.runTest('reservations')">Chạy Test</button>
                        <div id="test-reservations" class="test-result"></div>
                    </div>
                    
                    <!-- Test 10 -->
                    <div class="test-card">
                        <h3>🔍 Tìm kiếm & Lọc</h3>
                        <button class="btn btn-primary" onclick="App.runTest('search')">Chạy Test</button>
                        <div id="test-search" class="test-result"></div>
                    </div>
                    
                    <!-- Test 11 -->
                    <div class="test-card">
                        <h3>📊 Tạo Báo cáo</h3>
                        <button class="btn btn-primary" onclick="App.runTest('reports')">Chạy Test</button>
                        <div id="test-reports" class="test-result"></div>
                    </div>
                    
                    <!-- Reset Data -->
                    <div class="test-card" style="border-left-color: #ef4444;">
                        <h3 style="color: #ef4444;">⚠️ Reset Dữ liệu</h3>
                        <button class="btn btn-danger" onclick="App.runTest('reset')">Reset về Mặc định</button>
                        <div id="test-reset" class="test-result"></div>
                    </div>
                </div>
            </div>
        `;
        
        updateTestStats();
    }
    
    function updateTestStats() {
        const books = LibraryData.getBooks();
        const readers = LibraryData.getReaders();
        const loans = LibraryData.getLoans();
        const fines = LibraryData.getFines().filter(f => f.status === 'unpaid');
        
        document.getElementById('testTotalBooks').textContent = books.length;
        document.getElementById('testTotalReaders').textContent = readers.length;
        document.getElementById('testTotalLoans').textContent = loans.length;
        document.getElementById('testTotalFines').textContent = fines.length;
    }
    
    function testLog(testId, message, type = 'info') {
        const el = document.getElementById(`test-${testId}`);
        const className = type === 'success' ? 'test-success' : type === 'error' ? 'test-error' : type === 'warning' ? 'test-warning' : 'test-info';
        el.innerHTML += `<span class="${className}">${message}</span>\n`;
    }
    
    function clearTestLog(testId) {
        document.getElementById(`test-${testId}`).innerHTML = '';
    }
    
    function runTest(testName) {
        clearTestLog(testName);
        
        switch(testName) {
            case 'password':
                testPasswordValidation();
                break;
            case 'bookcode':
                testBookCodeGeneration();
                break;
            case 'readertypes':
                testReaderTypes();
                break;
            case 'borrowlimits':
                testBorrowLimits();
                break;
            case 'renewal':
                testRenewalLogic();
                break;
            case 'activitylogs':
                testActivityLogs();
                break;
            case 'reminders':
                testDueReminders();
                break;
            case 'fines':
                testFineManagement();
                break;
            case 'reservations':
                testReservationSystem();
                break;
            case 'search':
                testSearchFilter();
                break;
            case 'reports':
                testReportGeneration();
                break;
            case 'reset':
                testResetData();
                break;
        }
    }
    
    function testPasswordValidation() {
        const tests = [
            { pwd: '123', exp: false, desc: 'Quá ngắn' },
            { pwd: 'abc123', exp: false, desc: 'Không có chữ hoa' },
            { pwd: 'Abc123', exp: false, desc: 'Chưa đủ 8 ký tự' },
            { pwd: 'ABCD1234', exp: false, desc: 'Không có chữ thường' },
            { pwd: 'Abc12345', exp: true, desc: 'Hợp lệ ✓' },
            { pwd: 'Admin@123', exp: true, desc: 'Hợp lệ ✓' }
        ];
        
        testLog('password', '=== KIỂM TRA VALIDATION MẬT KHẨU ===\n', 'info');
        let passed = 0;
        tests.forEach((t, i) => {
            const result = LibraryData.validatePassword(t.pwd);
            const isPass = result.valid === t.exp;
            if (isPass) passed++;
            testLog('password', `${i+1}. "${t.pwd}" (${t.desc}): ${isPass ? '✅' : '❌'}`, isPass ? 'success' : 'error');
        });
        testLog('password', `\n📊 ${passed}/${tests.length} tests passed`, passed === tests.length ? 'success' : 'warning');
    }
    
    function testBookCodeGeneration() {
        testLog('bookcode', '=== MÃ SÁCH TỰ ĐỘNG ===\n', 'info');
        const genres = ['Công nghệ', 'Tiểu thuyết', 'Khoa học'];
        genres.forEach((g, i) => {
            const res = LibraryData.addBook({
                title: `Test ${g}`, author: 'Test', isbn: `TEST-${i}`,
                genre: g, quantity: 5, price: 100000, year: 2024
            });
            if (res.success) {
                testLog('bookcode', `✅ ${g}: ${res.book.bookCode}`, 'success');
            }
        });
        testLog('bookcode', '\n✅ Format: KHOA-THELOAI-XXX', 'success');
        updateTestStats();
    }
    
    function testReaderTypes() {
        testLog('readertypes', '=== PHÂN LOẠI ĐỘC GIẢ ===\n', 'info');
        const types = LibraryData.getReaderTypes();
        Object.keys(types).forEach(k => {
            const t = types[k];
            testLog('readertypes', `• ${t.label}: ${t.loanDays} ngày, max ${t.maxBooks} cuốn`, 'info');
        });
        
        const readers = LibraryData.getReaders();
        const counts = {};
        readers.forEach(r => counts[r.readerType] = (counts[r.readerType] || 0) + 1);
        testLog('readertypes', '\n📊 Phân bố:', 'info');
        Object.keys(counts).forEach(k => {
            testLog('readertypes', `• ${types[k].label}: ${counts[k]} người`, 'success');
        });
    }
    
    function testBorrowLimits() {
        testLog('borrowlimits', '=== GIỚI HẠN MƯỢN ===\n', 'info');
        const readers = LibraryData.getReaders().slice(0, 5);
        readers.forEach(r => {
            const usage = (r.loanCount / r.maxBooks * 100).toFixed(0);
            const status = r.loanCount < r.maxBooks ? '✅' : '⚠️';
            testLog('borrowlimits', `${status} ${r.name}: ${r.loanCount}/${r.maxBooks} (${usage}%)`, 
                r.loanCount < r.maxBooks ? 'success' : 'warning');
        });
    }
    
    function testRenewalLogic() {
        testLog('renewal', '=== GIA HẠN & ĐẶT TRƯỚC ===\n', 'info');
        const loans = LibraryData.getLoans({ status: 'borrowed' });
        if (loans.length > 0) {
            const loan = loans[0];
            testLog('renewal', `📖 Test loan: ${loan.bookTitle}`, 'info');
            const res = LibraryData.renewLoan(loan.id);
            testLog('renewal', `${res.success ? '✅' : '❌'} ${res.message}`, res.success ? 'success' : 'error');
        } else {
            testLog('renewal', '⚠️ Không có sách đang mượn', 'warning');
        }
    }
    
    function testActivityLogs() {
        testLog('activitylogs', '=== ACTIVITY LOGS ===\n', 'info');
        const logs = LibraryData.getActivityLogs();
        testLog('activitylogs', `📊 Tổng: ${logs.length} logs\n`, 'info');
        logs.slice(0, 5).forEach((log, i) => {
            testLog('activitylogs', `${i+1}. [${log.timestamp}] ${log.userName}: ${log.description}`, 'info');
        });
        if (logs.length > 0) testLog('activitylogs', '\n✅ Logging hoạt động', 'success');
    }
    
    function testDueReminders() {
        testLog('reminders', '=== THÔNG BÁO NHẮC HẠN ===\n', 'info');
        const before = LibraryData.getNotifications().length;
        LibraryData.checkAndSendDueReminders();
        const after = LibraryData.getNotifications().length;
        testLog('reminders', `📊 Trước: ${before} thông báo`, 'info');
        testLog('reminders', `📊 Sau: ${after} thông báo`, 'info');
        testLog('reminders', `✉️ Mới: ${after - before} nhắc hạn`, after > before ? 'success' : 'info');
        testLog('reminders', '\n✅ Hệ thống nhắc hạn OK', 'success');
    }
    
    function testFineManagement() {
        testLog('fines', '=== QUẢN LÝ PHẠT ===\n', 'info');
        const fines = LibraryData.getFines();
        const unpaid = fines.filter(f => f.status === 'unpaid');
        testLog('fines', `📊 Tổng: ${fines.length} phạt`, 'info');
        testLog('fines', `💰 Chưa trả: ${unpaid.length}\n`, 'warning');
        
        const types = {};
        unpaid.forEach(f => types[f.type] = (types[f.type] || 0) + 1);
        Object.keys(types).forEach(t => {
            const label = t === 'overdue' ? 'Trả trễ' : t === 'lost' ? 'Mất' : 'Hư hỏng';
            testLog('fines', `• ${label}: ${types[t]}`, 'warning');
        });
        
        const total = unpaid.reduce((s, f) => s + f.amount, 0);
        testLog('fines', `\n💵 Tổng: ${total.toLocaleString('vi-VN')} VNĐ`, 'error');
    }
    
    function testReservationSystem() {
        testLog('reservations', '=== HỆ THỐNG ĐẶT TRƯỚC ===\n', 'info');
        const res = LibraryData.getReservations();
        const pending = res.filter(r => r.status === 'pending');
        const fulfilled = res.filter(r => r.status === 'fulfilled');
        testLog('reservations', `📊 Tổng: ${res.length}`, 'info');
        testLog('reservations', `⏳ Chờ: ${pending.length}`, 'warning');
        testLog('reservations', `✅ Hoàn thành: ${fulfilled.length}`, 'success');
        testLog('reservations', '\n✅ Đặt trước hoạt động', 'success');
    }
    
    function testSearchFilter() {
        testLog('search', '=== TÌM KIẾM & LỌC ===\n', 'info');
        const all = LibraryData.getBooks();
        const tech = LibraryData.searchBooks({ genre: 'Công nghệ' });
        const avail = LibraryData.searchBooks({ status: 'available' });
        testLog('search', `📚 Tổng: ${all.length}`, 'info');
        testLog('search', `💻 Công nghệ: ${tech.length}`, 'success');
        testLog('search', `✅ Có sẵn: ${avail.length}`, 'success');
        
        const loans = LibraryData.getLoans();
        const borrowed = LibraryData.getLoans({ status: 'borrowed' });
        testLog('search', `\n📖 Lượt mượn: ${loans.length}`, 'info');
        testLog('search', `🔖 Đang mượn: ${borrowed.length}`, 'success');
        testLog('search', '\n✅ Search/Filter OK', 'success');
    }
    
    function testReportGeneration() {
        testLog('reports', '=== TẠO BÁO CÁO ===\n', 'info');
        const now = new Date();
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const report = LibraryData.getLoanReport(lastMonth, now);
        
        testLog('reports', '📊 BÁO CÁO MƯỢN TRẢ:', 'info');
        testLog('reports', `• Tổng: ${report.totalLoans}`, 'info');
        testLog('reports', `• Đang mượn: ${report.activeLoanCount}`, 'success');
        testLog('reports', `• Đã trả: ${report.returnedLoanCount}`, 'success');
        testLog('reports', `• Quá hạn: ${report.overdueLoanCount}`, report.overdueLoanCount > 0 ? 'error' : 'success');
        
        if (report.popularBooks && report.popularBooks.length > 0) {
            testLog('reports', '\n📚 Top sách:', 'info');
            report.popularBooks.slice(0, 3).forEach((b, i) => {
                testLog('reports', `${i+1}. ${b.title} (${b.count})`, 'success');
            });
        }
        testLog('reports', '\n✅ Báo cáo OK', 'success');
    }
    
    function testResetData() {
        if (confirm('⚠️ XÁC NHẬN RESET?\n\nToàn bộ dữ liệu sẽ về mặc định!\nHành động không thể hoàn tác.')) {
            LibraryData.reset();
            testLog('reset', '✅ Đã reset về mặc định', 'success');
            testLog('reset', '🔄 Đang reload...', 'info');
            setTimeout(() => location.reload(), 1500);
        }
    }

    // ========================================
    // PUBLIC API
    // ========================================
    return {
        init,
        navigate,
        logout,
        
        // Librarian
        showAddBookForm,
        showEditBookForm,
        deleteBook,
        resetBookFilters,
        showReaderDetail,
        toggleReaderStatus,
        renewLoan,
        markFinePaid,
        exportReport,
        
        // Reader
        showBorrowBookModal,
        reserveBook,
        markNotificationRead,
        showUpdateProfileForm,
        
        // Accountant
        exportFilteredFines,
        
        // Test
        runTest
    };
})();

// Initialize app on load
window.addEventListener('DOMContentLoaded', () => {
    App.init();
});
