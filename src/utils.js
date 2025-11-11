// ========================================
// UTILITIES - Charts, Export, Helpers
// ========================================

const Utils = (function() {
    'use strict';

    // ========================================
    // TOAST NOTIFICATIONS
    // ========================================
    function showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => container.removeChild(toast), 300);
        }, 3000);
    }

    // ========================================
    // MODAL
    // ========================================
    function showModal(title, content, onConfirm = null, confirmText = 'OK', cancelText = 'Hủy') {
        const container = document.getElementById('modalContainer');
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    ${onConfirm ? `<button class="btn btn-secondary modal-cancel">${cancelText}</button>` : ''}
                    <button class="btn btn-primary modal-confirm">${confirmText}</button>
                </div>
            </div>
        `;
        
        container.appendChild(modal);
        setTimeout(() => modal.classList.add('show'), 10);
        
        const close = () => {
            modal.classList.remove('show');
            setTimeout(() => container.removeChild(modal), 300);
        };
        
        modal.querySelector('.modal-close').onclick = close;
        modal.querySelector('.modal-overlay').onclick = close;
        
        if (onConfirm) {
            modal.querySelector('.modal-cancel').onclick = close;
            modal.querySelector('.modal-confirm').onclick = () => {
                onConfirm();
                close();
            };
        } else {
            modal.querySelector('.modal-confirm').onclick = close;
        }
        
        return close;
    }

    function showFormModal(title, fields, onSubmit) {
        const formHtml = `
            <form id="modalForm" class="form">
                ${fields.map(field => {
                    if (field.type === 'textarea') {
                        return `
                            <div class="form-group">
                                <label for="${field.name}">${field.label}${field.required ? ' <span class="required">*</span>' : ''}</label>
                                <textarea 
                                    id="${field.name}" 
                                    name="${field.name}" 
                                    ${field.required ? 'required' : ''}
                                    placeholder="${field.placeholder || ''}"
                                    rows="${field.rows || 3}"
                                >${field.value || ''}</textarea>
                            </div>
                        `;
                    } else if (field.type === 'select') {
                        return `
                            <div class="form-group">
                                <label for="${field.name}">${field.label}${field.required ? ' <span class="required">*</span>' : ''}</label>
                                <select 
                                    id="${field.name}" 
                                    name="${field.name}" 
                                    ${field.required ? 'required' : ''}
                                >
                                    ${field.options.map(opt => 
                                        `<option value="${opt.value}" ${opt.value === field.value ? 'selected' : ''}>${opt.label}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        `;
                    } else {
                        return `
                            <div class="form-group">
                                <label for="${field.name}">${field.label}${field.required ? ' <span class="required">*</span>' : ''}</label>
                                <input 
                                    type="${field.type || 'text'}" 
                                    id="${field.name}" 
                                    name="${field.name}" 
                                    value="${field.value || ''}"
                                    ${field.required ? 'required' : ''}
                                    ${field.min !== undefined ? `min="${field.min}"` : ''}
                                    ${field.max !== undefined ? `max="${field.max}"` : ''}
                                    ${field.step !== undefined ? `step="${field.step}"` : ''}
                                    placeholder="${field.placeholder || ''}"
                                />
                            </div>
                        `;
                    }
                }).join('')}
            </form>
        `;
        
        const container = document.getElementById('modalContainer');
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${formHtml}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary modal-cancel">Hủy</button>
                    <button class="btn btn-primary modal-submit">Lưu</button>
                </div>
            </div>
        `;
        
        container.appendChild(modal);
        setTimeout(() => modal.classList.add('show'), 10);
        
        const close = () => {
            modal.classList.remove('show');
            setTimeout(() => container.removeChild(modal), 300);
        };
        
        modal.querySelector('.modal-close').onclick = close;
        modal.querySelector('.modal-overlay').onclick = close;
        modal.querySelector('.modal-cancel').onclick = close;
        
        modal.querySelector('.modal-submit').onclick = () => {
            const form = modal.querySelector('#modalForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            const formData = new FormData(form);
            const data = {};
            for (let [key, value] of formData.entries()) {
                data[key] = value;
            }
            
            onSubmit(data);
            close();
        };
    }

    // ========================================
    // CHARTS
    // ========================================
    function createBarChart(canvasId, data, options = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Find max value
        const maxValue = Math.max(...data.map(d => d.value));
        const scale = chartHeight / maxValue;
        
        // Draw bars
        const barWidth = chartWidth / data.length;
        const barPadding = barWidth * 0.2;
        
        data.forEach((item, index) => {
            const barHeight = item.value * scale;
            const x = padding + index * barWidth + barPadding / 2;
            const y = height - padding - barHeight;
            
            // Bar
            ctx.fillStyle = options.color || '#4F46E5';
            ctx.fillRect(x, y, barWidth - barPadding, barHeight);
            
            // Label
            ctx.fillStyle = '#333';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(item.label, x + (barWidth - barPadding) / 2, height - padding + 20);
            
            // Value
            ctx.fillStyle = '#666';
            ctx.font = '10px sans-serif';
            ctx.fillText(formatNumber(item.value), x + (barWidth - barPadding) / 2, y - 5);
        });
        
        // Draw axes
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 1;
        
        // Y-axis
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();
        
        // Title
        if (options.title) {
            ctx.fillStyle = '#333';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(options.title, width / 2, 20);
        }
    }

    // ========================================
    // CSV EXPORT
    // ========================================
    function exportToCSV(data, filename) {
        if (data.length === 0) {
            showToast('Không có dữ liệu để xuất', 'warning');
            return;
        }
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => {
                let value = row[header];
                if (value === null || value === undefined) value = '';
                // Escape commas and quotes
                if (typeof value === 'string') {
                    value = value.replace(/"/g, '""');
                    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
                        value = `"${value}"`;
                    }
                }
                return value;
            }).join(','))
        ].join('\n');
        
        // Add BOM for UTF-8
        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showToast('Đã xuất file thành công', 'success');
    }

    // ========================================
    // FORMATTERS
    // ========================================
    function formatCurrency(amount) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    }

    function formatNumber(num) {
        return new Intl.NumberFormat('vi-VN').format(num);
    }

    function formatDate(dateStr) {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return date.toLocaleDateString('vi-VN');
    }

    function formatDateTime(dateStr) {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return date.toLocaleString('vi-VN');
    }

    function getStatusBadge(status) {
        const badges = {
            available: '<span class="badge badge-success">Có sẵn</span>',
            unavailable: '<span class="badge badge-danger">Hết sách</span>',
            borrowed: '<span class="badge badge-info">Đang mượn</span>',
            returned: '<span class="badge badge-secondary">Đã trả</span>',
            overdue: '<span class="badge badge-danger">Quá hạn</span>',
            active: '<span class="badge badge-success">Hoạt động</span>',
            locked: '<span class="badge badge-danger">Khóa</span>',
            paid: '<span class="badge badge-success">Đã thanh toán</span>',
            unpaid: '<span class="badge badge-warning">Chưa thanh toán</span>',
            expired: '<span class="badge badge-secondary">Hết hạn</span>'
        };
        return badges[status] || status;
    }

    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Public API
    return {
        showToast,
        showModal,
        showFormModal,
        createBarChart,
        exportToCSV,
        formatCurrency,
        formatNumber,
        formatDate,
        formatDateTime,
        getStatusBadge,
        debounce
    };
})();
