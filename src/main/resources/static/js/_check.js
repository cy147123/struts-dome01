/* 临时校验：最小 DOM 桩，跑通所有页面与关键交互（校验后删除） */
const fs = require('fs');
const vm = require('vm');

function makeEl(id) {
  return {
    id, innerHTML: '', textContent: '', value: '', hidden: false, disabled: false,
    dataset: {}, className: '',
    style: new Proxy({}, { get: (t, k) => t[k] || '', set: (t, k, v) => { t[k] = v; return true; } }),
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener() {}, appendChild() {}, remove() {}, insertAdjacentHTML() {},
    contains() { return false; },
    querySelector() { return makeEl('q'); },
    querySelectorAll() { return []; },
    getAttribute() { return ''; },
    setAttribute() {}, parentElement: null
  };
}
const cache = {};
const document = {
  getElementById(id) { return cache[id] || (cache[id] = makeEl(id)); },
  querySelector() { return makeEl('q'); },
  querySelectorAll() { return []; },
  createElement(t) { return makeEl(t); },
  addEventListener() {},
  body: makeEl('body'), documentElement: makeEl('html')
};
const store = { nf_token: 'test-token' };
const localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
const location = { href: '', _v: '#/' };
Object.defineProperty(location, 'hash', { get() { return this._v; }, set(v) { this._v = v; } });

const ITEMS = [
  { id: 1, categoryId: 1, categoryName: '剪纸艺术', name: '蔚县剪纸·窗花套装', description: '手工点彩', price: 68, stock: 200, sales: 12, status: 1, coverImage: '' },
  { id: 2, categoryId: 2, categoryName: '传统刺绣', name: '苏绣团扇·并蒂莲', description: '真丝底料', price: 398, stock: 50, sales: 8, status: 1, coverImage: '' },
  { id: 3, categoryId: 3, categoryName: '陶瓷紫砂', name: '宜兴紫砂壶·西施壶', description: '原矿紫泥', price: 899, stock: 30, sales: 5, status: 1, coverImage: '' },
  { id: 4, categoryId: 4, categoryName: '皮影木偶', name: '陕西皮影摆件·穆桂英', description: '牛皮雕刻', price: 268, stock: 60, sales: 4, status: 1, coverImage: '' }
];
const CART = [{ itemId: 2, itemName: '苏绣团扇·并蒂莲', price: 398, quantity: 2, stock: 50, subtotal: 796 }];
const json = (data) => ({ status: 200, json: async () => ({ code: 200, message: 'ok', data }) });
const fetchStub = async (url, opt) => {
  if (url.indexOf('api/items/') === 0) return json(ITEMS[1]);
  if (url.indexOf('api/items') === 0) return json({ records: ITEMS, total: ITEMS.length });
  if (url.indexOf('api/categories') === 0) return json([
    { id: 1, name: '剪纸艺术' }, { id: 2, name: '传统刺绣' },
    { id: 3, name: '陶瓷紫砂' }, { id: 4, name: '皮影木偶' }
  ]);
  if (url.indexOf('api/cart') === 0) return json(opt && opt.method && opt.method !== 'GET' ? null : CART);
  if (url.indexOf('api/orders') === 0) return json({ id: 9, orderNo: 'SY20261102009', totalAmount: 796 });
  return json(null);
};
const ctx = {
  console, setTimeout, clearTimeout, URLSearchParams, JSON, Math, Date, String, Number, Object, Array, RegExp,
  document, localStorage, location, fetch: fetchStub,
  sessionStorage: {
    _s: {}, getItem(k) { return this._s[k] || null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; }
  },
  IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} },
  scrollTo() {}, addEventListener() {}, alert() {}
};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
['api.js', 'shop.js'].forEach(f => vm.runInContext(fs.readFileSync(__dirname + '/' + f, 'utf8'), ctx, { filename: f }));

