// UI Rendering Functions

const UI = {
    // Render Dashboard
    renderDashboard() {
        const user = app.currentUser;
        const bookTitles = DB.get('bookTitles');
        const users = DB.get('users');
        const borrowings = DB.get('borrowings');
        const fines = DB.get('fines');

        let content = `
            <div class="page-title">
                <h2>📊 Trang chủ</h2>
            </div>
        `;

        // Thống kê chỉ hiển thị cho thủ thư và kế toán
        if (user.role === 'librarian' || user.role === 'accountant') {
            const totalBooks = bookTitles.reduce((sum, book) => sum + book.totalCopies, 0);
            const availableBooks = bookTitles.reduce((sum, book) => sum + book.availableCopies, 0);
            const borrowedBooks = borrowings.filter(b => b.status === 'BORROWED').length;
            const overdueBooks = borrowings.filter(b => {
                if (b.status !== 'BORROWED') return false;
                return Utils.getOverdueDays(b.dueDate) > 0;
            }).length;
            const totalFines = fines.reduce((sum, fine) => sum + fine.amount, 0);

            content += `
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon blue">📚</div>
                        <div class="stat-info">
                            <h3>${totalBooks}</h3>
                            <p>Tổng số sách</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon green">✅</div>
                        <div class="stat-info">
                            <h3>${availableBooks}</h3>
                            <p>Sách có sẵn</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon orange">📖</div>
                        <div class="stat-info">
                            <h3>${borrowedBooks}</h3>
                            <p>Đang mượn</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon red">⚠️</div>
                        <div class="stat-info">
                            <h3>${overdueBooks}</h3>
                            <p>Quá hạn</p>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header">💰 Thống kê phí phạt</div>
                    <p style="font-size: 24px; color: #dc3545; font-weight: bold;">
                        ${Utils.formatCurrency(totalFines)}
                    </p>
                </div>
            `;
        }

        // Hiển thị danh sách sách mượn gần đây (tất cả user đều thấy)
        content += `
            <div class="card">
                <div class="card-header">📋 Sách mượn gần đây</div>
                ${this.renderBorrowingsTable(borrowings.slice(-5).reverse())}
            </div>
        `;

        return content;
    },

    // Render Book Management
    renderBookManagement() {
        const bookTitles = DB.get('bookTitles');
        
        return `
            <div class="page-title">
                <h2>📚 Quản lý sách</h2>
                <button class="btn btn-small btn-success" onclick="UI.showAddBookModal()">+ Thêm đầu sách</button>
            </div>

            <div class="search-bar">
                <input type="text" id="bookSearch" placeholder="Tìm kiếm sách (tên, tác giả, ISBN...)" 
                    onkeyup="UI.searchBooks()">
            </div>

            <div id="bookList">
                ${this.renderBookGrid(bookTitles)}
            </div>
        `;
    },

    // Render Book Grid
    renderBookGrid(books) {
        if (books.length === 0) {
            return '<p class="text-center">Không tìm thấy sách nào.</p>';
        }

        return `
            <div class="book-grid">
                ${books.map(book => `
                    <div class="book-card" onclick="UI.showBookDetail('${book.id}')">
                        <div class="book-cover">${book.coverImage || '📕'}</div>
                        <div class="book-info">
                            <div class="book-title">${book.title}</div>
                            <div class="book-author">${book.author}</div>
                            <small style="color: #999;">Mã: ${book.id}</small><br>
                            <small style="color: ${book.availableCopies > 0 ? '#28a745' : '#dc3545'};">Có sẵn: ${book.availableCopies}</small>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    // Search Books
    searchBooks() {
        const query = document.getElementById('bookSearch').value.toLowerCase();
        const bookTitles = DB.get('bookTitles');
        
        const filtered = bookTitles.filter(book => 
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query) ||
            book.isbn.includes(query) ||
            book.id.toLowerCase().includes(query)
        );

        document.getElementById('bookList').innerHTML = this.renderBookGrid(filtered);
    },

    // Show Book Detail Modal
    showBookDetail(bookId) {
        const book = DB.find('bookTitles', b => b.id === bookId);
        if (!book) return;

        const copies = DB.filter('bookCopies', c => c.titleId === bookId);
        const user = app.currentUser;

        let content = `
            <div class="modal-header">📖 Chi tiết sách</div>
            <div style="margin-bottom: 20px;">
                <div style="font-size: 72px; text-align: center; margin: 20px 0;">
                    ${book.coverImage || '📕'}
                </div>
                <h3>${book.title}</h3>
                <p><strong>Tác giả:</strong> ${book.author}</p>
                <p><strong>Mã đầu sách:</strong> ${book.id}</p>
                <p><strong>ISBN:</strong> ${book.isbn}</p>
                <p><strong>Thể loại:</strong> ${book.category}</p>
                <p><strong>Năm XB:</strong> ${book.year}</p>
                <p><strong>Nhà XB:</strong> ${book.publisher}</p>
                <p><strong>Ngôn ngữ:</strong> ${book.language}</p>
                <p><strong>Giá bìa:</strong> ${Utils.formatCurrency(book.price)}</p>
                <p><strong>Số sách có sẵn:</strong> <span style="color: ${book.availableCopies > 0 ? '#28a745' : '#dc3545'}; font-weight: bold; font-size: 18px;">${book.availableCopies}</span></p>
            </div>
        `;

        // Chỉ thủ thư mới thấy danh sách bản sách chi tiết
        if (user.role === 'librarian') {
            content += `
                <div class="card-header">Danh sách bản sách</div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Mã bản sách</th>
                                <th>Vị trí</th>
                                <th>Tình trạng</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${copies.map(copy => `
                                <tr>
                                    <td>${copy.id}</td>
                                    <td>${copy.location}</td>
                                    <td>${Utils.getConditionBadge(copy.condition)}</td>
                                    <td>${Utils.getStatusBadge(copy.status)}</td>
                                    <td>
                                        <button class="btn btn-small btn-warning" onclick="UI.showEditCopyModal('${copy.id}')">Sửa</button>
                                        <button class="btn btn-small btn-danger" onclick="UI.deleteCopy('${copy.id}')">Xóa</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }

        content += `
            <div class="modal-footer">
                ${user.role === 'librarian' ? `
                    <button class="btn btn-small btn-success" onclick="UI.showAddCopyModal('${bookId}')">+ Thêm bản sách</button>
                    <button class="btn btn-small btn-warning" onclick="UI.showEditBookModal('${bookId}')">Sửa đầu sách</button>
                    <button class="btn btn-small btn-danger" onclick="UI.deleteBookTitle('${bookId}')">Xóa đầu sách</button>
                ` : ''}
                ${user.role === 'reader' ? `
                    ${book.availableCopies > 0 ? `
                        <button class="btn btn-small btn-success" onclick="UI.requestBook('${bookId}')">Đặt sách</button>
                    ` : `
                        <button class="btn btn-small btn-info" onclick="UI.reserveBook('${bookId}')">Đặt trước</button>
                    `}
                ` : ''}
                <button class="btn btn-small btn-secondary" onclick="app.closeModal()">Đóng</button>
            </div>
        `;

        app.showModal(content);
    },

    // Render Reader Management
    renderReaderManagement() {
        const readers = DB.filter('users', u => u.role === 'reader');

        return `
            <div class="page-title">
                <h2>👥 Quản lý độc giả</h2>
                <button class="btn btn-small btn-success" onclick="UI.showAddReaderModal()">+ Thêm độc giả</button>
            </div>

            <div class="search-bar">
                <input type="text" id="readerSearch" placeholder="Tìm kiếm độc giả..." 
                    onkeyup="UI.searchReaders()">
            </div>

            <div class="table-container" id="readerList">
                ${this.renderReadersTable(readers)}
            </div>
        `;
    },

    // Render Readers Table
    renderReadersTable(readers) {
        return `
            <table>
                <thead>
                    <tr>
                        <th>Mã độc giả</th>
                        <th>Họ tên</th>
                        <th>Email</th>
                        <th>Số điện thoại</th>
                        <th>Loại độc giả</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    ${readers.map(reader => `
                        <tr>
                            <td>${reader.id}</td>
                            <td>${reader.name}</td>
                            <td>${reader.email}</td>
                            <td>${reader.phone}</td>
                            <td>${this.getReaderTypeLabel(reader.readerType)}</td>
                            <td>${Utils.getStatusBadge(reader.status)}</td>
                            <td class="action-buttons">
                                <button class="btn btn-small btn-info" onclick="UI.showReaderDetail('${reader.id}')">Chi tiết</button>
                                <button class="btn btn-small btn-warning" onclick="UI.showEditReaderModal('${reader.id}')">Sửa</button>
                                ${reader.status === 'ACTIVE' ? 
                                    `<button class="btn btn-small btn-danger" onclick="UI.toggleReaderStatus('${reader.id}')">Khóa</button>` :
                                    `<button class="btn btn-small btn-success" onclick="UI.toggleReaderStatus('${reader.id}')">Kích hoạt</button>`
                                }
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    },

    // Get Reader Type Label
    getReaderTypeLabel(type) {
        const labels = {
            student: 'Sinh viên',
            teacher: 'Giảng viên',
            staff: 'Nhân viên'
        };
        return labels[type] || type;
    },

    // Render Borrowing Management
    renderBorrowingManagement() {
        const borrowings = DB.get('borrowings');

        return `
            <div class="page-title">
                <h2>📋 Quản lý mượn trả</h2>
                <button class="btn btn-small btn-success" onclick="UI.showBorrowModal()">+ Tạo phiếu mượn</button>
            </div>

            <div class="table-container">
                ${this.renderBorrowingsTable(borrowings)}
            </div>
        `;
    },

    // Render Borrowings Table
    renderBorrowingsTable(borrowings) {
        if (borrowings.length === 0) {
            return '<p class="text-center">Không có phiếu mượn nào.</p>';
        }

        const user = app.currentUser;

        return `
            <table>
                <thead>
                    <tr>
                        <th>Mã mượn</th>
                        <th>Độc giả</th>
                        <th>Sách</th>
                        <th>Ngày mượn</th>
                        <th>Hạn trả</th>
                        <th>Trạng thái</th>
                        ${user.role === 'librarian' ? '<th>Thao tác</th>' : ''}
                    </tr>
                </thead>
                <tbody>
                    ${borrowings.map(b => {
                        const reader = DB.find('users', u => u.id === b.readerId);
                        const copy = DB.find('bookCopies', c => c.id === b.copyId);
                        const book = copy ? DB.find('bookTitles', t => t.id === copy.titleId) : null;
                        const overdueDays = Utils.getOverdueDays(b.dueDate);

                        return `
                            <tr>
                                <td>${b.id}</td>
                                <td>${reader ? reader.name : 'N/A'}</td>
                                <td>${book ? book.title : 'N/A'}</td>
                                <td>${Utils.formatDate(b.borrowDate)}</td>
                                <td>
                                    ${Utils.formatDate(b.dueDate)}
                                    ${overdueDays > 0 && b.status === 'BORROWED' ? 
                                        `<br><span class="badge badge-danger">Quá hạn ${overdueDays} ngày</span>` : ''}
                                </td>
                                <td>${Utils.getStatusBadge(b.status)}</td>
                                ${user.role === 'librarian' ? `
                                    <td class="action-buttons">
                                        ${b.status === 'BORROWED' ? `
                                            <button class="btn btn-small btn-success" onclick="UI.showReturnModal('${b.id}')">Trả sách</button>
                                            ${Utils.canRenew(b) ? 
                                                `<button class="btn btn-small btn-info" onclick="UI.renewBook('${b.id}')">Gia hạn</button>` :
                                                ''
                                            }
                                        ` : ''}
                                    </td>
                                ` : ''}
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    },

    // Render My Books (for readers)
    renderMyBooks() {
        const user = app.currentUser;
        const borrowings = DB.filter('borrowings', b => 
            b.readerId === user.id && b.status === 'BORROWED'
        );
        const reservations = DB.filter('reservations', r => 
            r.readerId === user.id && r.status === 'WAITING'
        );

        // Tính số sách còn có thể mượn
        const limits = Utils.getReaderLimits(user.readerType);
        const currentBorrowed = borrowings.length;
        const canBorrowMore = limits.maxBooks - currentBorrowed;

        let content = `
            <div class="page-title">
                <h2>📚 Sách của tôi</h2>
            </div>

            <div class="card">
                <div class="card-header">📊 Thông tin mượn sách</div>
                <div style="padding: 15px;">
                    <p><strong>Loại độc giả:</strong> ${
                        user.readerType === 'student' ? '👨‍🎓 Sinh viên' : 
                        user.readerType === 'teacher' ? '👨‍🏫 Giảng viên' : 
                        '👔 Nhân viên'
                    }</p>
                    <p><strong>Đang mượn:</strong> ${currentBorrowed} / ${limits.maxBooks} cuốn</p>
                    <p><strong>Còn có thể mượn:</strong> <span style="color: ${canBorrowMore > 0 ? '#28a745' : '#dc3545'}; font-weight: bold; font-size: 18px;">${canBorrowMore} cuốn</span></p>
                    <p><strong>Thời gian mượn:</strong> ${limits.borrowDays} ngày</p>
                </div>
            </div>

            <div class="page-title mt-20">
                <h2>📖 Sách đang mượn</h2>
            </div>

            <div class="table-container">
                ${this.renderBorrowingsTable(borrowings)}
            </div>
        `;

        // Add reservations section if any
        if (reservations.length > 0) {
            content += `
                <div class="page-title mt-20">
                    <h2>📋 Sách đã đặt trước</h2>
                </div>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Mã đặt trước</th>
                                <th>Tên sách</th>
                                <th>Ngày đặt</th>
                                <th>Vị trí hàng đợi</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reservations.map(res => {
                                const book = DB.find('bookTitles', b => b.id === res.titleId);
                                return `
                                    <tr>
                                        <td>${res.id}</td>
                                        <td>${book ? book.title : 'N/A'}</td>
                                        <td>${Utils.formatDate(res.reserveDate)}</td>
                                        <td>Vị trí ${res.position}</td>
                                        <td>
                                            <button class="btn btn-small btn-danger" onclick="UI.cancelReservation('${res.id}')">Hủy đặt</button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }

        return content;
    },

    // Render Reports
    renderReports() {
        return `
            <div class="page-title">
                <h2>📊 Báo cáo & Thống kê</h2>
            </div>

            <div class="card">
                <div class="card-header">Chọn loại báo cáo</div>
                <button class="btn btn-small" onclick="UI.showBorrowingReport()">📋 Báo cáo mượn trả</button>
                <button class="btn btn-small" onclick="UI.showViolationReport()">⚠️ Báo cáo vi phạm</button>
                <button class="btn btn-small" onclick="UI.showInventoryReport()">📦 Báo cáo tồn kho</button>
                <button class="btn btn-small" onclick="UI.showRevenueReport()">💰 Báo cáo doanh thu</button>
            </div>

            <div id="reportContent"></div>
        `;
    },

    // Show Borrowing Report
    showBorrowingReport() {
        const borrowings = DB.get('borrowings');
        const reportData = borrowings.map(b => {
            const reader = DB.find('users', u => u.id === b.readerId);
            const copy = DB.find('bookCopies', c => c.id === b.copyId);
            const book = copy ? DB.find('bookTitles', t => t.id === copy.titleId) : null;

            return {
                'Mã mượn': b.id,
                'Độc giả': reader ? reader.name : 'N/A',
                'Sách': book ? book.title : 'N/A',
                'Ngày mượn': b.borrowDate,
                'Hạn trả': b.dueDate,
                'Trạng thái': b.status
            };
        });

        document.getElementById('reportContent').innerHTML = `
            <div class="card mt-20">
                <div class="card-header">
                    📋 Báo cáo mượn trả
                    <button class="btn btn-small btn-success" onclick="Utils.exportToCSV(${JSON.stringify(reportData)}, 'BaoCaoMuonTra')" style="float: right;">
                        📥 Xuất Excel
                    </button>
                </div>
                <p>Tổng số phiếu mượn: <strong>${borrowings.length}</strong></p>
            </div>
        `;
    },

    // Show Add Book Modal
    showAddBookModal() {
        const content = `
            <div class="modal-header">➕ Thêm đầu sách mới</div>
            <form onsubmit="UI.saveNewBook(event)">
                <div class="form-row">
                    <div class="form-group">
                        <label>Tên sách *</label>
                        <input type="text" id="bookTitle" required>
                    </div>
                    <div class="form-group">
                        <label>Tác giả *</label>
                        <input type="text" id="bookAuthor" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Thể loại *</label>
                        <input type="text" id="bookCategory" required>
                    </div>
                    <div class="form-group">
                        <label>Năm xuất bản *</label>
                        <input type="number" id="bookYear" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>ISBN *</label>
                        <input type="text" id="bookISBN" required>
                    </div>
                    <div class="form-group">
                        <label>Nhà xuất bản *</label>
                        <input type="text" id="bookPublisher" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Ngôn ngữ *</label>
                        <input type="text" id="bookLanguage" value="Tiếng Việt" required>
                    </div>
                    <div class="form-group">
                        <label>Giá bìa (VNĐ) *</label>
                        <input type="number" id="bookPrice" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Ảnh bìa (emoji)</label>
                    <input type="text" id="bookCover" placeholder="📕" maxlength="2">
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Lưu</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        app.showModal(content);
    },

    // Save New Book
    saveNewBook(event) {
        event.preventDefault();
        
        const isbn = document.getElementById('bookISBN').value.trim();
        
        // Validate ISBN format (10 or 13 digits)
        if (!Utils.validateISBN(isbn)) {
            Utils.showAlert('ISBN không hợp lệ! ISBN phải có 10 hoặc 13 chữ số.', 'danger');
            return;
        }
        
        // Check duplicate ISBN
        const existingBook = DB.find('bookTitles', b => b.isbn === isbn);
        if (existingBook) {
            Utils.showAlert(`ISBN ${isbn} đã tồn tại cho sách "${existingBook.title}"!`, 'danger');
            return;
        }
        
        const category = document.getElementById('bookCategory').value;
        const newId = `CNTT-${category.substring(0, 4).toUpperCase()}-${DB.generateId('bookTitles', '').substring(3)}`;

        const newBook = {
            id: newId,
            title: document.getElementById('bookTitle').value,
            author: document.getElementById('bookAuthor').value,
            category: category,
            year: parseInt(document.getElementById('bookYear').value),
            isbn: isbn,
            publisher: document.getElementById('bookPublisher').value,
            language: document.getElementById('bookLanguage').value,
            price: parseInt(document.getElementById('bookPrice').value),
            coverImage: document.getElementById('bookCover').value || '📕',
            totalCopies: 0,
            availableCopies: 0
        };

        DB.add('bookTitles', newBook);
        DB.addLog(app.currentUser.id, 'CREATE_BOOK', `Tạo đầu sách ${newId}`, { bookId: newId });
        Utils.showAlert('Thêm đầu sách thành công!', 'success');
        app.closeModal();
        app.navigate('books');
    },

    // ==================== CHỨC NĂNG SỬA ĐẦU SÁCH ====================
    showEditBookModal(bookId) {
        const book = DB.find('bookTitles', b => b.id === bookId);
        if (!book) return;

        const content = `
            <div class="modal-header">✏️ Sửa đầu sách</div>
            <form onsubmit="UI.saveEditBook(event, '${bookId}')">
                <div class="form-row">
                    <div class="form-group">
                        <label>Tên sách *</label>
                        <input type="text" id="bookTitle" value="${book.title}" required>
                    </div>
                    <div class="form-group">
                        <label>Tác giả *</label>
                        <input type="text" id="bookAuthor" value="${book.author}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Thể loại *</label>
                        <input type="text" id="bookCategory" value="${book.category}" required>
                    </div>
                    <div class="form-group">
                        <label>Năm xuất bản *</label>
                        <input type="number" id="bookYear" value="${book.year}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Nhà xuất bản *</label>
                        <input type="text" id="bookPublisher" value="${book.publisher}" required>
                    </div>
                    <div class="form-group">
                        <label>Ngôn ngữ *</label>
                        <input type="text" id="bookLanguage" value="${book.language}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Giá bìa (VNĐ) *</label>
                        <input type="number" id="bookPrice" value="${book.price}" required>
                    </div>
                    <div class="form-group">
                        <label>Ảnh bìa (emoji)</label>
                        <input type="text" id="bookCover" value="${book.coverImage}" maxlength="2">
                    </div>
                </div>
                <div class="form-group">
                    <label>Mô tả</label>
                    <textarea id="bookDescription" rows="3">${book.description || ''}</textarea>
                </div>
                <p style="color: #999; font-size: 13px;">* ISBN không thể thay đổi: ${book.isbn}</p>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Lưu</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        app.showModal(content);
    },

    saveEditBook(event, bookId) {
        event.preventDefault();
        
        const updates = {
            title: document.getElementById('bookTitle').value,
            author: document.getElementById('bookAuthor').value,
            category: document.getElementById('bookCategory').value,
            year: parseInt(document.getElementById('bookYear').value),
            publisher: document.getElementById('bookPublisher').value,
            language: document.getElementById('bookLanguage').value,
            price: parseInt(document.getElementById('bookPrice').value),
            coverImage: document.getElementById('bookCover').value,
            description: document.getElementById('bookDescription').value
        };

        DB.update('bookTitles', bookId, updates);
        DB.addLog(app.currentUser.id, 'UPDATE_BOOK', `Cập nhật đầu sách ${bookId}`, { bookId });
        Utils.showAlert('Cập nhật đầu sách thành công!', 'success');
        app.closeModal();
        this.showBookDetail(bookId);
    },

    // ==================== CHỨC NĂNG THÊM BẢN SÁCH ====================
    showAddCopyModal(titleId) {
        const book = DB.find('bookTitles', b => b.id === titleId);
        if (!book) return;

        const content = `
            <div class="modal-header">➕ Thêm bản sách cho "${book.title}"</div>
            <form onsubmit="UI.saveNewCopy(event, '${titleId}')">
                <div class="form-group">
                    <label>Mã bản sách * (duy nhất)</label>
                    <input type="text" id="copyId" placeholder="Ví dụ: BC030" required>
                </div>
                <div class="form-group">
                    <label>Vị trí kệ *</label>
                    <input type="text" id="copyLocation" placeholder="Ví dụ: A1-05" required>
                </div>
                <div class="form-group">
                    <label>Tình trạng vật lý *</label>
                    <select id="copyCondition" required>
                        <option value="NEW">Mới</option>
                        <option value="GOOD">Tốt</option>
                        <option value="FAIR">Hỏng nhẹ</option>
                        <option value="POOR">Hỏng nặng</option>
                    </select>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Lưu</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        app.showModal(content);
    },

    saveNewCopy(event, titleId) {
        event.preventDefault();
        
        const copyId = document.getElementById('copyId').value.trim();
        
        // Kiểm tra trùng mã
        if (DB.find('bookCopies', c => c.id === copyId)) {
            Utils.showAlert('Mã bản sách đã tồn tại!', 'danger');
            return;
        }

        const newCopy = {
            id: copyId,
            titleId: titleId,
            location: document.getElementById('copyLocation').value,
            condition: document.getElementById('copyCondition').value,
            status: 'AVAILABLE',
            dateAdded: Utils.getTodayDate()
        };

        DB.add('bookCopies', newCopy);
        DB.updateBookCopiesCount(titleId);
        DB.addLog(app.currentUser.id, 'ADD_COPY', `Thêm bản sách ${copyId}`, { copyId, titleId });
        
        Utils.showAlert('Thêm bản sách thành công!', 'success');
        app.closeModal();
        this.showBookDetail(titleId);
    },

    // ==================== CHỨC NĂNG SỬA BẢN SÁCH ====================
    showEditCopyModal(copyId) {
        const copy = DB.find('bookCopies', c => c.id === copyId);
        if (!copy) return;

        const content = `
            <div class="modal-header">✏️ Sửa bản sách ${copyId}</div>
            <form onsubmit="UI.saveEditCopy(event, '${copyId}')">
                <div class="form-group">
                    <label>Vị trí kệ *</label>
                    <input type="text" id="copyLocation" value="${copy.location}" required>
                </div>
                <div class="form-group">
                    <label>Tình trạng vật lý *</label>
                    <select id="copyCondition" required>
                        <option value="NEW" ${copy.condition === 'NEW' ? 'selected' : ''}>Mới</option>
                        <option value="GOOD" ${copy.condition === 'GOOD' ? 'selected' : ''}>Tốt</option>
                        <option value="FAIR" ${copy.condition === 'FAIR' ? 'selected' : ''}>Hỏng nhẹ</option>
                        <option value="POOR" ${copy.condition === 'POOR' ? 'selected' : ''}>Hỏng nặng</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Trạng thái *</label>
                    <select id="copyStatus" required>
                        <option value="AVAILABLE" ${copy.status === 'AVAILABLE' ? 'selected' : ''}>Có sẵn</option>
                        <option value="BORROWED" ${copy.status === 'BORROWED' ? 'selected' : ''}>Đang mượn</option>
                        <option value="RESERVED" ${copy.status === 'RESERVED' ? 'selected' : ''}>Đã đặt</option>
                        <option value="DAMAGED" ${copy.status === 'DAMAGED' ? 'selected' : ''}>Hư hỏng</option>
                        <option value="LOST" ${copy.status === 'LOST' ? 'selected' : ''}>Mất</option>
                        <option value="MAINTENANCE" ${copy.status === 'MAINTENANCE' ? 'selected' : ''}>Bảo trì</option>
                        <option value="RETIRED" ${copy.status === 'RETIRED' ? 'selected' : ''}>Ngưng lưu hành</option>
                    </select>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Lưu</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        app.showModal(content);
    },

    saveEditCopy(event, copyId) {
        event.preventDefault();
        
        const copy = DB.find('bookCopies', c => c.id === copyId);
        const updates = {
            location: document.getElementById('copyLocation').value,
            condition: document.getElementById('copyCondition').value,
            status: document.getElementById('copyStatus').value
        };

        DB.update('bookCopies', copyId, updates);
        DB.updateBookCopiesCount(copy.titleId);
        DB.addLog(app.currentUser.id, 'UPDATE_COPY', `Cập nhật bản sách ${copyId}`, { copyId });
        
        Utils.showAlert('Cập nhật bản sách thành công!', 'success');
        app.closeModal();
        this.showBookDetail(copy.titleId);
    },

    // ==================== CHỨC NĂNG XÓA BẢN SÁCH ====================
    deleteCopy(copyId) {
        const copy = DB.find('bookCopies', c => c.id === copyId);
        if (!copy) return;

        // Kiểm tra xem bản sách có đang được mượn không
        if (copy.status === 'BORROWED') {
            Utils.showAlert('Không thể xóa bản sách đang được mượn!', 'danger');
            return;
        }

        const hasHistory = DB.find('borrowings', b => b.copyId === copyId);
        if (hasHistory) {
            Utils.showAlert('Không thể xóa bản sách đã có lịch sử mượn trả!', 'danger');
            return;
        }

        if (!confirm(`Bạn có chắc chắn muốn xóa bản sách ${copyId}?`)) {
            return;
        }

        DB.delete('bookCopies', copyId);
        DB.updateBookCopiesCount(copy.titleId);
        DB.addLog(app.currentUser.id, 'DELETE_COPY', `Xóa bản sách ${copyId}`, { copyId });
        
        Utils.showAlert('Xóa bản sách thành công!', 'success');
        this.showBookDetail(copy.titleId);
    },

    // ==================== CHỨC NĂNG XÓA ĐẦU SÁCH ====================
    deleteBookTitle(titleId) {
        const book = DB.find('bookTitles', b => b.id === titleId);
        if (!book) return;

        // Kiểm tra xem đầu sách có bản sách nào không
        const copies = DB.filter('bookCopies', c => c.titleId === titleId);
        if (copies.length > 0) {
            Utils.showAlert(`Không thể xóa đầu sách! Còn ${copies.length} bản sách. Vui lòng xóa tất cả bản sách trước.`, 'danger');
            return;
        }

        const borrowings = DB.get('borrowings');
        const hasHistory = borrowings.some(b => {
            if (b.titleId) {
                return b.titleId === titleId;
            }
            const copyRef = DB.find('bookCopies', c => c.id === b.copyId);
            return copyRef ? copyRef.titleId === titleId : false;
        });

        if (hasHistory) {
            Utils.showAlert('Không thể xóa đầu sách vì đã phát sinh lịch sử mượn trả!', 'danger');
            return;
        }

        if (!confirm(`Bạn có chắc chắn muốn xóa đầu sách "${book.title}"?`)) {
            return;
        }

        // Xóa các reservation liên quan
        const reservations = DB.filter('reservations', r => r.titleId === titleId);
        reservations.forEach(res => {
            DB.delete('reservations', res.id);
        });

        DB.delete('bookTitles', titleId);
        DB.addLog(app.currentUser.id, 'DELETE_BOOK_TITLE', `Xóa đầu sách ${titleId}`, { titleId });
        
        Utils.showAlert('Xóa đầu sách thành công!', 'success');
        app.closeModal();
        app.navigate('books');
    },

    // ==================== QUẢN LÝ ĐỘC GIẢ ====================
    showReaderDetail(readerId) {
        const reader = DB.find('users', u => u.id === readerId);
        if (!reader) return;

        const borrowings = DB.filter('borrowings', b => b.readerId === readerId);
        const activeBorrowings = borrowings.filter(b => b.status === 'BORROWED');
        const fines = DB.filter('fines', f => f.readerId === readerId);
        const unpaidFines = fines.filter(f => f.status === 'UNPAID');

        const content = `
            <div class="modal-header">👤 Chi tiết độc giả</div>
            <div class="card">
                <h3>${reader.name}</h3>
                <p><strong>Mã:</strong> ${reader.id}</p>
                <p><strong>Email:</strong> ${reader.email}</p>
                <p><strong>Số điện thoại:</strong> ${reader.phone}</p>
                <p><strong>Loại:</strong> ${this.getReaderTypeLabel(reader.readerType)}</p>
                <p><strong>Trạng thái:</strong> ${Utils.getStatusBadge(reader.status)}</p>
                <p><strong>Ngày đăng ký:</strong> ${Utils.formatDate(reader.createdDate)}</p>
            </div>

            <div class="card mt-20">
                <div class="card-header">📊 Thống kê</div>
                <p>Sách đang mượn: <strong>${activeBorrowings.length}</strong></p>
                <p>Tổng lượt mượn: <strong>${borrowings.length}</strong></p>
                <p>Phí phạt chưa thanh toán: <strong style="color: #dc3545;">${Utils.formatCurrency(unpaidFines.reduce((sum, f) => sum + f.amount, 0))}</strong></p>
            </div>

            <div class="card mt-20">
                <div class="card-header">📋 Lịch sử mượn trả</div>
                <div class="table-container" style="max-height: 300px; overflow-y: auto;">
                    ${this.renderBorrowingsTable(borrowings.slice(-10).reverse())}
                </div>
            </div>

            <div class="modal-footer">
                <button class="btn btn-small btn-secondary" onclick="app.closeModal()">Đóng</button>
            </div>
        `;
        app.showModal(content);
    },

    showAddReaderModal() {
        const content = `
            <div class="modal-header">➕ Thêm độc giả mới</div>
            <form onsubmit="UI.saveNewReader(event)">
                <div class="form-group">
                    <label>Mã độc giả * (Mã SV/GV/NV)</label>
                    <input type="text" id="readerId" placeholder="Ví dụ: SV001, GV001, NV001" required>
                </div>
                <div class="form-group">
                    <label>Họ tên *</label>
                    <input type="text" id="readerName" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Email *</label>
                        <input type="email" id="readerEmail" required>
                    </div>
                    <div class="form-group">
                        <label>Số điện thoại *</label>
                        <input type="tel" id="readerPhone" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Loại độc giả *</label>
                    <select id="readerType" required>
                        <option value="student">Sinh viên (30 ngày, tối đa 10 cuốn)</option>
                        <option value="teacher">Giảng viên (90 ngày, tối đa 15 cuốn)</option>
                        <option value="staff">Nhân viên (60 ngày, tối đa 15 cuốn)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Mật khẩu *</label>
                    <input type="password" id="readerPassword" placeholder="Tối thiểu 8 ký tự" required>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Lưu</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        app.showModal(content);
    },

    saveNewReader(event) {
        event.preventDefault();
        
        const readerId = document.getElementById('readerId').value.trim();
        const email = document.getElementById('readerEmail').value;
        const phone = document.getElementById('readerPhone').value;
        const password = document.getElementById('readerPassword').value;

        // Validation
        if (DB.find('users', u => u.id === readerId)) {
            Utils.showAlert('Mã độc giả đã tồn tại!', 'danger');
            return;
        }

        if (DB.find('users', u => u.email === email)) {
            Utils.showAlert('Email đã được sử dụng!', 'danger');
            return;
        }

        if (!Utils.validateEmail(email)) {
            Utils.showAlert('Email không hợp lệ!', 'danger');
            return;
        }

        if (!Utils.validatePhone(phone)) {
            Utils.showAlert('Số điện thoại không hợp lệ!', 'danger');
            return;
        }

        if (!Utils.validatePassword(password)) {
            Utils.showAlert('Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số!', 'danger');
            return;
        }

        const newReader = {
            id: readerId,
            name: document.getElementById('readerName').value,
            email: email,
            phone: phone,
            password: password,
            role: 'reader',
            readerType: document.getElementById('readerType').value,
            status: 'ACTIVE',
            createdDate: Utils.getTodayDate()
        };

        DB.add('users', newReader);
        DB.addLog(app.currentUser.id, 'CREATE_READER', `Tạo độc giả ${readerId}`, { readerId });
        
        Utils.showAlert('Thêm độc giả thành công!', 'success');
        app.closeModal();
        app.navigate('readers');
    },

    showEditReaderModal(readerId) {
        const reader = DB.find('users', u => u.id === readerId);
        if (!reader) return;

        const content = `
            <div class="modal-header">✏️ Sửa thông tin độc giả</div>
            <form onsubmit="UI.saveEditReader(event, '${readerId}')">
                <div class="form-group">
                    <label>Họ tên *</label>
                    <input type="text" id="readerName" value="${reader.name}" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Email *</label>
                        <input type="email" id="readerEmail" value="${reader.email}" required>
                    </div>
                    <div class="form-group">
                        <label>Số điện thoại *</label>
                        <input type="tel" id="readerPhone" value="${reader.phone}" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Loại độc giả *</label>
                    <select id="readerType" required>
                        <option value="student" ${reader.readerType === 'student' ? 'selected' : ''}>Sinh viên</option>
                        <option value="teacher" ${reader.readerType === 'teacher' ? 'selected' : ''}>Giảng viên</option>
                        <option value="staff" ${reader.readerType === 'staff' ? 'selected' : ''}>Nhân viên</option>
                    </select>
                </div>
                <p style="color: #999; font-size: 13px;">* Mã độc giả không thể thay đổi: ${reader.id}</p>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Lưu</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        app.showModal(content);
    },

    saveEditReader(event, readerId) {
        event.preventDefault();
        
        const email = document.getElementById('readerEmail').value;
        const phone = document.getElementById('readerPhone').value;

        // Check email duplicate
        const existingUser = DB.find('users', u => u.email === email && u.id !== readerId);
        if (existingUser) {
            Utils.showAlert('Email đã được sử dụng bởi tài khoản khác!', 'danger');
            return;
        }

        if (!Utils.validateEmail(email)) {
            Utils.showAlert('Email không hợp lệ!', 'danger');
            return;
        }

        if (!Utils.validatePhone(phone)) {
            Utils.showAlert('Số điện thoại không hợp lệ!', 'danger');
            return;
        }

        const updates = {
            name: document.getElementById('readerName').value,
            email: email,
            phone: phone,
            readerType: document.getElementById('readerType').value
        };

        DB.update('users', readerId, updates);
        DB.addLog(app.currentUser.id, 'UPDATE_READER', `Cập nhật độc giả ${readerId}`, { readerId });
        
        Utils.showAlert('Cập nhật thông tin độc giả thành công!', 'success');
        app.closeModal();
        app.navigate('readers');
    },

    toggleReaderStatus(readerId) {
        const reader = DB.find('users', u => u.id === readerId);
        if (!reader) return;

        const newStatus = reader.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        const action = newStatus === 'INACTIVE' ? 'khóa' : 'kích hoạt';

        if (!confirm(`Bạn có chắc chắn muốn ${action} tài khoản ${reader.name}?`)) {
            return;
        }

        DB.update('users', readerId, { status: newStatus });
        DB.addLog(app.currentUser.id, 'TOGGLE_READER_STATUS', `${action} tài khoản ${readerId}`, { readerId, newStatus });
        
        Utils.showAlert(`${action} tài khoản thành công!`, 'success');
        app.navigate('readers');
    },

    searchReaders() {
        const query = document.getElementById('readerSearch').value.toLowerCase();
        const readers = DB.filter('users', u => u.role === 'reader');
        
        const filtered = readers.filter(reader => 
            reader.id.toLowerCase().includes(query) ||
            reader.name.toLowerCase().includes(query) ||
            reader.email.toLowerCase().includes(query) ||
            reader.phone.includes(query)
        );

        document.getElementById('readerList').innerHTML = this.renderReadersTable(filtered);
    },

    // ==================== MƯỢN TRẢ SÁCH ====================
    showBorrowModal() {
        const content = `
            <div class="modal-header">📋 Tạo phiếu mượn sách</div>
            <form onsubmit="UI.createBorrowing(event)">
                <div class="form-group">
                    <label>Mã độc giả *</label>
                    <input type="text" id="borrowReaderId" placeholder="Nhập mã độc giả" required>
                    <small id="readerInfo" style="color: #666;"></small>
                </div>
                <div class="form-group">
                    <label>Mã bản sách *</label>
                    <input type="text" id="borrowCopyId" placeholder="Nhập mã bản sách" required>
                    <small id="copyInfo" style="color: #666;"></small>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Tạo phiếu mượn</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        app.showModal(content);

        // Add event listeners for real-time validation
        setTimeout(() => {
            document.getElementById('borrowReaderId').addEventListener('blur', function() {
                const reader = DB.find('users', u => u.id === this.value);
                const info = document.getElementById('readerInfo');
                if (reader) {
                    const limits = Utils.getReaderLimits(reader.readerType);
                    info.textContent = `✓ ${reader.name} - ${UI.getReaderTypeLabel(reader.readerType)} (Tối đa ${limits.maxBooks} cuốn, ${limits.borrowDays} ngày)`;
                    info.style.color = '#28a745';
                } else {
                    info.textContent = '✗ Không tìm thấy độc giả';
                    info.style.color = '#dc3545';
                }
            });

            document.getElementById('borrowCopyId').addEventListener('blur', function() {
                const copy = DB.find('bookCopies', c => c.id === this.value);
                const info = document.getElementById('copyInfo');
                if (copy) {
                    const book = DB.find('bookTitles', b => b.id === copy.titleId);
                    if (copy.status === 'AVAILABLE') {
                        info.textContent = `✓ ${book.title} - ${Utils.getStatusBadge(copy.status)}`;
                        info.style.color = '#28a745';
                    } else {
                        info.textContent = `✗ Sách ${Utils.getStatusBadge(copy.status)} - Không thể mượn`;
                        info.style.color = '#dc3545';
                    }
                } else {
                    info.textContent = '✗ Không tìm thấy bản sách';
                    info.style.color = '#dc3545';
                }
            });
        }, 100);
    },

    createBorrowing(event) {
        event.preventDefault();
        
        const readerId = document.getElementById('borrowReaderId').value.trim();
        const copyId = document.getElementById('borrowCopyId').value.trim();

        // Validate reader
        const reader = DB.find('users', u => u.id === readerId);
        if (!reader) {
            Utils.showAlert('Không tìm thấy độc giả!', 'danger');
            return;
        }

        if (reader.status === 'INACTIVE') {
            Utils.showAlert('Tài khoản độc giả đã bị khóa!', 'danger');
            return;
        }

        // Check unpaid fines
        const unpaidFines = DB.filter('fines', f => f.readerId === readerId && f.status === 'UNPAID');
        if (unpaidFines.length > 0) {
            Utils.showAlert('Độc giả có phí phạt chưa thanh toán. Vui lòng thanh toán trước khi mượn sách!', 'danger');
            return;
        }

        // Check borrowing limit
        const activeBorrowings = DB.filter('borrowings', b => b.readerId === readerId && b.status === 'BORROWED');
        const limits = Utils.getReaderLimits(reader.readerType);
        
        if (activeBorrowings.length >= limits.maxBooks) {
            Utils.showAlert(`Độc giả đã mượn tối đa ${limits.maxBooks} cuốn sách!`, 'danger');
            return;
        }

        // Validate copy
        const copy = DB.find('bookCopies', c => c.id === copyId);
        if (!copy) {
            Utils.showAlert('Không tìm thấy bản sách!', 'danger');
            return;
        }

        let fulfilledReservation = null;
        if (copy.status !== 'AVAILABLE') {
            if (copy.status === 'RESERVED') {
                fulfilledReservation = DB.find('reservations', r =>
                    r.titleId === copy.titleId &&
                    r.readerId === readerId &&
                    r.status === 'NOTIFIED'
                );

                if (!fulfilledReservation) {
                    Utils.showAlert(`Bản sách đang ở trạng thái ${copy.status}, không thể mượn!`, 'danger');
                    return;
                }
            } else {
                Utils.showAlert(`Bản sách đang ở trạng thái ${copy.status}, không thể mượn!`, 'danger');
                return;
            }
        }

        // Create borrowing
        const today = new Date();
        const dueDate = new Date(today);
        dueDate.setDate(dueDate.getDate() + limits.borrowDays);

        const newBorrowing = {
            id: DB.generateId('borrowings', 'BOR'),
            readerId: readerId,
            copyId: copyId,
            titleId: copy.titleId,
            borrowDate: Utils.toLocalISODate(today),
            dueDate: Utils.toLocalISODate(dueDate),
            returnDate: null,
            status: 'BORROWED',
            renewalCount: 0,
            conditionBefore: copy.condition
        };

        DB.add('borrowings', newBorrowing);
        DB.update('bookCopies', copyId, { status: 'BORROWED' });
        DB.updateBookCopiesCount(copy.titleId);
        
        if (fulfilledReservation) {
            DB.update('reservations', fulfilledReservation.id, {
                status: 'COMPLETED',
                completedDate: Utils.getTodayDate()
            });

            const waitingReservations = DB.filter('reservations', r =>
                r.titleId === copy.titleId && r.status === 'WAITING'
            ).sort((a, b) => a.position - b.position);

            waitingReservations.forEach((res, index) => {
                DB.update('reservations', res.id, { position: index + 1 });
            });
        }
        DB.addLog(app.currentUser.id, 'CREATE_BORROWING', `Tạo phiếu mượn ${newBorrowing.id}`, { borrowingId: newBorrowing.id });

        // Send notification
        Utils.sendEmail(reader.email, 'Xác nhận mượn sách', 
            `Bạn đã mượn sách thành công. Hạn trả: ${Utils.formatDate(newBorrowing.dueDate)}`);

        Utils.showAlert('Tạo phiếu mượn thành công!', 'success');
        app.closeModal();
        app.navigate('borrowings');
    },

    showReturnModal(borrowingId) {
        const borrowing = DB.find('borrowings', b => b.id === borrowingId);
        if (!borrowing) return;

        const reader = DB.find('users', u => u.id === borrowing.readerId);
        const copy = DB.find('bookCopies', c => c.id === borrowing.copyId);
        const book = DB.find('bookTitles', b => b.id === copy.titleId);

        const overdueDays = Utils.getOverdueDays(borrowing.dueDate);
        let estimatedFine = 0;

        if (overdueDays > 0) {
            estimatedFine = overdueDays * 5000;
        }

        const content = `
            <div class="modal-header">📥 Trả sách - ${borrowingId}</div>
            <div class="card">
                <p><strong>Độc giả:</strong> ${reader.name}</p>
                <p><strong>Sách:</strong> ${book.title}</p>
                <p><strong>Ngày mượn:</strong> ${Utils.formatDate(borrowing.borrowDate)}</p>
                <p><strong>Hạn trả:</strong> ${Utils.formatDate(borrowing.dueDate)}</p>
                ${overdueDays > 0 ? `<p style="color: #dc3545;"><strong>Quá hạn:</strong> ${overdueDays} ngày</p>` : ''}
                ${estimatedFine > 0 ? `<p style="color: #dc3545;"><strong>Phí trả muộn:</strong> ${Utils.formatCurrency(estimatedFine)}</p>` : ''}
            </div>
            <form onsubmit="UI.processReturn(event, '${borrowingId}')">
                <div class="form-group">
                    <label>Tình trạng sách khi trả *</label>
                    <select id="returnCondition" required onchange="UI.calculateReturnFine('${borrowingId}', ${book.price})">
                        <option value="GOOD">Tốt - Không phạt</option>
                        <option value="FAIR">Hỏng nhẹ - Phạt 50% giá bìa (${Utils.formatCurrency(book.price * 0.5)})</option>
                        <option value="POOR">Hỏng nặng - Phạt 300% giá bìa (${Utils.formatCurrency(book.price * 3)})</option>
                        <option value="LOST">Mất sách - Phạt 300% giá bìa (${Utils.formatCurrency(book.price * 3)})</option>
                    </select>
                </div>
                <div id="fineCalculation" style="background: #fff3cd; padding: 15px; border-radius: 6px; margin: 15px 0;">
                    <strong>Tổng phí phạt:</strong> <span id="totalFine" style="color: #dc3545; font-size: 18px;">${Utils.formatCurrency(estimatedFine)}</span>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn btn-small btn-success">Xác nhận trả sách</button>
                    <button type="button" class="btn btn-small btn-secondary" onclick="app.closeModal()">Hủy</button>
                </div>
            </form>
        `;
        app.showModal(content);
    },

    calculateReturnFine(borrowingId, bookPrice) {
        const borrowing = DB.find('borrowings', b => b.id === borrowingId);
        const condition = document.getElementById('returnCondition').value;
        
        // Pass today as returnDate to calculate fine accurately
        const today = Utils.getTodayDate();
        const fine = Utils.calculateFine(borrowing.dueDate, condition, bookPrice, today);
        document.getElementById('totalFine').textContent = Utils.formatCurrency(fine);
    },

    processReturn(event, borrowingId) {
        event.preventDefault();
        
        const borrowing = DB.find('borrowings', b => b.id === borrowingId);
        const copy = DB.find('bookCopies', c => c.id === borrowing.copyId);
        const book = DB.find('bookTitles', b => b.id === copy.titleId);
        const reader = DB.find('users', u => u.id === borrowing.readerId);
        
        const returnCondition = document.getElementById('returnCondition').value;
        const today = Utils.getTodayDate();

        // Calculate fine with return date
        const fineAmount = Utils.calculateFine(borrowing.dueDate, returnCondition, book.price, today);
        const overdueDays = Utils.getOverdueDays(borrowing.dueDate, today);

        // Update borrowing
        DB.update('borrowings', borrowingId, {
            returnDate: today,
            status: 'RETURNED',
            conditionAfter: returnCondition
        });

        // Update copy status
        let newCopyStatus = 'AVAILABLE';
        if (returnCondition === 'POOR') newCopyStatus = 'DAMAGED';
        if (returnCondition === 'LOST') newCopyStatus = 'LOST';
        
        DB.update('bookCopies', copy.id, { 
            status: newCopyStatus,
            condition: returnCondition === 'LOST' ? copy.condition : returnCondition
        });

        // Create fine if needed
        if (fineAmount > 0) {
            const reasons = [];
            if (overdueDays > 0) reasons.push(`Trả muộn ${overdueDays} ngày`);
            if (returnCondition === 'FAIR') reasons.push('Hỏng nhẹ');
            if (returnCondition === 'POOR') reasons.push('Hỏng nặng');
            if (returnCondition === 'LOST') reasons.push('Mất sách');

            const newFine = {
                id: DB.generateId('fines', 'FINE'),
                borrowingId: borrowingId,
                readerId: borrowing.readerId,
                amount: fineAmount,
                reason: reasons.join(', '),
                type: overdueDays > 0 ? 'OVERDUE' : 'DAMAGE',
                status: 'UNPAID',
                createdDate: today,
                paidDate: null
            };
            DB.add('fines', newFine);
        }

        // Check reservation queue
        const reservations = DB.filter('reservations', r => 
            r.titleId === copy.titleId && r.status === 'WAITING'
        ).sort((a, b) => a.position - b.position);

        if (reservations.length > 0 && newCopyStatus === 'AVAILABLE') {
            const firstReservation = reservations[0];
            const reservedReader = DB.find('users', u => u.id === firstReservation.readerId);
            
            // Update copy to RESERVED
            DB.update('bookCopies', copy.id, { status: 'RESERVED' });
            
            // Update reservation
            const expiryDate = new Date();
            expiryDate.setHours(expiryDate.getHours() + 48);
            
            DB.update('reservations', firstReservation.id, {
                status: 'NOTIFIED',
                notifiedDate: today,
                expiryDate: expiryDate.toISOString()
            });

            // Send notification
            Utils.sendEmail(reservedReader.email, 'Sách đã sẵn sàng', 
                `Sách "${book.title}" đã sẵn sàng. Vui lòng đến lấy trong vòng 48 giờ.`);
        }

        DB.updateBookCopiesCount(copy.titleId);
        DB.addLog(app.currentUser.id, 'RETURN_BOOK', `Xác nhận trả sách ${borrowingId}`, { borrowingId });

        Utils.showAlert('Trả sách thành công!' + (fineAmount > 0 ? ` Phí phạt: ${Utils.formatCurrency(fineAmount)}` : ''), 'success');
        app.closeModal();
        app.navigate('borrowings');
    },

    renewBook(borrowingId) {
        const borrowing = DB.find('borrowings', b => b.id === borrowingId);
        if (!borrowing) return;

        // Check if can renew
        if (!Utils.canRenew(borrowing)) {
            Utils.showAlert('Không thể gia hạn! Sách đã được gia hạn hoặc có người đặt trước.', 'danger');
            return;
        }

        // Check if more than 2 days before due date
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(borrowing.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        const daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

        // Cannot renew if overdue
        if (daysLeft < 0) {
            Utils.showAlert('Không thể gia hạn! Sách đã quá hạn, vui lòng trả sách.', 'danger');
            return;
        }

        if (daysLeft < 2) {
            Utils.showAlert('Chỉ có thể gia hạn khi còn ít nhất 2 ngày đến hạn trả!', 'danger');
            return;
        }

        if (!confirm('Xác nhận gia hạn sách thêm 7 ngày?')) {
            return;
        }

        // Extend due date by 7 days
        const newDueDate = new Date(borrowing.dueDate);
        newDueDate.setDate(newDueDate.getDate() + 7);

        DB.update('borrowings', borrowingId, {
            dueDate: Utils.toLocalISODate(newDueDate),
            renewalCount: borrowing.renewalCount + 1
        });

        const reader = DB.find('users', u => u.id === borrowing.readerId);
        Utils.sendEmail(reader.email, 'Xác nhận gia hạn sách', 
            `Sách đã được gia hạn. Hạn trả mới: ${Utils.formatDate(Utils.toLocalISODate(newDueDate))}`);

        DB.addLog(app.currentUser.id, 'RENEW_BOOK', `Gia hạn sách ${borrowingId}`, { borrowingId });

        Utils.showAlert('Gia hạn sách thành công!', 'success');
        app.navigate('borrowings');
    },

    reserveBook(titleId) {
        const book = DB.find('bookTitles', b => b.id === titleId);
        if (!book) return;

        const reader = app.currentUser;
        if (reader.role !== 'reader') {
            Utils.showAlert('Chỉ độc giả mới có thể đặt trước sách!', 'danger');
            return;
        }

        // Check if book is really unavailable
        if (book.availableCopies > 0) {
            Utils.showAlert('Sách còn bản có sẵn, vui lòng mượn trực tiếp!', 'danger');
            return;
        }

        // Check if already reserved
        const existingReservation = DB.find('reservations', r => 
            r.readerId === reader.id && r.titleId === titleId && r.status === 'WAITING'
        );

        if (existingReservation) {
            Utils.showAlert('Bạn đã đặt trước sách này rồi!', 'warning');
            return;
        }

        // Get current queue position
        const currentReservations = DB.filter('reservations', r => 
            r.titleId === titleId && r.status === 'WAITING'
        );
        const position = currentReservations.length + 1;

        const newReservation = {
            id: DB.generateId('reservations', 'RES'),
            readerId: reader.id,
            titleId: titleId,
            reserveDate: Utils.getTodayDate(),
            status: 'WAITING',
            notifiedDate: null,
            expiryDate: null,
            position: position
        };

        DB.add('reservations', newReservation);
        DB.addLog(reader.id, 'RESERVE_BOOK', `Đặt trước sách ${titleId}`, { reservationId: newReservation.id });

        Utils.showAlert(`Đặt trước thành công! Vị trí trong hàng đợi: ${position}`, 'success');
        app.closeModal();
    },

    requestBook(titleId) {
        const book = DB.find('bookTitles', b => b.id === titleId);
        if (!book) return;

        const reader = app.currentUser;
        if (reader.role !== 'reader') {
            Utils.showAlert('Chỉ độc giả mới có thể đặt sách!', 'danger');
            return;
        }

        // Check if book is available
        if (book.availableCopies === 0) {
            Utils.showAlert('Sách hiện đã hết! Vui lòng chọn "Đặt trước" để xếp hàng đợi.', 'danger');
            return;
        }

        // Check if already reserved
        const existingReservation = DB.find('reservations', r => 
            r.readerId === reader.id && r.titleId === titleId && r.status === 'WAITING'
        );

        if (existingReservation) {
            Utils.showAlert('Bạn đã đặt sách này rồi!', 'warning');
            return;
        }

        if (!confirm(`Xác nhận đặt sách "${book.title}"?\n\nBạn có 48 giờ để đến thư viện lấy sách.`)) {
            return;
        }

        // Create reservation with position 1 (priority for available books)
        const position = 1;
        const newReservation = {
            id: DB.generateId('reservations', 'RES'),
            readerId: reader.id,
            titleId: titleId,
            reserveDate: Utils.getTodayDate(),
            notifyDate: null,
            status: 'WAITING',
            position: position
        };

        DB.add('reservations', newReservation);
        DB.addLog(reader.id, 'REQUEST_BOOK', `Đặt sách ${titleId}`, { reservationId: newReservation.id });

        Utils.sendEmail(reader.email, 'Xác nhận đặt sách', 
            `Bạn đã đặt sách "${book.title}" thành công. Vui lòng đến thư viện trong vòng 48 giờ để lấy sách.`);

        Utils.showAlert('Đặt sách thành công! Vui lòng đến thư viện trong vòng 48 giờ để lấy sách.', 'success');
        app.closeModal();
    },

    cancelReservation(reservationId) {
        const reservation = DB.find('reservations', r => r.id === reservationId);
        if (!reservation) return;

        if (!confirm('Bạn có chắc chắn muốn hủy đặt trước sách này?')) {
            return;
        }

        const titleId = reservation.titleId;

        // Delete reservation
        DB.delete('reservations', reservationId);

        // Update positions for remaining reservations
        const remainingReservations = DB.filter('reservations', r => 
            r.titleId === titleId && r.status === 'WAITING'
        ).sort((a, b) => new Date(a.reserveDate) - new Date(b.reserveDate));

        remainingReservations.forEach((res, index) => {
            DB.update('reservations', res.id, { position: index + 1 });
        });

        DB.addLog(app.currentUser.id, 'CANCEL_RESERVATION', `Hủy đặt trước ${reservationId}`, { reservationId });

        Utils.showAlert('Hủy đặt trước thành công!', 'success');
        app.navigate('mybooks');
    },

    // ==================== BÁO CÁO ====================
    showViolationReport() {
        const fines = DB.get('fines');
        const readers = DB.get('users');

        const violationData = fines.map(fine => {
            const reader = DB.find('users', u => u.id === fine.readerId);
            const borrowing = DB.find('borrowings', b => b.id === fine.borrowingId);
            
            return {
                'Mã phạt': fine.id,
                'Độc giả': reader ? reader.name : 'N/A',
                'Mã độc giả': fine.readerId,
                'Lý do': fine.reason,
                'Số tiền': fine.amount,
                'Trạng thái': fine.status,
                'Ngày tạo': fine.createdDate
            };
        });

        const totalViolations = fines.length;
        const unpaidCount = fines.filter(f => f.status === 'UNPAID').length;
        const totalUnpaid = fines.filter(f => f.status === 'UNPAID').reduce((sum, f) => sum + f.amount, 0);

        document.getElementById('reportContent').innerHTML = `
            <div class="card mt-20">
                <div class="card-header">
                    ⚠️ Báo cáo vi phạm
                    <button class="btn btn-small btn-success" onclick="Utils.exportToCSV(${JSON.stringify(violationData).replace(/"/g, '&quot;')}, 'BaoCaoViPham')" style="float: right;">
                        📥 Xuất Excel
                    </button>
                </div>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon red">⚠️</div>
                        <div class="stat-info">
                            <h3>${totalViolations}</h3>
                            <p>Tổng vi phạm</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon orange">💰</div>
                        <div class="stat-info">
                            <h3>${unpaidCount}</h3>
                            <p>Chưa thanh toán</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon red">💸</div>
                        <div class="stat-info">
                            <h3>${Utils.formatCurrency(totalUnpaid)}</h3>
                            <p>Tổng nợ</p>
                        </div>
                    </div>
                </div>
                <div class="table-container mt-20">
                    <table>
                        <thead>
                            <tr>
                                <th>Mã phạt</th>
                                <th>Độc giả</th>
                                <th>Lý do</th>
                                <th>Số tiền</th>
                                <th>Trạng thái</th>
                                <th>Ngày tạo</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${fines.map(f => {
                                const reader = DB.find('users', u => u.id === f.readerId);
                                return `
                                    <tr>
                                        <td>${f.id}</td>
                                        <td>${reader ? reader.name : 'N/A'}</td>
                                        <td>${f.reason}</td>
                                        <td>${Utils.formatCurrency(f.amount)}</td>
                                        <td>${Utils.getStatusBadge(f.status)}</td>
                                        <td>${Utils.formatDate(f.createdDate)}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    showInventoryReport() {
        const bookTitles = DB.get('bookTitles');
        const bookCopies = DB.get('bookCopies');

        const inventoryData = bookTitles.map(book => {
            const copies = DB.filter('bookCopies', c => c.titleId === book.id);
            const statusCount = {
                AVAILABLE: 0,
                BORROWED: 0,
                RESERVED: 0,
                DAMAGED: 0,
                LOST: 0,
                MAINTENANCE: 0,
                RETIRED: 0
            };

            copies.forEach(copy => {
                statusCount[copy.status] = (statusCount[copy.status] || 0) + 1;
            });

            return {
                'Mã sách': book.id,
                'Tên sách': book.title,
                'Có sẵn': statusCount.AVAILABLE,
                'Đang mượn': statusCount.BORROWED,
                'Đã đặt': statusCount.RESERVED,
                'Hư hỏng': statusCount.DAMAGED,
                'Mất': statusCount.LOST,
                'Bảo trì': statusCount.MAINTENANCE
            };
        });

        const totalBooks = bookCopies.length;
        const available = bookCopies.filter(c => c.status === 'AVAILABLE').length;
        const borrowed = bookCopies.filter(c => c.status === 'BORROWED').length;

        document.getElementById('reportContent').innerHTML = `
            <div class="card mt-20">
                <div class="card-header">
                    📦 Báo cáo tồn kho
                    <button class="btn btn-small btn-success" onclick="Utils.exportToCSV(${JSON.stringify(inventoryData).replace(/"/g, '&quot;')}, 'BaoCaoTonKho')" style="float: right;">
                        📥 Xuất Excel
                    </button>
                </div>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon blue">📚</div>
                        <div class="stat-info">
                            <h3>${totalBooks}</h3>
                            <p>Tổng bản sách</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon green">✅</div>
                        <div class="stat-info">
                            <h3>${available}</h3>
                            <p>Có sẵn</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon orange">📖</div>
                        <div class="stat-info">
                            <h3>${borrowed}</h3>
                            <p>Đang mượn</p>
                        </div>
                    </div>
                </div>
                <div class="table-container mt-20">
                    <table>
                        <thead>
                            <tr>
                                <th>Mã sách</th>
                                <th>Tên sách</th>
                                <th>Có sẵn</th>
                                <th>Đang mượn</th>
                                <th>Đã đặt</th>
                                <th>Hư hỏng</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${inventoryData.map(item => `
                                <tr>
                                    <td>${item['Mã sách']}</td>
                                    <td>${item['Tên sách']}</td>
                                    <td>${item['Có sẵn']}</td>
                                    <td>${item['Đang mượn']}</td>
                                    <td>${item['Đã đặt']}</td>
                                    <td>${item['Hư hỏng']}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    showRevenueReport() {
        const fines = DB.get('fines');

        const totalRevenue = fines.reduce((sum, f) => sum + f.amount, 0);
        const paid = fines.filter(f => f.status === 'PAID').reduce((sum, f) => sum + f.amount, 0);
        const unpaid = fines.filter(f => f.status === 'UNPAID').reduce((sum, f) => sum + f.amount, 0);

        const revenueByMonth = {};
        fines.forEach(fine => {
            const month = fine.createdDate.substring(0, 7); // YYYY-MM
            if (!revenueByMonth[month]) {
                revenueByMonth[month] = { total: 0, paid: 0, unpaid: 0 };
            }
            revenueByMonth[month].total += fine.amount;
            if (fine.status === 'PAID') {
                revenueByMonth[month].paid += fine.amount;
            } else {
                revenueByMonth[month].unpaid += fine.amount;
            }
        });

        const revenueData = Object.keys(revenueByMonth).map(month => ({
            'Tháng': month,
            'Tổng doanh thu': revenueByMonth[month].total,
            'Đã thu': revenueByMonth[month].paid,
            'Chưa thu': revenueByMonth[month].unpaid
        }));

        document.getElementById('reportContent').innerHTML = `
            <div class="card mt-20">
                <div class="card-header">
                    💰 Báo cáo doanh thu/phí phạt
                    <button class="btn btn-small btn-success" onclick="Utils.exportToCSV(${JSON.stringify(revenueData).replace(/"/g, '&quot;')}, 'BaoCaoDoanhThu')" style="float: right;">
                        📥 Xuất Excel
                    </button>
                </div>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon blue">💰</div>
                        <div class="stat-info">
                            <h3>${Utils.formatCurrency(totalRevenue)}</h3>
                            <p>Tổng doanh thu</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon green">✅</div>
                        <div class="stat-info">
                            <h3>${Utils.formatCurrency(paid)}</h3>
                            <p>Đã thu</p>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon red">⚠️</div>
                        <div class="stat-info">
                            <h3>${Utils.formatCurrency(unpaid)}</h3>
                            <p>Chưa thu</p>
                        </div>
                    </div>
                </div>
                <div class="table-container mt-20">
                    <table>
                        <thead>
                            <tr>
                                <th>Tháng</th>
                                <th>Tổng doanh thu</th>
                                <th>Đã thu</th>
                                <th>Chưa thu</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${revenueData.map(item => `
                                <tr>
                                    <td>${item['Tháng']}</td>
                                    <td>${Utils.formatCurrency(item['Tổng doanh thu'])}</td>
                                    <td>${Utils.formatCurrency(item['Đã thu'])}</td>
                                    <td>${Utils.formatCurrency(item['Chưa thu'])}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    getReaderTypeLabel(type) {
        const labels = {
            'student': 'Sinh viên',
            'teacher': 'Giảng viên',
            'staff': 'Nhân viên'
        };
        return labels[type] || type;
    }
};
