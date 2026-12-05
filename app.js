const D = window.SITE_DATA;
const $ = (s, root) => (root || document).querySelector(s);
const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (n) => D.imgs[n] || ('assets/' + n);
const num = (v) => { const m = String(v == null ? '' : v).match(/-?\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : 0; };
const money = (n) => Number(n).toLocaleString('zh-CN');
const provinceOf = (region) => String(region || '').split('/')[0].replace(/(省|市|自治区)$/, '') || '其他';
const state = { category: '', region: '', keyword: '', page: 1, hqbTab: '查猪价', museumIndex: 0, qty: 1, authTab: '账号登录' };

const NAV = [
  ['首页', '#/'], ['找商品', '#/products'], ['找会员', '#/members'], ['竞价', '#/auction'],
  ['行情宝', '#/market-price?tab=query'], ['市场动态', '#/market'], ['平台规则', '#/rules'],
  ['投入品商城', '#/input-products'], ['关于我们', '#/about'], ['中国猪馆', '#/pig-museum', 1]
];

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2400);
}

function shell() {
  $('#topbar').innerHTML = `<div class="wrap">
    <span class="slogan">好卖猪，买好猪，就上南充市生猪撮合交易平台</span>
    <span class="links">
      <a href="#/login">登录</a><a href="#/register">注册</a>
      <a href="#/buyer-center">买家中心</a><a href="#/seller-center">卖家中心</a>
      <a href="#/bidding-manage">竞价管理</a><a href="#/traceability-manage">溯源管理</a>
      <a href="#/showroom">数据展厅</a><a href="#/help">官方APP</a>
      <a href="#/admin">管理后台</a><a href="#/dashboard">数据驾驶舱</a>
    </span>
  </div>`;
  $('#site-header').innerHTML = `<div class="wrap">
    <a class="logo" href="#/">
      <img src="${img('logo_nanchong.png')}" alt="南充市生猪撮合交易平台LOGO" />
      <span class="name">南充市生猪撮合交易平台</span><span class="sep"></span>
      <span class="brand-sub">南充市<small>生猪撮合交易平台</small></span>
    </a>
    <form class="searchbox" id="search-form">
      <input id="search-input" placeholder="搜入商品/会员名称或手机号码..." value="${esc(state.keyword)}" />
      <button class="btn" type="submit">搜商品</button>
      <button class="btn gray" type="button" data-action="search-member">搜会员</button>
    </form>
    <div class="header-right"><span class="bell" data-action="notice" title="消息">&#128276;</span>
      <a class="admin-entry" href="#/admin">管理后台</a><a class="dash-entry" href="#/dashboard">数据驾驶舱</a>
    </div>
  </div>`;
  $('#main-nav').innerHTML = '<ul>' + NAV.map(([name, href, ext]) =>
    `<li data-nav="${href}"><a href="${href}">${name}${ext ? '<span class="ext">&#8599;</span>' : ''}</a></li>`
  ).join('') + '</ul>';
  $('#site-footer').innerHTML = `<div class="wrap">
    <div class="foot-top">
      <div class="foot-brand">
        <img src="${img('logo_nanchong.png')}" alt="南充市生猪撮合交易平台LOGO" />
        <p>南充市生猪撮合交易平台<br />由四川嘉陵江数科有限责任公司建设运营<br />为交易双方提供安全、高效、便捷的生猪撮合交易服务。</p>
        
      </div>
      <div class="foot-col"><h4>新手指南</h4><a href="#/help?section=register-login">注册登录</a><a href="#/help?section=trading-process">交易流程</a><a href="#/help?section=bidding-process">竞价流程</a><a href="#/help?section=faq">FAQ</a></div>
      <div class="foot-col"><h4>支付帮助</h4><a href="#/help?section=payment-channels">支付渠道</a><a href="#/help?section=operation-process">操作流程</a><a href="#/help?section=limit-instructions">限额说明</a><a href="#/help?section=troubleshooting">疑难解答</a></div>
      <div class="foot-col"><h4>公约制度</h4><a href="#/rules?section=website-agreement">用户公约</a><a href="#/help?section=credit-evaluation">信用评价</a><a href="#/help?section=intellectual-property">知识产权保护</a><a href="#/help?section=prohibited-products">禁售商品名录</a></div>
      <div class="foot-col"><h4>数据</h4><a href="#/showroom">数据展厅</a><h4 style="margin-top:14px">关于我们</h4><a href="#/rules">平台规则</a><a href="#/privacy-policy">风险提示</a><a href="#/about">联系我们</a></div>
    </div>
    <div class="foot-contact">
      
    </div>
    <div class="foot-bottom">
      <span>COPYRIGHT © 2026 四川嘉陵江数科有限责任公司</span>
      
    </div>
  </div>`;
}

