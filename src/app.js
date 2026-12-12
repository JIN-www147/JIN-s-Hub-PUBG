/**
 * PUBG 迫击炮极简测距仪 — 纯离线免服务主程序 (支持 file:// 直接运行)
 *
 * 核心原则：
 * 1. 100% 离线运行：无任何网络请求、无需 Python/Node 后台服务、无屏幕捕获钩子（绝不卡 Alt+Tab）；
 * 2. 永久免校准：比例尺严格读取 data/maps.json (window.PUBG_MAPS_DATA)，
 *    在 0-8192 源图像素空间内硬性锁死「1 小格 = 100.0 m、1 大格 = 1000.0 m」，任意缩放倍数下零误差；
 * 3. 极简实战交互：左键第 1 下设起点 A，第 2 下设终点 B 出距离，拖拽 A/B 实时微调，点第 3 下或按右键/Esc 秒清重测。
 */
(function () {
  'use strict';

  var UNITS = 256;
  var BOUNDS = [[-UNITS, 0], [0, UNITS]];
  var NATIVE_ZOOM = 5;
  var SOURCE_PX = 8192;
  var MAX_OVER_ZOOM = 6.5;
  var MIN_MORTAR_RANGE_M = 121;
  var LS_MAP_KEY = 'pubg_mortar_offline_map_id';
  var LS_GRID_KEY = 'pubg_mortar_offline_grid_on';

  function safeGetStorage(key, fallback) {
    try {
      var val = window.localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch (_) {
      return fallback;
    }
  }

  function safeSetStorage(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (_) {
      // 忽略极端沙箱限制
    }
  }

  function toSourcePx(map, latlng) {
    var p = map.project(latlng, NATIVE_ZOOM);
    return { x: p.x, y: p.y };
  }

  function planarMeters(a, b, mapMeta) {
    var dx = b.x - a.x;
    var dy = b.y - a.y;
    return Math.hypot(dx, dy) * mapMeta.mPerPx;
  }

  function mortarSetting(L, betaDeg, M) {
    if (!Number.isFinite(L) || L <= 0) {
      return { setting: null, outOfRange: true, reason: '距离无效' };
    }
    var beta = Math.max(-30, Math.min(30, betaDeg));
    var t = Math.tan((beta * Math.PI) / 180);
    var disc = M * M - 2 * L * M * t - L * L;
    if (disc < 0) return { setting: null, outOfRange: true, reason: '超出射程' };
    var setting = (L + t * (M - Math.sqrt(disc))) / (t * t + 1);
    if (setting > M) return { setting: setting, outOfRange: true, reason: '超出 700 m' };
    if (setting < 0) return { setting: null, outOfRange: true, reason: '过近' };
    return { setting: setting, outOfRange: false };
  }

  var state = {
    mapsData: window.PUBG_MAPS_DATA || null,
    currentMap: null,
    gridVisible: safeGetStorage(LS_GRID_KEY, '1') !== '0',

    map: null,
    tileLayer: null,
    mainGridGroup: null,
    subGridGroup: null,
    measureGroup: null,

    ptA: null,
    ptB: null,
    markerA: null,
    markerB: null,
    lineAB: null,
    midLabelMarker: null,
  };

  var dom = {
    switcher: document.getElementById('map-switcher'),
    btnGrid: document.getElementById('btn-grid'),
    btnFit: document.getElementById('btn-fit'),
    btnClear: document.getElementById('btn-clear'),
    hudCoords: document.getElementById('hud-coords'),
    hudDistance: document.getElementById('hud-distance'),
    hudStatus: document.getElementById('hud-status'),
    gridUnitNote: document.getElementById('grid-unit-note'),
    scaleLine: document.getElementById('scale-bar-line'),
    scaleText: document.getElementById('scale-bar-text'),
  };

  function init() {
    if (!state.mapsData || !state.mapsData.maps || !state.mapsData.maps.length) {
      throw new Error('未找到本地地图标定数据 (data/maps-data.js)');
    }
    if (typeof window.L === 'undefined') {
      throw new Error('未找到本地离线地图引擎 (vendor/leaflet/leaflet.js)');
    }

    var savedId = safeGetStorage(LS_MAP_KEY, '');
    state.currentMap =
      state.mapsData.maps.find(function (m) { return m.id === savedId; }) ||
      state.mapsData.maps[0];

    initLeafletMap();
    renderMapButtons();
    switchMap(state.currentMap.id, true);
    bindControlsAndKeys();
  }

  function initLeafletMap() {
    var L = window.L;
    state.map = L.map('map', {
      crs: L.CRS.Simple,
      minZoom: 0,
      maxZoom: MAX_OVER_ZOOM,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      zoomControl: false,
      attributionControl: false,
      doubleClickZoom: false,
    });

    L.control.zoom({ position: 'bottomleft' }).addTo(state.map);

    state.subGridGroup = L.layerGroup();
    state.mainGridGroup = L.layerGroup();
    state.measureGroup = L.layerGroup().addTo(state.map);

    state.map.on('click', function (e) { handleMapLeftClick(e.latlng); });
    state.map.on('contextmenu', function () { clearMeasurement(); });
    state.map.on('zoom zoomend moveend', function () {
      syncSubGridVisibility();
      updateScaleBar();
    });

    dom.btnGrid.classList.toggle('active', state.gridVisible);
  }

  function renderMapButtons() {
    dom.switcher.innerHTML = '';
    state.mapsData.maps.forEach(function (m, idx) {
      var btn = document.createElement('button');
      btn.className = 'map-btn';
      btn.dataset.mapId = m.id;
      btn.title = '快捷键 ' + (idx + 1) + '：切换至 ' + m.nameZh + ' (' + m.cells[0] + '×' + m.cells[1] + ' km)';
      btn.innerHTML = (idx + 1) + '.' + m.nameZh + '<span class="map-size">' + m.cells[0] + '×' + m.cells[1] + '</span>';
      btn.addEventListener('click', function () { switchMap(m.id); });
      dom.switcher.appendChild(btn);
    });
  }

  function switchMap(mapId, isBoot) {
    var meta = state.mapsData.maps.find(function (m) { return m.id === mapId; });
    if (!meta) return;
    if (!isBoot && state.currentMap && state.currentMap.id === meta.id) return;

    state.currentMap = meta;
    safeSetStorage(LS_MAP_KEY, meta.id);

    document.querySelectorAll('.map-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.mapId === meta.id);
    });

    clearMeasurement();
    rebuildTilesAndGrids();
    state.map.fitBounds(BOUNDS);
    syncSubGridVisibility();
    updateScaleBar();
  }

  function rebuildTilesAndGrids() {
    var L = window.L;
    var meta = state.currentMap;

    if (state.tileLayer) {
      state.map.removeLayer(state.tileLayer);
    }

    // 本地相对路径加载瓦片（file:// 协议原生兼容 <img> 瓦片加载，无需查询参数避免个别本地文件系统兼容问题）
    state.tileLayer = L.tileLayer(
      'tiles/' + meta.id + '/{z}/{y}/{x}.webp',
      {
        tileSize: 256,
        noWrap: true,
        bounds: BOUNDS,
        minZoom: 0,
        maxZoom: MAX_OVER_ZOOM,
        minNativeZoom: 0,
        maxNativeZoom: NATIVE_ZOOM,
        tms: false,
        keepBuffer: 4,
        updateWhenIdle: false,
      }
    ).addTo(state.map);

    state.mainGridGroup.clearLayers();
    state.subGridGroup.clearLayers();

    var cols = meta.cells[0];
    var rows = meta.cells[1];

    // 硬性锁死：以左上角 (0, 0) 为原生世界坐标原点，1 小格 = 100.000m，1 大格 = 1000.000m
    // 网格线从 0 完整铺满至 UNITS (256)，四边零留白，与游戏内大地图网格完全对齐
    var exactPxPer100m = 100 / meta.mPerPx;
    var step100mCrs = (exactPxPer100m / SOURCE_PX) * UNITS;
    var step1kmCrs = step100mCrs * 10;

    var totalSubCols = Math.floor(UNITS / step100mCrs + 1e-6);
    var totalSubRows = Math.floor(UNITS / step100mCrs + 1e-6);
    var totalMainCols = Math.floor(UNITS / step1kmCrs + 1e-6);
    var totalMainRows = Math.floor(UNITS / step1kmCrs + 1e-6);

    var subStyle = {
      color: '#ffffff',
      weight: 0.75,
      opacity: 0.32,
      interactive: false,
    };

    // 100m 标准小格线：横纵全程贯通 [0 .. UNITS]，一直延伸至右/下最外边缘，不留任何空白边
    for (var i = 1; i <= totalSubCols; i++) {
      if (i % 10 === 0) continue;
      var sx = i * step100mCrs;
      L.polyline([[0, sx], [-UNITS, sx]], subStyle).addTo(state.subGridGroup);
    }

    for (var j = 1; j <= totalSubRows; j++) {
      if (j % 10 === 0) continue;
      var sy = -(j * step100mCrs);
      L.polyline([[sy, 0], [sy, UNITS]], subStyle).addTo(state.subGridGroup);
    }

    var mainStyle = {
      color: '#f5b82e',
      weight: 1.15,
      opacity: 0.58,
      interactive: false,
    };

    // 1km 主网格线：从左上角 (0, 0) 起步，并闭合右边界与下边界外框
    for (var ci = 0; ci <= totalMainCols; ci++) {
      var mx = ci * step1kmCrs;
      L.polyline([[0, mx], [-UNITS, mx]], mainStyle).addTo(state.mainGridGroup);

      if (ci < cols) {
        var colLetter = String.fromCharCode(65 + ci);
        L.marker([-1.8, mx + step1kmCrs * 0.5], {
          interactive: false,
          icon: L.divIcon({
            className: 'grid-axis-label',
            html: colLetter,
            iconSize: [18, 16],
            iconAnchor: [9, 4],
          }),
        }).addTo(state.mainGridGroup);
      }
    }

    for (var rj = 0; rj <= totalMainRows; rj++) {
      var my = -(rj * step1kmCrs);
      L.polyline([[my, 0], [my, UNITS]], mainStyle).addTo(state.mainGridGroup);

      if (rj < rows) {
        L.marker([my - step1kmCrs * 0.5, 2.2], {
          interactive: false,
          icon: L.divIcon({
            className: 'grid-axis-label',
            html: String(rj + 1),
            iconSize: [18, 16],
            iconAnchor: [2, 8],
          }),
        }).addTo(state.mainGridGroup);
      }
    }

    if (state.gridVisible) {
      state.mainGridGroup.addTo(state.map);
      syncSubGridVisibility();
    }
  }

  function syncSubGridVisibility() {
    if (!state.map || !state.currentMap) return;

    if (!state.gridVisible) {
      if (state.map.hasLayer(state.mainGridGroup)) state.map.removeLayer(state.mainGridGroup);
      if (state.map.hasLayer(state.subGridGroup)) state.map.removeLayer(state.subGridGroup);
      dom.gridUnitNote.textContent = '网格已隐藏 (按 G 开启)';
      dom.gridUnitNote.classList.remove('zoomed-100m');
      return;
    }

    if (!state.map.hasLayer(state.mainGridGroup)) {
      state.mainGridGroup.addTo(state.map);
    }

    var z = state.map.getZoom();
    var metersPerScreenPx = Math.pow(2, NATIVE_ZOOM - z) * state.currentMap.mPerPx;
    var screenPxPer100m = 100 / metersPerScreenPx;

    if (screenPxPer100m >= 10) {
      if (!state.map.hasLayer(state.subGridGroup)) {
        state.subGridGroup.addTo(state.map);
      }
      dom.gridUnitNote.textContent = '当前每一小格边长 = 100 m (约 ' + Math.round(screenPxPer100m) + ' px)';
      dom.gridUnitNote.classList.add('zoomed-100m');
    } else {
      if (state.map.hasLayer(state.subGridGroup)) {
        state.map.removeLayer(state.subGridGroup);
      }
      dom.gridUnitNote.textContent = '黄线大格 = 1 km · 滚轮放大显示 100 m 小格';
      dom.gridUnitNote.classList.remove('zoomed-100m');
    }
  }

  function formatCellCoord(srcPx) {
    var meta = state.currentMap;
    var cols = meta.cells[0];
    var rows = meta.cells[1];
    var exactPxPerKm = 1000 / meta.mPerPx;

    var col = Math.min(cols - 1, Math.max(0, Math.floor(srcPx.x / exactPxPerKm)));
    var row = Math.min(rows - 1, Math.max(0, Math.floor(srcPx.y / exactPxPerKm)));
    return String.fromCharCode(65 + col) + (row + 1);
  }

  function handleMapLeftClick(latlng) {
    var srcPx = toSourcePx(state.map, latlng);
    if (srcPx.x < 0 || srcPx.x > SOURCE_PX || srcPx.y < 0 || srcPx.y > SOURCE_PX) {
      return;
    }

    if (state.ptA && state.ptB) {
      clearMeasurement();
      return;
    }

    var L = window.L;
    if (!state.ptA) {
      state.ptA = { latlng: latlng, srcPx: srcPx, cell: formatCellCoord(srcPx) };
      state.markerA = L.marker(latlng, {
        draggable: true,
        icon: L.divIcon({
          className: 'pt-marker pt-a',
          html: 'A',
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        }),
      }).addTo(state.measureGroup);

      state.markerA.on('drag', function (ev) {
        var nextLatLng = clampLatLngToBounds(ev.target.getLatLng());
        state.ptA.latlng = nextLatLng;
        state.ptA.srcPx = toSourcePx(state.map, nextLatLng);
        state.ptA.cell = formatCellCoord(state.ptA.srcPx);
        refreshLineAndReadout();
      });

      refreshLineAndReadout();
      return;
    }

    state.ptB = { latlng: latlng, srcPx: srcPx, cell: formatCellCoord(srcPx) };
    state.markerB = L.marker(latlng, {
      draggable: true,
      icon: L.divIcon({
        className: 'pt-marker pt-b',
        html: 'B',
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      }),
    }).addTo(state.measureGroup);

    state.markerB.on('drag', function (ev) {
      var nextLatLng = clampLatLngToBounds(ev.target.getLatLng());
      state.ptB.latlng = nextLatLng;
      state.ptB.srcPx = toSourcePx(state.map, nextLatLng);
      state.ptB.cell = formatCellCoord(state.ptB.srcPx);
      refreshLineAndReadout();
    });

    refreshLineAndReadout();
  }

  function clampLatLngToBounds(latlng) {
    var lat = Math.max(-UNITS, Math.min(0, latlng.lat));
    var lng = Math.max(0, Math.min(UNITS, latlng.lng));
    return window.L.latLng(lat, lng);
  }

  function refreshLineAndReadout() {
    var L = window.L;

    if (!state.ptA) {
      dom.hudCoords.textContent = '待选点';
      dom.hudDistance.textContent = '---';
      dom.hudDistance.className = 'hud-distance empty';
      dom.hudStatus.textContent = '左键点 2 下测距 · 拖拽图标可微调 · 右键清空';
      dom.hudStatus.className = 'hud-status neutral';
      return;
    }

    if (!state.ptB) {
      dom.hudCoords.textContent = '起点 A (' + state.ptA.cell + ')';
      dom.hudDistance.textContent = '---';
      dom.hudDistance.className = 'hud-distance empty';
      dom.hudStatus.textContent = '已定起点 A → 请左键点击目标点 B';
      dom.hudStatus.className = 'hud-status neutral';
      return;
    }

    var distM = planarMeters(state.ptA.srcPx, state.ptB.srcPx, state.currentMap);
    var roundedM = Math.round(distM);
    var maxRange = state.mapsData.mortar.maxRangeM;
    var ballistics = mortarSetting(distM, 0, maxRange);
    var isOverRange = ballistics.outOfRange || distM > maxRange;
    var isTooClose = distM < MIN_MORTAR_RANGE_M;

    var latlngs = [state.ptA.latlng, state.ptB.latlng];
    var lineColor = isOverRange ? '#ff5252' : '#f5b82e';
    if (!state.lineAB) {
      state.lineAB = L.polyline(latlngs, {
        color: lineColor,
        weight: 2.8,
        dashArray: '8, 6',
        interactive: false,
      }).addTo(state.measureGroup);
    } else {
      state.lineAB.setLatLngs(latlngs);
      state.lineAB.setStyle({ color: lineColor });
    }

    var midLatLng = L.latLng(
      (state.ptA.latlng.lat + state.ptB.latlng.lat) / 2,
      (state.ptA.latlng.lng + state.ptB.latlng.lng) / 2
    );
    var pillHtml = isOverRange ? (roundedM + ' m · 超程') : (roundedM + ' m');
    var pillIcon = L.divIcon({
      className: '',
      html: '<div class="line-dist-pill' + (isOverRange ? ' oor' : '') + '">' + pillHtml + '</div>',
      iconSize: [0, 0],
    });

    if (!state.midLabelMarker) {
      state.midLabelMarker = L.marker(midLatLng, {
        interactive: false,
        icon: pillIcon,
      }).addTo(state.measureGroup);
    } else {
      state.midLabelMarker.setLatLng(midLatLng);
      state.midLabelMarker.setIcon(pillIcon);
    }

    dom.hudCoords.textContent = state.ptA.cell + ' → ' + state.ptB.cell;

    if (distM < 0.5) {
      dom.hudDistance.textContent = '0 m';
      dom.hudDistance.className = 'hud-distance empty';
      dom.hudStatus.textContent = '起终点重合，请拖动 B 点拉开距离';
      dom.hudStatus.className = 'hud-status neutral';
      return;
    }

    if (isOverRange) {
      dom.hudDistance.textContent = roundedM + ' m';
      dom.hudDistance.className = 'hud-distance danger';
      dom.hudStatus.textContent = '❌ 超出迫击炮最大射程 (上限 ' + maxRange + 'm · 精确 ' + distM.toFixed(1) + 'm)';
      dom.hudStatus.className = 'hud-status error';
    } else if (isTooClose) {
      dom.hudDistance.textContent = roundedM + ' m';
      dom.hudDistance.className = 'hud-distance';
      dom.hudStatus.textContent = '⚠️ 距离过近 (<' + MIN_MORTAR_RANGE_M + 'm 迫击炮盲区 · 精确 ' + distM.toFixed(1) + 'm)';
      dom.hudStatus.className = 'hud-status warn';
    } else {
      dom.hudDistance.textContent = roundedM + ' m';
      dom.hudDistance.className = 'hud-distance';
      dom.hudStatus.textContent = '✅ 迫击炮拧至 ' + roundedM + ' m (精确 ' + distM.toFixed(1) + ' m)';
      dom.hudStatus.className = 'hud-status ok';
    }
  }

  function clearMeasurement() {
    state.ptA = null;
    state.ptB = null;
    state.markerA = null;
    state.markerB = null;
    state.lineAB = null;
    state.midLabelMarker = null;
    if (state.measureGroup) {
      state.measureGroup.clearLayers();
    }
    refreshLineAndReadout();
  }

  function toggleGrid() {
    state.gridVisible = !state.gridVisible;
    safeSetStorage(LS_GRID_KEY, state.gridVisible ? '1' : '0');
    dom.btnGrid.classList.toggle('active', state.gridVisible);
    syncSubGridVisibility();
  }

  function updateScaleBar() {
    if (!state.map || !state.currentMap) return;
    var z = state.map.getZoom();
    var metersPerScreenPx = Math.pow(2, NATIVE_ZOOM - z) * state.currentMap.mPerPx;
    var steps = [50, 100, 200, 500, 1000, 2000];

    var chosenM = 100;
    var barPx = 100;
    for (var i = 0; i < steps.length; i++) {
      var m = steps[i];
      var px = m / metersPerScreenPx;
      chosenM = m;
      barPx = px;
      if (px >= 65 && px <= 180) break;
    }

    dom.scaleLine.style.width = Math.max(36, Math.min(220, Math.round(barPx))) + 'px';
    dom.scaleText.textContent = chosenM >= 1000 ? (chosenM / 1000 + ' km') : (chosenM + ' m');
  }

  function bindControlsAndKeys() {
    dom.btnGrid.addEventListener('click', function () { toggleGrid(); });
    dom.btnFit.addEventListener('click', function () {
      if (state.map) state.map.fitBounds(BOUNDS);
    });
    dom.btnClear.addEventListener('click', function () { clearMeasurement(); });

    window.addEventListener('keydown', function (e) {
      if (e.key >= '1' && e.key <= '9' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        var target = state.mapsData.maps[Number(e.key) - 1];
        if (target) switchMap(target.id);
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        toggleGrid();
        return;
      }
      if (e.key === 'Escape') {
        clearMeasurement();
      }
    });
  }

  try {
    init();
  } catch (err) {
    console.error(err);
    if (dom.hudStatus) {
      dom.hudStatus.textContent = '初始化失败：' + (err && err.message ? err.message : String(err));
      dom.hudStatus.className = 'hud-status error';
    }
  }
})();
