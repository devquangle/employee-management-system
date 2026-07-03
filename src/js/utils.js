/**
 * ============================================================
 *  UTILS: Các hàm tiện ích dùng chung
 *  File: src/js/utils.js
 * ============================================================
 */

/**
 * Định dạng số thành chuỗi tiền tệ VNĐ (VD: 8.225.000 ₫)
 * @param {number|string} value - Số tiền cần định dạng
 * @returns {string} Chuỗi định dạng tiền tệ VNĐ
 */
export function formatVND(value) {
    const numberValue = Number(value) || 0;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(numberValue);
}

/**
 * Chuyển chuỗi tiền VNĐ (VD: "8.225.000 ₫") thành số nguyên (8225000)
 * @param {string} text - Chuỗi tiền tệ
 * @returns {number} Giá trị số
 */
export function parseCurrency(text) {
    if (!text) return 0;
    return Number(String(text).replace(/[^\d]/g, '')) || 0;
}
