/* =====================================================
 * 主应用：侧边菜单栏 + 顶部导航栏 + 主内容区
 * 基于 hash 路由切换页面，菜单按角色（ADMIN / USER）区分
 * ===================================================== */

if (!requireLogin()) throw new Error('未登录');

const user = currentUser();

/* ---------------- 菜单配置 ---------------- */
const FRONT_MENU = [
  { group: '商城' },
  { key: '#/dashboard', icon: '◫', name: '概览' },
  { key: '#/items', icon: '▤', name: '作品浏览' },
  { key: '#/categories', icon: '▥', name: '分类导航' },
  { group: '交易' },
  { key: '#/cart', icon: '◰', name: '我的购物车' },
  { key: '#/orders', icon: '◱', name: '我的订单' }
];
const ADMIN_MENU = [
  { group: '后台管理' },
  { key: '#/admin/dashboard', icon: '◈', name: '经营概览' },
  { key: '#/admin/items', icon: '▦', name: '作品管理' },
  { key: '#/admin/orders', icon: '◧', name: '订单管理' },
  { key: '#/admin/users', icon: '◍', name: '用户管理' },
  { group: '商城（前台视角）' },
  { key: '#/items', icon: '▤', name: '作品浏览' }
];

/* ---------------- 路由表 ---------------- */
const ROUTES = {
  '#/dashboard':        { name: '概览', render: viewFrontDashboard },
  '#/items':            { name: '作品浏览', render: viewItems },
  '#/categories':       { name: '分类导航', render: viewCategories },
  '#/cart':             { name: '我的购物车', render: viewCart },
  '#/orders':           { name: '我的订单', render: viewMyOrders },
  '#/admin/dashboard':  { name: '经营概览', admin: true, render: viewAdminDashboard },
  '#/admin/items':      { name: '作品管理', admin: true, render: viewAdminItems },
  '#/admin/orders':     { name: '订单管理', admin: true, render: viewAdminOrders },
  '#/admin/users':      { name: '用户管理', admin: true, render: viewAdminUsers }
};

/* ---------------- 布局渲染 ---------------- */
function renderMenu() {
  const items = isAdmin() ? ADMIN_MENU : FRONT_MENU;
  const active = location.hash || defaultHash();
  let html = '';
  items.forEach(function (m) {
    if (m.group) { html += '<li class="menu-group">' + m.group + '</li>'; return; }
    html += '<li><a class="' + (m.key === active ? 'active' : '') + '" href="' + m.key + '">' +
      '<span class="icon">' + m.icon + '</span><span class="label">' + m.name + '</span></a></li>';
  });
  document.getElementById('menu').innerHTML = html;
  document.getElementById('roleBadge').textContent = isAdmin() ? '管理员' : '普通用户';
  const displayName = user.nickname || user.username;
  document.getElementById('userInfo').textContent = displayName + '（' + user.username + '）';
  document.getElementById('avatar').textContent = displayName.slice(0, 1).toUpperCase();
}

function toggleSidebar() {
  document.getElementById('layout').classList.toggle('collapsed');
  document.getElementById('sidebar').classList.toggle('collapsed');
}

function defaultHash() { return isAdmin() ? '#/admin/dashboard' : '#/dashboard'; }

function router() {
  let hash = location.hash;
  if (!ROUTES[hash]) hash = defaultHash();
  const route = ROUTES[hash];
  if (route.admin && !isAdmin()) {
    document.getElementById('content').innerHTML =
      '<div class="card"><div class="empty">无权限访问：该功能仅管理员可用</div></div>';
    document.getElementById('pageTitle').textContent = '无权限';
    return;
  }
  renderMenu();
  document.getElementById('pageTitle').textContent = route.name;
  const el = document.getElementById('content');
  el.innerHTML = skeletonHtml();
  Promise.resolve(route.render()).then(function (html) {
    el.innerHTML = html;
    if (route.after) route.after();
  }).catch(function (err) {
    el.innerHTML = '<div class="card"><div class="empty">' + escapeHtml(err.message) + '</div></div>';
  });
}

