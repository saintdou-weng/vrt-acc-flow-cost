/* ACC Flow · 時間分析接 VRT ERP 資料＋月份多選篩選（2026-12-17，Paul 指定 Claude 做）
   1) 製造費用：直接讀 VRT ERP（PSJERP）已自動抓好的 ERP 製造費用（費用資料維護 20 科目，2015/07 起），
      同月多批次只取最新批次一份（與 psj-erp-oh-v1.js 同規則）。20 科目不含車縫直接人工。
   2) 成品入庫數量：讀 VRT ERP 的成品入庫（不含 SAMPLE），補 ACC 沒匯入的月份。
      產值（估）＝入庫數量 × ERP 發票單價（同製單號加權平均，沒有就用同款號）；12/17 驗證 2026/03 估 860,197 對 ACC 846,362。
      WIP（估）＝產值（估）× 2026 年 ACC 實際「WIP／產值」中位數。都標「ERP 估」。
   3) ACC 自己沒匯入的月份顯示「未匯入」，不再顯示 0 / $0.00。
   4) 時間分類明細加「年／月多選篩選」（全選、清除），點表格某一列就切到那個期間。
   只讀：從同網域的 IndexedDB 'psjerp' 讀，不寫入 ERP，也不寫進 ACC 狀態或雲端，不會產生重複資料。 */
