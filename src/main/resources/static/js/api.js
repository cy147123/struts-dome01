/* =====================================================
 * API 封装层：统一请求、自动携带 JWT、统一异常处理
 * 页面部署在 /nfmall 下，使用相对路径即可命中接口
 * ===================================================== */

const TOKEN_KEY = 'nf_token';
const USER_KEY = 'nf_user';

function currentUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch (e) { return null; }
}
function getToken() { return localStorage.getItem(TOKEN_KEY); }
function isAdmin() { const u = currentUser(); return !!u && u.role === 'ADMIN'; }
function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  location.href = 'index.html';
}
/** 未登录跳转 */
function requireLogin() {
  if (!getToken()) { location.href = 'index.html'; return false; }
  return true;
}

/** 统一请求 */
async function request(path, options) {
  options = options || {};
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;
  if (options.token) headers['X-Idempotent-Token'] = options.token;

  let res;
  try {
    res = await fetch(path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch (e) {
    throw new Error('网络异常，请检查虚拟机中的服务是否运行');
  }

  let data;
  try { data = await res.json(); } catch (e) { throw new Error('HTTP ' + res.status + ' 响应解析失败'); }

  if (res.status === 401) { logout(); throw new Error('登录已失效，请重新登录'); }
  if (res.status === 403) throw new Error('无权限：该功能仅管理员可用');
  if (data.code !== 200) throw new Error(data.message || ('请求失败 code=' + data.code));
  return data.data;
}

/* ==================== 认证 ==================== */
const authApi = {
  login: (username, password) => request('api/auth/login', { method: 'POST', body: { username, password } }),
  register: (username, password, nickname) =>
    request('api/auth/register', { method: 'POST', body: { username, password, nickname } })
};

/* ==================== 前台：作品 / 分类 ==================== */
const itemApi = {
  list: (params) => {
    const p = new URLSearchParams();
    if (params) Object.keys(params).forEach(function (k) {
      if (params[k] !== '' && params[k] != null) p.append(k, params[k]);
    });
    const q = p.toString();
    return request('api/items' + (q ? '?' + q : ''));
  },
  detail: (id) => request('api/items/' + id)
};

const categoryApi = { list: () => request('api/categories') };

/* ==================== 购物车（Redis） ==================== */
const cartApi = {
  list: () => request('api/cart'),
  add: (itemId, quantity) => request('api/cart', { method: 'POST', body: { itemId: itemId, quantity: quantity } }),
  update: (itemId, quantity) => request('api/cart/' + itemId + '?quantity=' + quantity, { method: 'PUT' }),
  remove: (itemId) => request('api/cart/' + itemId, { method: 'DELETE' }),
  clear: () => request('api/cart', { method: 'DELETE' })
};

/* ==================== 订单 ==================== */
const orderApi = {
  create: (dto, idempotentToken) => request('api/orders', { method: 'POST', body: dto, token: idempotentToken }),
  myList: (page, size) => request('api/orders?page=' + (page || 1) + '&size=' + (size || 10)),
  cancel: (orderNo) => request('api/orders/' + orderNo + '/cancel', { method: 'POST' }),
  pay: (orderNo) => request('api/pay/' + orderNo, { method: 'POST' })
};

/* ==================== 后台管理（需 ADMIN 角色） ==================== */
/** 图片上传（FormData，不能用 JSON 方式） */
async function uploadImage(file) {
  const fd = new FormData();
  fd.append('file', file);
  let res;
  try {
    res = await fetch('admin/items/upload', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + getToken() },
      body: fd
    });
  } catch (e) { throw new Error('网络异常，上传失败'); }
  if (res.status === 401) { logout(); throw new Error('登录已失效，请重新登录'); }
  if (res.status === 403) throw new Error('无权限：该功能仅管理员可用');
  const data = await res.json();
  if (data.code !== 200) throw new Error(data.message || '上传失败');
  return data.data; // 形如 /upload/2026/11/02/xxx.jpg
}

const adminApi = {
  itemPage: (page, size, keyword) => request('admin/items?page=' + (page || 1) + '&size=' + (size || 10) +
    (keyword ? '&keyword=' + encodeURIComponent(keyword) : '')),
  itemCreate: (item) => request('admin/items', { method: 'POST', body: item }),
  itemUpdate: (item) => request('admin/items', { method: 'PUT', body: item }),
  itemChangeStatus: (id, status) => request('admin/items/' + id + '/status?status=' + status, { method: 'PUT' }),
  itemDelete: (id) => request('admin/items/' + id, { method: 'DELETE' }),
  orderPage: (page, size, status) => request('admin/orders?page=' + (page || 1) + '&size=' + (size || 10) +
    (status != null && status !== '' ? '&status=' + status : '')),
  orderShip: (id) => request('admin/orders/' + id + '/ship', { method: 'POST' }),
  userPage: (page, size) => request('admin/users?page=' + (page || 1) + '&size=' + (size || 10)),
  userChangeStatus: (id, status) => request('admin/users/' + id + '/status?status=' + status, { method: 'PUT' })
};

/* ==================== 工具函数 ==================== */
function escapeHtml(str) {
  if (str == null) return '';
  return String(str).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function money(v) { return '¥' + Number(v || 0).toFixed(2); }
function statusTag(status) {
  const map = {
    0: ['待支付', 'orange'], 1: ['已支付', 'blue'], 2: ['已取消', 'gray'],
    3: ['已发货', 'green'], 4: ['已完成', 'green']
  };
  const s = map[status] || ['未知', 'gray'];
  return '<span class="tag ' + s[1] + '">' + s[0] + '</span>';
}
function toast(msg, type) {
  const el = document.createElement('div');
  el.className = 'toast ' + (type || '');
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(function () { el.remove(); }, 2200);
}
/** 生成幂等 token（下单防重复提交） */
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
