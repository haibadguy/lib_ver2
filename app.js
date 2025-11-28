// Main Application Logic

const app = {
    currentUser: null,
    currentPage: 'dashboard',
    storageSyncPrompted: false,

    // Initialize app
    init() {
        this.checkSession();
        this.setupEventListeners();
    },

    // Check if user is logged in
    checkSession() {
        const session = localStorage.getItem('library_session');
        if (session) {
            const sessionData = JSON.parse(session);
            const sessionTime = new Date(sessionData.time);
            const now = new Date();
            const diffMinutes = (now - sessionTime) / (1000 * 60);

            // Session timeout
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

    // Login
    login() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            Utils.showAlert('Vui lòng nhập đầy đủ thông tin!', 'danger');
            return;
        }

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

        // Save session
        const sessionData = {
            user: user,
            role: user.role,
            time: new Date().toISOString()
        };
        localStorage.setItem('library_session', JSON.stringify(sessionData));

        this.currentUser = user;
        
        // Check due dates and send reminders (only for librarian)
        if (user.role === 'librarian') {
            Utils.checkDueDatesAndNotify();
        }
        
        Utils.showAlert(`Đăng nhập thành công! Xin chào ${user.name}`, 'success');
        this.showMainApp();
    },

    // Logout
    logout() {
        localStorage.removeItem('library_session');
        this.currentUser = null;
        this.showLoginScreen();
        Utils.showAlert('Đã đăng xuất!', 'info');
    },

    // Show Login Screen
    showLoginScreen() {
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('mainApp').classList.add('hidden');
    },

    // Show Main App
    showMainApp() {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');

        // Update user info in header
        document.getElementById('userName').textContent = this.currentUser.name;
        document.getElementById('userRole').textContent = this.getRoleLabel(this.currentUser.role);
        document.getElementById('userAvatar').textContent = this.currentUser.name.charAt(0).toUpperCase();

        // Render menu
        this.renderMenu();

        // Navigate to default page based on role
        if (this.currentUser.role === 'reader') {
            this.navigate('search');
        } else {
            this.navigate('dashboard');
        }
    },

    // Get Role Label
    getRoleLabel(role) {
        const labels = {
            librarian: 'Thủ thư',
            reader: 'Độc giả',
            accountant: 'Kế toán'
        };
        return labels[role] || role;
    },

    // Render Menu based on role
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

    // Navigate to page
    navigate(page) {
        this.currentPage = page;
        this.renderMenu();

        const content = document.getElementById('content');
        
        switch(page) {
            case 'dashboard':
                content.innerHTML = UI.renderDashboard();
                break;
            case 'books':
                content.innerHTML = UI.renderBookManagement();
                break;
            case 'readers':
                content.innerHTML = UI.renderReaderManagement();
                break;
            case 'borrowings':
                content.innerHTML = UI.renderBorrowingManagement();
                break;
            case 'search':
                content.innerHTML = UI.renderBookManagement();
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

    // Render Profile
    renderProfile() {
        const user = this.currentUser;
        return `
            <div class="page-title">
                <h2>👤 Thông tin cá nhân</h2>
            </div>

            <div class="card">
                <div class="card-header">Thông tin tài khoản</div>
                <p><strong>Mã:</strong> ${user.id}</p>
                <p><strong>Họ tên:</strong> ${user.name}</p>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Số điện thoại:</strong> ${user.phone}</p>
                <p><strong>Vai trò:</strong> ${this.getRoleLabel(user.role)}</p>
                ${user.readerType ? `<p><strong>Loại độc giả:</strong> ${UI.getReaderTypeLabel(user.readerType)}</p>` : ''}
                <p><strong>Trạng thái:</strong> ${Utils.getStatusBadge(user.status)}</p>
                
                <button class="btn btn-small btn-warning" onclick="app.showEditProfileModal()">
                    Cập nhật thông tin
                </button>
            </div>
        `;
    },

    // Show Edit Profile Modal
    showEditProfileModal() {
        const user = this.currentUser;
        const content = `
            <div class="modal-header">✏️ Cập nhật thông tin cá nhân</div>
            <form onsubmit="app.saveProfile(event)">
                <div class="form-group">
                    <label>Họ tên</label>
                    <input type="text" id="profileName" value="${user.name}" required>
                </div>
                <div class="form-group">
                    <label>Số điện thoại</label>
                    <input type="tel" id="profilePhone" value="${user.phone}" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="profileEmail" value="${user.email}" required>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Lưu</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        this.showModal(content);
    },

    // Save Profile
    saveProfile(event) {
        event.preventDefault();
        
        const phone = document.getElementById('profilePhone').value;
        const email = document.getElementById('profileEmail').value;

        if (!Utils.validatePhone(phone)) {
            Utils.showAlert('Số điện thoại không hợp lệ!', 'danger');
            return;
        }

        if (!Utils.validateEmail(email)) {
            Utils.showAlert('Email không hợp lệ!', 'danger');
            return;
        }

        const updates = {
            name: document.getElementById('profileName').value,
            phone: phone,
            email: email
        };

        DB.update('users', this.currentUser.id, updates);
        this.currentUser = { ...this.currentUser, ...updates };

        Utils.showAlert('Cập nhật thông tin thành công!', 'success');
        this.closeModal();
        this.navigate('profile');
    },

    // Show Register Modal
    showRegisterModal() {
        const content = `
            <div class="modal-header">📝 Đăng ký tài khoản mới</div>
            <form onsubmit="app.register(event)">
                <div class="form-group">
                    <label>Họ tên *</label>
                    <input type="text" id="regName" required>
                </div>
                <div class="form-group">
                    <label>Mã sinh viên/giảng viên/nhân viên *</label>
                    <input type="text" id="regId" required>
                </div>
                <div class="form-group">
                    <label>Email trường cấp *</label>
                    <input type="email" id="regEmail" required>
                </div>
                <div class="form-group">
                    <label>Số điện thoại *</label>
                    <input type="tel" id="regPhone" required>
                </div>
                <div class="form-group">
                    <label>Loại độc giả *</label>
                    <select id="regType" required>
                        <option value="student">Sinh viên</option>
                        <option value="teacher">Giảng viên</option>
                        <option value="staff">Nhân viên</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Mật khẩu * (Tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường, số)</label>
                    <input type="password" id="regPassword" required>
                </div>
                <div class="form-group">
                    <label>Xác nhận mật khẩu *</label>
                    <input type="password" id="regPasswordConfirm" required>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Đăng ký</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        this.showModal(content);
    },

    // Register new account
    register(event) {
        event.preventDefault();

        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const passwordConfirm = document.getElementById('regPasswordConfirm').value;
        const phone = document.getElementById('regPhone').value;
        const userId = document.getElementById('regId').value;

        // Validate
        if (!Utils.validateEmail(email)) {
            Utils.showAlert('Email không hợp lệ!', 'danger');
            return;
        }

        if (DB.find('users', u => u.email === email)) {
            Utils.showAlert('Email đã được đăng ký!', 'danger');
            return;
        }

        if (!Utils.validatePassword(password)) {
            Utils.showAlert('Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số!', 'danger');
            return;
        }

        if (password !== passwordConfirm) {
            Utils.showAlert('Mật khẩu xác nhận không khớp!', 'danger');
            return;
        }

        if (!Utils.validatePhone(phone)) {
            Utils.showAlert('Số điện thoại không hợp lệ!', 'danger');
            return;
        }

        // Create new user
        const newUser = {
            id: userId,
            name: document.getElementById('regName').value,
            email: email,
            password: password,
            phone: phone,
            role: 'reader',
            readerType: document.getElementById('regType').value,
            status: 'ACTIVE'
        };

        DB.add('users', newUser);

        // Send verification email (simulated)
        const otp = Utils.generateOTP();
        Utils.sendEmail(email, 'Xác thực tài khoản', `Mã OTP của bạn là: ${otp}`);

        Utils.showAlert('Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.', 'success');
        this.closeModal();
    },

    // Show Modal
    showModal(content) {
        const modal = document.getElementById('modal');
        const modalContent = document.getElementById('modalContent');
        modalContent.innerHTML = content;
        modal.classList.add('active');
    },

    // Close Modal
    closeModal() {
        document.getElementById('modal').classList.remove('active');
    },

    // Setup Event Listeners
    setupEventListeners() {
        // Close modal on outside click
        document.getElementById('modal').addEventListener('click', (e) => {
            if (e.target.id === 'modal') {
                this.closeModal();
            }
        });

        // Enter key on login
        document.getElementById('loginPassword')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.login();
            }
        });

        window.addEventListener('storage', (event) => {
            if (!event.key || !event.key.startsWith('library_')) return;
            if (this.storageSyncPrompted) return;

            this.storageSyncPrompted = true;
            const shouldReload = confirm('Dữ liệu đã thay đổi ở một tab khác. Tải lại trang để đồng bộ?');
            if (shouldReload) {
                window.location.reload();
            } else {
                this.storageSyncPrompted = false;
            }
        });
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
