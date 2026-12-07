/* 全国高校目录：纯前端检索（数据 assets → data/institutions.json） */
(function () {
  'use strict';

  var PAGE = 60;
  var all = [];
  var view = [];
  var shown = 0;

  var $q = document.getElementById('q');
  var $prov = document.getElementById('prov');
  var $level = document.getElementById('level');
  var $reset = document.getElementById('reset');
  var $rows = document.getElementById('rows');
  var $count = document.getElementById('count');
  var $empty = document.getElementById('empty');
  var $more = document.getElementById('more');
  var $progress = document.getElementById('progress');

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function osm(school) {
    return 'https://www.openstreetmap.org/search?query=' +
      encodeURIComponent(school[0] + ' ' + school[2]);
  }

  function row(s) {
    var isZ = s[4] === '专科';
    return '<tr>' +
      '<td class="name">' + esc(s[0]) + '</td>' +
      '<td class="c-prov">' + esc(s[1]) + '</td>' +
      '<td class="c-city dim">' + esc(s[2]) + '</td>' +
      '<td class="c-auth dim">' + esc(s[3]) + '</td>' +
      '<td class="lv c-level"><span' + (isZ ? ' class="z"' : '') + '>' + esc(s[4]) + '</span></td>' +
      '<td class="map c-map"><a href="' + osm(s) + '" target="_blank" rel="noopener" title="在 OpenStreetMap 检索">地图</a></td>' +
      '</tr>';
  }

  function renderMore() {
    var end = Math.min(shown + PAGE, view.length);
    if (end <= shown) return;
    var buf = '';
    for (var i = shown; i < end; i++) buf += row(view[i]);
    $rows.insertAdjacentHTML('beforeend', buf);
    shown = end;
    $progress.textContent = '已显示 ' + shown + ' / ' + view.length;
    $more.disabled = shown >= view.length;
    $more.textContent = shown >= view.length ? '已全部显示' : '显示更多';
  }

  function apply(scrollTop) {
    var q = $q.value.trim().toLowerCase();
    var p = $prov.value;
    var l = $level.value;
    view = all.filter(function (s) {
      if (p && s[1] !== p) return false;
      if (l && s[4] !== l) return false;
      if (!q) return true;
      return (s[0] + s[1] + s[2] + s[3]).toLowerCase().indexOf(q) !== -1;
    });
    $rows.innerHTML = '';
    shown = 0;
    $empty.hidden = view.length !== 0;
    $count.innerHTML = '共 <b>' + view.length + '</b> 所' + (view.length === all.length ? '' : ' / ' + all.length);
    if (!view.length) { $progress.textContent = ''; $more.disabled = true; $more.textContent = '显示更多'; return; }
    renderMore();
    if (scrollTop) document.getElementById('browse').scrollIntoView({ block: 'start' });
  }

  function bars() {
    var cnt = {}, ben = {};
    all.forEach(function (s) {
      cnt[s[1]] = (cnt[s[1]] || 0) + 1;
      if (s[4] === '本科') ben[s[1]] = (ben[s[1]] || 0) + 1;
    });
    var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 10);
    var max = cnt[top[0]];
    document.getElementById('bars').innerHTML = top.map(function (p) {
      var pct = Math.round(ben[p] / cnt[p] * 100);
      return '<li><span class="bn">' + esc(p) + '</span>' +
        '<span class="bt"><i style="width:' + (cnt[p] / max * 100).toFixed(1) + '%"></i></span>' +
        '<span class="bv">' + cnt[p] + '<small>本科 ' + pct + '%</small></span></li>';
    }).join('');
  }

  var timer;
  $q.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { apply(false); }, 120);
  });
  $prov.addEventListener('change', function () { apply(false); });
  $level.addEventListener('change', function () { apply(false); });
  $reset.addEventListener('click', function () {
    $q.value = ''; $prov.value = ''; $level.value = ''; apply(false); $q.focus();
  });
  $more.addEventListener('click', renderMore);

  fetch('data/institutions.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      all = data;
      var provs = {};
      all.forEach(function (s) { provs[s[1]] = (provs[s[1]] || 0) + 1; });
      Object.keys(provs).sort(function (a, b) { return provs[b] - provs[a]; })
        .forEach(function (p) {
          var o = document.createElement('option');
          o.value = p; o.textContent = p + '（' + provs[p] + '）';
          $prov.appendChild(o);
        });
      bars();
      apply(false);
    })
    .catch(function () {
      $empty.hidden = false;
      $empty.textContent = '数据加载失败，请刷新重试。';
    });
})();