(function (g) {
  'use strict';
  if (g.ACCErpBridge) return;
  var ERP = { ready: false, ok: false, oh: {}, fg: {}, fv: {}, dl: {}, dlShare: 0, dlOk: false, months: [], at: '' };
  var FKEY = 'vrt_flow_time_filter_v1';
  var SPLIT = '2026';

  function build(D) {
    var oh = {}, ohB = {}, fg = {};
    (D.factorycost || []).forEach(function (r) {
      if (!r || r.deleted_at || !/^\d{4}-\d{2}$/.test(String(r.month || ''))) return;
      var b = String(r.import_batch_id || r.batch || '');
      if (!(r.month in oh) || b >= ohB[r.month]) { oh[r.month] = Number(r.total) || 0; ohB[r.month] = b; }
    });
    (D.fg || []).forEach(function (r) {
      if (!r || r.deleted_at) return;
      if (/sample/i.test(String(r.po_no || ''))) return;
      var m = String(r.fg_date || '').slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(m)) return;
      fg[m] = (fg[m] || 0) + (Number(r.erp_qty) || 0);
    });
    var P = {}, S = {}, fv = {};
    (D.invoices || []).forEach(function (x) {
      if (!x || x.deleted_at) return;
      var q = Number(x.qty) || 0, a = (Number(x.amount) || 0) * (x.currency && x.currency !== 'USD' ? (Number(x.rate) || 0) : 1);
      if (q <= 0 || a <= 0) return;
      if (x.my_no) { var p = P[x.my_no] || (P[x.my_no] = { q: 0, a: 0 }); p.q += q; p.a += a; }
      if (x.style) { var s = S[x.style] || (S[x.style] = { q: 0, a: 0 }); s.q += q; s.a += a; }
    });
    (D.fg || []).forEach(function (r) {
      if (!r || r.deleted_at || /sample/i.test(String(r.po_no || ''))) return;
      var m = String(r.fg_date || '').slice(0, 7); if (!/^\d{4}-\d{2}$/.test(m)) return;
      var u = P[r.my_no] || S[r.style]; if (!u) return;
      fv[m] = (fv[m] || 0) + (Number(r.erp_qty) || 0) * u.a / u.q;
    });
    ERP.fv = fv;
    var set = {}; Object.keys(oh).concat(Object.keys(fg)).forEach(function (m) { set[m] = 1; });
    ERP.oh = oh; ERP.fg = fg; ERP.months = Object.keys(set).sort(); ERP.ok = ERP.months.length > 0;
  }

  function loadErp() {
    return new Promise(function (res) {
      var rq;
      try { rq = indexedDB.open('psjerp'); } catch (e) { return res(); }
      rq.onupgradeneeded = function () { try { rq.transaction.abort(); } catch (e) {} }; /* 不存在就不要建立 */
      rq.onerror = function () { res(); };
      rq.onblocked = function () { res(); };
      rq.onsuccess = function () {
        var db = rq.result;
        try {
          var q = db.transaction('kv').objectStore('kv').get('db_real_v5');
          q.onsuccess = function () { try { if (q.result) build(q.result); } catch (e) {} db.close(); res(); };
          q.onerror = function () { db.close(); res(); };
        } catch (e) { try { db.close(); } catch (_) {} res(); }
      };
    }).then(loadHr).then(function () { ERP.ready = true; ERP.at = new Date().toISOString(); });
  }

  /* 直接人工（Paul 12/17）：讀同網域 PSJHR 的每月薪資試算（localStorage psj_pest_v1 的 gross，2020/01 起每月都有），
     乘上直接人工比例。比例用 PSJHR 實際薪資（hp_v1）裡、員工「費用類別」能分清楚的月份算（直接÷(直接+間接)），
     沒有就用這些月份的中位數。只算每月合計，不讀、不顯示個人資料，也不寫回 PSJHR。 */
  function loadHr() {
    var tot = {}, pn = {};
    try {
      var PE = JSON.parse(localStorage.getItem('psj_pest_v1') || '{}');
      Object.keys(PE).forEach(function (m) { if (/^\d{4}-\d{2}$/.test(m) && +PE[m].gross > 0) { tot[m] = +PE[m].gross; pn[m] = +PE[m].n || 0; } });
    } catch (e) {}
    return new Promise(function (res) {
      var rq;
      try { rq = indexedDB.open('psjhr'); } catch (e) { return res(); }
      rq.onupgradeneeded = function () { try { rq.transaction.abort(); } catch (e) {} };
      rq.onerror = rq.onblocked = function () { res(); };
      rq.onsuccess = function () {
        var db = rq.result, st, got = {};
        try { st = db.transaction('kv').objectStore('kv'); } catch (e) { db.close(); return res(); }
        var n = 0;
        ['db_v1', 'hp_v1'].forEach(function (k) {
          var q = st.get(k);
          q.onsuccess = q.onerror = function () {
            try { var v = q.result; got[k] = typeof v === 'string' ? JSON.parse(v) : v; } catch (e) {}
            if (++n === 2) { db.close(); res(got); }
          };
        });
      };
    }).then(function (got) {
      var share = {}, list = [];
      try {
        var D = got && got.db_v1, H = got && got.hp_v1;
        if (D && H && H.pay) {
          var jc = {}, ct = {};
          (D.jobcode || []).forEach(function (j) { jc[j.code] = j.cost_type; });
          (D.emp || []).forEach(function (e) { if (jc[e.title_code]) ct[e.emp_no] = jc[e.title_code]; });
          (D.empdet || []).forEach(function (e) { if (e.cost_type) ct[e.emp_no] = e.cost_type; });
          Object.keys(H.pay).forEach(function (m) {
            var dir = 0, ind = 0, unk = 0, cnt = 0, P = H.pay[m] || {};
            Object.keys(P).forEach(function (id) {
              var r = P[id]; if (!r || r.AK == null) return;
              var t = (+r.AK || 0) + (+r.S || 0); if (t <= 0) return;
              cnt++;
              var c = ct[id];
              if (c === '直接人工') dir += t; else if (c === '間接人工' || c === '管銷人員') ind += t; else unk += t;
            });
            var all = dir + ind + unk;
            /* 該月薪資要完整（人數至少是 PSJHR 試算人數的 8 成），比例才算數 */
            if (all > 0 && unk / all < 0.05 && dir + ind > 0 && (!pn[m] || cnt >= pn[m] * 0.8)) { share[m] = dir / (dir + ind); list.push(share[m]); }
          });
        }
      } catch (e) {}
      list.sort(function (a, b) { return a - b; });
      var med = list.length ? list[Math.floor(list.length / 2)] : 0, dl = {};
      if (med) Object.keys(tot).forEach(function (m) { dl[m] = Math.round(tot[m] * (share[m] || med) * 100) / 100; });
      ERP.dl = dl; ERP.dlShare = med; ERP.dlOk = Object.keys(dl).length > 0;
    });
  }

  function zh() { return typeof LANG === 'undefined' || (LANG !== 'en' && LANG !== 'km'); }
  function T(a, b) { return zh() ? a : b; }
  function fmtN(v) { return Math.round(v).toLocaleString('en-US'); }
  function fmtM(v) { return '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function miss() { return '<span style="color:#9aa8b6;font-size:12px">' + T('未匯入', 'Not imported') + '</span>'; }
  function none() { return '<span style="color:#9aa8b6">—</span>'; }

  function getF() { try { return JSON.parse(localStorage.getItem(FKEY)) || { y: [], m: [] }; } catch (e) { return { y: [], m: [] }; } }
  function setF(f) { try { localStorage.setItem(FKEY, JSON.stringify(f)); } catch (e) {} }

  function boot() {
    var need = ['availableTimeBuckets', 'aggregateTimeBucket', 'timeDetailTable', 'bindTimePage', 'render', 'allPeriods'];
    if (need.some(function (n) { return typeof g[n] !== 'function'; })) return setTimeout(boot, 300);

    var oBuckets = g.availableTimeBuckets, oAgg = g.aggregateTimeBucket, oTable = g.timeDetailTable, oBind = g.bindTimePage, oRender = g.renderTime;

    /* 上方 KPI 下面加一條：所選期間的 ERP 製造費用與入庫數量 */
    if (typeof oRender === 'function') g.renderTime = function () {
      var out = oRender.apply(this, arguments);
      try {
        var grain = typeof TIME_GRAIN !== 'undefined' ? TIME_GRAIN : 'month';
        var k = document.querySelector('#appMain .kpi-grid');
        if (k && (grain === 'month' || grain === 'year') && typeof TIME_BUCKET !== 'undefined' && TIME_BUCKET) {
          var r = g.aggregateTimeBucket(TIME_BUCKET, grain), lab = TIME_BUCKET;
          try { lab = timeBucketLabel(TIME_BUCKET, grain); } catch (e) {}
          var d = document.createElement('div');
          d.className = 'accb-kpi';
          d.innerHTML = '<b>' + E(lab) + ' · VRT ERP</b><span>' + T('製造費用（20 科目）', 'Overhead (20 accts)') + '：<b class="mono">' + (r.erpOH == null ? T('ERP 無資料', 'no ERP data') : fmtM(r.erpOH)) + '</b></span><span>' +
            T('成品入庫數量', 'FG qty') + '：<b class="mono">' + (r.erpFgQty == null ? T('ERP 無資料', 'no ERP data') : fmtN(r.erpFgQty)) + '</b></span>' +
            (ERP.ok ? '' : '<span>' + T('這台裝置還沒有 VRT ERP 資料，先開一次 VRT ERP', 'Open VRT ERP once on this device') + '</span>');
          k.parentNode.insertBefore(d, k.nextSibling);
        }
      } catch (e) {}
      return out;
    };

    g.availableTimeBuckets = function (grain) {
      grain = grain || (typeof TIME_GRAIN !== 'undefined' ? TIME_GRAIN : 'month');
      var b = oBuckets.apply(this, arguments);
      if (!ERP.ok || (grain !== 'month' && grain !== 'year')) return b;
      var s = {}; b.forEach(function (x) { s[x] = 1; });
      ERP.months.forEach(function (m) { s[grain === 'year' ? m.slice(0, 4) : m] = 1; });
      return Object.keys(s).sort();
    };

    var WR = null;
    function wipRatio() {
      if (WR) return WR;
      var rs = [];
      try {
        g.allPeriods().forEach(function (m) {
          if (String(m).slice(0, 4) < SPLIT) return;
          var a = oAgg(m, 'month');
          if (a.wipAvailable && a.wipAmount > 0 && a.fgAvailable && a.fgValue > 0) rs.push(a.wipAmount / a.fgValue);
        });
      } catch (e) {}
      rs.sort(function (x, y) { return x - y; });
      WR = rs.length ? rs[Math.floor(rs.length / 2)] : 0;
      return WR;
    }

    g.aggregateTimeBucket = function (bucket, grain) {
      grain = grain || (typeof TIME_GRAIN !== 'undefined' ? TIME_GRAIN : 'month');
      var r = oAgg.apply(this, arguments);
      if (!ERP.ok || (grain !== 'month' && grain !== 'year')) return r;
      var ms = grain === 'month' ? [bucket] : ERP.months.filter(function (m) { return m.slice(0, 4) === bucket; });
      var oh = 0, ohN = 0, fq = 0, fN = 0;
      ms.forEach(function (m) { if (m in ERP.oh) { oh += ERP.oh[m]; ohN++; } if (m in ERP.fg) { fq += ERP.fg[m]; fN++; } });
      r.erpOH = ohN ? Math.round(oh * 100) / 100 : null; r.erpOHMonths = ohN;
      r.erpFgQty = fN ? fq : null;
      var dlv = 0, dlN = 0;
      (grain === 'month' ? [bucket] : Object.keys(ERP.dl).filter(function (m) { return m.slice(0, 4) === bucket; })).forEach(function (m) { if (m in ERP.dl) { dlv += ERP.dl[m]; dlN++; } });
      r.erpDL = dlN ? Math.round(dlv * 100) / 100 : null; r.erpDLMonths = dlN;
      /* Paul 12/17：2026 年以前沒有會計檔，入庫數量與製造費用改用 ERP 代替（逐月：該月 ACC 有就用 ACC，沒有才用 ERP）；2026 年起兩邊並列 */
      if (String(bucket).slice(0, 4) < SPLIT) {
        var mset = {}; ms.forEach(function (m) { mset[m] = 1; });
        if (grain === 'year') g.allPeriods().forEach(function (p) { if (p.slice(0, 4) === bucket) mset[p] = 1; });
        var cost = 0, cErp = 0, q = 0, qErp = 0, val = 0, vErp = 0, dlAdd = 0, lastM = '', lastA = null;
        Object.keys(mset).sort().forEach(function (m) {
          var a = grain === 'month' ? r : oAgg(m, 'month');
          if (a.expenseAvailable && a.totalCost) cost += a.totalCost;
          else if (m in ERP.oh) { cost += ERP.oh[m]; cErp++; if (m in ERP.dl) { cost += ERP.dl[m]; dlAdd++; } }
          if (a.fgAvailable) { q += a.fgQty || 0; val += a.fgValue || 0; }
          else {
            if (m in ERP.fg) { q += ERP.fg[m]; qErp++; }
            if (m in ERP.fv) { val += ERP.fv[m]; vErp++; }
          }
          if ((m in ERP.fv) || a.wipAvailable) { lastM = m; lastA = a; }
        });
        if (cErp) { r.totalCost = Math.round(cost * 100) / 100; r.costFromErp = cErp; r.costWithDL = dlAdd; }
        if (qErp) { r.fgQty = q; r.fgFromErp = qErp; }
        if (vErp) { r.fgValue = Math.round(val * 100) / 100; r.fvFromErp = vErp; }
        /* WIP 是期末快照：取期內最後一個月；ACC 沒有就用估算 */
        if (!(r.wipAvailable && r.wipAmount != null) && lastM && !(lastA && lastA.wipAvailable && lastA.wipAmount != null) && (lastM in ERP.fv)) {
          var k = wipRatio();
          if (k) { r.wipAmount = Math.round(ERP.fv[lastM] * k * 100) / 100; r.wipFromErp = 1; }
        }
        if (cErp || vErp) {
          var base = r.pv || r.fgValue;
          r.costRatio = base ? r.totalCost / base : 0; r.ratioFromErp = 1;
        }
      }
      return r;
    };

    g.timeDetailTable = function (rows) {
      var grain = typeof TIME_GRAIN !== 'undefined' ? TIME_GRAIN : 'month';
      if (grain !== 'month' && grain !== 'year') return oTable.apply(this, arguments);
      var f = getF(), years = {}, all = rows.slice();
      all.forEach(function (r) { years[String(r.bucket).slice(0, 4)] = 1; });
      var ys = Object.keys(years).sort().reverse();
      var shown = all.filter(function (r) {
        var y = String(r.bucket).slice(0, 4), m = grain === 'month' ? String(r.bucket).slice(5, 7) : '';
        if (f.y.length && f.y.indexOf(y) < 0) return false;
        if (grain === 'month' && f.m.length && f.m.indexOf(m) < 0) return false;
        return true;
      });
      var chip = function (kind, v, label, on) {
        return '<button type="button" class="accb-chip' + (on ? ' on' : '') + '" data-accb="' + kind + '" data-v="' + E(v) + '">' + E(label) + '</button>';
      };
      var bar = '<div class="accb-filter"><div class="accb-row"><b>' + T('年份', 'Year') + '</b>' +
        chip('yall', '', T('全部', 'All'), !f.y.length) + ys.map(function (y) { return chip('y', y, y, f.y.indexOf(y) >= 0); }).join('') + '</div>';
      if (grain === 'month') {
        var mm = []; for (var i = 1; i <= 12; i++) mm.push(String(i).padStart(2, '0'));
        bar += '<div class="accb-row"><b>' + T('月份', 'Month') + '</b>' + chip('mall', '', T('全部', 'All'), !f.m.length) +
          mm.map(function (m) { return chip('m', m, zh() ? Number(m) + '月' : m, f.m.indexOf(m) >= 0); }).join('') + '</div>';
      }
      bar += '<div class="accb-row accb-note">' + T('可多選；再按一次取消。點表格某一列可切換上方的分析期間。', 'Multi-select; tap again to clear. Tap a row to analyse that period.') + ' ' +
        (ERP.ok ? T('ERP 欄＝VRT ERP 自動匯入：製造費用為「費用資料維護」20 科目合計（不含車縫直接人工）；入庫數量不含樣品。', 'ERP columns come from VRT ERP: overhead = 20 expense accounts (excludes direct sewing labour); FG qty excludes samples.') + ' ' +
          T('2026 年以前沒有會計檔：入庫數量、製造總成本用 ERP 數字，標「ERP」；成品產值＝入庫數量 × ERP 發票單價、WIP＝產值 × 2026 年實際 WIP 比例，是模擬值，標「ERP 估」。2026 年起會計與 ERP 兩邊並列，可對照差異。', 'Before 2026 there are no ACC files: FG qty and total cost (= ERP overhead, 20 accts) use ERP, marked "ERP"; FG value = qty × ERP invoice price and WIP = value × 2026 WIP ratio are estimates, marked "ERP est.". From 2026 both are shown side by side.') + ' ' +
          (ERP.dlOk ? T('直接人工＝PSJHR 每月薪資試算（應發）× 直接人工比例（PSJHR 實際薪資依員工費用類別算，約 ' + Math.round(ERP.dlShare * 100) + '%），2020/01 起；2026 年以前的製造總成本＝ERP 20 科目＋直接人工，標「ERP＋人工」。', 'Direct labour = PSJHR monthly payroll estimate × direct share (~' + Math.round(ERP.dlShare * 100) + '%), from 2020/01; before 2026 total cost = ERP overhead + direct labour.')
            : T('這台裝置沒有 PSJHR 薪資資料，直接人工欄是空的：先在這台裝置開一次 PSJHR 薪資（月薪趨勢）再回來。', 'No PSJHR payroll on this device: open PSJHR payroll once, then come back.'))
          : T('這台裝置還讀不到 VRT ERP 資料：先開一次 VRT ERP 讓它下載資料，再回來這頁。', 'VRT ERP data is not on this device yet: open VRT ERP once, then come back.')) + '</div></div>';
      var tb = typeof TIME_BUCKET !== 'undefined' ? TIME_BUCKET : '';
      var lab = function (b) { try { return timeBucketLabel(b, grain); } catch (e) { return b; } };
      var erpTag = function (est) { return ' <small style="color:#2a7ab8" title="' + (est ? T('ERP 模擬估算值', 'Estimated from ERP') : T('沒有會計檔，用 ERP 代替', 'No ACC file; ERP used')) + '">' + (est ? T('ERP 估', 'ERP est.') : 'ERP') + '</small>'; };
      var body = shown.slice().reverse().map(function (r) {
        var fgOk = !!r.fgAvailable, exOk = !!r.expenseAvailable;
        return '<tr class="accb-tr' + (r.bucket === tb ? ' selected-row' : '') + '" data-accb-bucket="' + E(r.bucket) + '">' +
          '<td class="mono">' + E(lab(r.bucket)) + '</td>' +
          '<td class="num mono accb-erp">' + (r.erpOH == null ? none() : fmtM(r.erpOH) + (grain === 'year' && r.erpOHMonths < 12 ? ' <small>(' + r.erpOHMonths + T('個月', 'mo') + ')</small>' : '')) + '</td>' +
          '<td class="num mono accb-erp">' + (r.erpFgQty == null ? none() : fmtN(r.erpFgQty)) + '</td>' +
          '<td class="num mono accb-erp">' + (r.erpDL == null ? none() : fmtM(r.erpDL) + (grain === 'year' && r.erpDLMonths < 12 ? ' <small>(' + r.erpDLMonths + T('個月', 'mo') + ')</small>' : '')) + '</td>' +
          '<td class="num mono">' + (fgOk || r.fgFromErp ? fmtN(r.fgQty) + (r.fgFromErp ? erpTag() : '') : miss()) + '</td>' +
          '<td class="num mono">' + (fgOk || r.fvFromErp ? fmtM(r.fgValue || 0) + (r.fvFromErp ? erpTag(1) : '') : miss()) + '</td>' +
          '<td class="num mono">' + ((r.wipAvailable || r.wipFromErp) && r.wipAmount != null ? fmtM(r.wipAmount) + (r.wipFromErp ? erpTag(1) : '') : none()) + '</td>' +
          '<td class="num mono">' + ((exOk && r.totalCost) || r.costFromErp ? fmtM(r.totalCost) + (r.costFromErp ? (r.costWithDL ? ' <small style="color:#2a7ab8" title="' + T('ERP 製造費用＋PSJHR 直接人工（估）', 'ERP overhead + PSJHR direct labour (est.)') + '">' + T('ERP＋人工', 'ERP+labour') + '</small>' : erpTag()) : '') : miss()) + '</td>' +
          '<td class="num mono">' + (exOk && r.pv ? fmtM(r.pv) : none()) + '</td>' +
          '<td class="num mono">' + (!r.costRatio ? none() : (r.costRatio * 100).toFixed(1) + '%' + (r.ratioFromErp ? erpTag() : '')) + '</td></tr>';
      }).join('');
      var th = function (s, num) { return '<th' + (num ? ' class="num"' : '') + '>' + s + '</th>'; };
      var tr_ = typeof tr === 'function' ? tr : function (k) { return k; };
      return bar + '<div class="table-wrap time-table"><table class="data-table"><thead><tr>' +
        th(tr_('bucket')) + th(T('製造費用（ERP，20 科目）', 'Overhead (ERP, 20 accts)'), 1) + th(T('入庫數量（ERP）', 'FG qty (ERP)'), 1) + th(T('直接人工（PSJHR 估）', 'Direct labour (PSJHR est.)'), 1) +
        th(tr_('fgQty'), 1) + th(tr_('fgValue'), 1) + th(tr_('wipAmount'), 1) + th(tr_('factoryCost'), 1) + th(tr_('reportedPV'), 1) + th(tr_('costRatio'), 1) +
        '</tr></thead><tbody>' + (body || '<tr><td colspan="10" style="text-align:center;color:#8a98a6">' + T('篩選後沒有資料，請按「全部」', 'Nothing matches; tap All') + '</td></tr>') + '</tbody></table></div>';
    };

    g.bindTimePage = function () {
      var out = oBind.apply(this, arguments);
      var rer = function () { try { render(); } catch (e) {} };
      document.querySelectorAll('[data-accb]').forEach(function (b) {
        b.onclick = function () {
          var f = getF(), k = b.getAttribute('data-accb'), v = b.getAttribute('data-v');
          if (k === 'yall') f.y = []; else if (k === 'mall') f.m = [];
          else { var a = k === 'y' ? f.y : f.m, i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); }
          setF(f); rer();
        };
      });
      document.querySelectorAll('tr[data-accb-bucket]').forEach(function (r) {
        r.onclick = function () { try { TIME_BUCKET = r.getAttribute('data-accb-bucket'); } catch (e) {} rer(); try { scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} };
      });
      return out;
    };

    var css = document.createElement('style');
    css.textContent = '.accb-filter{margin:0 0 10px;display:flex;flex-direction:column;gap:6px}.accb-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.accb-row b{font-size:12px;color:#65788c;min-width:34px}' +
      '.accb-chip{border:1px solid #cdd9e4;background:#fff;color:#18344e;border-radius:999px;padding:6px 12px;font-size:13px;min-height:34px;line-height:1}.accb-chip.on{background:#1F4E79;border-color:#1F4E79;color:#fff}' +
      '.accb-note{font-size:11.5px;color:#65788c;line-height:1.5}.accb-tr{cursor:pointer}.accb-erp{background:rgba(210,168,50,.07)}' +
      '.accb-kpi{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin:-4px 0 14px;padding:10px 14px;border-radius:12px;background:#fff8e6;border:1px solid #efd99a;font-size:13px;color:#4a3b12}';
    document.head.appendChild(css);

    /* 剛開頁時 VRT ERP 可能還在讀同一個資料庫，第一次會讀不到：讀不到就間隔 1.5～24 秒重試 5 次，讀到後重畫 */
    var tries = 0;
    var attempt = function () {
      loadErp().then(function () {
        if (ERP.ok) { try { if (typeof PAGE !== 'undefined' && PAGE === 'time') render(); } catch (e) {} return; }
        if (tries < 5) setTimeout(attempt, 1500 * Math.pow(2, tries++));
      });
    };
    attempt();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !ERP.ok) { tries = 0; attempt(); } });
  }

  g.ACCErpBridge = { state: ERP, reload: loadErp };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
