const API_URL = 'http://localhost:3000';

/**
 * Tải danh sách tài nguyên từ JSON Server
 * @param {string} resource - Tên bảng dữ liệu (employees hoặc payrolls)
 */
export async function getData(resource) {
    const res = await fetch(`${API_URL}/${resource}`);
    if (!res.ok) throw new Error(`Không thể tải dữ liệu từ ${resource}`);
    return res.json();
}

/**
 * Tải một phần tử dữ liệu theo ID
 * @param {string} resource - Tên bảng dữ liệu
 * @param {string|number} id - ID phần tử cần lấy
 */
export async function getDataById(resource, id) {
    const res = await fetch(`${API_URL}/${resource}/${id}`);
    if (!res.ok) throw new Error(`Không thể tải dữ liệu từ ${resource} với ID: ${id}`);
    return res.json();
}

/**
 * Thêm mới phần tử dữ liệu
 * @param {string} resource - Tên bảng dữ liệu
 * @param {Object} data - Dữ liệu cần thêm mới
 */
export async function createData(resource, data) {
    const res = await fetch(`${API_URL}/${resource}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            ...data,
            createdAt: new Date().toISOString()
        })
    });
    if (!res.ok) throw new Error(`Không thể thêm mới dữ liệu vào ${resource}`);
    return res.json();
}

/**
 * Ghi đè cập nhật dữ liệu của phần tử
 * @param {string} resource - Tên bảng dữ liệu
 * @param {string|number} id - ID phần tử cần cập nhật
 * @param {Object} data - Dữ liệu cập nhật
 */
export async function updateData(resource, id, data) {
    const res = await fetch(`${API_URL}/${resource}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`Không thể cập nhật dữ liệu của ${resource} với ID: ${id}`);
    return res.json();
}

/**
 * Cập nhật một phần thuộc tính dữ liệu của phần tử
 * @param {string} resource - Tên bảng dữ liệu
 * @param {string|number} id - ID phần tử cần cập nhật
 * @param {Object} data - Các thuộc tính cần cập nhật
 */
export async function patchData(resource, id, data) {
    const res = await fetch(`${API_URL}/${resource}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error(`Không thể vá dữ liệu của ${resource} với ID: ${id}`);
    return res.json();
}

/**
 * Xóa phần tử dữ liệu ra khỏi cơ sở dữ liệu
 * @param {string} resource - Tên bảng dữ liệu
 * @param {string|number} id - ID phần tử cần xóa
 */
export async function deleteData(resource, id) {
    const res = await fetch(`${API_URL}/${resource}/${id}`, {
        method: 'DELETE'
    });
    if (!res.ok) throw new Error(`Không thể xóa dữ liệu của ${resource} với ID: ${id}`);
    return res.json();
}
