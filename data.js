// Data Management - Mock database using localStorage

const DB = {
    // Initialize database
    init() {
        if (!localStorage.getItem('library_initialized')) {
            this.resetData();
            localStorage.setItem('library_initialized', 'true');
        }
    },

    // Reset to default data
    resetData() {
        const defaultData = {
            users: [
                // Admin & Staff
                {
                    id: 'U001',
                    name: 'Nguyễn Văn Thủ',
                    email: 'librarian@ptit.edu.vn',
                    password: 'Librarian123',
                    role: 'librarian',
                    phone: '0912345678',
                    status: 'ACTIVE',
                    createdDate: '2025-01-01'
                },
                {
                    id: 'U002',
                    name: 'Lê Văn Toán',
                    email: 'accountant@ptit.edu.vn',
                    password: 'Accountant123',
                    role: 'accountant',
                    phone: '0934567890',
                    status: 'ACTIVE',
                    createdDate: '2025-01-01'
                },
                // Sinh viên
                {
                    id: 'SV001',
                    name: 'Trần Thị Lan',
                    email: 'reader@ptit.edu.vn',
                    password: 'Reader123',
                    role: 'reader',
                    readerType: 'student',
                    phone: '0923456789',
                    status: 'ACTIVE',
                    createdDate: '2025-01-15'
                },
                {
                    id: 'SV002',
                    name: 'Nguyễn Văn An',
                    email: 'an.nv@ptit.edu.vn',
                    password: 'Student123',
                    role: 'reader',
                    readerType: 'student',
                    phone: '0945678901',
                    status: 'ACTIVE',
                    createdDate: '2025-02-01'
                },
                {
                    id: 'SV003',
                    name: 'Phạm Thị Bình',
                    email: 'binh.pt@ptit.edu.vn',
                    password: 'Student123',
                    role: 'reader',
                    readerType: 'student',
                    phone: '0956789012',
                    status: 'ACTIVE',
                    createdDate: '2025-02-05'
                },
                {
                    id: 'SV004',
                    name: 'Hoàng Văn Cường',
                    email: 'cuong.hv@ptit.edu.vn',
                    password: 'Student123',
                    role: 'reader',
                    readerType: 'student',
                    phone: '0967890123',
                    status: 'ACTIVE',
                    createdDate: '2025-02-10'
                },
                {
                    id: 'SV005',
                    name: 'Vũ Thị Diệu',
                    email: 'dieu.vt@ptit.edu.vn',
                    password: 'Student123',
                    role: 'reader',
                    readerType: 'student',
                    phone: '0978901234',
                    status: 'INACTIVE',
                    createdDate: '2025-02-15'
                },
                {
                    id: 'SV006',
                    name: 'Đặng Văn Em',
                    email: 'em.dv@ptit.edu.vn',
                    password: 'Student123',
                    role: 'reader',
                    readerType: 'student',
                    phone: '0989012345',
                    status: 'ACTIVE',
                    createdDate: '2025-03-01'
                },
                {
                    id: 'SV007',
                    name: 'Bùi Thị Phượng',
                    email: 'phuong.bt@ptit.edu.vn',
                    password: 'Student123',
                    role: 'reader',
                    readerType: 'student',
                    phone: '0990123456',
                    status: 'ACTIVE',
                    createdDate: '2025-03-05'
                },
                {
                    id: 'SV008',
                    name: 'Trịnh Văn Giang',
                    email: 'giang.tv@ptit.edu.vn',
                    password: 'Student123',
                    role: 'reader',
                    readerType: 'student',
                    phone: '0901234567',
                    status: 'ACTIVE',
                    createdDate: '2025-03-10'
                },
                // Giảng viên
                {
                    id: 'GV001',
                    name: 'TS. Nguyễn Văn Khoa',
                    email: 'khoa.nv@ptit.edu.vn',
                    password: 'Teacher123',
                    role: 'reader',
                    readerType: 'teacher',
                    phone: '0934567891',
                    status: 'ACTIVE',
                    createdDate: '2025-01-10'
                },
                {
                    id: 'GV002',
                    name: 'ThS. Trần Thị Liên',
                    email: 'lien.tt@ptit.edu.vn',
                    password: 'Teacher123',
                    role: 'reader',
                    readerType: 'teacher',
                    phone: '0945678902',
                    status: 'ACTIVE',
                    createdDate: '2025-01-15'
                },
                {
                    id: 'GV003',
                    name: 'PGS.TS. Lê Văn Minh',
                    email: 'minh.lv@ptit.edu.vn',
                    password: 'Teacher123',
                    role: 'reader',
                    readerType: 'teacher',
                    phone: '0956789013',
                    status: 'ACTIVE',
                    createdDate: '2025-01-20'
                },
                // Nhân viên
                {
                    id: 'NV001',
                    name: 'Hoàng Văn Oanh',
                    email: 'oanh.hv@ptit.edu.vn',
                    password: 'Staff123',
                    role: 'reader',
                    readerType: 'staff',
                    phone: '0978901235',
                    status: 'ACTIVE',
                    createdDate: '2025-01-05'
                },
                {
                    id: 'NV002',
                    name: 'Vũ Thị Phương',
                    email: 'phuong.vt@ptit.edu.vn',
                    password: 'Staff123',
                    role: 'reader',
                    readerType: 'staff',
                    phone: '0989012346',
                    status: 'ACTIVE',
                    createdDate: '2025-01-10'
                }
            ],
            bookTitles: [
                // Lập trình
                {
                    id: 'CNTT-LTTH-001',
                    title: 'Lập trình hướng đối tượng với Java',
                    author: 'Nguyễn Văn A',
                    category: 'Lập trình',
                    year: 2023,
                    isbn: '9781234567890',
                    publisher: 'NXB Khoa học',
                    language: 'Tiếng Việt',
                    price: 150000,
                    coverImage: '📘',
                    description: 'Giáo trình lập trình Java cơ bản đến nâng cao',
                    totalCopies: 5,
                    availableCopies: 2
                },
                {
                    id: 'CNTT-LTTH-002',
                    title: 'Lập trình Python cho người mới bắt đầu',
                    author: 'Trần Thị Mai',
                    category: 'Lập trình',
                    year: 2023,
                    isbn: '9781234567893',
                    publisher: 'NXB Đại học Quốc gia',
                    language: 'Tiếng Việt',
                    price: 120000,
                    coverImage: '📘',
                    description: 'Hướng dẫn lập trình Python từ cơ bản',
                    totalCopies: 8,
                    availableCopies: 5
                },
                {
                    id: 'CNTT-LTTH-003',
                    title: 'JavaScript The Definitive Guide',
                    author: 'David Flanagan',
                    category: 'Lập trình',
                    year: 2020,
                    isbn: '9781491952023',
                    publisher: "O'Reilly Media",
                    language: 'Tiếng Anh',
                    price: 350000,
                    coverImage: '📕',
                    description: 'Tài liệu tham khảo JavaScript đầy đủ nhất',
                    totalCopies: 3,
                    availableCopies: 2
                },
                {
                    id: 'CNTT-LTTH-004',
                    title: 'Clean Code - Nghệ thuật lập trình sạch',
                    author: 'Robert C. Martin',
                    category: 'Lập trình',
                    year: 2022,
                    isbn: '9780132350884',
                    publisher: 'NXB Lao động',
                    language: 'Tiếng Việt',
                    price: 200000,
                    coverImage: '📕',
                    description: 'Kỹ thuật viết code sạch và chuyên nghiệp',
                    totalCopies: 6,
                    availableCopies: 4
                },
                {
                    id: 'CNTT-LTTH-005',
                    title: 'Design Patterns - Gang of Four',
                    author: 'Erich Gamma',
                    category: 'Lập trình',
                    year: 2021,
                    isbn: '9780201633610',
                    publisher: 'Addison-Wesley',
                    language: 'Tiếng Anh',
                    price: 380000,
                    coverImage: '📘',
                    description: 'Mẫu thiết kế hướng đối tượng',
                    totalCopies: 4,
                    availableCopies: 0
                },
                // Cơ sở dữ liệu
                {
                    id: 'CNTT-CSDL-001',
                    title: 'Cơ sở dữ liệu Oracle',
                    author: 'Trần Văn B',
                    category: 'Cơ sở dữ liệu',
                    year: 2022,
                    isbn: '9781234567891',
                    publisher: 'NXB Giáo dục',
                    language: 'Tiếng Việt',
                    price: 200000,
                    coverImage: '📗',
                    description: 'Quản trị cơ sở dữ liệu Oracle',
                    totalCopies: 3,
                    availableCopies: 0
                },
                {
                    id: 'CNTT-CSDL-002',
                    title: 'MySQL từ cơ bản đến nâng cao',
                    author: 'Hoàng Thị Liên',
                    category: 'Cơ sở dữ liệu',
                    year: 2023,
                    isbn: '9781234567896',
                    publisher: 'NXB Khoa học',
                    language: 'Tiếng Việt',
                    price: 145000,
                    coverImage: '📗',
                    description: 'Hướng dẫn toàn diện về MySQL',
                    totalCopies: 6,
                    availableCopies: 4
                },
                // Mạng máy tính
                {
                    id: 'CNTT-MANG-001',
                    title: 'Mạng máy tính',
                    author: 'Lê Thị C',
                    category: 'Mạng máy tính',
                    year: 2023,
                    isbn: '9781234567892',
                    publisher: 'NXB Thông tin',
                    language: 'Tiếng Việt',
                    price: 180000,
                    coverImage: '📙',
                    description: 'Kiến thức nền tảng về mạng máy tính',
                    totalCopies: 4,
                    availableCopies: 4
                },
                {
                    id: 'CNTT-MANG-002',
                    title: 'Bảo mật mạng máy tính',
                    author: 'Vũ Văn An',
                    category: 'Mạng máy tính',
                    year: 2023,
                    isbn: '9781234567899',
                    publisher: 'NXB Công an',
                    language: 'Tiếng Việt',
                    price: 220000,
                    coverImage: '🔒',
                    description: 'An toàn và bảo mật hệ thống mạng',
                    totalCopies: 5,
                    availableCopies: 3
                },
                // Kỹ năng mềm
                {
                    id: 'SOFT-SKIL-001',
                    title: 'Đắc Nhân Tâm',
                    author: 'Dale Carnegie',
                    category: 'Kỹ năng mềm',
                    year: 2020,
                    isbn: '9781234567911',
                    publisher: 'NXB Tổng hợp',
                    language: 'Tiếng Việt',
                    price: 95000,
                    coverImage: '📖',
                    description: 'Nghệ thuật giao tiếp và ứng xử',
                    totalCopies: 15,
                    availableCopies: 10
                },
                {
                    id: 'SOFT-SKIL-002',
                    title: 'Tư duy nhanh và chậm',
                    author: 'Daniel Kahneman',
                    category: 'Kỹ năng mềm',
                    year: 2021,
                    isbn: '9781234567912',
                    publisher: 'NXB Trẻ',
                    language: 'Tiếng Việt',
                    price: 185000,
                    coverImage: '🧠',
                    description: 'Tâm lý học về ra quyết định',
                    totalCopies: 8,
                    availableCopies: 5
                }
            ],
            bookCopies: [
                // Copies for CNTT-LTTH-001 (Java)
                { id: 'BC001', titleId: 'CNTT-LTTH-001', location: 'A1-01', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-01-15' },
                { id: 'BC002', titleId: 'CNTT-LTTH-001', location: 'A1-02', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-01-15' },
                { id: 'BC003', titleId: 'CNTT-LTTH-001', location: 'A1-03', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-01-16' },
                { id: 'BC004', titleId: 'CNTT-LTTH-001', location: 'A1-04', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-01-16' },
                { id: 'BC005', titleId: 'CNTT-LTTH-001', location: 'A1-05', condition: 'FAIR', status: 'BORROWED', dateAdded: '2024-01-17' },
                // Copies for CNTT-LTTH-002 (Python)
                { id: 'BC006', titleId: 'CNTT-LTTH-002', location: 'A1-10', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-02-01' },
                { id: 'BC007', titleId: 'CNTT-LTTH-002', location: 'A1-11', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-02-01' },
                { id: 'BC008', titleId: 'CNTT-LTTH-002', location: 'A1-12', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-02-01' },
                { id: 'BC009', titleId: 'CNTT-LTTH-002', location: 'A1-13', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-02-02' },
                { id: 'BC010', titleId: 'CNTT-LTTH-002', location: 'A1-14', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-02-02' },
                { id: 'BC011', titleId: 'CNTT-LTTH-002', location: 'A1-15', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-02-03' },
                { id: 'BC012', titleId: 'CNTT-LTTH-002', location: 'A1-16', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-02-03' },
                { id: 'BC013', titleId: 'CNTT-LTTH-002', location: 'A1-17', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-02-04' },
                // Copies for CNTT-CSDL-001 (Oracle) - All borrowed
                { id: 'BC014', titleId: 'CNTT-CSDL-001', location: 'A2-01', condition: 'NEW', status: 'BORROWED', dateAdded: '2024-02-01' },
                { id: 'BC015', titleId: 'CNTT-CSDL-001', location: 'A2-02', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-02-01' },
                { id: 'BC016', titleId: 'CNTT-CSDL-001', location: 'A2-03', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-02-02' },
                // Copies for CNTT-MANG-001
                { id: 'BC017', titleId: 'CNTT-MANG-001', location: 'A3-01', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-01' },
                { id: 'BC018', titleId: 'CNTT-MANG-001', location: 'A3-02', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-01' },
                { id: 'BC019', titleId: 'CNTT-MANG-001', location: 'A3-03', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-01' },
                { id: 'BC020', titleId: 'CNTT-MANG-001', location: 'A3-04', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-01' },
                // More copies for other books
                { id: 'BC021', titleId: 'CNTT-LTTH-003', location: 'A1-20', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-05' },
                { id: 'BC022', titleId: 'CNTT-LTTH-003', location: 'A1-21', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-03-05' },
                { id: 'BC023', titleId: 'CNTT-LTTH-003', location: 'A1-22', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-03-05' },
                { id: 'BC024', titleId: 'CNTT-LTTH-004', location: 'A1-30', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-10' },
                { id: 'BC025', titleId: 'CNTT-LTTH-004', location: 'A1-31', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-10' },
                { id: 'BC026', titleId: 'CNTT-LTTH-004', location: 'A1-32', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-10' },
                { id: 'BC027', titleId: 'CNTT-LTTH-004', location: 'A1-33', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-03-10' },
                { id: 'BC028', titleId: 'CNTT-LTTH-004', location: 'A1-34', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-03-11' },
                { id: 'BC029', titleId: 'CNTT-LTTH-004', location: 'A1-35', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-03-11' },
                // Copies for CNTT-LTTH-005 (Design Patterns) - All borrowed (hết sách)
                { id: 'BC030', titleId: 'CNTT-LTTH-005', location: 'A1-40', condition: 'NEW', status: 'BORROWED', dateAdded: '2024-04-01' },
                { id: 'BC031', titleId: 'CNTT-LTTH-005', location: 'A1-41', condition: 'NEW', status: 'BORROWED', dateAdded: '2024-04-01' },
                { id: 'BC032', titleId: 'CNTT-LTTH-005', location: 'A1-42', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-04-02' },
                { id: 'BC033', titleId: 'CNTT-LTTH-005', location: 'A1-43', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-04-02' },
                // Copies for CNTT-CSDL-002 (MySQL) - 6 bản, 4 available, 2 borrowed
                { id: 'BC034', titleId: 'CNTT-CSDL-002', location: 'A2-10', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-04-05' },
                { id: 'BC035', titleId: 'CNTT-CSDL-002', location: 'A2-11', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-04-05' },
                { id: 'BC036', titleId: 'CNTT-CSDL-002', location: 'A2-12', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-04-06' },
                { id: 'BC037', titleId: 'CNTT-CSDL-002', location: 'A2-13', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-04-06' },
                { id: 'BC038', titleId: 'CNTT-CSDL-002', location: 'A2-14', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-04-07' },
                { id: 'BC039', titleId: 'CNTT-CSDL-002', location: 'A2-15', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-04-07' },
                // Copies for CNTT-MANG-002 (Bảo mật) - 5 bản, 3 available, 2 borrowed
                { id: 'BC040', titleId: 'CNTT-MANG-002', location: 'A3-10', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-04-10' },
                { id: 'BC041', titleId: 'CNTT-MANG-002', location: 'A3-11', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-04-10' },
                { id: 'BC042', titleId: 'CNTT-MANG-002', location: 'A3-12', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-04-10' },
                { id: 'BC043', titleId: 'CNTT-MANG-002', location: 'A3-13', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-04-11' },
                { id: 'BC044', titleId: 'CNTT-MANG-002', location: 'A3-14', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-04-11' },
                // Copies for SOFT-SKIL-001 (Đắc Nhân Tâm) - 15 bản, 10 available, 5 borrowed
                { id: 'BC045', titleId: 'SOFT-SKIL-001', location: 'B1-01', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-05-01' },
                { id: 'BC046', titleId: 'SOFT-SKIL-001', location: 'B1-02', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-05-01' },
                { id: 'BC047', titleId: 'SOFT-SKIL-001', location: 'B1-03', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-05-01' },
                { id: 'BC048', titleId: 'SOFT-SKIL-001', location: 'B1-04', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-05-01' },
                { id: 'BC049', titleId: 'SOFT-SKIL-001', location: 'B1-05', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-05-01' },
                { id: 'BC050', titleId: 'SOFT-SKIL-001', location: 'B1-06', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-05-02' },
                { id: 'BC051', titleId: 'SOFT-SKIL-001', location: 'B1-07', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-05-02' },
                { id: 'BC052', titleId: 'SOFT-SKIL-001', location: 'B1-08', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-05-02' },
                { id: 'BC053', titleId: 'SOFT-SKIL-001', location: 'B1-09', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-05-02' },
                { id: 'BC054', titleId: 'SOFT-SKIL-001', location: 'B1-10', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-05-02' },
                { id: 'BC055', titleId: 'SOFT-SKIL-001', location: 'B1-11', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-05-03' },
                { id: 'BC056', titleId: 'SOFT-SKIL-001', location: 'B1-12', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-05-03' },
                { id: 'BC057', titleId: 'SOFT-SKIL-001', location: 'B1-13', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-05-03' },
                { id: 'BC058', titleId: 'SOFT-SKIL-001', location: 'B1-14', condition: 'FAIR', status: 'BORROWED', dateAdded: '2024-05-04' },
                { id: 'BC059', titleId: 'SOFT-SKIL-001', location: 'B1-15', condition: 'FAIR', status: 'BORROWED', dateAdded: '2024-05-04' },
                // Copies for SOFT-SKIL-002 (Tư duy) - 8 bản, 5 available, 3 borrowed
                { id: 'BC060', titleId: 'SOFT-SKIL-002', location: 'B1-20', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-05-05' },
                { id: 'BC061', titleId: 'SOFT-SKIL-002', location: 'B1-21', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-05-05' },
                { id: 'BC062', titleId: 'SOFT-SKIL-002', location: 'B1-22', condition: 'NEW', status: 'AVAILABLE', dateAdded: '2024-05-05' },
                { id: 'BC063', titleId: 'SOFT-SKIL-002', location: 'B1-23', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-05-06' },
                { id: 'BC064', titleId: 'SOFT-SKIL-002', location: 'B1-24', condition: 'GOOD', status: 'AVAILABLE', dateAdded: '2024-05-06' },
                { id: 'BC065', titleId: 'SOFT-SKIL-002', location: 'B1-25', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-05-07' },
                { id: 'BC066', titleId: 'SOFT-SKIL-002', location: 'B1-26', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-05-07' },
                { id: 'BC067', titleId: 'SOFT-SKIL-002', location: 'B1-27', condition: 'GOOD', status: 'BORROWED', dateAdded: '2024-05-07' }
            ],
            borrowings: [
                // Current active borrowings
                {
                    id: 'BOR001',
                    readerId: 'SV001',
                    copyId: 'BC002',
                    borrowDate: '2025-10-20',
                    dueDate: '2025-11-19',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR002',
                    readerId: 'SV001',
                    copyId: 'BC003',
                    borrowDate: '2025-10-17',
                    dueDate: '2025-11-14',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR003',
                    readerId: 'SV001',
                    copyId: 'BC005',
                    borrowDate: '2025-10-20',
                    dueDate: '2025-12-12',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 1,
                    conditionBefore: 'FAIR'
                },
                {
                    id: 'BOR004',
                    readerId: 'SV002',
                    copyId: 'BC008',
                    borrowDate: '2025-11-01',
                    dueDate: '2025-12-01',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR005',
                    readerId: 'SV003',
                    copyId: 'BC011',
                    borrowDate: '2025-11-05',
                    dueDate: '2025-12-05',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR006',
                    readerId: 'SV004',
                    copyId: 'BC013',
                    borrowDate: '2025-11-10',
                    dueDate: '2025-12-10',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR007',
                    readerId: 'GV001',
                    copyId: 'BC014',
                    borrowDate: '2025-09-15',
                    dueDate: '2025-12-14',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'NEW'
                },
                {
                    id: 'BOR008',
                    readerId: 'GV002',
                    copyId: 'BC015',
                    borrowDate: '2025-09-20',
                    dueDate: '2025-12-19',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR009',
                    readerId: 'GV003',
                    copyId: 'BC016',
                    borrowDate: '2025-09-25',
                    dueDate: '2025-12-24',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR010',
                    readerId: 'NV001',
                    copyId: 'BC022',
                    borrowDate: '2025-10-20',
                    dueDate: '2025-12-19',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR011',
                    readerId: 'SV006',
                    copyId: 'BC028',
                    borrowDate: '2025-11-01',
                    dueDate: '2025-12-01',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                {
                    id: 'BOR012',
                    readerId: 'SV007',
                    copyId: 'BC029',
                    borrowDate: '2025-11-05',
                    dueDate: '2025-12-05',
                    returnDate: null,
                    status: 'BORROWED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD'
                },
                // Past returned borrowings for history
                {
                    id: 'BOR100',
                    readerId: 'SV001',
                    copyId: 'BC001',
                    borrowDate: '2025-09-01',
                    dueDate: '2025-10-01',
                    returnDate: '2025-09-28',
                    status: 'RETURNED',
                    renewalCount: 0,
                    conditionBefore: 'NEW',
                    conditionAfter: 'GOOD'
                },
                {
                    id: 'BOR101',
                    readerId: 'SV002',
                    copyId: 'BC006',
                    borrowDate: '2025-08-15',
                    dueDate: '2025-09-14',
                    returnDate: '2025-09-10',
                    status: 'RETURNED',
                    renewalCount: 0,
                    conditionBefore: 'NEW',
                    conditionAfter: 'GOOD'
                },
                {
                    id: 'BOR102',
                    readerId: 'SV003',
                    copyId: 'BC007',
                    borrowDate: '2025-08-20',
                    dueDate: '2025-09-19',
                    returnDate: '2025-09-25',
                    status: 'RETURNED',
                    renewalCount: 0,
                    conditionBefore: 'NEW',
                    conditionAfter: 'GOOD'
                },
                {
                    id: 'BOR103',
                    readerId: 'SV004',
                    copyId: 'BC009',
                    borrowDate: '2025-07-01',
                    dueDate: '2025-07-31',
                    returnDate: '2025-07-30',
                    status: 'RETURNED',
                    renewalCount: 0,
                    conditionBefore: 'GOOD',
                    conditionAfter: 'GOOD'
                }
            ],
            reservations: [
                {
                    id: 'RES001',
                    readerId: 'SV001',
                    titleId: 'CNTT-CSDL-001',
                    reserveDate: '2025-11-10',
                    status: 'WAITING',
                    notifiedDate: null,
                    expiryDate: null,
                    position: 1
                },
                {
                    id: 'RES002',
                    readerId: 'SV002',
                    titleId: 'CNTT-CSDL-001',
                    reserveDate: '2025-11-12',
                    status: 'WAITING',
                    notifiedDate: null,
                    expiryDate: null,
                    position: 2
                }
            ],
            fines: [
                {
                    id: 'FINE001',
                    borrowingId: 'BOR102',
                    readerId: 'SV003',
                    amount: 30000,
                    reason: 'Trả muộn 6 ngày',
                    type: 'OVERDUE',
                    status: 'PAID',
                    createdDate: '2025-09-25',
                    paidDate: '2025-09-26'
                },
                {
                    id: 'FINE002',
                    borrowingId: 'BOR002',
                    readerId: 'SV001',
                    amount: 10000,
                    reason: 'Quá hạn 2 ngày',
                    type: 'OVERDUE',
                    status: 'UNPAID',
                    createdDate: '2025-11-16',
                    paidDate: null
                }
            ],
            notifications: [],
            activityLogs: [
                {
                    id: 'LOG001',
                    userId: 'U001',
                    action: 'CREATE_BORROWING',
                    description: 'Tạo phiếu mượn BOR001',
                    timestamp: '2025-10-20T10:30:00',
                    details: { borrowingId: 'BOR001' }
                },
                {
                    id: 'LOG002',
                    userId: 'U001',
                    action: 'RETURN_BOOK',
                    description: 'Xác nhận trả sách BOR100',
                    timestamp: '2025-09-28T14:20:00',
                    details: { borrowingId: 'BOR100' }
                }
            ]
        };

        for (let key in defaultData) {
            const value = defaultData[key];
            localStorage.setItem(`library_${key}`, JSON.stringify(value));
            this._syncSequenceForTable(key, value);
        }
    },

    // Generic CRUD operations
    get(table) {
        const data = localStorage.getItem(`library_${table}`);
        return data ? JSON.parse(data) : [];
    },

    set(table, data) {
        localStorage.setItem(`library_${table}`, JSON.stringify(data));
    },

    add(table, item) {
        const data = this.get(table);
        data.push(item);
        this.set(table, data);
        return item;
    },

    update(table, id, updates) {
        const data = this.get(table);
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            data[index] = { ...data[index], ...updates };
            this.set(table, data);
            return data[index];
        }
        return null;
    },

    delete(table, id) {
        const data = this.get(table);
        const filtered = data.filter(item => item.id !== id);
        this.set(table, filtered);
        return filtered.length < data.length;
    },

    find(table, predicate) {
        const data = this.get(table);
        return data.find(predicate);
    },

    filter(table, predicate) {
        const data = this.get(table);
        return data.filter(predicate);
    },

    // Generate next ID without reusing deleted ones
    generateId(table, prefix = '') {
        const seqKey = this._getSequenceKey(table);
        let lastValue = parseInt(localStorage.getItem(seqKey), 10);

        if (isNaN(lastValue)) {
            const data = this.get(table);
            lastValue = data.reduce((max, item) => {
                if (!item.id) return max;
                const numeric = parseInt(String(item.id).replace(/\D/g, ''), 10);
                return !isNaN(numeric) && numeric > max ? numeric : max;
            }, 0);
        }

        const nextValue = lastValue + 1;
        localStorage.setItem(seqKey, nextValue);
        return prefix + String(nextValue).padStart(3, '0');
    },

    // Ensure borrowing records keep title references for integrity checks
    ensureBorrowingTitleRefs() {
        const borrowings = this.get('borrowings');
        let updated = false;

        const updatedBorrowings = borrowings.map(borrowing => {
            if (borrowing.titleId) return borrowing;
            const copy = this.find('bookCopies', c => c.id === borrowing.copyId);
            if (copy) {
                updated = true;
                return { ...borrowing, titleId: copy.titleId };
            }
            return borrowing;
        });

        if (updated) {
            this.set('borrowings', updatedBorrowings);
        }
    },

    // Add activity log
    addLog(userId, action, description, details = {}) {
        const log = {
            id: this.generateId('activityLogs', 'LOG'),
            userId: userId,
            action: action,
            description: description,
            timestamp: new Date().toISOString(),
            details: details
        };
        this.add('activityLogs', log);
    },

    // Update book copies count
    updateBookCopiesCount(titleId) {
        const copies = this.filter('bookCopies', c => c.titleId === titleId);
        const available = copies.filter(c => c.status === 'AVAILABLE').length;
        
        this.update('bookTitles', titleId, {
            totalCopies: copies.length,
            availableCopies: available
        });
    },

    _getSequenceKey(table) {
        return `library_seq_${table}`;
    },

    _syncSequenceForTable(table, data) {
        const seqKey = this._getSequenceKey(table);
        const maxValue = (data || []).reduce((max, item) => {
            if (!item || !item.id) return max;
            const numeric = parseInt(String(item.id).replace(/\D/g, ''), 10);
            return !isNaN(numeric) && numeric > max ? numeric : max;
        }, 0);
        localStorage.setItem(seqKey, maxValue);
    }
};

// Initialize database on load
DB.init();
DB.ensureBorrowingTitleRefs();