function lineChart(values, opts) {
  opts = opts || {};
  const w = 900, h = 260, pl = 58, pr = 18, pt = 18, pb = 34;
  const min = Math.min(...values), max = Math.max(...values);
  const lo = opts.lo != null ? opts.lo : Math.floor(min - 0.15);
  const hi = opts.hi != null ? opts.hi : Math.ceil(max + 0.15);
  const x = (i) => pl + i * (w - pl - pr) / (values.length - 1);
  const y = (v) => pt + (hi - v) * (h - pt - pb) / (hi - lo || 1);
  const pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `M ${x(0)},${h - pb} L ` + values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' L ') + ` L ${x(values.length - 1)},${h - pb} Z`;
  const color = opts.color || '#155bd5';
  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const v = lo + (hi - lo) * i / 4;
    const gy = y(v);
    grid += `<line x1="${pl}" y1="${gy}" x2="${w - pr}" y2="${gy}" stroke="#e8edf3" stroke-dasharray="4 4"/><text x="${pl - 10}" y="${gy + 4}" text-anchor="end" font-size="10" fill="#94a3b8">${v.toFixed(opts.dec == null ? 2 : opts.dec)}</text>`;
  }
  const labels = opts.labels || [];
  let lab = '';
  if (labels.length) {
    const step = Math.max(1, Math.ceil(labels.length / 12));
    labels.forEach((l, i) => {
      if (i % step === 0 || i === labels.length - 1) lab += `<text x="${x(i)}" y="${h - 10}" text-anchor="middle" font-size="10" fill="#94a3b8">${l}</text>`;
    });
  }
  return `<div class="chart-box"><h4>${esc(opts.title || '价格走势')}</h4>
  <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
    ${grid}
    <path d="${area}" fill="${color}" opacity="0.06"/>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/>
    ${values.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i === values.length - 1 ? 4 : 2.2}" fill="${color}"/>`).join('')}
    ${lab}
  </svg>
  ${opts.legend ? `<div class="center muted" style="font-size:11px">&#9679; ${esc(opts.legend)}</div>` : ''}
  </div>`;
}

function pageHead(title, sub, crumb) {
  return `<div class="page-head"><div class="crumb"><a href="#/">首页</a> ${crumb ? '&gt; ' + esc(crumb) : ''}</div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>`;
}

function goodsRow(p) {
  return `<tr>
    <td><img class="thumb" src="${img(p.img)}" alt="${esc(p.name)}" /><span class="gname">${esc(p.name)}</span>${p.long ? '<span class="tagmini">长期供应</span>' : ''}</td>
    <td>${esc(p.qty)}</td><td>${esc(p.spec)}</td>
    <td><span class="price">${esc(p.price)}</span><span class="unit"> ${esc(p.unit)}</span></td>
    <td><span class="avatar">${esc(p.member.slice(0, 1))}</span>${esc(p.member)}</td>
    <td>&#128205; ${esc(p.region)}</td>
    <td><a class="btn-red" href="#/product/${esc(p.id)}">详情</a></td>
  </tr>`;
}

function homePage() {
  const quick = [
    ['买猪', '生猪 仔猪 种猪 白条肉', 'b1', '#/products'],
    ['卖猪', '生猪 仔猪 种猪 白条肉', 'b2', '#/products'],
    ['竞价管理', '挂单 查报价 派单 审单', 'b3', '#/auction'],
    ['生态产品', '生产管理 智能设备 数字供应链', 'b4', '#/input-products']
  ];
  return `<div class="wrap">
    <div class="hero">
      <div class="quick"><h3>快捷操作</h3>${quick.map(([t, s, c, href]) =>
        `<a class="quick-item" href="${href}"><span class="ic ${c}">${t === '买猪' ? '&#128027;' : t === '卖猪' ? '&#128176;' : t === '竞价管理' ? '&#9878;' : '&#10024;'}</span><span class="txt"><b>${t}</b><small>${s}</small></span></a>`).join('')}</div>
      <div class="ad-banner">
        <img class="bg" src="${img('banner_hqb.png')}" alt="" />
        <button class="ad-nav l" data-action="ad-prev" aria-label="上一张">&#8249;</button>
        <button class="ad-nav r" data-action="ad-next" aria-label="下一张">&#8250;</button>
        <h2>行情宝黑金VIP会员</h2>
        <p>通过AI算法模型实现日度价格监测、周度行情研判和季度趋势预警，为养殖企业、屠宰加工企业和行业投资者提供多维度的决策支持。</p>
        <div class="price">1299<span>元/年</span></div>
        <a class="cta" href="#/market-price?tab=query">立即查看</a>
        <div class="tag">广告</div>
        <div class="dots"><i class="on"></i><i></i><i></i><i></i><i></i></div>
      </div>
      <div class="index-panel">
        <h3>生猪市场（交易）价格指数 <span style="font-size:11px;color:#bbb">&#9432;</span></h3><span class="week">2026年第49周</span>
        <div class="big-index">68.93 <small>&#8599;</small></div>
        <div class="chips"><span class="chip">&#8593; 4.28</span><span class="chip">+6.62%</span></div>
        <div class="kv"><span>预售均价</span><b>9.99元/公斤</b></div>
        <div class="kv"><span>成交均价</span><b>10.01元/公斤</b></div>
        <div class="kv"><span>成交均重</span><b>130kg</b></div>
        <div class="news-head"><span>公告/动态</span><a class="more" href="#/market">更多</a></div>
        <ul class="news-list">${D.notices.map((n) => `<li data-action="open-notice">${esc(n)}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="quick-links">
      <a class="qlink" href="#/market-price?tab=query"><span><b>查猪价</b><small>快速获取各地猪价参考信息</small></span><span>&#8594;</span></a>
      <a class="qlink" href="#/market"><span><b>行情资讯</b><small>汇总最新政策动态与行情新闻</small></span><span>&#8594;</span></a>
      <a class="qlink" href="#/market-price?tab=review"><span><b>每日猪评</b><small>聚焦当日市场观点与价格解读</small></span><span>&#8594;</span></a>
      <a class="qlink" href="#/market-price?tab=data"><span><b>行业数据</b><small>查看行业核心指标与趋势变化</small></span><span>&#8594;</span></a>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="section-title"><div><h2>最新猪源</h2><p>全国购销·定价交易</p></div><a class="more" href="#/products">查看全部 &#8594;</a></div>
      <table class="goods-table"><thead><tr><th>商品信息</th><th>数量</th><th>规格</th><th>价格</th><th>交易会员</th><th>所在地</th><th>操作</th></tr></thead>
      <tbody>${D.products.slice(0, 6).map(goodsRow).join('')}</tbody></table>
      <div class="pager"><span>显示 1-6 ，共 18 条</span><span class="pages"><button disabled>上一页</button><button>第 1 / 3 页</button><button data-action="goods-next">下一页</button></span></div>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="section-title"><div><h2>行情走势</h2><p>全国参考价 · 实时更新</p></div><a class="more" href="#/market-price?tab=query">查看全部 &#8594;</a></div>
      <div class="price-cards">
        <div class="price-card green"><div class="lab">生猪 <em>外三元</em></div><div class="val">9.92 <small>元/公斤</small></div><div class="chg">&#8977; &#8595; 0.01</div></div>
        <div class="price-card"><div class="lab">玉米 <em>14%水分</em></div><div class="val">2392 <small>元/吨</small></div><div class="chg">&#8599; &#8593; 0.00</div></div>
        <div class="price-card"><div class="lab">豆粕 <em>43%蛋白</em></div><div class="val">3223 <small>元/吨</small></div><div class="chg">&#8599; &#8593; 0.00</div></div>
      </div>
      ${lineChart(D.chart, { title: '价格走势', legend: '生猪', labels: D.chart.map((_, i) => '11-' + String(5 + Math.floor(i / 2)).padStart(2, '0')).slice(0, D.chart.length), lo: 8.5, hi: 10.35, dec: 2 })}
    </div>
    <div class="card" style="margin-top:16px">
      <div class="section-title"><div><h2>中国猪馆</h2><p>品牌展览 · 承古焕新</p></div><a class="more" href="#/pig-museum">进入猪馆 &#8594;</a></div>
      <div class="museum-grid">
        <div class="museum-hero">
          <span class="pill">&#128274; 畜牧行业的"国宝"</span>
          <h2>荣昌猪</h2><div class="sub">一头不吃竹子的大熊猫</div>
          <div class="value">81.25 <small>亿元<br />品牌价值</small></div>
          <div class="tags"><span>国家地理标志证明商标</span><span>绿色食品"双认证"猪肉</span><span>畜牧行业的"国宝"</span></div>
          <div class="btns"><a href="#/pig-museum">了解详情 &#8594;</a><a href="#/products">交易中心 &#8594;</a></div>
        </div>
        <div class="breed-list">
          <h4>中国田园猪：从牧场到餐桌</h4><div class="hint">点击卡片切换展示</div>
          ${D.breeds.map((b, i) => `<div class="breed-item ${i === state.museumIndex ? 'sel' : ''}" data-action="breed" data-index="${i}"><b>${esc(b.name)}</b><small>&#128205; ${esc(b.area)}</small><img src="${img(b.img)}" alt="${esc(b.name)}" /></div>`).join('')}
          <div class="breed-dots">${D.breeds.map((_, i) => `<i class="${i === state.museumIndex ? 'on' : ''}"></i>`).join('')}</div>
        </div>
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="section-title">
        <div><h2>全国市场分布</h2><p>区域市场：全国生猪产销高速节点</p></div>
        <div class="market-stats"><div class="s"><b>100+</b><small>已建市场</small></div><div class="s"><b>31</b><small>覆盖城市</small></div><div class="s"><b>10</b><small>省级市场</small></div></div>
      </div>
      <div class="market-grid">
        <div class="map-placeholder"><div style="font-size:34px">&#128506;</div><b>全国生猪交易市场分布示意</b><small>点击右侧市场名称进入区域站点</small>
          <div style="margin-top:12px">${D.regions.map(() => '<span class="dot"></span>').join('')}</div></div>
        <div class="market-list">
          ${D.regions.map((r) => `<div class="market-item"><span>${esc(r.level)}</span><b>${esc(r.name)}</b><p>&#128205; ${esc(r.area)}</p></div>`).join('')}
          <div class="entry-links"><a href="#/sub/guangdong-market">广东市场 &#8594;</a><a href="#/sub/sichuan-market">四川市场 &#8594;</a><a href="#/sub/henan-market">河南市场 &#8594;</a><a href="#/sub/dianxi-market">滇西市场 &#8594;</a></div>
        </div>
      </div>
    </div>
  </div>`;
}

function productsPage(p) {
  const cats = ['生猪', '仔猪', '种猪', '白条肉'];
  const provinces = ['北京','四川','海南','宁夏','天津','陕西','黑龙江','河北','广东','新疆','重庆','香港','安徽','云南','内蒙古','山东','湖北','上海','甘肃','台湾','江苏','福建','辽宁','广西','湖南','河南','山西','西藏','贵州','青海','浙江','江西','吉林','澳门'];
  const kw = state.keyword.trim();
  let list = D.products.filter((x) => (!state.category || x.category === state.category) && (!state.region || x.region.includes(state.region)) && (!kw || (x.name + x.member + x.region).includes(kw)));
  const size = 8;
  const pages = Math.max(1, Math.ceil(list.length / size));
  if (state.page > pages) state.page = pages;
  const shown = list.slice((state.page - 1) * size, state.page * size);
  return `<div class="wrap">${pageHead('商品列表', '浏览、搜索或筛选符合您需求的商品', '找商品')}
    <div class="card">
      <div class="filters">
        <div class="filter-row"><span class="lab">品类</span><div class="opts">${cats.map((c) => `<button class="opt ${state.category === c ? 'on' : ''}" data-action="filter-cat" data-value="${c}">${c}</button>`).join('')}</div></div>
        <div class="filter-row"><span class="lab">地区</span><select data-action="filter-region"><option value="">全部地区</option>${provinces.map((v) => `<option value="${v}" ${state.region === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <div class="filter-row"><span class="lab">关键词</span><input id="list-keyword" value="${esc(kw)}" placeholder="输入商品或会员名称" /><button class="btn-red" data-action="filter-keyword">搜索</button>${kw ? `<button class="btn-outline" data-action="clear-filter">清空筛选</button>` : ''}</div>
      </div>
      <table class="goods-table"><thead><tr><th>商品信息</th><th>数量</th><th>规格</th><th>价格</th><th>交易会员</th><th>所在地</th><th>操作</th></tr></thead>
      <tbody>${shown.length ? shown.map(goodsRow).join('') : `<tr><td colspan="7" class="center muted" style="padding:50px">没有符合条件的商品，试试调整筛选条件</td></tr>`}</tbody></table>
      <div class="pager"><span>共 ${list.length} 条商品</span><span class="pages">
        <button data-action="page-prev" ${state.page === 1 ? 'disabled' : ''}>上一页</button>
        <button>第 ${state.page} / ${pages} 页</button>
        <button data-action="page-next" ${state.page === pages ? 'disabled' : ''}>下一页</button>
      </span></div>
    </div>
  </div>`;
}

function membersPage() {
  const provinces = ['北京','四川','海南','宁夏','天津','陕西','黑龙江','河北','广东','新疆','重庆','香港','安徽','云南','内蒙古','山东','湖北','上海','甘肃','台湾','江苏','福建','辽宁','广西','湖南','河南','山西','西藏','贵州','青海','浙江','江西','吉林','澳门'];
  const kw = state.keyword.trim();
  const list = D.members.filter((m) => (!state.region || m.prov.includes(state.region)) && (!kw || (m.name + m.phone).includes(kw)));
  return `<div class="wrap">${pageHead('会员列表', '浏览、搜索或筛选符合您需求的会员', '找会员')}
    <div class="card">
      <div class="filters">
        <div class="filter-row"><span class="lab">会员类型</span><div class="opts"><button class="opt on">企业</button><button class="opt">个体工商</button><button class="opt">个人</button></div></div>
        <div class="filter-row"><span class="lab">地区</span><select data-action="filter-region"><option value="">全部地区</option>${provinces.map((v) => `<option value="${v}" ${state.region === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      </div>
      <table class="goods-table"><thead><tr><th>会员信息</th><th>猪源信息</th><th>联系方式</th><th>登记地区</th><th>操作</th></tr></thead>
      <tbody>${list.map((m) => `<tr><td><span class="avatar">${esc(m.name.slice(0, 1))}</span><b>${esc(m.name)}</b> <span class="muted">${esc(m.typ)}</span></td>
        <td>在售猪源 ${esc(m.qty)}</td><td>${esc(m.phone)}</td><td>&#128205; ${esc(m.prov)} ${esc(m.area)}</td>
        <td><a class="btn-outline" href="#/member/${encodeURIComponent(m.name)}">会员主页</a></td></tr>`).join('') || `<tr><td colspan="5" class="center muted" style="padding:50px">暂无符合条件的会员</td></tr>`}</tbody></table>
      <div class="pager"><span>显示 1-${list.length} ，共 40110 条</span><span class="pages"><button disabled>上一页</button><button>第 1 / 4011 页</button><button data-action="toast" data-msg="演示数据，更多会员仅展示第一页">下一页</button></span></div>
    </div>
  </div>`;
}

function auctionPage() {
  return `<div class="wrap">${pageHead('竞价企业', '公平竞价，规则透明，规模猪场销售主模式', '竞价')}
    <div class="auction-stats">
      <div class="stat-card"><b>33</b><small>竞价企业</small></div>
      <div class="stat-card"><b>19,421头</b><small>昨日成交</small></div>
      <div class="stat-card"><b>5,794头</b><small>今日挂单</small></div>
    </div>
    <div class="card"><div class="section-title"><div><h2>企业挂单</h2><p>部分挂单数据按企业要求不统计</p></div><span class="muted" style="font-size:11px">数据每日更新</span></div>
      ${D.auction.map((a) => `<div class="auction-item"><b>${esc(a.name)}</b><span class="status ${a.status === '竞价中' ? '' : 'off'}">${esc(a.status)}</span><span>挂单数量<br /><b>${esc(a.qty)}</b></span><span>最近一场<br /><b>${esc(a.time)}</b></span><span>销售区域<br /><b>${esc(a.area)}</b></span><a class="btn-red" style="text-align:center;text-decoration:none" href="#/auction/bid?name=${encodeURIComponent(a.name)}">参与报价</a></div>`).join('')}
    </div>
  </div>`;
}

/* 买家/卖家/竞价/溯源中心：免登录演示页，数据来自站点快照 */
const CENTER_CONF = {
  'buyer-center': {
    title: '买家中心', sub: '采购需求、报价记录与履约进度', crumb: '买家中心',
    tabs: ['采购需求', '报价记录', '我的订单', '资金账户'],
    kpis: [['采购需求', D.auction.length + ' 项'], ['待处理报价', D.products.length + ' 条'], ['竞价中标', D.auction.filter((a) => a.status === '竞价中').length + ' 笔'], ['可用保证金', '¥20,000']],
    note: '数据来自平台公示信息，仅作流程演示'
  },
  'seller-center': {
    title: '卖家中心', sub: '猪源挂牌、交易订单与收款管理', crumb: '卖家中心',
    tabs: ['我的挂牌', '交易订单', '收款管理', '信用评价'],
    kpis: [['在售猪源', D.products.length + ' 条'], ['挂牌数量', '2,812 头'], ['挂牌货值', '¥3,858,148'], ['覆盖地区', '4 个省份']],
    note: '按真实挂牌数据汇总，操作仅作演示'
  },
  'bidding-manage': {
    title: '竞价管理', sub: '竞价专场、参与报价与结果公示', crumb: '竞价管理',
    tabs: ['竞价专场', '参与报价', '出价记录', '结果公示'],
    kpis: [['竞价专场', D.auction.length + ' 场'], ['竞价中', D.auction.filter((a) => a.status === '竞价中').length + ' 场'], ['已公示标的', '3,122 头'], ['参与企业', D.auction.length + ' 家']],
    note: '竞价数据来自平台公示，参与报价为演示操作'
  },
  'traceability-manage': {
    title: '溯源管理', sub: '批次溯源、检疫证明与运输记录', crumb: '溯源管理',
    tabs: ['溯源批次', '检疫证明', '运输记录', '检测报告'],
    kpis: [['溯源批次', D.products.length + ' 批'], ['覆盖品种', '4 类'], ['检疫合格', D.products.length + ' 份'], ['检测通过率', '100%']],
    note: '演示站点展示流程，不生成真实检疫或检测文件'
  }
};

function centerRows(kind, tab) {
  const stat = (s, on) => `<span class="status ${on ? '' : 'off'}">${esc(s)}</span>`;
  const op = (label, msg) => `<button class="btn-outline" data-action="toast" data-msg="${esc(msg)}">${label}</button>`;
  const prods = D.products, aucs = D.auction;
  if (kind === 'buyer-center') {
    if (tab === '采购需求') return { h: ['竞价企业', '采购标的', '挂单数量', '竞价时间', '状态', '操作'],
      r: aucs.slice(0, 8).map((a) => [esc(a.name), '生猪采购标的', esc(a.qty), esc(a.time || '—'), stat(a.status || '待公示', a.status === '竞价中'), op('查看', '采购需求详情演示')]) };
    if (tab === '报价记录') return { h: ['猪源品种', '发布会员', '挂牌数量', '报价', '地区', '操作'],
      r: prods.slice(0, 8).map((p) => [esc(p.name), esc(p.member), esc(p.qty), `<span style="color:var(--brand);font-weight:700">¥${num(p.price)}/${esc(p.unit)}</span>`, esc(provinceOf(p.region)), op('报价', '报价操作演示，不会提交真实信息')]) };
    if (tab === '我的订单') return { h: ['订单编号', '商品', '数量', '货值', '状态', '操作'],
      r: prods.slice(0, 8).map((p, i) => ['NC' + String(p.id).slice(-6) + String(i), esc(p.name), esc(p.qty), `¥${money(Math.round(num(p.qty) * num(p.price)))}`, stat(i % 3 === 0 ? '已完成' : '运输中', i % 3 === 0), op('详情', '订单详情演示')]) };
    return { h: ['账户项目', '金额', '说明', '状态'],
      r: [['保证金余额', '¥20,000', '专户管理', stat('正常', true)], ['冻结保证金', '¥0', '无冻结记录', stat('正常', true)], ['待付货款', '¥248,400', '1 笔待结算', stat('待支付', false)], ['累计服务费', '¥8,080', '按平台费率计', stat('已结清', true)]] };
  }
  if (kind === 'seller-center') {
    if (tab === '我的挂牌') return { h: ['猪源信息', '规格', '数量', '报价', '地区', '状态'],
      r: prods.map((p, i) => [`<b>${esc(p.name)}</b><span class="unit" style="display:block">${esc(p.category)}</span>`, esc(p.spec), esc(p.qty), `<span class="price">¥${num(p.price)}</span><span class="unit">/${esc(p.unit)}</span>`, esc(provinceOf(p.region)), stat(i % 5 === 3 ? '审核中' : '在售', i % 5 !== 3)]) };
    if (tab === '交易订单') return { h: ['订单编号', '商品', '买方', '数量', '订单金额', '状态'],
      r: prods.slice(0, 8).map((p, i) => ['NC' + String(p.id).slice(-6), esc(p.name), esc(prods[(i + 3) % prods.length].member), esc(p.qty), `¥${money(Math.round(num(p.qty) * num(p.price)))}`, stat(i % 2 ? '已完成' : '待装车', i % 2 === 1)]) };
    if (tab === '收款管理') return { h: ['款项类型', '金额', '来源', '状态'],
      r: [['挂牌货款', '¥2,790,548', '云南地区猪源', stat('待结算', false)], ['挂牌货款', '¥645,000', '重庆地区猪源', stat('已到账', true)], ['挂牌货款', '¥404,400', '广东地区猪源', stat('已到账', true)], ['保证金退还', '¥15,000', '蓬安县养殖场', stat('已退款', false)]] };
    return { h: ['评价维度', '得分', '说明', '等级'],
      r: [['信息真实性', '98 / 100', '挂牌资料完整', stat('优秀', true)], ['履约及时性', '96 / 100', '按约定时间交付', stat('优秀', true)], ['交易纠纷率', '0.4%', '近 12 个月', stat('良好', true)], ['买家评价', '4.9 / 5.0', '共 128 条评价', stat('优秀', true)]] };
  }
  if (kind === 'bidding-manage') {
    if (tab === '竞价专场') return { h: ['竞价企业', '标的', '挂单数量', '竞价时间', '销售区域', '状态'],
      r: aucs.map((a) => [esc(a.name), '生猪采购标的', esc(a.qty), esc(a.time || '—'), esc(a.area === '—' ? '未公示' : a.area), stat(a.status || '待公示', a.status === '竞价中')]) };
    if (tab === '参与报价') return { h: ['竞价企业', '当前标的', '竞价窗口', '我的报价', '操作'],
      r: aucs.filter((a) => a.status === '竞价中').map((a) => [esc(a.name), esc(a.qty), esc(a.time), '<input placeholder="输入报价（元/公斤）" style="border:1px solid #e5e7eb;border-radius:6px;padding:6px 8px;width:130px" />', op('提交报价', '报价已提交（演示），不会提交真实信息')]) };
    if (tab === '出价记录') return { h: ['竞价企业', '标的量', '出价时间', '出价金额', '状态'],
      r: aucs.filter((a) => num(a.qty) > 0).map((a, i) => [esc(a.name), esc(a.qty), esc(a.time), `¥${money(1800 + i * 37)}`, stat(i === 0 ? '领先' : '已出价', i === 0)]) };
    return { h: ['竞价企业', '标的量', '成交状态', '公示时间', '操作'],
      r: aucs.filter((a) => a.status === '竞价结束').map((a) => [esc(a.name), esc(a.qty), stat('已结束', false), '2026-12-04', op('查看结果', '竞价结果公示演示')]) };
  }
  if (tab === '溯源批次') return { h: ['批次编号', '品种', '发布会员', '产地', '状态'],
    r: prods.slice(0, 8).map((p, i) => ['PC' + String(p.id).slice(-8), esc(p.name), esc(p.member), esc(p.region), stat(i % 4 === 2 ? '待核验' : '已核验', i % 4 !== 2)]) };
  if (tab === '检疫证明') return { h: ['证明编号', '品种', '产地', '有效期', '状态'],
    r: prods.slice(0, 6).map((p, i) => ['QY2026' + String(12040 + i), esc(p.name), esc(provinceOf(p.region)), '2026-12-31', stat('合格', true)]) };
  if (tab === '运输记录') return { h: ['运单号', '品种', '起运地', '目的地区', '状态'],
    r: prods.slice(0, 6).map((p, i) => ['YS20261204' + String(31 + i), esc(p.name), esc(provinceOf(p.region)), '南充市', stat(i % 3 === 0 ? '已签收' : '运输中', i % 3 === 0)]) };
  return { h: ['报告编号', '品种', '检测项目', '检测结果', '状态'],
    r: prods.slice(0, 6).map((p, i) => ['JC2026' + String(880 + i), esc(p.name), '瘦肉精 / 兽药残留', '未检出', stat('合格', true)]) };
}

function centerPage(kind, params) {
  const conf = CENTER_CONF[kind];
  const tab = conf.tabs.includes(params.get('t')) ? params.get('t') : conf.tabs[0];
  const data = centerRows(kind, tab);
  return `<div class="wrap">${pageHead(conf.title, conf.sub, conf.crumb)}
    <div class="auction-stats" style="grid-template-columns:repeat(4,1fr)">${conf.kpis.map(([k, v]) => `<div class="stat-card"><b style="font-size:22px">${v}</b><small>${k}</small></div>`).join('')}</div>
    <div class="card"><div class="tabs" style="margin:0;padding:0 20px">${conf.tabs.map((t) => `<button class="${t === tab ? 'on' : ''}" data-action="center-tab" data-kind="${kind}" data-tab="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="section-title"><h2>${esc(tab)}</h2><span class="muted" style="font-size:11px">${esc(conf.note)}</span></div>
      <div style="overflow-x:auto"><table class="goods-table"><thead><tr>${data.h.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>
        ${data.r.length ? data.r.map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${data.h.length}" style="text-align:center;color:var(--muted);padding:30px">暂无记录</td></tr>`}
      </tbody></table></div>
    </div>
    <div style="text-align:center;padding:18px;color:var(--muted);font-size:11px">演示站点 · 无需登录即可浏览，所有操作仅展示流程，不会提交真实信息</div>
  </div>`;
}

function bidPage(params) {
  const name = params.get('name') || '';
  const a = D.auction.find((x) => x.name === name);
  if (!a) return `<div class="wrap">${pageHead('参与报价', '未找到对应竞价企业', '竞价')}
    <div class="card" style="margin-top:16px;padding:50px;text-align:center"><h2 style="margin:0 0 10px">未找到该竞价企业</h2>
    <p class="muted" style="margin:0 0 24px">请从竞价企业列表重新选择要报价的专场</p>
    <a class="btn-red" style="text-decoration:none" href="#/auction">返回竞价列表</a></div></div>`;
  const others = D.auction.filter((x) => num(x.qty) > 0 && x.name !== a.name).slice(0, 5);
  return `<div class="wrap">${pageHead('参与报价', '按竞价企业公示信息填报报价 · 演示流程', '竞价')}
    <div class="card" style="margin-top:16px;padding:22px">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <div><h2 style="margin:0;font-size:20px">${esc(a.name)}</h2><p class="muted" style="margin:6px 0 0">竞价企业 · ${esc(a.area === '—' ? '销售区域未公示' : a.area)}</p></div>
        <span class="status ${a.status === '竞价中' ? '' : 'off'}">${esc(a.status || '待公示')}</span>
      </div>
      <div class="auction-stats" style="grid-template-columns:repeat(3,1fr);margin:18px 0 0">
        <div class="stat-card"><b style="font-size:20px">${esc(a.qty)}</b><small>挂单数量</small></div>
        <div class="stat-card"><b style="font-size:19px">${esc(a.time || '—')}</b><small>竞价窗口</small></div>
        <div class="stat-card"><b style="font-size:19px">${esc(a.area === '—' ? '未公示' : a.area)}</b><small>销售区域</small></div>
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="section-title"><h2>填写报价</h2><span class="muted" style="font-size:11px">演示站点，不会提交真实信息</span></div>
      <form data-action="bid-submit" style="padding:22px;display:grid;grid-template-columns:repeat(2,1fr);gap:18px">
        <div class="field"><label>报价单位名称 *</label><input placeholder="请输入企业或姓名" required /></div>
        <div class="field"><label>联系电话 *</label><input placeholder="请输入手机号" required /></div>
        <div class="field"><label>报价单价（元/公斤）*</label><input type="number" step="0.01" placeholder="例如 11.80" required /></div>
        <div class="field"><label>报价数量（头）*</label><input type="number" placeholder="例如 500" required /></div>
        <div class="field" style="grid-column:1/-1"><label>备注说明</label><textarea rows="3" style="border:1px solid #e5e7eb;border-radius:6px;padding:10px;font-size:12px;font-family:inherit" placeholder="可选：猪源规格、交付时间、特殊要求等"></textarea></div>
        <div style="grid-column:1/-1;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
          <button class="btn-red" type="submit" style="padding:10px 28px">提交报价</button>
          <a href="#/auction" style="color:var(--muted);font-size:12px">返回竞价列表</a>
          <span class="muted" style="font-size:11px">提交后将按价格优先、时间优先排序（演示）</span>
        </div>
      </form>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="section-title"><h2>竞价规则与公示专场</h2><span class="muted" style="font-size:11px">来源：平台公示数据</span></div>
      <div style="padding:16px 20px;font-size:12px;color:#4b5563;line-height:2">
        1. 报价单位需为平台注册会员，报价前请确认猪源规格与交付条件。<br />
        2. 竞价窗口内可多次报价，系统按价格优先、时间优先排序。<br />
        3. 成交后按平台规则缴纳保证金并签订电子合同，货款通过平台结算。<br />
        4. 本页为演示流程，所有报价仅作展示，不会产生真实交易。
      </div>
      <table class="goods-table"><thead><tr><th>竞价企业</th><th>挂单数量</th><th>竞价窗口</th><th>销售区域</th><th>状态</th></tr></thead><tbody>
        ${others.map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.qty)}</td><td>${esc(x.time)}</td><td>${esc(x.area)}</td><td><span class="status ${x.status === '竞价中' ? '' : 'off'}">${esc(x.status || '待公示')}</span></td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px">暂无其他公示报价</td></tr>'}
      </tbody></table>
    </div>
  </div>`;
}

function marketPricePage(p) {
  const tabs = { query: '查猪价', news: '行情资讯', review: '每日猪评', data: '行业数据' };
  let cur = p.get('tab') || 'query';
  if (cur === 'query') cur = '查猪价';
  const tab = tabs[cur] ? tabs[cur] : cur;
  const prices = [
    ['外三元', '元/公斤', '9.92', '-0.01', '-0.10%', '昨日价格：9.93'],
    ['内三元', '元/公斤', '9.84', '0.00', '0.00%', '昨日价格：9.84'],
    ['土杂猪', '元/公斤', '9.45', '0.00', '0.00%', '昨日价格：9.45'],
    ['玉米', '元/吨 14%水分', '2392.00', '0.00', '0.00%', '昨日价格：2392.0'],
    ['豆粕', '元/吨 43%蛋白', '3223.00', '0.00', '0.00%', '昨日价格：3223.0'],
    ['猪粮比', '比值', '4.15:1', '0.00', '0.00%', '昨日猪粮比：4.15:1']
  ];
  let body = '';
  if (tab === '查猪价') {
    body = `<div class="card" style="margin-top:16px"><div class="filters">
      <div class="filter-row"><span class="lab">VIP</span><div class="opts"><span class="muted" style="padding:6px 0">地区选择：未选择或清空条件则显示全国数据</span></div></div>
      <div class="filter-row"><span class="lab">省份</span><select data-action="province"><option>全国</option>${['上海市','云南省','内蒙古','北京市','吉林省','四川省','天津市','宁夏','安徽省','山东省','山西省','广东省','广西','新疆','江苏省','江西省','河北省','河南省','浙江省','海南省','湖北省','湖南省','甘肃省','福建省','西藏','贵州省','辽宁省','重庆市','陕西省','青海省','黑龙江省'].map((v) => `<option>${v}</option>`).join('')}</select></div>
    </div></div>
    <div class="card" style="margin-top:16px"><div class="section-title"><h2>主要品类价格</h2><span class="muted">数据日期：12月04日</span></div>
    <div class="price-cards" style="grid-template-columns:repeat(3,1fr)">
      ${prices.map(([n, u, v, c, pc, y], i) => `<div class="price-card ${i === 0 ? 'green' : ''}"><div class="lab">${n} <em>${u}</em></div><div class="val">${v}</div><div class="chg">${c.startsWith('-') ? '&#8977; &#8595;' : '&#8599; &#8593;'} ${c.replace('-', '')} ${pc}</div><div class="muted" style="font-size:11px">${y}</div></div>`).join('')}
    </div></div>
    <div class="card" style="margin-top:16px">${lineChart(D.chart, { title: '生猪价格走势 · 一个月', legend: '外三元', labels: D.chart.map((_, i) => '11-' + String(6 + Math.floor(i / 2)).padStart(2, '0')), lo: 8.5, hi: 10.2, dec: 2 })}</div>
    <div class="card" style="margin-top:16px">${lineChart(Array(30).fill(2392), { title: '玉米价格走势 · 14%水分', legend: '玉米', labels: D.chart.map((_, i) => '11-' + String(6 + Math.floor(i / 2)).padStart(2, '0')), lo: 2000, hi: 2500, dec: 0, color: '#0891b2' })}</div>`;
  } else if (tab === '行情资讯') {
    body = `<div class="card" style="margin-top:16px"><div class="section-title"><h2>行情资讯</h2></div>${D.articles.map((a) => `<div class="auction-item" style="grid-template-columns:1fr 100px 90px"><b>${esc(a.title)}</b><span class="muted">${a.date}</span><a class="btn-outline" href="#/market-news/${encodeURIComponent(a.title)}">查看</a></div>`).join('')}</div>`;
  } else if (tab === '每日猪评') {
    body = `<div class="card" style="margin-top:16px;padding:24px"><h2 style="margin-top:0">每日猪评</h2><p class="muted">聚焦当日市场观点与价格解读</p><div class="doc-body" style="box-shadow:none;padding:16px 0">${esc(D.raw.help.slice(0, 900))}</div></div>`;
  } else {
    body = `<div class="card" style="margin-top:16px;padding:24px"><h2 style="margin-top:0">行业数据</h2><div class="auction-stats"><div class="stat-card"><b>9.92</b><small>生猪外三元 元/公斤</small></div><div class="stat-card"><b>2,392</b><small>玉米 元/吨</small></div><div class="stat-card"><b>3,223</b><small>豆粕 元/吨</small></div></div>${lineChart(D.chart, { title: '全国参考价趋势', legend: '生猪', lo: 8.5, hi: 10.2, dec: 2 })}</div>`;
  }
  return `<div class="wrap">${pageHead('行情宝', '查猪价、报猪价、最专业的生猪行业行情工具', '行情宝')}
    <div class="card"><div class="sub-nav" style="box-shadow:none;margin:0;border-radius:12px 12px 0 0">
      ${[['query','查猪价'],['news','行情资讯'],['review','每日猪评'],['data','行业数据']].map(([k, n]) => `<a class="${tab === n ? 'on' : ''}" href="#/market-price?tab=${k}">${n}</a>`).join('')}
    </div></div>${body}
  </div>`;
}

function marketPage() {
  return `<div class="wrap">${pageHead('市场动态', '实时掌握行业动态，把握市场发展脉搏', '市场动态')}
    <div class="split-2" style="grid-template-columns:2fr 1fr">
      <div class="card"><div class="section-title"><h2>行业资讯</h2><span class="muted">共 10 条</span></div>
        ${D.articles.map((a) => `<div style="padding:14px 20px;border-bottom:1px solid var(--line);display:flex;gap:12px;align-items:center">
          <div style="flex:1"><a href="#/market-news/${encodeURIComponent(a.title)}" style="font-weight:700;font-size:14px">${esc(a.title)}</a><div class="muted" style="font-size:11px;margin-top:4px">${a.date}</div></div><span style="color:var(--brand)">&#8594;</span></div>`).join('')}
        <div class="pager"><span>共 13 页</span><span class="pages"><button disabled>上一页</button><button>第 1 / 13 页</button><button data-action="toast" data-msg="演示数据，仅展示第一页">下一页</button></span></div>
      </div>
      <div class="card" style="align-self:start"><div class="section-title"><h2>平台公告</h2></div>
        ${['关于对异常交易账户进行封禁处置的公告','关于平台相关协议及政策合规性修订的说明','微信小程序上线公告','关于信息清理、整改的通知','关于竞价企业遵守平台规范的公告'].map((n, i) => `<div style="padding:12px 20px;border-bottom:1px solid var(--line);font-size:12px"><b style="color:var(--brand)">${i + 1}</b> ${esc(n)}</div>`).join('')}
      </div>
    </div>
  </div>`;
}

function marketNewsPage(title) {
  const t = decodeURIComponent(title || '');
  return `<div class="wrap">${pageHead(t || '行情资讯', '市场动态详情', '市场动态')}
    <div class="card" style="padding:30px;max-width:900px;margin:0 auto">
      <h2 style="font-size:22px;margin:0 0 8px">${esc(t)}</h2>
      <p class="muted" style="border-bottom:1px solid var(--line);padding-bottom:14px">发布时间：2026-11-17　来源：南充市生猪撮合交易平台</p>
      <div style="font-size:14px;line-height:2;color:#374151">
        <p>${esc(t)}。该资讯由南充市生猪撮合交易平台整理发布，聚焦生猪产业链政策动态、市场运行和价格变化，为养殖、屠宰、贸易企业提供决策参考。</p>
        <p>近期全国生猪市场供应整体平稳，区域间价格存在一定差异。平台行情宝基于全国交易中心真实成交数据，持续发布日度价格监测、周度行情研判和季度趋势预警。</p>
        <p>更多实时数据与历史行情，可前往行情宝栏目查看。本页为演示内容，数据仅供参考。</p>
      </div>
      <div style="margin-top:24px"><a class="btn-outline" href="#/market">返回市场动态</a></div>
    </div>
  </div>`;
}

function marketDetailPage(id) {
  return `<div class="wrap">${pageHead('市场详情', '区域市场详细信息', '市场动态')}
    <div class="empty"><div class="ic">&#128203;</div><h2>该市场内容正在更新</h2><p>演示站点暂未收录该编号的市场详情</p><a class="btn-red" href="#/market">返回市场动态</a></div>
  </div>`;
}

const RULE_SECTIONS = ['八项规定','入驻标准','生猪交收标准','生猪运输标准','收费标准','保障金交易规则','争议处理规则','产地检疫规程','定价、结算模式','网站公约协议'];
const HELP_SECTIONS = ['注册登录','交易流程','竞价流程','FAQ','支付渠道','操作流程','限额说明','疑难解答','信用评价制度','知识产权保护','禁售商品名录'];

function docSlice(raw, key) {
  if (!key) return raw;
  const i = raw.indexOf(key.replace('、', ''));
  if (i < 0) return raw;
  return raw.slice(i, i + 1800);
}

function docPage(kind, params) {
  const isRule = kind === 'rules';
  const title = isRule ? '平台规则' : '帮助中心';
  const sub = isRule ? '了解平台规则，保障您的合法权益' : '常见问题解答，助您轻松使用平台服务';
  const sections = isRule ? RULE_SECTIONS : HELP_SECTIONS;
  const cur = params.get('section') || '';
  const raw = isRule ? D.raw.rules : D.raw.help;
  const body = docSlice(raw, cur);
  return `<div class="wrap">${pageHead(title, sub, title)}
    <div class="doc-layout">
      <div class="doc-nav"><h3>${isRule ? '规则目录' : '帮助目录'}</h3>
        ${sections.map((s) => `<a class="${cur === s ? 'on' : ''}" href="#/${kind}?section=${encodeURIComponent(s)}">${s}</a>`).join('')}
      </div>
      <div class="doc-body"><h2>${esc(cur || title)}</h2><div class="lead">${esc(cur ? '当前查看：' + cur : sub)}</div><div>${esc(body)}</div></div>
    </div>
  </div>`;
}

function aboutPage() {
  return `<div class="wrap">${pageHead('关于我们', '南充市生猪撮合交易平台', '关于我们')}
    <div class="card" style="padding:30px;max-width:900px;margin:0 auto">
      <h2 style="margin-top:0;font-size:22px">南充市生猪撮合交易平台</h2>
      <p style="line-height:2;color:#374151">南充市生猪撮合交易平台由四川嘉陵江数科有限责任公司建设并运营，面向生猪养殖、贸易、屠宰及加工企业，提供猪源信息发布、买卖撮合、行情参考、竞价交易演示与配套服务。</p>
      <p style="line-height:2;color:#374151">平台致力于为交易双方提供安全、高效、便捷的服务，促进区域生猪流通与产业协同发展。</p>
      <div class="auction-stats" style="margin-top:18px">${[['猪源发布','信息真实透明'],['买卖撮合','需求精准对接'],['行情参考','价格走势可查'],['竞价演示','交易流程可体验']].map(([a, b]) => `<div class="stat-card"><b style="font-size:16px">${a}</b><small>${b}</small></div>`).join('')}</div>
    </div>
  </div>`;
}

function inputProductsPage() {
  return `<div class="wrap">${pageHead('投入品商城', '饲料、兽药、智能设备，农牧人专属的网上采购平台', '投入品商城')}
    <div class="empty"><div class="ic">&#128722;</div><h2>投入品商城</h2><p>饲料、兽药、智能设备，农牧人专属的网上采购平台<br />商城商品正在接入中，敬请期待</p><a class="btn-red" href="#/">返回首页</a></div>
  </div>`;
}

function pigMuseumPage() {
  const b = D.breeds[state.museumIndex];
  return `<div class="wrap">${pageHead('中国猪馆', '探索中国地方优良猪种，纵览千年养殖文化', '中国猪馆')}
    <div class="museum-grid" style="border-radius:12px;overflow:hidden;background:#fff">
      <div class="museum-hero" style="background:linear-gradient(90deg,rgba(11,63,158,.92),rgba(37,99,235,.35)),url('${img(b.img)}') center/cover">
        <span class="pill">&#128274; 畜牧行业的"国宝"</span><h2>${esc(b.name)}</h2>
        <div class="sub">&#128205; ${esc(b.area)}</div><div class="value">81.25 <small>亿元<br />品牌价值</small></div>
        <div class="tags"><span>国家地理标志证明商标</span><span>绿色食品"双认证"猪肉</span><span>中国地方优良猪种</span></div>
        <div class="btns"><a href="#/products">交易中心 &#8594;</a><a href="#/about">了解详情 &#8594;</a></div>
      </div>
      <div class="breed-list"><h4>中国田园猪：从牧场到餐桌</h4><div class="hint">点击卡片切换展示</div>
        ${D.breeds.map((x, i) => `<div class="breed-item" data-action="breed" data-index="${i}" style="${i === state.museumIndex ? 'outline:2px solid var(--accent)' : ''}"><b>${esc(x.name)}</b><small>&#128205; ${esc(x.area)}</small><img src="${img(x.img)}" alt="" /></div>`).join('')}
        <div class="breed-dots">${D.breeds.map((_, i) => `<i class="${i === state.museumIndex ? 'on' : ''}"></i>`).join('')}</div>
      </div>
    </div>
    <div class="card" style="margin-top:16px;padding:24px"><h2 style="margin-top:0">收录猪种</h2><p class="muted" style="font-size:12px">中国猪种分布地图 · 点击地图标记，探索各地特色猪种</p>
      <div style="background:#f8fafc;border-radius:12px;padding:24px;min-height:180px">
        <div style="display:flex;flex-wrap:wrap;gap:10px">${['荣昌猪','宁乡猪','内江猪','金华猪','陆川猪','民猪','青峪猪','北京黑猪','湖北白猪','川乡黑猪','湘村黑猪','鲁烟白猪','撒坝猪','渠溪猪','巴马香猪','西藏藏猪'].map((n) => `<span class="opt" data-action="breed-name" data-name="${n}">${n}</span>`).join('')}</div>
      </div>
      <div style="margin-top:16px;font-size:13px;line-height:2">${esc(D.raw.museum.slice(0, 2200))}</div>
    </div>
  </div>`;
}

function authPage(kind) {
  const reg = kind === 'register';
  const tab = reg ? '注册' : state.authTab;
  return `<div class="wrap"><div class="auth-wrap">
    <div class="auth-intro">
      <h1>${reg ? '快速注册' : '欢迎登录'}<br /><span style="font-size:18px;color:var(--ink)">${reg ? '仅需1分钟，即可开启交易之旅' : '好卖猪，买好猪，就上南充市生猪撮合交易平台'}</span></h1>
      <div class="feat"><div class="ic">&#128274;</div><div><b>${reg ? '交易安全' : '安全可靠'}</b><small>${reg ? '交易会员全实名，保障交易安全' : '安全高效的生猪撮合交易服务'}</small></div></div>
      <div class="feat"><div class="ic">&#128241;</div><div><b>${reg ? '隐私保护' : '便捷交易'}</b><small>${reg ? '严格保护用户隐私和信息安全' : '多端同步，随时随地完成交易'}</small></div></div>
      <div class="feat"><div class="ic">&#9881;</div><div><b>专业服务</b><small>7×24小时智能客服支持</small></div></div>
      <p class="muted">© 2026 四川嘉陵江数科有限责任公司 版权所有</p>
    </div>
    <div class="auth-card">
      <h2>${reg ? '欢迎注册' : '欢迎登录'}</h2>
      <p class="muted" style="margin-top:0">${reg ? '创建您的南充市生猪撮合交易平台账户' : '好卖猪，买好猪，就上南充市生猪撮合交易平台'}</p>
      ${reg ? '' : `<div class="tabs"><button class="${tab === '账号登录' ? 'on' : ''}" data-action="auth-tab" data-tab="账号登录">账号登录</button><button class="${tab === '短信登录' ? 'on' : ''}" data-action="auth-tab" data-tab="短信登录">短信登录</button></div>`}
      <form data-action="auth-submit">
        <div class="field"><label>手机号 *</label><input placeholder="请输入手机号" /></div>
        ${reg ? `<div class="field"><label>图形验证码 *</label><div class="row"><input placeholder="请输入图形验证码" /><button type="button" data-action="toast" data-msg="演示页面，验证码仅作展示">获取图形码</button></div></div>` : ''}
        <div class="field"><label>${tab === '短信登录' && !reg ? '短信验证码 *' : reg ? '短信验证码 *' : '密码 *'}</label>
          <div class="row"><input placeholder="${reg || tab === '短信登录' ? '请输入验证码' : '请输入密码'}" />${reg || tab === '短信登录' ? '<button type="button" data-action="toast" data-msg="演示页面，验证码仅作展示">获取验证码</button>' : ''}</div></div>
        ${reg ? `<div class="field"><label>设置密码 *</label><input type="password" placeholder="密码长度为6-16位且包含字母数字及字符三种中的二种以上字符" /></div>` : `<div class="checkline"><label><input type="checkbox" checked /> 记住密码</label><a href="#/help" style="margin-left:auto">忘记密码？</a></div>`}
        ${reg ? `<div class="checkline"><label><input type="checkbox" /> 我已阅读并同意 <a href="#/agreement">《用户服务协议》</a>和<a href="#/privacy-policy">《隐私政策》</a></label></div>` : ''}
        <button class="submit" type="submit">${reg ? '立即注册' : '立即登录'}</button>
      </form>
      <div class="auth-foot">${reg ? '已有账号？<a href="#/login">立即登录</a>' : '还没有账号？<a href="#/register">立即注册</a>'}</div>
    </div>
  </div></div>`;
}

function productDetailPage(id) {
  const p = D.products.find((x) => x.id === id) || D.products[0];
  return `<div class="wrap">${pageHead('首页 / 商品列表 / ' + p.name, '商品详情与交易信息', '商品列表')}
    <div class="detail-grid">
      <div><img class="detail-img" src="${img(p.img)}" alt="${esc(p.name)}" />
        <div class="card" style="padding:16px;margin-top:14px"><h3 style="margin-top:0;font-size:15px">会员数据</h3>
          <div class="stat-card" style="box-shadow:none;padding:10px"><b style="font-size:20px">0</b><small>交易量（头）</small></div>
          <div class="muted" style="font-size:12px">违约次数 0　被举报次数 0　被投诉次数 0</div>
        </div>
      </div>
      <div class="card" style="padding:24px">
        <h2 class="detail-title">${esc(p.name)}</h2>
        <div class="muted">${esc(p.qty)}　估重${esc(p.spec)}</div>
        <div class="detail-price"><b>${esc(p.price)}</b><small>${esc(p.unit)}　出售时间：2027-01-03</small></div>
        <p class="muted" style="font-size:12px">因价格波动等原因，最终成交价格需协商确认</p>
        <div class="info-line"><span class="k">品类</span><b>${esc(p.category)}</b></div>
        <div class="info-line"><span class="k">品种</span><b>${esc(p.name)}</b></div>
        <div class="info-line"><span class="k">估重</span><b>${esc(p.spec)}</b></div>
        <div class="info-line"><span class="k">单价</span><b>${esc(p.price)} ${esc(p.unit)}</b></div>
        <div class="info-line"><span class="k">配送方式</span><b>买家自提</b></div>
        <div class="info-line"><span class="k">数量</span><b>${esc(p.qty)}</b></div>
        <div class="qty-box"><button data-action="qty-minus">-</button><input id="qty-input" value="${state.qty}" /><button data-action="qty-plus">+</button><span class="muted" style="margin-left:10px">库存：${esc(p.qty)}</span></div>
        <div class="detail-actions"><button class="btn-red" data-action="order">立即下单</button><button class="btn-outline" data-action="toast" data-msg="演示页面，联系卖家功能仅作展示">联系卖家</button><button class="btn-outline" data-action="toast" data-msg="演示页面，关注会员功能仅作展示">关注会员</button></div>
      </div>
    </div>
    <div class="split-2">
      <div class="card" style="padding:20px"><h3 style="margin-top:0">交易评价</h3><p class="muted">共 0 条交易评价</p><p class="center muted" style="padding:30px">暂无交易评价</p></div>
      <div class="card" style="padding:20px"><h3 style="margin-top:0">公示信息</h3>
        <div class="info-line"><span class="k">实名名称</span><b>${esc(p.member)}</b></div>
        <div class="info-line"><span class="k">工商资质</span><button class="btn-outline" data-action="toast" data-msg="演示页面，工商资质仅作展示">点击查看</button></div>
        <div class="info-line"><span class="k">开店时间</span><b>2025-12-08</b></div>
        <div class="info-line"><span class="k">注册地址</span><b>${esc(p.region)}</b></div>
        
      </div>
    </div>
  </div>`;
}

function memberDetailPage(name) {
  return `<div class="wrap">${pageHead(decodeURIComponent(name || '会员'), '会员主页与在售猪源', '找会员')}
    <div class="card" style="padding:24px"><h2 style="margin-top:0">${esc(decodeURIComponent(name || ''))}</h2>
      <div class="muted">实名认证会员　在售猪源 67头</div>
      <div style="margin:18px 0"><a class="btn-red" href="#/products">查看在售猪源</a> <button class="btn-outline" data-action="toast" data-msg="演示页面，联系会员功能仅作展示">联系会员</button></div>
      <table class="goods-table"><thead><tr><th>商品信息</th><th>数量</th><th>规格</th><th>价格</th><th>所在地</th><th>操作</th></tr></thead><tbody>${D.products.slice(0, 3).map(goodsRow).join('')}</tbody></table>
    </div>
  </div>`;
}

function showroomPage() {
  return `<div class="wrap">${pageHead('数据展厅', '南充市生猪撮合交易平台数据展厅 · 09:50:42', '数据展厅')}
    <div class="card" style="padding:24px"><p class="muted">${esc(D.raw.showroom)}</p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px">
        ${[['实时猪价','&#128200;'],['交易价格指数','&#128202;'],['全国猪交易数据','&#127758;']].map(([n, i]) => `<a class="stat-card" href="#/market-price?tab=query"><div style="font-size:28px">${i}</div><b style="font-size:15px">${n}</b><small>公开访问</small></a>`).join('')}
      </div>
      <p class="muted" style="font-size:11px;margin-top:18px">所有展示数据为公开或汇总统计数据，不涉及企业或个人隐私数据</p>
    </div>
  </div>`;
}

function subSitePage(id, params) {
  const s = D.subSites[id] || D.subSites['guangdong-market'];
  const tab = params.get('tab') || '首页';
  let content = '';
  if (tab === '首页' || tab === 'home') {
    content = `<div class="sub-stats">
      <div class="stat-card"><b>9,260</b><small>今日在售商品数（头）</small></div><div class="stat-card"><b>853</b><small>用户数</small></div>
      <div class="stat-card"><b>184386.71</b><small>累计成交额（万元）</small></div><div class="stat-card"><b>10,282</b><small>累计成交订单数（个）</small></div>
      <div class="stat-card"><b>1,218,746</b><small>累计成交数量（头）</small></div>
    </div>
    <div class="card" style="margin-top:16px"><div class="section-title"><div><h2>价格指数</h2><p>跟踪区域猪价指数，掌握涨跌走势与周期</p></div><span class="muted">${s.week}</span></div>
      <div style="padding:20px"><span style="font-size:36px;font-weight:800;color:var(--brand)">${s.price}</span><span style="color:var(--brand);margin-left:12px">&#8599; ${s.change}</span>
      <div style="margin-top:10px">成交均价 ${s.pig}元/公斤　涨跌值 ${s.change}</div></div>
    </div>
    <div class="card" style="margin-top:16px"><div class="section-title"><div><h2>最新猪源</h2><p>浏览本区域精选上架生猪与在售清单</p></div><a class="more" href="#/products">查看更多 &#8594;</a></div>
      <table class="goods-table"><thead><tr><th>商品信息</th><th>数量</th><th>规格</th><th>价格</th><th>交易会员</th><th>所在地</th><th>操作</th></tr></thead><tbody>${D.products.slice(0, 4).map(goodsRow).join('')}</tbody></table></div>
    <div class="card" style="margin-top:16px"><div class="section-title"><div><h2>地区参考价</h2><p>查看省内各地猪价参考，辅助议价与决策</p></div></div>
      <div class="price-cards"><div class="price-card"><div class="lab">生猪 <em>外三元</em></div><div class="val">${s.pig}</div><div class="chg">&#8599; &#8593; 0.00</div></div>
      <div class="price-card"><div class="lab">玉米 <em>14%水分</em></div><div class="val">${s.corn}</div><div class="chg">&#8599; &#8593; 0.00</div></div>
      <div class="price-card"><div class="lab">豆粕 <em>43%蛋白</em></div><div class="val">${s.meal}</div><div class="chg">&#8599; &#8593; 0.00</div></div></div>
      ${lineChart(D.chart, { title: '价格走势', legend: '生猪', lo: 8.5, hi: 10.5, dec: 2 })}
    </div>`;
  } else if (tab === '交易中心' || tab === 'market') {
    content = `<div class="card"><div class="section-title"><h2>交易中心</h2><span class="muted">本区域在售猪源</span></div><table class="goods-table"><thead><tr><th>商品信息</th><th>数量</th><th>规格</th><th>价格</th><th>交易会员</th><th>所在地</th><th>操作</th></tr></thead><tbody>${D.products.map(goodsRow).join('')}</tbody></table></div>`;
  } else if (tab === '行情宝' || tab === 'price') {
    content = `<div class="card" style="padding:24px"><h2 style="margin-top:0">行情宝</h2><p class="muted">区域实时参考价与走势</p>${lineChart(D.chart, { title: '生猪价格走势', legend: '生猪', lo: 8.5, hi: 10.5, dec: 2 })}</div>`;
  } else if (tab === '产业资讯' || tab === 'news') {
    content = `<div class="card"><div class="section-title"><h2>产业资讯</h2></div>${D.articles.slice(0, 8).map((a) => `<div style="padding:14px 20px;border-bottom:1px solid var(--line)"><a href="#/market-news/${encodeURIComponent(a.title)}" style="font-weight:700">${esc(a.title)}</a><div class="muted" style="font-size:11px">${a.date}</div></div>`).join('')}</div>`;
  } else {
    content = `<div class="card" style="padding:26px"><h2 style="margin-top:0">${esc(s.name)}</h2><p class="muted">${esc(s.tag)}</p>
      <p>${esc(s.name)}致力于为养殖户和采购商提供安全、高效、便捷的交易服务，精准对接，保障品质。平台提供优质品种、行情透明、买卖对接和品质保障四项核心服务。</p>
      <div class="auction-stats" style="margin-top:18px">${[['优质品种','精选优质品种'],['行情透明','交易价格公开'],['买卖对接','精准匹配买卖'],['品质保障','严格质量检测']].map(([a, b]) => `<div class="stat-card"><b style="font-size:16px">${a}</b><small>${b}</small></div>`).join('')}</div></div>`;
  }
  return `<div class="wrap">
    <div class="sub-hero"><h1>${esc(s.name)}</h1><p>${esc(s.tag)}</p><div class="btns"><a href="#/products">立即交易</a><a href="#/sub/${id}?tab=about">了解我们</a></div></div>
    <div class="sub-nav">${s.nav.map((n, i) => {
      const key = ['首页','交易中心','交易规则','行情宝','产业资讯','关于我们'][i];
      return `<a class="${tab === key ? 'on' : ''}" href="#/sub/${id}?tab=${encodeURIComponent(key)}">${n}</a>`;
    }).join('')}</div>
    ${content}
    <div class="card" style="margin-top:16px;padding:20px;text-align:center;color:var(--muted);font-size:12px">${esc(s.name)}　COPYRIGHT © 2026 四川嘉陵江数科有限责任公司</div>
  </div>`;
}

function textPage(title, raw) {
  return `<div class="wrap">${pageHead(title, '平台协议', title)}<div class="card doc-body" style="box-shadow:var(--shadow)"><h2>${esc(title)}</h2><div>${esc(raw)}</div></div></div>`;
}

function render() {
  const hash = location.hash || '#/';
  const raw = hash.replace(/^#/, '');
  const [path, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  const parts = path.split('/').filter(Boolean);
  let html = '';
  const isAdmin = path === '/admin';
  const isDash = path === '/dashboard';
  document.body.classList.toggle('full-main', isAdmin || isDash);
  if (isAdmin && window.AdminPage) html = window.AdminPage(params);
  else if (isDash && window.DashboardPage) html = window.DashboardPage(params);
  else if (path === '/' || parts.length === 0) html = homePage();
  else if (path === '/products') html = productsPage(params);
  else if (path === '/members') html = membersPage();
  else if (path === '/auction') html = auctionPage();
  else if (parts[0] === 'auction' && parts[1] === 'bid') html = bidPage(params);
  else if (path === '/market-price') html = marketPricePage(params);
  else if (path === '/market') html = marketPage();
  else if (parts[0] === 'market-news') html = marketNewsPage(parts.slice(1).join('/'));
  else if (parts[0] === 'market') html = marketDetailPage(parts[1]);
  else if (path === '/rules') html = docPage('rules', params);
  else if (path === '/help') html = docPage('help', params);
  else if (path === '/about') html = aboutPage();
  else if (path === '/input-products') html = inputProductsPage();
  else if (path === '/pig-museum') html = pigMuseumPage();
  else if (path === '/login') html = authPage('login');
  else if (path === '/register') html = authPage('register');
  else if (parts[0] === 'product') html = productDetailPage(parts[1]);
  else if (parts[0] === 'member') html = memberDetailPage(parts[1]);
  else if (path === '/showroom' || path === '/hqb') html = showroomPage();
  else if (path === '/privacy-policy') html = textPage('隐私政策', D.raw.privacy);
  else if (path === '/service-agreement' || path === '/agreement') html = textPage('平台入驻服务协议', D.raw.agreement);
  else if (parts[0] === 'sub') html = subSitePage(parts[1], params);
  else if (['buyer-center','seller-center','bidding-manage','traceability-manage'].includes(parts[0])) html = centerPage(parts[0], params);
  else if (path === '/news' || path === '/h5/market') html = homePage();
  else html = `<div class="wrap"><div class="empty"><div class="ic">&#128269;</div><h2>页面不存在</h2><p>演示站点暂未收录该页面</p><a class="btn-red" href="#/">返回首页</a></div></div>`;
  $('#app').innerHTML = html;
  const base = '#' + (parts[0] === 'sub' ? '/' + parts.slice(0, 2).join('/') : path);
  const stripQuery = (s) => String(s || '').split('?')[0];
  $$('#main-nav li').forEach((li) => li.classList.toggle('active', stripQuery(li.dataset.nav) === base));
  window.scrollTo(0, 0);
}

window.Toast = toast;

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'search-member') { state.keyword = $('#search-input').value; state.region = ''; location.hash = '#/members'; }
  else if (a === 'notice') toast('暂无新消息');
  else if (a === 'ad-prev' || a === 'ad-next') toast('广告轮播演示，内容仅作演示');
  else if (a === 'open-notice') location.hash = '#/market';
  else if (a === 'goods-next') { state.page = 1; location.hash = '#/products'; }
  else if (a === 'filter-cat') { state.category = state.category === el.dataset.value ? '' : el.dataset.value; state.page = 1; render(); }
  else if (a === 'filter-keyword') { state.keyword = $('#list-keyword').value; state.page = 1; render(); }
  else if (a === 'clear-filter') { state.category = ''; state.region = ''; state.keyword = ''; state.page = 1; $('#search-input').value = ''; render(); }
  else if (a === 'page-prev') { state.page = Math.max(1, state.page - 1); render(); }
  else if (a === 'page-next') { state.page++; render(); }
  else if (a === 'breed') { state.museumIndex = Number(el.dataset.index); render(); }
  else if (a === 'breed-name') toast('已选择：' + el.dataset.name + '，品种详情仅作演示');
  else if (a === 'bid') toast('已记录对「' + el.dataset.name + '」的报价意向（演示，无需登录）');
  else if (a === 'center-tab') location.hash = '#/' + el.dataset.kind + '?t=' + encodeURIComponent(el.dataset.tab);
  else if (a === 'auth-tab') { state.authTab = el.dataset.tab; render(); }
  else if (a === 'qty-minus') { state.qty = Math.max(1, state.qty - 1); $('#qty-input').value = state.qty; }
  else if (a === 'qty-plus') { state.qty += 1; $('#qty-input').value = state.qty; }
  else if (a === 'order') toast('演示站点，下单功能仅作展示，不会产生真实交易');
  else if (a === 'toast') toast(el.dataset.msg || '演示站点，该功能仅作展示');
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.action === 'filter-region') { state.region = el.value; state.page = 1; render(); }
  if (el.dataset.action === 'province') toast('已切换地区：' + el.value + '，演示数据为全国参考价');
});

document.addEventListener('submit', (e) => {
  const f = e.target;
  if (f.id === 'search-form') {
    e.preventDefault();
    state.keyword = $('#search-input').value;
    state.page = 1;
    location.hash = '#/products';
  }
  if (f.dataset.action === 'auth-submit') {
    e.preventDefault();
    toast('演示站点，登录注册仅作界面展示，不会提交任何信息');
  }
  if (f.dataset.action === 'bid-submit') {
    e.preventDefault();
    toast('报价已提交（演示），不会提交真实信息');
  }
});

window.addEventListener('hashchange', render);
shell();
render();
