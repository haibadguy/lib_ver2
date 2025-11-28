// Utility Functions

const Utils = {
    // Format date to Vietnamese format
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    },

    // Get today's date in local timezone (YYYY-MM-DD)
    getTodayDate() {
        return this.toLocalISODate(new Date());
    },

    // Convert Date object to YYYY-MM-DD respecting local timezone
    toLocalISODate(date) {
        if (!date) return '';
        const localDate = new Date(date.getTime());
        localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
        return localDate.toISOString().split('T')[0];
    },

    // Calculate days between two dates
    daysBetween(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    // Calculate overdue days
    getOverdueDays(dueDate, referenceDate = null) {
        const today = referenceDate ? new Date(referenceDate) : new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);
        
        if (today <= due) return 0;
        
        const diffTime = today - due;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    // Calculate fine amount
    calculateFine(dueDate, condition = 'GOOD', bookPrice = 0, returnDate = null) {
        let fine = 0;

        // Calculate overdue days
        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);
        
        const returnDay = returnDate ? new Date(returnDate) : new Date();
        returnDay.setHours(0, 0, 0, 0);
        
        if (returnDay > due) {
            const diffTime = returnDay - due;
            const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            // Overdue fine: 5000đ/day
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
    formatCurrency(amount) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    },

    // Validate email
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Validate password (min 8 chars, uppercase, lowercase, number)
    validatePassword(password) {
        if (password.length < 8) return false;
        if (!/[A-Z]/.test(password)) return false;
        if (!/[a-z]/.test(password)) return false;
        if (!/[0-9]/.test(password)) return false;
        return true;
    },

    // Validate phone number (Vietnamese format)
    validatePhone(phone) {
        const re = /^(0|\+84)[0-9]{9,10}$/;
        return re.test(phone);
    },

    // Validate ISBN (10 or 13 digits)
    validateISBN(isbn) {
        // Remove hyphens and spaces
        const cleanISBN = isbn.replace(/[-\s]/g, '');
        
        // Check if it's only digits
        if (!/^\d+$/.test(cleanISBN)) {
            return false;
        }
        
        // Must be exactly 10 or 13 digits
        return cleanISBN.length === 10 || cleanISBN.length === 13;
    },

    // Get reader type limits
    getReaderLimits(readerType) {
        const limits = {
            student: { maxBooks: 10, borrowDays: 30 },
            teacher: { maxBooks: 15, borrowDays: 90 },
            staff: { maxBooks: 15, borrowDays: 60 }
        };
        return limits[readerType] || limits.student;
    },

    // Get status badge HTML
    getStatusBadge(status) {
        const badges = {
            AVAILABLE: '<span class="badge badge-success">Có sẵn</span>',
            BORROWED: '<span class="badge badge-danger">Đang mượn</span>',
            RESERVED: '<span class="badge badge-warning">Đã đặt</span>',
            DAMAGED: '<span class="badge badge-danger">Hư hỏng</span>',
            LOST: '<span class="badge badge-danger">Mất</span>',
            MAINTENANCE: '<span class="badge badge-info">Bảo trì</span>',
            RETIRED: '<span class="badge badge-secondary">Ngưng lưu hành</span>',
            ACTIVE: '<span class="badge badge-success">Hoạt động</span>',
            INACTIVE: '<span class="badge badge-danger">Khóa</span>',
            WAITING: '<span class="badge badge-warning">Đang chờ</span>',
            NOTIFIED: '<span class="badge badge-info">Đã thông báo</span>',
            COMPLETED: '<span class="badge badge-success">Hoàn thành</span>',
            CANCELLED: '<span class="badge badge-secondary">Đã hủy</span>',
            PAID: '<span class="badge badge-success">Đã thanh toán</span>',
            UNPAID: '<span class="badge badge-danger">Chưa thanh toán</span>'
        };
        return badges[status] || status;
    },

    // Get condition badge HTML
    getConditionBadge(condition) {
        const badges = {
            NEW: '<span class="badge badge-success">Mới</span>',
            GOOD: '<span class="badge badge-info">Tốt</span>',
            FAIR: '<span class="badge badge-warning">Hỏng nhẹ</span>',
            POOR: '<span class="badge badge-danger">Hỏng nặng</span>'
        };
        return badges[condition] || condition;
    },

    // Export to Excel (CSV format)
    exportToCSV(data, filename) {
        if (data.length === 0) {
            alert('Không có dữ liệu để xuất!');
            return;
        }

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => {
                let value = row[header];
                if (typeof value === 'string' && value.includes(',')) {
                    value = `"${value}"`;
                }
                return value;
            }).join(','))
        ].join('\n');

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${filename}_${new Date().getTime()}.csv`;
        link.click();
    },

    // Show alert
    showAlert(message, type = 'success') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.textContent = message;
        alertDiv.style.position = 'fixed';
        alertDiv.style.top = '20px';
        alertDiv.style.right = '20px';
        alertDiv.style.zIndex = '9999';
        alertDiv.style.minWidth = '300px';
        
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
            alertDiv.remove();
        }, 3000);
    },

    // Generate OTP
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    },

    // Check if book can be renewed
    canRenew(borrowing) {
        // Check if already renewed
        if (borrowing.renewalCount >= 1) return false;

        // Check if book is reserved
        const bookCopy = DB.find('bookCopies', c => c.id === borrowing.copyId);
        if (!bookCopy) return false;

        const reservations = DB.filter('reservations', r => 
            r.titleId === bookCopy.titleId && r.status === 'WAITING'
        );

        return reservations.length === 0;
    },

    // Send email notification (simulated)
    sendEmail(to, subject, content) {
        console.log('📧 Email sent to:', to);
        console.log('Subject:', subject);
        console.log('Content:', content);
        
        // Add to notifications
        DB.add('notifications', {
            id: DB.generateId('notifications', 'NOTIF'),
            to: to,
            subject: subject,
            content: content,
            sentDate: new Date().toISOString(),
            status: 'SENT'
        });

        return true;
    },

    // Check due dates and send reminders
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
                    this.sendEmail(
                        reader.email,
                        'Nhắc hạn trả sách',
                        `Bạn còn ${daysLeft} ngày cho đến khi hết hạn mượn sách "${bookTitle.title}".`
                    );
                }
            }
        });
    }
};