(async () => {
  const errors = [];
  const expect = (cond, msg) => { if (!cond) errors.push(msg); };
  try {
    await ctx.loadCatalog();
    await ctx.loadCart();

    location.hash = '#/';
    const home = ctx.pageHome();
    expect(home.indexOf('拾起遗落的') > 0, 'home hero 文案');
    expect(home.indexOf('86<i>位</i>') > 0, 'home 统计');
    expect(home.indexOf('hero-cloud') > 0, 'home 云纹角饰');

    location.hash = '#/shop';
    const shop = ctx.pageShop();
    expect(shop.indexOf('不限产地') > 0, 'shop 产地筛选');
    expect(shop.indexOf('查看更多器物') < 0, 'shop 少于 9 件时不显示加载更多');
    expect(shop.indexOf('按技艺门类逛，或从价格、产地开始筛选') > 0, 'shop 页面说明');
    ctx.setShopCat(1);
    expect(ctx.pageShop().indexOf('剪纸艺术') > 0, 'shop 分类筛选');
    ctx.clearFilters();

    location.hash = '#/product/2';
    await ctx.ensureDetail(2);
    let detail = ctx.pageProduct();
    expect(detail.indexOf('加入购物袋 · ¥398') > 0, '详情默认总价');
    expect(detail.indexOf('档案编号') > 0, '详情元信息');
    expect(/acc-item open" data-acc="archive"/.test(detail), '详情手风琴默认展开档案');
    expect(detail.indexOf('undefined') < 0, '详情无 undefined');

    ctx.stepDetailQty(2);
    detail = ctx.pageProduct();
    expect(detail.indexOf('加入购物袋 · ¥1,194') > 0, '数量步进后总价');
    ctx.toggleAcc('material');
    detail = ctx.pageProduct();
    expect(/acc-item open" data-acc="material"/.test(detail), '手风琴单开');
    expect((detail.match(/acc-item open/g) || []).length === 1, '仅一项展开');
    ctx.toggleAcc('material');
    expect(/acc-item open/.test(ctx.pageProduct()) === false, '手风琴可收起');

    location.hash = '#/cart';
    const cart = ctx.pageCart();
    expect(cart.indexOf('YOUR BAG · 2 ITEMS') > 0, '购物袋件数');
    expect(cart.indexOf('单价 ¥398') > 0, '购物袋单价');
    expect(cart.indexOf('直径 24cm · 素纸包装 · SY-1002') > 0, '购物袋规格行');
    ctx.cartCouponInput('shiyi50');
    ctx.applyCoupon();
    const cart2 = ctx.pageCart();
    expect(cart2.indexOf('− ¥50') > 0, '优惠行');
    expect(cart2.indexOf('¥746') > 0, '优惠后总额');
    expect(cart2.indexOf('本单将捐出 ¥22') > 0, '按优惠后金额计算捐赠');

    location.hash = '#/checkout';
    ctx.pageCheckout();
    ctx.coSet('name', '张三');
    ctx.coSet('phone', '123');
    ctx.coSet('addr', '平江路 1 号');
    await ctx.submitCheckout({ preventDefault() {} });
    expect(cache['page'].innerHTML.indexOf('请填写有效的手机号') > 0, '结算内联校验');

    ctx.coSet('phone', '13800138000');
    await ctx.submitCheckout({ preventDefault() {} });
    expect(location.hash === '#/success', '下单跳转成功页');
    expect(JSON.parse(ctx.sessionStorage.getItem('shiyi_last_order')).code === 'SY20261102009', '订单号写入');

    location.hash = '#/culture';
    const culture = ctx.pageCulture();
    expect(culture.indexOf('七个门类') > 0, '非遗志标题');
    expect(culture.indexOf('INDIGO') > 0, '传统色谱');
    expect(culture.indexOf('沈芸 · 苏绣') > 0, '传承人');

    location.hash = '#/craft';
    const craft = ctx.pageCraft();
    expect(craft.indexOf('craft-row reverse') > 0, '匠人交替排版');
    expect(craft.indexOf('汪守拙') > 0, '匠人名单');

    ctx.paint(true, true);

    if (errors.length) {
      console.error('FAIL:\n- ' + errors.join('\n- '));
      process.exit(1);
    }
    console.log('ALL CHECKS PASSED');
  } catch (e) {
    console.error('ERROR:', e && e.stack || e);
    process.exit(1);
  }
})();