window.addEventListener('hashchange', router);

/** 骨架屏：数据加载中的占位 */
function skeletonHtml() {
  let cards = '';
  for (let i = 0; i < 4; i++) {
    cards += '<div class="stat"><div class="skeleton" style="height:14px;width:40%"></div>' +
      '<div class="skeleton" style="height:26px;width:60%;margin-top:12px"></div></div>';
  }
  return '<div class="stat-row">' + cards + '</div>' +
    '<div class="card"><div class="skeleton" style="height:180px"></div></div>';
}

/* ---------------- 弹窗 ---------------- */
function openModal(title, bodyHtml, onOk, okText) {
  const mask = document.createElement('div');
  mask.className = 'mask';
  mask.innerHTML =
    '<div class="modal">' +
      '<div class="modal-head"><span>' + title + '</span><button class="close" onclick="this.closest(\'.mask\').remove()">×</button></div>' +
      '<div class="modal-body">' + bodyHtml + '</div>' +
      '<div class="modal-foot">' +
        '<button class="btn" onclick="this.closest(\'.mask\').remove()">取消</button>' +
        '<button class="btn primary" id="modalOk">' + (okText || '确定') + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(mask);
  mask.addEventListener('click', function (e) { if (e.target === mask) mask.remove(); });
  document.getElementById('modalOk').onclick = function () {
    if (onOk(mask) !== false) mask.remove();
  };
}

/* 作品封面渐变色：无真实图片时用色块营造非遗质感 */
const COVER_GRADIENTS = [
  'linear-gradient(160deg, #2b3236 0%, #20262a 100%)',
  'linear-gradient(160deg, #1f4a6b 0%, #17374e 100%)',
  'linear-gradient(160deg, #ac3a2a 0%, #8c2c1f 100%)',
  'linear-gradient(160deg, #7c5233 0%, #5d3a1e 100%)',
  'linear-gradient(160deg, #3f6b4a 0%, #2f5238 100%)',
  'linear-gradient(160deg, #c5a05c 0%, #9a6b1f 100%)'
];
function coverGradient(it, idx) {
  const key = Number(it.categoryId || idx || 0);
  return COVER_GRADIENTS[key % COVER_GRADIENTS.length];
}

/* ================= 视图：前台 ================= */

async function viewFrontDashboard() {
  const [categories, itemPage, orders] = await Promise.all([
    categoryApi.list(), itemApi.list({ page: 1, size: 1 }), orderApi.myList(1, 1)
  ]);
  return '' +
    '<div class="page-intro">' +
      '<p class="eyebrow">Overview</p>' +
      '<h2>非遗文创 · 商城概览</h2>' +
      '<p>匠心传千载，非遗入万家。浏览在售作品、管理购物车与订单，感受传统工艺之美。</p>' +
    '</div>' +
    '<div class="stat-row">' +
      '<div class="stat"><div class="stat-icon">分类</div><div class="num">' + categories.length + '</div><div class="label">非遗分类</div></div>' +
      '<div class="stat"><div class="stat-icon">作品</div><div class="num">' + itemPage.total + '</div><div class="label">在售作品</div></div>' +
      '<div class="stat"><div class="stat-icon">订单</div><div class="num">' + orders.total + '</div><div class="label">我的订单</div></div>' +
    '</div>' +
    '<div class="card"><h3>快速开始</h3>' +
      '<p style="color:var(--muted);line-height:2">' +
        '1. 在「作品浏览」中挑选喜欢的非遗文创作品，可加入购物车<br>' +
        '2. 进入「我的购物车」确认数量后点击结算并完成下单<br>' +
        '3. 在「我的订单」中可以模拟支付或取消订单（15 分钟未支付自动关闭）<br>' +
        '4. 下单链路包含 Redis 预扣库存防超卖与幂等防重提交' +
      '</p>' +
    '</div>';
}

