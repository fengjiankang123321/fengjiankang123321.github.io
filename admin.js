/* 管理后台 + 数据驾驶舱（免登录演示） */
(function () {
  const D = window.SITE_DATA;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (n) => D.imgs[n] || ('assets/' + n);
  const money = (n) => Number(n).toLocaleString('zh-CN');
  const ADMIN = { menu: 'workbench', dashRange: '今日', kw: '', status: '', type: '' };

  /* ===== 真实数据统计：全部来自站点抓取快照 window.SITE_DATA，无虚构数字 ===== */
  const num = (v) => { const m = String(v == null ? '' : v).match(/-?\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : 0; };
  const KG_PER_HEAD = 110; // 按公斤报价的猪源，按 110kg/头折算货值，便于与按头计价统一汇总
  const provinceOf = (region) => String(region || '').split('/')[0].replace(/(省|市|自治区)$/, '') || '其他';

  const STATS = (() => {
    const ps = D.products || [], ms = D.members || [], as = D.auction || [], ss = Object.values(D.subSites || {});
    const qty = (p) => num(p.qty);
    const amount = (p) => qty(p) * num(p.price) * (String(p.unit || '').includes('公斤') ? KG_PER_HEAD : 1);
    const cat = {}, prov = {};
    ps.forEach((p) => {
      const c = p.category || '其他';
      cat[c] = (cat[c] || 0) + qty(p);
      const pv = provinceOf(p.region);
      prov[pv] = prov[pv] || { name: pv, qty: 0, amount: 0, count: 0 };
      prov[pv].qty += qty(p); prov[pv].amount += amount(p); prov[pv].count++;
    });
    const chart = (D.chart || []).map(num);
    const markets = ss.map((s) => ({
      name: s.name, price: num(s.price), pig: num(s.pig), corn: num(s.corn),
      meal: num(s.meal), change: num(String(s.change).replace('%', '')), week: s.week || ''
    })).sort((a, b) => b.price - a.price);
    const avg = (arr, key) => arr.length ? arr.reduce((a, x) => a + (typeof key === 'function' ? key(x) : x[key]), 0) / arr.length : 0;
    const auctionWithQty = as.filter((a) => num(a.qty) > 0);
    return {
      products: ps, members: ms, auctions: as, markets, chart, auctionWithQty,
      productCount: ps.length, memberCount: ms.length,
      totalQty: ps.reduce((a, p) => a + qty(p), 0),
      totalAmount: ps.reduce((a, p) => a + amount(p), 0),
      auctionCount: as.length,
      activeAuction: as.filter((a) => a.status === '竞价中').length,
      finishedAuction: as.filter((a) => a.status === '竞价结束').length,
      auctionQty: auctionWithQty.reduce((a, x) => a + num(x.qty), 0),
      categories: Object.keys(cat).map((k) => ({ name: k, qty: cat[k] })).sort((a, b) => b.qty - a.qty),
      provinces: Object.keys(prov).map((k) => prov[k]).sort((a, b) => b.amount - a.amount),
      priceIndex: chart.length ? chart[chart.length - 1] : 0,
      priceDelta: chart.length > 1 ? chart[chart.length - 1] - chart[chart.length - 2] : 0,
      chartMin: chart.length ? Math.min(...chart) : 0,
      chartMax: chart.length ? Math.max(...chart) : 0,
      avgMarketPrice: avg(markets, 'price'), avgPig: avg(markets, 'pig'),
      avgCorn: avg(markets, 'corn'), avgMeal: avg(markets, 'meal'),
      avgChange: avg(markets, 'change'), topMarket: markets[0] || null
    };
  })();

  /* 驾驶舱统计口径：每个口径对应一组真实数据源 */
  const VIEWS = {
    '综合统计': '全部站点数据快照',
    '猪源挂牌': D.products.length + ' 条真实猪源挂牌',
    '竞价交易': D.auction.length + ' 场真实竞价专场',
    '区域市场': Object.keys(D.subSites || {}).length + ' 个区域市场行情'
  };
  const viewOr = (v) => VIEWS[v] ? v : '综合统计';

  const MENU = [
    { g: '概览', items: [['workbench', '工作台', '▦']] },
    { g: '交易管理', items: [['members', '会员管理', '◉'], ['products', '猪源管理', '▤'], ['orders', '订单管理', '▣'], ['auction', '竞价管理', '◈']] },
    { g: '内容管理', items: [['news', '资讯管理', '▧'], ['notices', '公告管理', '▩'], ['banners', '首页配置', '▥']] },
    { g: '资金与合规', items: [['finance', '资金对账', '◧'], ['invoice', '发票管理', '▤']] },
    { g: '系统', items: [['settings', '系统设置', '⚙']] }
  ];

  const clockHtml = () => {
    const now = new Date();
    const d = now.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'long' });
    const t = now.toLocaleTimeString('zh-CN', { hour12: false });
    return { d, t };
  };

  const orderData = [
    { id: 'NC202612040031', buyer: '南充顺庆屠宰有限公司', seller: '嘉陵区养殖合作社', goods: '外三元生猪', qty: 86, amount: 172860, status: '已完成', time: '12-04 09:32' },
    { id: 'NC202612040030', buyer: '川北肉制品加工厂', seller: '仪陇县家庭农场', goods: '长白猪', qty: 54, amount: 105300, status: '运输中', time: '12-04 09:10' },
    { id: 'NC202612040029', buyer: '成都双流食品公司', seller: '营山县养殖大户', goods: '杜洛克生猪', qty: 120, amount: 248400, status: '待装车', time: '12-04 08:47' },
    { id: 'NC202612040028', buyer: '重庆合川屠宰场', seller: '南部县合作社', goods: '外三元生猪', qty: 73, amount: 146730, status: '已完成', time: '12-03 17:22' },
    { id: 'NC202612040027', buyer: '南充高坪商贸', seller: '蓬安县养殖场', goods: '大约克猪', qty: 42, amount: 82100, status: '待审核', time: '12-03 16:05' },
    { id: 'NC202612040026', buyer: '遂宁安居食品', seller: '西充县养殖户', goods: '土黑猪', qty: 36, amount: 91800, status: '已完成', time: '12-03 14:38' },
    { id: 'NC202612040025', buyer: '广安岳池屠宰', seller: '阆中市合作社', goods: '外三元生猪', qty: 95, amount: 190000, status: '运输中', time: '12-03 11:20' },
    { id: 'NC202612040024', buyer: '达州通川商贸', seller: '渠县养殖场', goods: '长白猪', qty: 61, amount: 118950, status: '已完成', time: '12-02 15:44' }
  ];

  const financeData = [
    { id: 'FN20261204001', type: '货款入账', party: '南充顺庆屠宰有限公司', amount: 172860, status: '已到账', time: '12-04 09:40' },
    { id: 'FN20261203008', type: '保证金收取', party: '仪陇县家庭农场', amount: 20000, status: '已到账', time: '12-03 16:10' },
    { id: 'FN20261203007', type: '分账结算', party: '营山县养殖大户', amount: 248400, status: '结算中', time: '12-03 14:02' },
    { id: 'FN20261203006', type: '服务费收入', party: '川北肉制品加工厂', amount: 3130, status: '已到账', time: '12-03 11:25' },
    { id: 'FN20261202005', type: '保证金退还', party: '蓬安县养殖场', amount: 15000, status: '已退款', time: '12-02 10:08' }
  ];

  const invoiceData = [
    { no: 'FP20261204001', title: '南充顺庆屠宰有限公司', amount: 3130, type: '数电普票', status: '已开具', time: '12-04 10:02' },
    { no: 'FP20261203012', title: '川北肉制品加工厂', amount: 1890, type: '数电普票', status: '已开具', time: '12-03 15:41' },
    { no: 'FP20261203011', title: '成都双流食品公司', amount: 4260, type: '数电专票', status: '待开具', time: '12-03 13:20' },
    { no: 'FP20261202009', title: '遂宁安居食品', amount: 1520, type: '数电普票', status: '已红冲', time: '12-02 09:36' }
  ];

  const statusBadge = (s) => {
    const map = { '已完成': 'g', '运输中': 'b', '待装车': 'y', '待审核': 'r', '正常': 'g', '已到账': 'g', '结算中': 'y', '已退款': 'gray', '已开具': 'g', '待开具': 'y', '已红冲': 'r', '在售': 'g', '已下架': 'gray', '审核中': 'y' };
    return `<span class="badge ${map[s] || 'b'}">${esc(s)}</span>`;
  };

  function sideBar() {
    return `<aside class="admin-side">
      <div class="brand"><img src="${img('logo_nanchong.png')}" alt="logo" /><div><b>南充市生猪撮合交易平台</b><small>运营管理后台 · 演示版</small></div></div>
      <div class="admin-menu">
        ${MENU.map(group => `<div class="grp">${group.g}</div>${group.items.map(([id, name, ic]) => `<a href="#/admin?m=${id}" class="${ADMIN.menu === id ? 'on' : ''}"><span class="ic">${ic}</span>${name}</a>`).join('')}`).join('')}
      </div>
      <div class="side-foot">四川嘉陵江数科有限责任公司<br />技术支持 · 演示数据仅供展示</div>
    </aside>`;
  }

  function topBar(title) {
    const c = clockHtml();
    return `<div class="admin-top">
      <div class="crumb">管理后台 / <b>${esc(title)}</b></div>
      <div class="spacer"></div>
      <div class="clock" id="admin-clock">${c.d} ${c.t}</div>
      <span class="avatar">管</span><span>平台管理员</span>
      <a class="back" href="#/">返回前台</a>
    </div>`;
  }

  function kpi(label, val, unit, delta, cls, ic) {
    return `<div class="kpi ${cls}"><div class="lab">${label}<span class="ic">${ic}</span></div><div class="val">${val}<small style="font-size:12px;font-weight:500;color:#6b7280">${unit || ''}</small></div><div class="delta">${delta}</div></div>`;
  }

  function workbench() {
    const S = STATS;
    const trend = S.chart.slice(-16);
    const lo = Math.min(...trend), hi = Math.max(...trend), span = (hi - lo) || 1;
    const points = trend.map((v, i) => `${40 + i * 28},${150 - (v - lo) / span * 108}`).join(' ');
    const pending = S.products.filter((p) => p.long).length;
    return `<div class="admin-welcome"><div><h2>早上好，平台管理员</h2><p>今天是 ${clockHtml().d}，以下是站点真实数据概况（来源：平台数据快照）</p></div><a class="btn" href="#/dashboard">查看数据驾驶舱 →</a></div>
      <div class="kpi-grid">
        ${kpi('注册会员', money(S.memberCount), '人', `站点公示 <b>${S.memberCount}</b> 位`, 'blue', '◉')}
        ${kpi('在售猪源', money(S.totalQty), '头', `<b>${S.productCount}</b> 条真实挂牌`, 'green', '▤')}
        ${kpi('挂牌货值', '¥' + money(S.totalAmount), '元', '按 110kg/头折算', 'orange', '¥')}
        ${kpi('竞价标的量', money(S.auctionQty), '头', `${S.activeAuction} 场竞价中`, 'purple', '▣')}
      </div>
      <div class="adm-row c2">
        <div class="adm-card"><h3>生猪价格指数走势<span>近 ${trend.length} 期 · 元/公斤</span></h3><div class="pad">
          <svg class="dchart" viewBox="0 0 460 170" style="height:170px">
            <defs><linearGradient id="admGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".28"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></linearGradient></defs>
            ${[42, 90, 138].map(y => `<line x1="30" y1="${y}" x2="450" y2="${y}" stroke="#eef1f5"/>`).join('')}
            <polygon points="40,150 ${points} ${40 + (trend.length - 1) * 28},150" fill="url(#admGrad)"/>
            <polyline points="${points}" fill="none" stroke="#2563eb" stroke-width="2.5"/>
            ${trend.map((v, i) => `<circle cx="${40 + i * 28}" cy="${150 - (v - lo) / span * 108}" r="3" fill="#fff" stroke="#2563eb" stroke-width="2"/>`).join('')}
          </svg>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8"><span>最低 ${lo.toFixed(2)}</span><span>最新 ${S.priceIndex.toFixed(2)} 元/公斤</span><span>最高 ${hi.toFixed(2)}</span></div>
        </div></div>
        <div class="adm-card"><h3>待办事项<span>按真实挂牌/竞价状态统计</span></h3><div class="pad">
          <div class="todo">竞价中专场 <span class="n">${S.activeAuction}</span><span class="op">去处理</span></div>
          <div class="todo">已结束竞价 <span class="n">${S.finishedAuction}</span><span class="op">去处理</span></div>
          <div class="todo">待跟进挂牌猪源 <span class="n">${S.productCount}</span><span class="op">去处理</span></div>
          <div class="todo">长期有效挂牌 <span class="n">${pending}</span><span class="op">去处理</span></div>
        </div></div>
      </div>
      <div class="adm-row c2">
        <div class="adm-card"><h3>最新猪源挂牌<span><a class="more" href="#/admin?m=products">全部猪源 →</a></span></h3>
          <table class="adm-table"><thead><tr><th>猪源品种</th><th>会员</th><th>数量</th><th>报价</th><th>地区</th></tr></thead><tbody>
          ${S.products.slice(0, 5).map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.member)}</td><td>${esc(p.qty)}</td><td class="red">¥${money(num(p.price))}/${esc(p.unit)}</td><td>${esc(provinceOf(p.region))}</td></tr>`).join('')}
          </tbody></table>
        </div>
        <div class="adm-card"><h3>地区挂牌货值排行<span>按真实挂牌数据</span></h3><div class="pad">
          <ul class="adm-list">
            ${S.provinces.map((p, i) => `<li><span class="dot ${i === 0 ? 'g' : i === 3 ? 'y' : ''}"></span><span class="t">${esc(p.name)} · ${p.count} 条挂牌 / ${money(p.qty)} 头</span><b>¥${money(p.amount)}</b></li>`).join('')}
          </ul>
        </div></div>
      </div>`;
  }

  function membersPage() {
    const kw = ADMIN.kw.toLowerCase();
    const list = D.members.filter(m => !kw || (m.name + m.prov + m.area).toLowerCase().includes(kw));
    return `<div class="adm-card"><div class="adm-toolbar">
      <input id="adm-kw" placeholder="搜索会员名称 / 地区" value="${esc(ADMIN.kw)}" />
      <select id="adm-type"><option value="">全部类型</option>${['养殖户', '经纪人', '屠宰场', '贸易商'].map(t => `<option ${ADMIN.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <button class="btn primary" data-action="adm-member-search">查询</button>
      <button class="btn plain" data-action="adm-member-reset">重置</button>
      <span class="hint">共 ${list.length} 家会员</span>
    </div>
      <table class="adm-table"><thead><tr><th>会员名称</th><th>类型</th><th>所在地区</th><th>在售猪源</th><th>联系电话</th><th>状态</th><th>操作</th></tr></thead><tbody>
      ${list.map((m, i) => `<tr><td><span class="avatar">${esc(m.name.slice(0, 1))}</span><span class="nm">${esc(m.name)}</span><span class="sub">ID: NC${String(10086 + i).padStart(6, '0')}</span></td><td>${esc(m.typ)}</td><td>${esc(m.prov)} ${esc(m.area)}</td><td>${m.qty} 头</td><td>${esc(m.phone)}</td><td>${statusBadge(i === 4 ? '审核中' : '正常')}</td><td><span class="op" data-action="adm-detail" data-msg="会员「${esc(m.name)}」详情演示">查看</span><span class="op ${i === 4 ? '' : 'danger'}" data-action="adm-toggle" data-msg="${i === 4 ? '已通过审核' : '已停用该会员'}">${i === 4 ? '通过' : '停用'}</span></td></tr>`).join('')}
      </tbody></table>
      <div class="adm-pager"><span>显示 1 - ${list.length} 条，共 ${list.length} 条</span><div><button disabled>上一页</button><button disabled>下一页</button></div></div>
    </div>`;
  }

  function productsAdminPage() {
    const kw = ADMIN.kw.toLowerCase();
    const list = D.products.filter(p => !kw || (p.name + p.member + p.region).toLowerCase().includes(kw));
    return `<div class="adm-card"><div class="adm-toolbar">
      <input id="adm-kw" placeholder="搜索猪源 / 会员 / 地区" value="${esc(ADMIN.kw)}" />
      <button class="btn primary" data-action="adm-product-search">查询</button>
      <button class="btn plain" data-action="adm-product-reset">重置</button>
      <span class="hint">共 ${list.length} 条猪源</span>
    </div>
      <table class="adm-table"><thead><tr><th>猪源信息</th><th>规格</th><th>数量</th><th>单价</th><th>发布会员</th><th>地区</th><th>状态</th><th>操作</th></tr></thead><tbody>
      ${list.map((p, i) => `<tr><td><img class="thumb" src="${img(p.img)}" alt=""/><span class="nm">${esc(p.name)}</span><span class="sub">${esc(p.category)} · ${esc(p.long)}</span></td><td>${esc(p.spec)}</td><td>${p.qty} 头</td><td class="red">¥${money(p.price)}/${esc(p.unit)}</td><td>${esc(p.member)}</td><td>${esc(p.region)}</td><td>${statusBadge(i % 5 === 3 ? '审核中' : '在售')}</td><td><span class="op" data-action="adm-detail" data-msg="猪源「${esc(p.name)}」详情演示">查看</span><span class="op danger" data-action="adm-toggle" data-msg="已下架该猪源">下架</span></td></tr>`).join('')}
      </tbody></table>
      <div class="adm-pager"><span>显示 1 - ${list.length} 条</span><div><button disabled>上一页</button><button disabled>下一页</button></div></div>
    </div>`;
  }

  function ordersPage() {
    const kw = ADMIN.kw.toLowerCase();
    const list = orderData.filter(o => !kw || (o.id + o.buyer + o.seller + o.goods).toLowerCase().includes(kw));
    const total = orderData.length;
    const pending = orderData.filter((o) => o.status === '待装车' || o.status === '运输中').length;
    const done = orderData.filter((o) => o.status === '已完成').length;
    return `<div class="kpi-grid" style="margin-bottom:14px">
      ${kpi('订单记录', total, '单', '当前列表全部订单', 'blue', '▣')}
      ${kpi('待履约', pending, '单', '需及时处理', 'orange', '◷')}
      ${kpi('订单金额', money(orderData.reduce((a, o) => a + o.amount, 0)), '元', '按列表订单汇总', 'green', '¥')}
      ${kpi('已完成', done, '单', '占比 ' + (done / total * 100).toFixed(1) + '%', 'purple', '✓')}
    </div>
    <div class="adm-card"><div class="adm-toolbar">
      <input id="adm-kw" placeholder="搜索订单号 / 买卖双方 / 商品" value="${esc(ADMIN.kw)}" />
      <button class="btn primary" data-action="adm-order-search">查询</button>
      <button class="btn plain" data-action="adm-order-reset">重置</button>
    </div>
      <table class="adm-table"><thead><tr><th>订单号</th><th>买方</th><th>卖方</th><th>商品</th><th>数量</th><th>订单金额</th><th>状态</th><th>时间</th><th>操作</th></tr></thead><tbody>
      ${list.map(o => `<tr><td>${o.id}</td><td>${esc(o.buyer)}</td><td>${esc(o.seller)}</td><td>${esc(o.goods)}</td><td>${o.qty}头</td><td class="red">¥${money(o.amount)}</td><td>${statusBadge(o.status)}</td><td>${o.time}</td><td><span class="op" data-action="adm-detail" data-msg="订单 ${o.id} 详情演示">详情</span></td></tr>`).join('')}
      </tbody></table>
      <div class="adm-pager"><span>共 ${list.length} 条订单</span><div><button disabled>上一页</button><button disabled>下一页</button></div></div>
    </div>`;
  }

  function auctionPage() {
    return `<div class="adm-card"><div class="adm-toolbar"><span class="hint">竞价专场管理 · 共 ${D.auction.length} 场</span></div>
      <table class="adm-table"><thead><tr><th>竞价企业</th><th>标的</th><th>数量</th><th>竞价时间</th><th>状态</th><th>操作</th></tr></thead><tbody>
      ${D.auction.map((a, i) => `<tr><td><span class="avatar">${esc(a.name.slice(0, 1))}</span>${esc(a.name)}</td><td>生猪采购标的</td><td>${a.qty} 头</td><td>${esc(a.time)}</td><td>${statusBadge(a.status || (i % 4 === 0 ? '待审核' : i % 4 === 1 ? '竞价中' : '已完成'))}</td><td><span class="op" data-action="adm-detail" data-msg="竞价「${esc(a.name)}」详情演示">查看</span></td></tr>`).join('')}
      </tbody></table></div>`;
  }

  function newsPage() {
    return `<div class="adm-card"><div class="adm-toolbar"><button class="btn primary" data-action="adm-add">+ 新增资讯</button><span class="hint">共 ${D.articles.length} 条资讯</span></div>
      <table class="adm-table"><thead><tr><th>资讯标题</th><th>发布日期</th><th>分类</th><th>状态</th><th>操作</th></tr></thead><tbody>
      ${D.articles.map((a, i) => `<tr><td>${esc(a.title)}</td><td>${esc(a.date)}</td><td>市场动态</td><td>${statusBadge(i === 0 ? '审核中' : '正常')}</td><td><span class="op" data-action="adm-edit">编辑</span><span class="op danger" data-action="adm-del">删除</span></td></tr>`).join('')}
      </tbody></table></div>`;
  }

  function noticesPage() {
    const titles = Object.keys(D.notices);
    return `<div class="adm-card"><div class="adm-toolbar"><button class="btn primary" data-action="adm-add">+ 发布公告</button><span class="hint">共 ${titles.length} 条公告</span></div>
      <table class="adm-table"><thead><tr><th>公告标题</th><th>类型</th><th>发布时间</th><th>状态</th><th>操作</th></tr></thead><tbody>
      ${titles.map((t, i) => `<tr><td>${esc(t)}</td><td>平台公告</td><td>2026-12-${String(3 - (i % 8)).padStart(2, '0')}</td><td>${statusBadge('正常')}</td><td><span class="op" data-action="adm-edit">编辑</span><span class="op danger" data-action="adm-del">删除</span></td></tr>`).join('')}
      </tbody></table></div>`;
  }

  function bannersPage() {
    return `<div class="adm-row c2e">
      <div class="adm-card"><h3>首页广告位配置</h3><div class="pad">
        <div class="admin-form">
          <div class="field full"><label>广告标题</label><input value="行情宝 · 生猪价格走势与行情指数" /></div>
          <div class="field"><label>展示位置</label><select><option>首页首屏主广告</option><option>行情宝页面</option></select></div>
          <div class="field"><label>状态</label><select><option>启用</option><option>停用</option></select></div>
          <div class="field full"><label>跳转链接</label><input value="#/market-price?tab=query" /></div>
          <button class="save" data-action="adm-save">保存配置</button>
        </div>
      </div></div>
      <div class="adm-card"><h3>首页快捷入口</h3><div class="pad"><ul class="adm-list">
        <li><span class="dot"></span><span class="t">找商品 / 猪源大厅</span>${statusBadge('正常')}</li>
        <li><span class="dot g"></span><span class="t">找会员 / 企业名录</span>${statusBadge('正常')}</li>
        <li><span class="dot y"></span><span class="t">竞价交易</span>${statusBadge('正常')}</li>
        <li><span class="dot"></span><span class="t">行情宝 / 价格指数</span>${statusBadge('正常')}</li>
        <li><span class="dot g"></span><span class="t">数据展厅</span>${statusBadge('正常')}</li>
      </ul></div></div>
    </div>`;
  }

  function financePage() {
    const sum = (t) => financeData.filter((f) => f.type === t).reduce((a, f) => a + f.amount, 0);
    const settling = financeData.filter((f) => f.status === '结算中').reduce((a, f) => a + f.amount, 0);
    return `<div class="kpi-grid" style="margin-bottom:14px">
      ${kpi('流水合计', money(financeData.reduce((a, f) => a + f.amount, 0)), '元', '按当前资金流水汇总', 'blue', '¥')}
      ${kpi('待结算金额', money(settling), '元', financeData.filter((f) => f.status === '结算中').length + ' 笔结算中', 'orange', '◷')}
      ${kpi('保证金净额', money(sum('保证金收取') - sum('保证金退还')), '元', '收取减退还', 'green', '◧')}
      ${kpi('对账差异', '0', '笔', '演示数据无差异', 'purple', '✓')}
    </div>
    <div class="adm-card"><h3>资金流水</h3>
      <table class="adm-table"><thead><tr><th>流水号</th><th>类型</th><th>交易方</th><th>金额</th><th>状态</th><th>时间</th></tr></thead><tbody>
      ${financeData.map(f => `<tr><td>${f.id}</td><td>${esc(f.type)}</td><td>${esc(f.party)}</td><td class="${f.type === '保证金退还' ? 'green' : 'red'}">${f.type === '保证金退还' ? '-' : '+'}¥${money(f.amount)}</td><td>${statusBadge(f.status)}</td><td>${f.time}</td></tr>`).join('')}
      </tbody></table>
      <div class="adm-pager"><span>提示：大额货款走银行转账 + 回单核验，平台仅开服务费发票</span></div>
    </div>`;
  }

  function invoicePage() {
    return `<div class="adm-card"><div class="adm-toolbar"><button class="btn primary" data-action="adm-add">+ 申请开票</button><span class="hint">平台仅开具服务费发票，货款发票由卖方开具</span></div>
      <table class="adm-table"><thead><tr><th>发票号码</th><th>抬头</th><th>金额</th><th>票种</th><th>状态</th><th>时间</th><th>操作</th></tr></thead><tbody>
      ${invoiceData.map(f => `<tr><td>${f.no}</td><td>${esc(f.title)}</td><td class="red">¥${money(f.amount)}</td><td>${esc(f.type)}</td><td>${statusBadge(f.status)}</td><td>${f.time}</td><td><span class="op" data-action="adm-detail" data-msg="发票 ${f.no} 详情演示">查看</span></td></tr>`).join('')}
      </tbody></table></div>`;
  }

  function settingsPage() {
    return `<div class="adm-card"><h3>平台基础设置</h3><div class="pad"><div class="admin-form">
      <div class="field"><label>平台名称</label><input value="南充市生猪撮合交易平台" /></div>
      <div class="field"><label>运营主体</label><input value="四川嘉陵江数科有限责任公司" /></div>
      <div class="field"><label>平台标语</label><input value="好卖猪，买好猪，就上南充市生猪撮合交易平台" /></div>
      <div class="field"><label>备案状态</label><input value="演示站点 · 无备案" /></div>
      <div class="field"><label>交易手续费率</label><input value="0.30%" /></div>
      <div class="field"><label>保证金比例</label><input value="10%" /></div>
      <div class="field"><label>支付综合费率</label><input value="0.45%" /></div>
      <div class="field"><label>风控规则</label><select><option>启用异常报价识别</option><option>停用</option></select></div>
      <div class="field full"><label>平台简介</label><input value="面向南充市生猪产业的线上撮合交易平台，提供猪源挂牌、在线报价、订单履约、行情指数与资金结算服务。" /></div>
      <button class="save" data-action="adm-save">保存设置</button>
    </div></div></div>`;
  }

  const ADMIN_PAGES = {
    workbench: ['工作台', workbench], members: ['会员管理', membersPage], products: ['猪源管理', productsAdminPage],
    orders: ['订单管理', ordersPage], auction: ['竞价管理', auctionPage], news: ['资讯管理', newsPage],
    notices: ['公告管理', noticesPage], banners: ['首页配置', bannersPage], finance: ['资金对账', financePage],
    invoice: ['发票管理', invoicePage], settings: ['系统设置', settingsPage]
  };

  window.AdminToast = function (msg) { window.Toast && window.Toast(msg); };
  window.AdminRender = function () { if (location.hash.startsWith('#/admin')) render(); };

  window.AdminPage = function (params) {
    const m = params.get('m') || 'workbench';
    ADMIN.menu = ADMIN_PAGES[m] ? m : 'workbench';
    const [title, fn] = ADMIN_PAGES[ADMIN.menu];
    return `<div class="admin-app">${sideBar()}<div class="admin-body">${topBar(title)}<div class="admin-main">${fn()}</div></div></div>`;
  };

  /* ============ 数据驾驶舱 ============ */
  const PIE_COLORS = ['#3b82f6', '#22d3ee', '#a78bfa', '#f59e0b', '#f472b6'];

  /* 按统计口径装配真实图表数据 */
  function panelData(view) {
    const S = STATS;
    if (view === '猪源挂牌') {
      return {
        lineTitle: '猪源报价走势', lineUnit: '元/头 · 按 110kg/头折算', lineColor: '#60a5fa',
        line: S.products.map((p) => String(p.unit).includes('公斤') ? num(p.price) * KG_PER_HEAD : num(p.price)),
        lineLabels: ['第 1 条', '第 ' + Math.ceil(S.products.length / 2) + ' 条', '第 ' + S.products.length + ' 条'],
        barTitle: '地区挂牌货值', barUnit: '万元 · 来源：猪源挂牌',
        bars: S.provinces.map((p) => ({ name: p.name, val: p.amount / 10000, label: (p.amount / 10000).toFixed(1) + '万' })),
        pieTitle: '猪源品类占比', pieSub: '按真实挂牌数量',
        pie: S.categories.map((c) => ({ name: c.name, val: c.qty / (S.totalQty || 1) * 100 })),
        feedTitle: '最新猪源挂牌', feedSrc: '来源：' + S.productCount + ' 条真实挂牌',
        feed: S.products.map((p) => ({ tag: '挂牌', name: p.member + ' · ' + p.name, val: p.qty, tm: provinceOf(p.region) })),
        rankTitle: '地区挂牌排行', rankSub: '真实挂牌货值',
        rank: S.provinces.map((p) => ({ name: p.name, sub: p.count + '条 / ' + money(p.qty) + '头', val: '¥' + money(p.amount) })),
        mapTitle: '猪源地区分布', mapSub: '按省级地区 · 亮点为挂牌量最高地区',
        points: S.provinces.map((p, i) => ({ n: p.name, x: 16 + (i % 3) * 28, y: 38 + Math.floor(i / 3) * 46, big: i === 0, tip: money(p.qty) + '头' }))
      };
    }
    if (view === '竞价交易') {
      const areas = {};
      S.auctionWithQty.forEach((a) => { const k = String(a.area || '未公示').split(/\s+/)[0]; areas[k] = (areas[k] || 0) + num(a.qty); });
      const barList = Object.keys(areas).map((k) => ({ name: k, val: areas[k], label: money(areas[k]) + '头' })).sort((a, b) => b.val - a.val);
      const states = [
        { name: '竞价中', val: S.activeAuction }, { name: '竞价结束', val: S.finishedAuction },
        { name: '未公示状态', val: S.auctionCount - S.activeAuction - S.finishedAuction }
      ].filter((x) => x.val > 0);
      return {
        lineTitle: '竞价标的量走势', lineUnit: '头 · 按已公示标的', lineColor: '#22d3ee',
        line: S.auctionWithQty.map((a) => num(a.qty)),
        lineLabels: ['第 1 场', '第 ' + Math.ceil(S.auctionWithQty.length / 2) + ' 场', '第 ' + S.auctionWithQty.length + ' 场'],
        barTitle: '地区竞价标的量', barUnit: '头 · 来源：竞价公示', bars: barList,
        pieTitle: '竞价状态分布', pieSub: '按 ' + S.auctionCount + ' 场竞价',
        pie: states.map((x) => ({ name: x.name, val: x.val / S.auctionCount * 100 })),
        feedTitle: '竞价专场动态', feedSrc: '来源：' + S.auctionCount + ' 场真实竞价',
        feed: S.auctions.map((a) => ({ tag: a.status === '竞价中' ? '竞价中' : a.status || '待公示', name: a.name, val: num(a.qty) ? money(num(a.qty)) + '头' : '待公示', tm: a.time || '—' })),
        rankTitle: '竞价标的排行', rankSub: '按公示标的量',
        rank: S.auctionWithQty.map((a) => ({ name: a.name, sub: a.area || '未公示地区', val: money(num(a.qty)) + '头' })).sort((a, b) => num(b.val.replace(/[^\d]/g, '')) - num(a.val.replace(/[^\d]/g, ''))),
        mapTitle: '竞价企业地区分布', mapSub: '按标的所在地区 · 亮点为标的量最高',
        points: barList.map((b, i) => ({ n: b.name, x: 16 + (i % 3) * 28, y: 38 + Math.floor(i / 3) * 46, big: i === 0, tip: b.label }))
      };
    }
    if (view === '区域市场') {
      const buckets = [
        { name: '涨幅 <2%', val: S.markets.filter((m) => m.change < 2).length },
        { name: '涨幅 2%-4%', val: S.markets.filter((m) => m.change >= 2 && m.change < 4).length },
        { name: '涨幅 4%-6%', val: S.markets.filter((m) => m.change >= 4 && m.change < 6).length },
        { name: '涨幅 ≥6%', val: S.markets.filter((m) => m.change >= 6).length }
      ].filter((x) => x.val > 0);
      const short = (n) => n.replace('交易市场', '').replace('交易平台', '');
      return {
        lineTitle: '区域市场价格指数', lineUnit: '点 · ' + (S.markets[0] ? S.markets[0].week : ''), lineColor: '#a78bfa',
        line: S.markets.map((m) => m.price),
        lineLabels: S.markets.length ? [short(S.markets[0].name), short(S.markets[Math.floor(S.markets.length / 2)].name), short(S.markets[S.markets.length - 1].name)] : ['', '', ''],
        barTitle: '各市场生猪报价', barUnit: '元/公斤 · 来源：区域行情',
        bars: S.markets.map((m) => ({ name: short(m.name), val: m.pig, label: m.pig.toFixed(2) })),
        pieTitle: '市场周涨幅分布', pieSub: '按 ' + S.markets.length + ' 个区域市场',
        pie: buckets.map((b) => ({ name: b.name, val: b.val / S.markets.length * 100 })),
        feedTitle: '区域市场行情', feedSrc: '来源：' + S.markets.length + ' 个区域市场',
        feed: S.markets.map((m) => ({ tag: (m.week || '行情').replace('2026年', ''), name: m.name + ' · 玉米 ' + m.corn + ' / 豆粕 ' + m.meal, val: '+' + m.change.toFixed(2) + '%', tm: m.price.toFixed(2) + '点' })),
        rankTitle: '市场价格指数排行', rankSub: '周涨幅取自主站行情',
        rank: S.markets.map((m) => ({ name: m.name, sub: '生猪 ' + m.pig.toFixed(2) + '元/kg · 周涨 ' + m.change.toFixed(2) + '%', val: m.price.toFixed(2) + '点' })),
        mapTitle: '区域市场分布', mapSub: '亮点为价格指数最高市场',
        points: S.markets.map((m, i) => ({ n: short(m.name), x: 16 + (i % 3) * 28, y: 38 + Math.floor(i / 3) * 46, big: i === 0, tip: m.price.toFixed(2) + '点' }))
      };
    }
    const short = (n) => n.replace('交易市场', '').replace('交易平台', '');
    return {
      lineTitle: '生猪价格指数走势', lineUnit: '元/公斤 · 来源：' + S.chart.length + ' 期真实指数', lineColor: '#60a5fa',
      line: S.chart,
      lineLabels: ['第 1 期', '第 ' + Math.ceil(S.chart.length / 2) + ' 期', '第 ' + S.chart.length + ' 期'],
      barTitle: '地区挂牌货值', barUnit: '万元 · 来源：猪源挂牌',
      bars: S.provinces.map((p) => ({ name: p.name, val: p.amount / 10000, label: money(p.amount / 10000) + '万' })),
      pieTitle: '猪源品类占比', pieSub: '按真实挂牌数量',
      pie: S.categories.map((c) => ({ name: c.name, val: c.qty / (S.totalQty || 1) * 100 })),
      feedTitle: '最新猪源挂牌', feedSrc: '来源：' + S.productCount + ' 条真实挂牌',
      feed: S.products.map((p) => ({ tag: '挂牌', name: p.member + ' · ' + p.name, val: p.qty, tm: provinceOf(p.region) })),
      rankTitle: '地区挂牌排行', rankSub: '真实挂牌货值',
      rank: S.provinces.map((p) => ({ name: p.name, sub: p.count + '条 / ' + money(p.qty) + '头', val: '¥' + money(p.amount) })),
      mapTitle: '区域市场分布', mapSub: '亮点为价格指数最高市场',
      points: S.markets.map((m, i) => ({ n: short(m.name), x: 16 + (i % 3) * 28, y: 38 + Math.floor(i / 3) * 46, big: i === 0, tip: m.price.toFixed(2) + '点' }))
    };
  }

  function dashKpis(view) {
    const S = STATS;
    let cells;
    if (view === '猪源挂牌') {
      cells = [
        ['挂牌货值', '¥' + money(S.totalAmount), '按 110kg/头折算'],
        ['挂牌数量', money(S.totalQty), '头 · ' + S.productCount + ' 条挂牌'],
        ['在售猪源', S.productCount, '条真实挂牌记录'],
        ['涉及省份', S.provinces.length, '个省级地区'],
        ['折合均价', (S.totalAmount / (S.totalQty || 1)).toFixed(2), '元/头'],
        ['猪源品类', S.categories.length, S.categories.map((c) => c.name).join(' / ')]
      ];
    } else if (view === '竞价交易') {
      cells = [
        ['竞价专场', S.auctionCount, '场 · 站点公示'],
        ['竞价中', S.activeAuction, '场进行中'],
        ['竞价标的量', money(S.auctionQty), '头 · 已公示'],
        ['参与企业', S.auctionCount, '家竞价企业'],
        ['场均标的', money(Math.round(S.auctionQty / Math.max(1, S.auctionWithQty.length))), '头 / 场'],
        ['已结束', S.finishedAuction, '场竞价结束']
      ];
    } else if (view === '区域市场') {
      cells = [
        ['区域子站', S.markets.length, '个交易市场'],
        ['最高指数', S.topMarket ? S.topMarket.price.toFixed(2) : '—', S.topMarket ? S.topMarket.name : ''],
        ['平均指数', S.avgMarketPrice.toFixed(2), '点 · 第 41 周'],
        ['平均周涨幅', '+' + S.avgChange.toFixed(2) + '%', '较上周'],
        ['生猪均价', S.avgPig.toFixed(2), '元/公斤'],
        ['玉米均价', money(Math.round(S.avgCorn)), '元/吨']
      ];
    } else {
      cells = [
        ['挂牌货值', '¥' + money(S.totalAmount), '110kg/头折算'],
        ['挂牌生猪', money(S.totalQty), '头 · 真实挂牌'],
        ['注册会员', S.memberCount, '人 · 站点公示'],
        ['竞价专场', S.auctionCount, '场 · ' + S.activeAuction + ' 场进行中'],
        ['价格指数', S.priceIndex.toFixed(2), '元/公斤 · ' + (S.priceDelta >= 0 ? '+' : '') + S.priceDelta.toFixed(2)],
        ['区域市场', S.markets.length, '个 · 第 41 周行情']
      ];
    }
    return `<div class="dash-kpis">${cells.map(([lab, val, tip]) => `<div class="dkpi"><div class="lab">${lab}</div><div class="val">${val}</div><div class="trend">${esc(tip)}</div></div>`).join('')}</div>`;
  }

  function svgLine(vals, labels, color) {
    const v = vals.map(num);
    if (!v.length) return '<div class="hint">暂无数据</div>';
    const lo = Math.min(...v), hi = Math.max(...v), span = (hi - lo) || 1;
    const x0 = 36, x1 = 452, y0 = 24, y1 = 158;
    const pts = v.map((x, i) => ({ x: x0 + i * (x1 - x0) / Math.max(1, v.length - 1), y: y1 - (x - lo) / span * (y1 - y0) }));
    const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    return `<svg class="dchart" viewBox="0 0 480 190">
      <defs><linearGradient id="dashGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".4"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      ${[40, 80, 120, 160].map((y) => `<line x1="30" y1="${y}" x2="470" y2="${y}" stroke="rgba(96,165,250,.14)"/>`).join('')}
      <polygon points="${x0},165 ${line} ${pts[pts.length - 1].x.toFixed(1)},165" fill="url(#dashGrad)"/>
      <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2.5"/>
      ${pts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="#0a1730" stroke="#93c5fd" stroke-width="2"/>`).join('')}
      <text x="34" y="184" fill="#64748b" font-size="10">${esc(labels[0] || '')}</text>
      <text x="220" y="184" fill="#64748b" font-size="10">${esc(labels[1] || '')}</text>
      <text x="410" y="184" fill="#64748b" font-size="10">${esc(labels[2] || '')}</text>
    </svg>`;
  }

  function dashBars(d) {
    const max = Math.max.apply(null, d.bars.map((b) => b.val).concat([1]));
    return `<div class="dbar-list">${d.bars.slice(0, 6).map((b) => `<div class="dbar-item"><span title="${esc(b.name)}">${esc(b.name)}</span><span class="dbar-track"><i style="width:${(b.val / max * 100).toFixed(1)}%"></i></span><b>${esc(b.label)}</b></div>`).join('')}</div>`;
  }

  function dashPie(d) {
    const C = 2 * Math.PI * 38;
    let acc = 0;
    const circles = d.pie.map((p, i) => {
      const seg = C * p.val / 100, off = -C * acc / 100;
      acc += p.val;
      return `<circle cx="55" cy="55" r="38" fill="none" stroke="${PIE_COLORS[i % PIE_COLORS.length]}" stroke-width="17" stroke-dasharray="${seg.toFixed(2)} ${(C - seg).toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 55 55)"/>`;
    }).join('');
    return `<div class="dpie-wrap"><svg width="110" height="110" viewBox="0 0 110 110">${circles}<text x="55" y="51" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">${d.pie.length}</text><text x="55" y="66" text-anchor="middle" fill="#7dd3fc" font-size="9">分类</text></svg>
      <div class="dpie-legend">${d.pie.map((p, i) => `<div><i style="background:${PIE_COLORS[i % PIE_COLORS.length]}"></i>${esc(p.name)}<b>${p.val.toFixed(1)}%</b></div>`).join('')}</div></div>`;
  }

  function dashFeed(d) {
    return `<ul class="dfeed">${d.feed.slice(0, 8).map((f) => `<li><span class="tag">${esc(f.tag)}</span><span class="nm" title="${esc(f.name)}">${esc(f.name)}</span><b>${esc(f.val)}</b><span class="tm">${esc(f.tm)}</span></li>`).join('')}</ul>`;
  }

  function dashRank(d) {
    return `<ul class="drank">${d.rank.slice(0, 6).map((r, i) => `<li><span class="no">${i + 1}</span><span class="nm">${esc(r.name)}${r.sub ? ' · ' + esc(r.sub) : ''}</span><b>${esc(r.val)}</b></li>`).join('')}</ul>`;
  }

  function dashMap(d) {
    return `<div class="dmap"><div class="map-area">
      ${d.points.map((p) => `<div class="pt ${p.big ? 'big' : ''}" style="left:${p.x}%;top:${p.y}%" title="${esc(p.n)}${p.tip ? ' · ' + esc(p.tip) : ''}"><span>${esc(p.n)}</span></div>`).join('')}
      <div class="hint">● ${esc(d.mapSub)}</div>
    </div></div>`;
  }

  window.DashboardPage = function (params) {
    const view = viewOr(params.get('range'));
    const c = clockHtml();
    const d = panelData(view);
    return `<div class="dash-app">
      <div class="dash-head">
        <div class="clock"><span>${c.d}</span><b id="dash-clock">${c.t}</b></div>
        <h1>南充市生猪撮合交易平台 · 数据驾驶舱</h1><div class="sub">NANCHONG LIVE PIG MATCHING PLATFORM · DATA COCKPIT · 真实数据快照</div>
        <div class="tools"><div class="seg">${Object.keys(VIEWS).map((k) => `<button class="${k === view ? 'on' : ''}" data-action="dash-range" data-range="${k}" title="${esc(VIEWS[k])}">${k}</button>`).join('')}</div><a class="back" href="#/admin">管理后台</a></div>
      </div>
      <div class="dash-grid">
        ${dashKpis(view)}
        <div class="dpanel line"><h3>${d.lineTitle}<span>${esc(d.lineUnit)}</span></h3>${svgLine(d.line, d.lineLabels, d.lineColor)}</div>
        <div class="dpanel bar"><h3>${d.barTitle}<span>${esc(d.barUnit)}</span></h3>${dashBars(d)}</div>
        <div class="dpanel pie"><h3>${d.pieTitle}<span>${esc(d.pieSub)}</span></h3>${dashPie(d)}</div>
        <div class="dpanel feed"><h3>${d.feedTitle}<span>${esc(d.feedSrc)}</span></h3>${dashFeed(d)}</div>
        <div class="dpanel rank"><h3>${d.rankTitle}<span>${esc(d.rankSub)}</span></h3>${dashRank(d)}</div>
        <div class="dpanel map"><h3>${d.mapTitle}<span>${esc(d.mapSub)}</span></h3>${dashMap(d)}</div>
      </div>
    </div>`;
  };

  /* 站内事件：与 app.js 的委托并存，仅处理 adm-/dash- 前缀 */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    if (a === 'dash-range') { location.hash = '#/dashboard?range=' + encodeURIComponent(el.dataset.range); return; }
    if (a === 'adm-member-search' || a === 'adm-product-search' || a === 'adm-order-search') {
      ADMIN.kw = ($('#adm-kw') || {}).value || ''; window.AdminRender && window.AdminRender(); return;
    }
    if (a === 'adm-member-reset' || a === 'adm-product-reset' || a === 'adm-order-reset') {
      ADMIN.kw = ''; window.AdminRender && window.AdminRender(); return;
    }
    if (a === 'adm-detail' || a === 'adm-toggle') { window.AdminToast && window.AdminToast(el.dataset.msg || '操作成功'); return; }
    if (a === 'adm-add' || a === 'adm-edit' || a === 'adm-del' || a === 'adm-save') {
      window.AdminToast && window.AdminToast({ 'adm-add': '新增功能演示，数据仅作展示', 'adm-edit': '编辑功能演示，数据仅作展示', 'adm-del': '演示站点，删除操作不会生效', 'adm-save': '配置已保存（演示）' }[a]); return;
    }
  });

  setInterval(() => {
    const c = clockHtml();
    const a = document.getElementById('admin-clock'); if (a) a.textContent = c.d + ' ' + c.t;
    const d = document.getElementById('dash-clock'); if (d) d.textContent = c.t;
  }, 1000);
})();