async function viewItems() {
  const hash = buildQueryState();
  const [categories, res] = await Promise.all([categoryApi.list(), itemApi.list(hash.params())]);
  let options = '<option value="">全部分类</option>';
  categories.forEach(function (c) {
    options += '<option value="' + c.id + '" ' + (hash.categoryId == c.id ? 'selected' : '') + '>' +
      escapeHtml(c.name) + '</option>';
  });
  let cards = '';
  if (!res.records || res.records.length === 0) {
    cards = '<div class="empty">暂无作品</div>';
  } else {
    cards = '<div class="item-grid">' + res.records.map(function (it, idx) {
      // 有封面上传图则显示真实图片，否则用分类渐变色块
      const coverHtml = it.coverImage
        ? '<div class="cover" style="background:url(\'' + it.coverImage + '\') center/cover no-repeat"></div>'
        : '<div class="cover" style="background:' + coverGradient(it, idx) + '">' +
            '<span>' + escapeHtml(it.name) + '</span></div>';
      return '<div class="item-card">' +
        coverHtml +
        '<div class="body">' +
          '<div class="name">' + escapeHtml(it.name) + '</div>' +
          '<div class="desc">' + escapeHtml(it.categoryName || it.description || '非遗手作工艺品') + '</div>' +
          '<div class="price">' + Number(it.price).toFixed(2) + '</div>' +
          '<div class="meta"><span>销量 ' + (it.sales || 0) + '</span><span>库存 ' + it.stock + '</span></div>' +
        '</div>' +
        '<div class="actions">' +
          '<button class="btn sm primary" onclick="addToCart(' + it.id + ')">加入购物车</button>' +
          '<button class="btn sm" onclick="showItemDetail(' + it.id + ')">详情</button>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  }
  return '' +
    '<div class="card">' +
      '<div class="card-head"><h3>作品浏览</h3></div>' +
      '<div class="toolbar">' +
        '<input id="keyword" placeholder="搜索作品名称 / 工艺介绍" value="' + escapeHtml(hash.keyword) + '">' +
        '<select id="categoryId">' + options + '</select>' +
        '<button class="btn primary" onclick="searchItems()">查询</button>' +
      '</div>' + cards + pager(res) +
    '</div>';
}

function buildQueryState() {
  const hash = location.hash;
  const raw = (hash.split('?')[1] || '');
  const p = new URLSearchParams(raw);
  return {
    page: +(p.get('page') || 1),
    keyword: p.get('keyword') || '',
    categoryId: p.get('categoryId') || '',
    params: function () {
      return { page: this.page, size: 8, keyword: this.keyword, categoryId: this.categoryId };
    }
  };
}

function searchItems() {
  const keyword = document.getElementById('keyword').value.trim();
  const categoryId = document.getElementById('categoryId').value;
  location.hash = '#/items?page=1&keyword=' + encodeURIComponent(keyword) + '&categoryId=' + categoryId;
  router();
}

function pager(pageResult) {
  const cur = pageResult.current || 1;
  const pages = pageResult.pages || 1;
  return '<div class="pager">' +
    '<button class="btn sm" ' + (cur <= 1 ? 'disabled' : '') + ' onclick="gotoPage(' + (cur - 1) + ')">上一页</button>' +
    '<span>第 ' + cur + ' / ' + pages + ' 页，共 ' + pageResult.total + ' 条</span>' +
    '<button class="btn sm" ' + (cur >= pages ? 'disabled' : '') + ' onclick="gotoPage(' + (cur + 1) + ')">下一页</button>' +
    '</div>';
}

function gotoPage(page) {
  const raw = new URLSearchParams((location.hash.split('?')[1] || ''));
  raw.set('page', page);
  location.hash = location.hash.split('?')[0] + '?' + raw.toString();
  router();
}

async function addToCart(itemId) {
  try {
    await cartApi.add(itemId, 1);
    toast('已加入购物车', 'success');
  } catch (e) { toast(e.message, 'error'); }
}

async function showItemDetail(id) {
  try {
    const it = await itemApi.detail(id);
    openModal(it.name,
      '<p style="line-height:1.9;color:#555">' +
        '<b>分类：</b>' + escapeHtml(it.categoryName || '') + '<br>' +
        '<b>售价：</b><span style="color:#e74c3c">' + money(it.price) + '</span><br>' +
        '<b>库存：</b>' + it.stock + '　<b>销量：</b>' + it.sales + '<br>' +
        '<b>工艺介绍：</b>' + escapeHtml(it.description || '暂无') +
      '</p>',
      function () { addToCart(it.id); }, '加入购物车');
  } catch (e) { toast(e.message, 'error'); }
}

async function viewCategories() {
  const list = await categoryApi.list();
  return '<div class="card"><div class="card-head"><h3>分类导航</h3></div>' +
    '<table><tr><th>分类名称</th><th>作品数量</th><th>操作</th></tr>' +
    list.map(function (c) {
      return '<tr><td>' + escapeHtml(c.name) + '</td><td>' + (c.itemCount || 0) + '</td>' +
        '<td><button class="btn sm" onclick="filterByCategory(' + c.id + ')">查看作品</button></td></tr>';
    }).join('') + '</table></div>';
}

function filterByCategory(id) {
  location.hash = '#/items?page=1&keyword=&categoryId=' + id;
  router();
}

/* ---------------- 购物车 ---------------- */
async function viewCart() {
  let list = [];
  try { list = await cartApi.list(); } catch (e) { return '<div class="card"><div class="empty">' + escapeHtml(e.message) + '</div></div>'; }
  if (!list.length) return '<div class="card"><div class="empty">购物车是空的，去「作品浏览」挑选作品吧</div></div>';
  let total = 0;
  const rows = list.map(function (c) {
    total += Number(c.subtotal);
    return '<tr>' +
      '<td>' + escapeHtml(c.itemName) + '</td>' +
      '<td>' + money(c.price) + '</td>' +
      '<td>' +
        '<button class="btn sm" onclick="changeQty(' + c.itemId + ',' + (c.quantity - 1) + ')">-</button> ' +
        c.quantity + ' ' +
        '<button class="btn sm" onclick="changeQty(' + c.itemId + ',' + (c.quantity + 1) + ')">+</button>' +
      '</td>' +
      '<td style="color:#e74c3c">' + money(c.subtotal) + '</td>' +
      '<td><button class="btn sm danger" onclick="removeCart(' + c.itemId + ')">移除</button></td>' +
    '</tr>';
  }).join('');
  return '<div class="card">' +
    '<div class="card-head"><h3>我的购物车</h3><button class="btn sm danger" onclick="clearCart()">清空</button></div>' +
    '<table><tr><th>作品</th><th>单价</th><th>数量</th><th>小计</th><th>操作</th></tr>' + rows + '</table>' +
    '<div style="text-align:right;padding:14px 8px 0">合计：<span style="color:#e74c3c;font-size:20px;font-weight:700">' + money(total) + '</span> ' +
    '<button class="btn primary" style="margin-left:14px" onclick="checkout()">去结算</button></div>' +
  '</div>';
}

async function changeQty(itemId, qty) {
  try { await cartApi.update(itemId, qty); router(); } catch (e) { toast(e.message, 'error'); }
}
async function removeCart(itemId) {
  try { await cartApi.remove(itemId); router(); } catch (e) { toast(e.message, 'error'); }
}
async function clearCart() {
  if (!confirm('确定清空购物车？')) return;
  try { await cartApi.clear(); router(); } catch (e) { toast(e.message, 'error'); }
}

async function checkout() {
  const list = await cartApi.list();
  if (!list.length) { toast('购物车为空', 'error'); return; }
  const total = list.reduce(function (s, c) { return s + Number(c.subtotal); }, 0);
  openModal('提交订单',
    '<div class="form-item"><label>收货人</label><input id="receiver" value="' + escapeHtml(user.nickname || user.username) + '"></div>' +
    '<div class="form-item"><label>联系电话</label><input id="phone" value="13800000000"></div>' +
    '<div class="form-item"><label>收货地址</label><input id="address" placeholder="请填写详细收货地址"></div>' +
    '<p style="color:#777">共 ' + list.length + ' 种作品，合计 <b style="color:#e74c3c">' + money(total) + '</b></p>',
    async function (mask) {
      const dto = {
        items: list.map(function (c) { return { itemId: c.itemId, quantity: c.quantity }; }),
        receiver: document.getElementById('receiver').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        address: document.getElementById('address').value.trim()
      };
      if (!dto.receiver || !dto.phone || !dto.address) { toast('请填写完整收货信息', 'error'); return false; }
      try {
        const res = await orderApi.create(dto, uuid());
        await cartApi.clear();
        toast('下单成功，订单号 ' + res.orderNo, 'success');
        location.hash = '#/orders';
        router();
      } catch (e) { toast(e.message, 'error'); return false; }
    }, '提交订单');
}

/* ---------------- 我的订单 ---------------- */
async function viewMyOrders() {
  let res;
  try { res = await orderApi.myList(1, 10); } catch (e) { return '<div class="card"><div class="empty">' + escapeHtml(e.message) + '</div></div>'; }
  if (!res.records || !res.records.length) return '<div class="card"><div class="empty">暂无订单</div></div>';
  return res.records.map(function (o) {
    const items = (o.orderItems || []).map(function (i) {
      return '<tr><td>' + escapeHtml(i.itemName) + '</td><td>' + money(i.price) + '</td><td>' + i.quantity + '</td></tr>';
    }).join('');
    return '<div class="card">' +
      '<div class="card-head"><h3>订单号：' + o.orderNo + ' ' + statusTag(o.status) + '</h3>' +
        '<div>' + (o.status === 0 ?
          '<button class="btn sm primary" onclick="payOrder(\'' + o.orderNo + '\')">模拟支付</button> ' +
          '<button class="btn sm danger" onclick="cancelOrder(\'' + o.orderNo + '\')">取消订单</button>' : '') +
        '</div></div>' +
      '<p style="color:#666;margin-bottom:10px">下单时间：' + (o.createTime || '') +
        '　收货：' + escapeHtml(o.receiver) + ' ' + escapeHtml(o.phone) + ' ' + escapeHtml(o.address) + '</p>' +
      '<table><tr><th>作品</th><th>单价</th><th>数量</th></tr>' + items + '</table>' +
      '<div style="text-align:right;padding-top:10px">订单金额：<b style="color:#e74c3c">' + money(o.totalAmount) + '</b></div>' +
    '</div>';
  }).join('');
}

async function payOrder(orderNo) {
  try { await orderApi.pay(orderNo); toast('支付成功', 'success'); router(); } catch (e) { toast(e.message, 'error'); }
}
async function cancelOrder(orderNo) {
  if (!confirm('确定取消该订单？')) return;
  try { await orderApi.cancel(orderNo); toast('已取消', 'success'); router(); } catch (e) { toast(e.message, 'error'); }
}

/* ================= 视图：后台管理 ================= */

async function viewAdminDashboard() {
  const [itemPage, orderPage, userPage] = await Promise.all([
    adminApi.itemPage(1, 1), adminApi.orderPage(1, 1), adminApi.userPage(1, 1)
  ]);
  const paid = await adminApi.orderPage(1, 1, 1);
  return '<div class="page-intro">' +
    '<p class="eyebrow">Console</p>' +
    '<h2>经营概览</h2>' +
    '<p>统筹作品、订单与用户。所有后台操作均记录于系统日志，接口受 ADMIN 角色保护。</p>' +
  '</div>' +
  '<div class="stat-row">' +
    '<div class="stat"><div class="stat-icon">作品</div><div class="num">' + itemPage.total + '</div><div class="label">作品总数</div></div>' +
    '<div class="stat"><div class="stat-icon">订单</div><div class="num">' + orderPage.total + '</div><div class="label">订单总数</div></div>' +
    '<div class="stat"><div class="stat-icon">成交</div><div class="num">' + paid.total + '</div><div class="label">已支付订单</div></div>' +
    '<div class="stat"><div class="stat-icon">用户</div><div class="num">' + userPage.total + '</div><div class="label">注册用户</div></div>' +
  '</div><div class="card"><h3>系统说明</h3>' +
    '<p style="color:var(--muted);line-height:2">左侧「作品管理」可新增/编辑/上下架作品，「订单管理」可对已支付订单发货，' +
    '「用户管理」可启用或禁用账号。所有后台接口均需 ADMIN 角色。</p></div>';
}

async function viewAdminItems() {
  const raw = new URLSearchParams((location.hash.split('?')[1] || ''));
  const page = +(raw.get('page') || 1);
  const keyword = raw.get('keyword') || '';
  const categories = await categoryApi.list();
  const res = await adminApi.itemPage(page, 10, keyword);
  const rows = (res.records || []).map(function (it) {
    return '<tr>' +
      '<td>' + it.id + '</td>' +
      '<td>' + escapeHtml(it.name) + '</td>' +
      '<td>' + escapeHtml(it.categoryName || '') + '</td>' +
      '<td>' + money(it.price) + '</td>' +
      '<td>' + it.stock + '</td><td>' + (it.sales || 0) + '</td>' +
      '<td>' + (it.status === 1 ? '<span class="tag green">在售</span>' : '<span class="tag gray">已下架</span>') + '</td>' +
      '<td>' +
        '<button class="btn sm" onclick="editItem(' + it.id + ')">编辑</button> ' +
        '<button class="btn sm" onclick="toggleStatus(' + it.id + ',' + it.status + ')">' + (it.status === 1 ? '下架' : '上架') + '</button> ' +
        '<button class="btn sm danger" onclick="deleteItem(' + it.id + ')">删除</button>' +
      '</td></tr>';
  }).join('');
  return '<div class="card">' +
    '<div class="card-head"><h3>作品管理</h3>' +
      '<button class="btn primary sm" onclick="editItem(null)">+ 新增作品</button></div>' +
    '<div class="toolbar">' +
      '<input id="adminKeyword" placeholder="搜索作品名称" value="' + escapeHtml(keyword) + '">' +
      '<button class="btn" onclick="adminSearchItems()">查询</button></div>' +
    '<table><tr><th>ID</th><th>作品名称</th><th>分类</th><th>售价</th><th>库存</th><th>销量</th><th>状态</th><th>操作</th></tr>' +
    (rows || '<tr><td colspan="8" class="empty">暂无数据</td></tr>') + '</table>' +
    pager(res) + '</div>';
}

function adminSearchItems() {
  location.hash = '#/admin/items?page=1&keyword=' + encodeURIComponent(document.getElementById('adminKeyword').value.trim());
  router();
}

async function editItem(id) {
  const categories = await categoryApi.list();
  let item = { id: null, categoryId: categories[0] ? categories[0].id : '', name: '', description: '', price: '', stock: 1, coverImage: '', images: '', status: 1 };
  if (id) {
    const res = await adminApi.itemPage(1, 100);
    const found = (res.records || []).filter(function (i) { return i.id === id; })[0];
    if (found) item = Object.assign(item, found);
  }
  let options = '';
  categories.forEach(function (c) {
    options += '<option value="' + c.id + '" ' + (item.categoryId == c.id ? 'selected' : '') + '>' + escapeHtml(c.name) + '</option>';
  });
  openModal(id ? '编辑作品（ID: ' + id + '）' : '新增作品',
    '<div class="form-item"><label>分类</label><select id="f_categoryId">' + options + '</select></div>' +
    '<div class="form-item"><label>作品名称</label><input id="f_name" value="' + escapeHtml(item.name) + '"></div>' +
    '<div class="form-item"><label>售价</label><input id="f_price" type="number" step="0.01" value="' + item.price + '"></div>' +
    '<div class="form-item"><label>库存</label><input id="f_stock" type="number" value="' + item.stock + '"></div>' +
    '<div class="form-item"><label>封面图（可选，支持 jpg/png/gif/webp，≤10MB）</label>' +
      '<div style="display:flex;gap:8px;align-items:center">' +
        '<input id="f_coverImage" value="' + escapeHtml(item.coverImage || '') + '" placeholder="可粘贴图片 URL 或点右侧按钮上传">' +
        '<button class="btn" type="button" style="flex:0 0 auto" onclick="document.getElementById(\'f_coverFile\').click()">上传图片</button>' +
      '</div>' +
      '<input type="file" id="f_coverFile" accept="image/*" style="display:none" onchange="previewCover(this)">' +
      '<div id="coverPreview" style="margin-top:8px">' +
        (item.coverImage ? '<img src="' + escapeHtml(item.coverImage) + '" alt="封面预览" style="max-width:140px;max-height:100px;border-radius:8px;border:1px solid #ecebf1">' : '') +
      '</div></div>' +
    '<div class="form-item"><label>状态</label><select id="f_status">' +
      '<option value="1" ' + (item.status === 1 ? 'selected' : '') + '>上架</option>' +
      '<option value="0" ' + (item.status === 0 ? 'selected' : '') + '>下架</option></select></div>' +
    '<div class="form-item"><label>工艺介绍</label><textarea id="f_description" rows="3">' + escapeHtml(item.description || '') + '</textarea></div>',
    async function () {
      const payload = {
        id: id || null,
        categoryId: +document.getElementById('f_categoryId').value,
        name: document.getElementById('f_name').value.trim(),
        description: document.getElementById('f_description').value.trim(),
        price: +document.getElementById('f_price').value,
        stock: +document.getElementById('f_stock').value,
        coverImage: document.getElementById('f_coverImage').value.trim(),
        status: +document.getElementById('f_status').value
      };
      if (!payload.name) { toast('请填写作品名称', 'error'); return false; }
      try {
        if (id) await adminApi.itemUpdate(payload); else await adminApi.itemCreate(payload);
        toast('保存成功', 'success'); router();
      } catch (e) { toast(e.message, 'error'); return false; }
    }, '保存');
}

/** 选择本地图片后：立即上传并回填 URL、显示预览 */
function previewCover(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  document.getElementById('coverPreview').innerHTML =
    '<img src="' + URL.createObjectURL(file) + '" alt="封面预览" ' +
    'style="max-width:140px;max-height:100px;border-radius:8px;border:1px solid #ecebf1">';
  uploadImage(file).then(function (url) {
    document.getElementById('f_coverImage').value = url;
    toast('封面上传成功', 'success');
  }).catch(function (e) { toast(e.message, 'error'); });
}

async function toggleStatus(id, status) {
  try { await adminApi.itemChangeStatus(id, status === 1 ? 0 : 1); toast('操作成功', 'success'); router(); }
  catch (e) { toast(e.message, 'error'); }
}
async function deleteItem(id) {
  if (!confirm('确定删除该作品？')) return;
  try { await adminApi.itemDelete(id); toast('已删除', 'success'); router(); }
  catch (e) { toast(e.message, 'error'); }
}

async function viewAdminOrders() {
  const raw = new URLSearchParams((location.hash.split('?')[1] || ''));
  const page = +(raw.get('page') || 1);
  const status = raw.get('status') || '';
  const res = await adminApi.orderPage(page, 10, status);
  let statusOptions = '';
  [[0, '待支付'], [1, '已支付'], [2, '已取消'], [3, '已发货'], [4, '已完成']].forEach(function (s) {
    statusOptions += '<option value="' + s[0] + '" ' + (status === String(s[0]) ? 'selected' : '') + '>' + s[1] + '</option>';
  });
  const rows = (res.records || []).map(function (o) {
    const detail = (o.orderItems || []).map(function (i) { return escapeHtml(i.itemName) + ' x' + i.quantity; }).join('，');
    return '<tr><td>' + o.orderNo + '</td><td>' + o.userId + '</td><td>' + escapeHtml(detail) + '</td>' +
      '<td>' + money(o.totalAmount) + '</td><td>' + statusTag(o.status) + '</td>' +
      '<td>' + escapeHtml(o.receiver || '') + ' ' + escapeHtml(o.phone || '') + '</td>' +
      '<td>' + (o.status === 1 ? '<button class="btn sm primary" onclick="shipOrder(' + o.id + ')">发货</button>' : '-') + '</td></tr>';
  }).join('');
  return '<div class="card">' +
    '<div class="card-head"><h3>订单管理</h3></div>' +
    '<div class="toolbar"><select id="statusFilter" onchange="adminFilterOrder()">' +
      '<option value="">全部状态</option>' + statusOptions + '</select></div>' +
    '<table><tr><th>订单号</th><th>用户ID</th><th>商品</th><th>金额</th><th>状态</th><th>收货信息</th><th>操作</th></tr>' +
    (rows || '<tr><td colspan="7" class="empty">暂无订单</td></tr>') + '</table>' + pager(res) + '</div>';
}

function adminFilterOrder() {
  location.hash = '#/admin/orders?page=1&status=' + document.getElementById('statusFilter').value;
  router();
}
async function shipOrder(id) {
  try { await adminApi.orderShip(id); toast('发货成功', 'success'); router(); }
  catch (e) { toast(e.message, 'error'); }
}

async function viewAdminUsers() {
  const raw = new URLSearchParams((location.hash.split('?')[1] || ''));
  const page = +(raw.get('page') || 1);
  const res = await adminApi.userPage(page, 10);
  const rows = (res.records || []).map(function (u) {
    const isSelf = u.id === user.userId;
    return '<tr><td>' + u.id + '</td><td>' + escapeHtml(u.username) + '</td><td>' + escapeHtml(u.nickname || '') + '</td>' +
      '<td>' + (u.role === 'ADMIN' ? '<span class="tag red">管理员</span>' : '<span class="tag blue">普通用户</span>') + '</td>' +
      '<td>' + (u.status === 1 ? '<span class="tag green">正常</span>' : '<span class="tag gray">已禁用</span>') + '</td>' +
      '<td>' + (isSelf ? '（当前账号）' :
        '<button class="btn sm" onclick="toggleUser(' + u.id + ',' + u.status + ')">' + (u.status === 1 ? '禁用' : '启用') + '</button>') +
      '</td></tr>';
  }).join('');
  return '<div class="card"><div class="card-head"><h3>用户管理</h3></div>' +
    '<table><tr><th>ID</th><th>用户名</th><th>昵称</th><th>角色</th><th>状态</th><th>操作</th></tr>' +
    (rows || '<tr><td colspan="6" class="empty">暂无用户</td></tr>') + '</table>' + pager(res) + '</div>';
}

async function toggleUser(id, status) {
  try { await adminApi.userChangeStatus(id, status === 1 ? 0 : 1); toast('操作成功', 'success'); router(); }
  catch (e) { toast(e.message, 'error'); }
}

/* ---------------- 启动 ---------------- */
if (!location.hash || !ROUTES[location.hash]) location.hash = defaultHash();
router();
