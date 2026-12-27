/* ==========================================================================
   EVLOOM Platform Dashboard — Interactive Application Engine
   Features:
   - 4 switchable roles (Driver, Individual Host, Business Partner, Operator)
   - localStorage persistence with one-click reset
   - Chart.js interactive visualizations
   - Leaflet.js + OpenStreetMap maps (40 Silchar hosts & 37 NE India stations)
   - Haversine distance sorting & manual origin selection
   - Working Points Redemption, Booking Accept/Reject, Station Status Editor
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'evloom_platform_demo_v1';
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     State Persistence
     ------------------------------------------------------------------------ */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.driver && parsed.operator && Array.isArray(parsed.operator.stations)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not read saved EVLOOM demo state:', e);
    }
    return window.EVLOOM_DATA.createInitialState();
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not persist EVLOOM demo state:', e);
    }
  }

  // Runtime UI-only state
  let activeCharts = [];
  let activeMap = null;
  let driverChartMetric = 'distance';
  let hostEarningsPeriod = 'daily';
  let businessRevPeriod = 'daily';
  let businessSort = { key: 'grossRevenue', dir: 'desc' };
  let hostOriginMode = 'donbosco'; // donbosco | demoCurrent | manual | searched
  let manualOrigin = { ...window.EVLOOM_DATA.REFERENCE_POINTS.donbosco };
  let activeSearchArea = {
    name: 'Don Bosco School, Silchar',
    area: 'Ramnagar, Silchar, Assam',
    lat: window.EVLOOM_DATA.REFERENCE_POINTS.donbosco.lat,
    lng: window.EVLOOM_DATA.REFERENCE_POINTS.donbosco.lng,
    tier: 'urban',
    totalInRadius: 40,
    isDefaultSilchar: true,
    hosts: null // null uses state.nearbyHosts (exact 40 Silchar hosts)
  };
  let hostFilter = 'nearest';
  let hostSearch = '';
  let areaQueryInput = '';
  let isSearchingArea = false;
  let selectedHostId = null;
  let hostMarkers = {};
  let operatorFilter = { state: 'all', status: 'all', model: 'all', search: '' };
  let operatorMarkers = {};
  let driverHistFilter = { search: '', status: 'all', month: 'all' };

  /* ------------------------------------------------------------------------
     Utilities & Icons
     ------------------------------------------------------------------------ */
  const ICONS = {
    overview: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/></svg>',
    building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 20v-4h8v4"/><path d="M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h.01"/><path d="M2 10h20"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    server: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
  };

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function inr(n) {
    return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  }

  function num(n) {
    return Number(n || 0).toLocaleString('en-IN');
  }

  // Haversine geospatial distance in km
  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('#dashToast');
    $('#dashToastText').textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }

  function openModal(title, subtitle, bodyHtml, wide = false) {
    $('#dashModalTitle').textContent = title;
    $('#dashModalSub').textContent = subtitle || '';
    $('#dashModalBody').innerHTML = bodyHtml;
    $('#dashModalBox').classList.toggle('modal-box--wide', wide);
    $('#dashModal').classList.add('open');
    document.body.classList.add('no-scroll');
  }

  function closeModal() {
    $('#dashModal').classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  function cleanupView() {
    activeCharts.forEach((c) => {
      try { c.destroy(); } catch (_) {}
    });
    activeCharts = [];
    if (activeMap) {
      try { activeMap.remove(); } catch (_) {}
      activeMap = null;
    }
    hostMarkers = {};
    operatorMarkers = {};
  }

  function destroyPopovers() {
    $$('.popover.open').forEach((p) => p.classList.remove('open'));
    ['pointsBtn', 'notifBtn', 'helpBtn', 'profileBtn'].forEach((id) => {
      const el = $('#' + id);
      if (el) el.setAttribute('aria-expanded', 'false');
    });
  }

  function getActiveOrigin() {
    if (hostOriginMode === 'searched') return activeSearchArea;
    if (hostOriginMode === 'demoCurrent') return window.EVLOOM_DATA.REFERENCE_POINTS.demoCurrent;
    if (hostOriginMode === 'manual') return manualOrigin;
    return window.EVLOOM_DATA.REFERENCE_POINTS.donbosco;
  }

  function getActiveHostPool() {
    if (hostOriginMode === 'searched' && activeSearchArea.hosts) return activeSearchArea.hosts;
    return state.nearbyHosts;
  }

  function getActiveDensityMeta() {
    if (hostOriginMode === 'searched' && activeSearchArea.tierMeta) {
      return { total: activeSearchArea.totalInRadius, tierMeta: activeSearchArea.tierMeta, tier: activeSearchArea.tier };
    }
    return {
      total: state.nearbyHosts.length,
      tier: 'urban',
      tierMeta: window.EVLOOM_DATA.DENSITY_TIERS.urban
    };
  }

  function classifyOsmPlace(item) {
    const label = String(item.display_name || '').toLowerCase();
    const t = String(item.type || item.addresstype || '').toLowerCase();
    if (/guwahati|dispur|beltola|khanapara|paltan bazar|kolkata|delhi|mumbai|bengaluru|bangalore|hyderabad|chennai/.test(label)) return 'metro';
    if (/shillong|agartala|imphal|aizawl|dimapur|dibrugarh|jorhat|itanagar|siliguri|city/.test(label) || t === 'city') return 'city';
    if (/village|hamlet|rural|forest|park|hill|kaziranga|sohra|cherrapunji|haflong|badarpur|kalain|tezu|pasighat|kolasib/.test(label) || t === 'village' || t === 'hamlet') return 'rural';
    return 'urban';
  }

  async function searchNortheastLocation(rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q) return;
    areaQueryInput = q;
    const ql = q.toLowerCase();

    // 1. Instant local preset match
    const presets = window.EVLOOM_DATA.AREA_PRESETS || [];
    const hit = presets.find(
      (p) =>
        p.name.toLowerCase() === ql ||
        p.keys.some((k) => k === ql || ql.includes(k) || k.includes(ql))
    );

    if (hit) {
      applySearchedArea(hit, hit.tier, hit.fixedCount);
      return;
    }

    // 2. Live free OpenStreetMap Nominatim lookup (no API key required)
    isSearchingArea = true;
    const btn = $('#areaSearchBtn');
    if (btn) { btn.textContent = 'Searching...'; btn.disabled = true; }
    try {
      const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(q + ', India')}`, {
        headers: { 'Accept': 'application/json' }
      });
      if (!resp.ok) throw new Error('Geocoding unavailable');
      const data = await resp.json();
      if (Array.isArray(data) && data.length > 0) {
        const item = data[0];
        const tier = classifyOsmPlace(item);
        const parts = String(item.display_name || q).split(',').map((s) => s.trim());
        const center = {
          name: parts[0] || q,
          area: parts.slice(0, 3).join(', '),
          lat: Number(item.lat),
          lng: Number(item.lon)
        };
        applySearchedArea(center, tier, null);
      } else {
        toast(`Could not find "${q}". Try Beltola Guwahati, Tarapur, Shillong, Haflong, or Agartala.`);
      }
    } catch (_) {
      toast('Live map search offline — try presets like Tarapur, Beltola Guwahati, Shillong or Haflong.');
    } finally {
      isSearchingArea = false;
      if (btn) { btn.textContent = 'Search Area'; btn.disabled = false; }
    }
  }

  function applySearchedArea(center, tier, fixedCount) {
    if (fixedCount === 40 && center.name.toLowerCase().includes('don bosco')) {
      hostOriginMode = 'donbosco';
      activeSearchArea = {
        name: center.name,
        area: center.area,
        lat: center.lat,
        lng: center.lng,
        tier: 'urban',
        tierMeta: window.EVLOOM_DATA.DENSITY_TIERS.urban,
        totalInRadius: 40,
        isDefaultSilchar: true,
        hosts: null
      };
    } else {
      const generated = window.EVLOOM_DATA.generateHostsForLocation(center, tier, fixedCount);
      hostOriginMode = 'searched';
      activeSearchArea = {
        name: center.name,
        area: center.area,
        lat: center.lat,
        lng: center.lng,
        tier: generated.tier,
        tierMeta: generated.tierMeta,
        totalInRadius: generated.totalInRadius,
        isDefaultSilchar: false,
        hosts: generated.hosts
      };
    }
    hostSearch = '';
    selectedHostId = null;
    syncChrome();
    renderFindCharging($('#mainView'));
    toast(`${center.name}: ${activeSearchArea.totalInRadius} simulated EV hosts/users in 5 km (${activeSearchArea.tierMeta.label}).`);
  }

  /* ------------------------------------------------------------------------
     Role & Navigation Definitions
     ------------------------------------------------------------------------ */
  const ROLE_META = {
    driver: {
      label: 'Driver',
      short: 'SP',
      name: 'Sudipto Paul',
      context: 'Driver Experience · Silchar, Assam',
      nav: [
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'find', label: 'Find Charging', icon: 'map', badge: '40' },
        { id: 'activity', label: 'My Activity', icon: 'activity' },
        { id: 'points', label: 'EVLOOM Points', icon: 'star' },
        { id: 'membership', label: 'Membership', icon: 'card' },
        { id: 'bookings', label: 'My Bookings', icon: 'calendar' },
        { id: 'notifications', label: 'Notifications', icon: 'bell' },
        { id: 'settings', label: 'Settings', icon: 'settings' }
      ]
    },
    host: {
      label: 'Individual Host',
      short: 'IH',
      name: 'Sudipto Paul',
      context: 'HomeHost Partner · 10% Commission Model',
      nav: [
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'location', label: 'My Location', icon: 'home' },
        { id: 'requests', label: 'Booking Requests', icon: 'calendar' },
        { id: 'earnings', label: 'Earnings & Payouts', icon: 'wallet' },
        { id: 'host-points', label: 'Host Points', icon: 'star' },
        { id: 'notifications', label: 'Notifications', icon: 'bell' },
        { id: 'settings', label: 'Settings', icon: 'settings' }
      ]
    },
    business: {
      label: 'Business Partner',
      short: 'BP',
      name: 'Barak Hospitality',
      context: 'PartnerPoint Commercial · 6% Commission',
      nav: [
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'locations', label: 'Locations', icon: 'building', badge: '5' },
        { id: 'analytics', label: 'Revenue Analytics', icon: 'chart' },
        { id: 'reports', label: 'Bookings & Report', icon: 'calendar' },
        { id: 'notifications', label: 'Notifications', icon: 'bell' },
        { id: 'settings', label: 'Settings', icon: 'settings' }
      ]
    },
    operator: {
      label: 'Station Operator',
      short: 'OP',
      name: 'EVLOOM Ops',
      context: 'Regional Network · 37 Active Stations (NE India)',
      nav: [
        { id: 'overview', label: 'Network Overview', icon: 'overview' },
        { id: 'ne-map', label: 'NE India Map', icon: 'map', badge: '37' },
        { id: 'directory', label: 'Station Directory', icon: 'server' },
        { id: 'accounting', label: 'Revenue & Accounting', icon: 'wallet' },
        { id: 'notifications', label: 'Notifications', icon: 'bell' },
        { id: 'settings', label: 'Settings', icon: 'settings' }
      ]
    }
  };

  function syncChrome() {
    const meta = ROLE_META[state.activeRole] || ROLE_META.driver;
    $('#sidebarRoleLabel').textContent = meta.label;
    $('#sbUserName').textContent = meta.name;
    $('#sbUserRole').textContent = meta.label;
    $('#sbAvatar').textContent = meta.short;
    $('#topAvatar').textContent = meta.short;
    $('#topbarContext').textContent = meta.context;
    $('#roleSelect').value = state.activeRole;

    // Header points indicator reflects Driver (or Host when in Host role)
    const pts = state.activeRole === 'host' ? state.host.pointsBalance : state.driver.points.available;
    $('#headerPointsVal').textContent = num(pts);
    $('#popoverPointsVal').textContent = `${num(pts)} pts`;

    // Profile dropdown active state
    $$('[data-switch-role]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-switch-role') === state.activeRole);
    });

    // Build sidebar nav
    const pendingHostReqs = state.host.bookings.filter((b) => b.status === 'Pending').length;
    $('#sidebarNav').innerHTML = meta.nav
      .map((item) => {
        let badge = item.badge || '';
        if (state.activeRole === 'driver' && item.id === 'find') badge = String(getActiveDensityMeta().total);
        if (state.activeRole === 'business' && item.id === 'locations') badge = String(state.business.locations.length);
        if (state.activeRole === 'host' && item.id === 'requests' && pendingHostReqs > 0) badge = String(pendingHostReqs);
        if (state.activeRole === 'operator' && (item.id === 'ne-map' || item.id === 'directory')) badge = String(state.operator.stations.length);
        if (item.id === 'notifications') {
          const unread = state.notifications.filter((n) => n.unread).length;
          if (unread > 0) badge = String(unread);
        }
        return `
          <button type="button" class="sb-link ${state.activePage === item.id ? 'active' : ''}" data-page="${item.id}">
            ${ICONS[item.icon] || ICONS.overview}
            <span>${item.label}</span>
            ${badge ? `<span class="sb-badge">${badge}</span>` : ''}
          </button>`;
      })
      .join('');

    $$('[data-page]', $('#sidebarNav')).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activePage = btn.getAttribute('data-page');
        saveState();
        closeSidebarMobile();
        render();
      });
    });

    const activeNav = meta.nav.find((n) => n.id === state.activePage) || meta.nav[0];
    $('#topbarTitle').textContent = activeNav.label;

    // Notifications popover
    const unreadCount = state.notifications.filter((n) => n.unread).length;
    $('#notifDot').style.display = unreadCount > 0 ? 'block' : 'none';
    $('#notifPopoverList').innerHTML = state.notifications
      .map(
        (n) => `
        <div class="popover-item" style="${n.unread ? 'border-left:3px solid #B9F227;' : ''}">
          <strong>${esc(n.title)}</strong>
          <div>${esc(n.body)}</div>
          <small>${esc(n.time)} · ${esc(n.role.toUpperCase())}</small>
        </div>`
      )
      .join('');
  }

  function switchRole(role) {
    if (!ROLE_META[role]) return;
    state.activeRole = role;
    state.activePage = 'overview';
    saveState();
    destroyPopovers();
    render();
    toast(`Switched to ${ROLE_META[role].label} Dashboard`);
  }

  /* ------------------------------------------------------------------------
     Shared Verification Badge Helpers
     ------------------------------------------------------------------------ */
  function renderVerifyTags(checks) {
    const items = [
      ['identity', 'Identity Verified'],
      ['document', 'Document Verified'],
      ['equipment', 'Equipment Verified'],
      ['location', 'Location Verified']
    ];
    return items
      .map(([k, label]) =>
        checks && checks[k]
          ? `<span class="v-tag">✓ ${label}</span>`
          : `<span class="v-tag v-tag--pending">${label.replace('Verified', 'Pending')}</span>`
      )
      .join('');
  }

  function renderTrustExplainer() {
    return `
      <div class="trust-strip">
        <div class="trust-item"><strong>Identity Verified</strong>Demo ID check completed for the host account.</div>
        <div class="trust-item"><strong>Document Verified</strong>Supporting address/ownership proof logged (mock).</div>
        <div class="trust-item"><strong>Equipment Verified</strong>Connector standard &amp; wattage reviewed (demo).</div>
        <div class="trust-item"><strong>Location Verified</strong>Map pin &amp; access window confirmed (simulated).</div>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Chart Helper (safe fallback if Chart.js CDN is unreachable offline)
     ------------------------------------------------------------------------ */
  function makeChart(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof window.Chart === 'undefined') {
      if (canvas) {
        canvas.parentElement.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#64748B;font-size:0.84rem;background:#F8FAFC;border-radius:10px;border:1px dashed #CBD5E1;padding:16px;text-align:center;">Chart library unavailable offline — connect to internet to render interactive Chart.js visuals.</div>`;
      }
      return null;
    }
    const ch = new window.Chart(canvas, config);
    activeCharts.push(ch);
    return ch;
  }

  /* ------------------------------------------------------------------------
     DRIVER VIEWS
     ------------------------------------------------------------------------ */
  function renderDriverOverview(view) {
    const d = state.driver;
    const pts = d.points;
    const rewardsAvailable = Math.floor(pts.available / 1000);
    const nextGoal = pts.available % 1000;
    const progressPct = Math.min(100, Math.round((nextGoal / 1000) * 100));

    view.innerHTML = `
      <section class="welcome-grid">
        <div class="welcome-card">
          <div>
            <span class="welcome-eyebrow">Driver Control Centre · Demo</span>
            <h2 class="welcome-title" style="margin-top:12px;">Good morning, Sudipto.</h2>
            <p class="welcome-sub" style="margin-top:6px;">Your EV journey is looking good. Here's your charging activity and network overview.</p>
          </div>
          <div class="welcome-actions">
            <button type="button" class="btn btn--lime" id="goFindBtn">${ICONS.map} Find Charging Near Silchar</button>
            <button type="button" class="btn btn--outline" id="goPointsBtn">${ICONS.star} Redeem Points (${num(pts.available)})</button>
          </div>
        </div>

        <div class="vehicle-card">
          <div class="vc-top">
            <div>
              <div class="vc-model">${esc(d.vehicle.model)}</div>
              <div class="vc-meta">${esc(d.vehicle.profile)} · ${esc(d.vehicle.connector)}</div>
            </div>
            <span class="status-pill status-pill--lime">${esc(d.vehicle.status)}</span>
          </div>
          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:6px;">
              <span style="color:#94A3B8;">Current Battery</span>
              <strong style="color:#FFFFFF; font-family:var(--font-display);">${d.vehicle.batteryPct}%</strong>
            </div>
            <div class="vc-battery-row">
              <div class="vc-bat-shell"><div class="vc-bat-fill" style="width:${d.vehicle.batteryPct}%;"></div></div>
              <button type="button" class="btn btn--outline-dark btn--sm" id="editVehicleBtn">Edit Vehicle</button>
            </div>
          </div>
          <div class="vc-stats">
            <div class="vc-stat"><b>${d.vehicle.rangeKm} km</b><span>Est. remaining</span></div>
            <div class="vc-stat"><b>${d.vehicle.batteryPct}%</b><span>Charge level</span></div>
            <div class="vc-stat"><b>Active</b><span>Profile status</span></div>
          </div>
        </div>
      </section>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Distance Travelled</span><span class="kpi-icon">${ICONS.activity}</span></div>
          <div class="kpi-value">${num(d.distanceThisMonth)} km</div>
          <div class="kpi-foot"><span>This month</span><span class="trend-up">+28.8% vs Nov</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Charging Sessions</span><span class="kpi-icon">${ICONS.bolt}</span></div>
          <div class="kpi-value">${d.sessionsThisMonth}</div>
          <div class="kpi-foot"><span>This month</span><span class="trend-up">+4 sessions</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Money Saved</span><span class="kpi-icon">${ICONS.wallet}</span></div>
          <div class="kpi-value">${inr(d.moneySaved)}</div>
          <div class="kpi-foot"><span>Estimated vs petrol</span><span class="trend-up">Demo calc</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">EVLOOM Points</span><span class="kpi-icon kpi-icon--lime">${ICONS.star}</span></div>
          <div class="kpi-value">${num(pts.available)} pts</div>
          <div class="kpi-foot"><span>Available balance</span><span class="trend-up">${rewardsAvailable} reward ready</span></div>
        </div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">Monthly Activity</h3>
              <p class="card-sub">Simulated July – December 2026 trend (current month highlighted)</p>
            </div>
            <div class="seg-group" id="driverChartToggle">
              <button type="button" class="seg-btn ${driverChartMetric === 'distance' ? 'active' : ''}" data-dm="distance">Distance</button>
              <button type="button" class="seg-btn ${driverChartMetric === 'sessions' ? 'active' : ''}" data-dm="sessions">Sessions</button>
              <button type="button" class="seg-btn ${driverChartMetric === 'expenditure' ? 'active' : ''}" data-dm="expenditure">Spend (₹)</button>
            </div>
          </div>
          <div class="chart-box"><canvas id="driverActivityChart"></canvas></div>
        </div>

        <div class="card reward-card">
          <div class="card-head">
            <div>
              <h3 class="card-title">EVLOOM Points &amp; Rewards</h3>
              <p class="card-sub">1,000 points = 1 eligible free charging reward</p>
            </div>
            <span class="status-pill status-pill--lime">${rewardsAvailable} Available</span>
          </div>
          <div class="reward-balance">
            <strong>${num(pts.available)}</strong>
            <span>EVLOOM Points</span>
          </div>
          <p style="font-size:0.81rem; color:#CBD5E1; line-height:1.5;">
            Approximately 1,000 points can be earned after ~15 qualifying charging sessions, depending on reward rules.
            ${rewardsAvailable > 0 ? `After redeeming 1 reward, you will have <strong>${num(pts.available - 1000)} points</strong> remaining.` : `Earn <strong>${num(1000 - pts.available)} more points</strong> to unlock your next reward.`}
          </p>
          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.74rem; color:#94A3B8; margin-bottom:6px;">
              <span>Progress towards next reward</span>
              <span style="color:var(--lime); font-weight:700;">${progressPct}% (${nextGoal} / 1,000)</span>
            </div>
            <div class="reward-progress-bar"><div style="width:${progressPct}%;"></div></div>
          </div>
          <div class="reward-stats">
            <div><b>${num(pts.available)}</b><small>Available</small></div>
            <div><b>${num(pts.lifetimeEarned)}</b><small>Lifetime Earned</small></div>
            <div><b>${num(pts.redeemed)}</b><small>Redeemed</small></div>
          </div>
          <button type="button" class="btn btn--lime" id="redeemRewardBtn" ${rewardsAvailable < 1 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
            Redeem Reward (1,000 pts)
          </button>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h3 class="card-title">Recent Charging Activity</h3>
            <p class="card-sub">Search, filter by date or status, and inspect session details</p>
          </div>
          <div class="table-controls">
            <input type="search" class="ctrl-input" id="histSearch" placeholder="Search location..." value="${esc(driverHistFilter.search)}" />
            <select class="ctrl-select" id="histMonth">
              <option value="all" ${driverHistFilter.month === 'all' ? 'selected' : ''}>All Dates</option>
              <option value="2026-12" ${driverHistFilter.month === '2026-12' ? 'selected' : ''}>December 2026</option>
              <option value="2026-11" ${driverHistFilter.month === '2026-11' ? 'selected' : ''}>November 2026</option>
            </select>
            <select class="ctrl-select" id="histStatus">
              <option value="all" ${driverHistFilter.status === 'all' ? 'selected' : ''}>All Status</option>
              <option value="Completed" ${driverHistFilter.status === 'Completed' ? 'selected' : ''}>Completed</option>
              <option value="Cancelled" ${driverHistFilter.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
          </div>
        </div>
        <div id="driverHistoryMount"></div>
      </section>
    `;

    $('#goFindBtn')?.addEventListener('click', () => { state.activePage = 'find'; saveState(); render(); });
    $('#goPointsBtn')?.addEventListener('click', () => { state.activePage = 'points'; saveState(); render(); });
    $('#editVehicleBtn')?.addEventListener('click', openVehicleModal);
    $('#redeemRewardBtn')?.addEventListener('click', openRedeemModal);

    $$('[data-dm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        driverChartMetric = btn.getAttribute('data-dm');
        $$('[data-dm]').forEach((b) => b.classList.toggle('active', b === btn));
        renderDriverChart();
      });
    });

    const refreshHist = () => {
      driverHistFilter.search = $('#histSearch').value.trim().toLowerCase();
      driverHistFilter.month = $('#histMonth').value;
      driverHistFilter.status = $('#histStatus').value;
      renderDriverHistoryTable($('#driverHistoryMount'));
    };
    $('#histSearch')?.addEventListener('input', refreshHist);
    $('#histMonth')?.addEventListener('change', refreshHist);
    $('#histStatus')?.addEventListener('change', refreshHist);

    renderDriverChart();
    renderDriverHistoryTable($('#driverHistoryMount'));
  }

  function renderDriverChart() {
    activeCharts.forEach((c) => c.destroy());
    activeCharts = [];
    const s = state.driver.monthlySeries;
    const mapCfg = {
      distance: { label: 'Distance Travelled (km)', data: s.distance, unit: 'km' },
      sessions: { label: 'Charging Sessions', data: s.sessions, unit: 'sessions' },
      expenditure: { label: 'Charging Expenditure (₹)', data: s.expenditure, unit: '₹' }
    };
    const cfg = mapCfg[driverChartMetric];
    const bgColors = cfg.data.map((_, i) => (i === cfg.data.length - 1 ? '#B9F227' : '#101B2D'));
    const hoverColors = cfg.data.map((_, i) => (i === cfg.data.length - 1 ? '#C8F84A' : '#1E2F4A'));

    makeChart('driverActivityChart', {
      type: 'bar',
      data: {
        labels: s.labels,
        datasets: [
          {
            label: cfg.label,
            data: cfg.data,
            backgroundColor: bgColors,
            hoverBackgroundColor: hoverColors,
            borderRadius: 8,
            maxBarThickness: 48
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0B1220',
            titleColor: '#B9F227',
            bodyColor: '#FFFFFF',
            padding: 12,
            callbacks: {
              label: (ctx) =>
                driverChartMetric === 'expenditure'
                  ? ` ₹${ctx.parsed.y.toLocaleString('en-IN')}`
                  : ` ${ctx.parsed.y.toLocaleString('en-IN')} ${cfg.unit}`
            }
          }
        },
        scales: {
          y: { beginAtZero: true, grid: { color: '#EEF2F6' }, ticks: { color: '#64748B', font: { size: 11 } } },
          x: { grid: { display: false }, ticks: { color: '#475569', font: { weight: '600', size: 12 } } }
        }
      }
    });
  }

  function renderDriverHistoryTable(mount) {
    if (!mount) return;
    const rows = state.driver.chargingHistory.filter((r) => {
      if (driverHistFilter.status !== 'all' && r.status !== driverHistFilter.status) return false;
      if (driverHistFilter.month !== 'all' && !r.date.startsWith(driverHistFilter.month)) return false;
      if (driverHistFilter.search && !r.location.toLowerCase().includes(driverHistFilter.search)) return false;
      return true;
    });

    if (!rows.length) {
      mount.innerHTML = `<div style="padding:26px; text-align:center; color:var(--slate); background:var(--cloud); border-radius:10px;">No charging sessions match the current filters.</div>`;
      return;
    }

    mount.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Charging Location</th>
              <th>Date</th>
              <th>Energy</th>
              <th>Amount Paid</th>
              <th>Points Earned</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
              <tr>
                <td><strong>${esc(r.location)}</strong><div style="font-size:0.74rem; color:var(--slate);">${esc(r.id)} · ${esc(r.connector)}</div></td>
                <td>${esc(r.date)}</td>
                <td>${r.kwh ? r.kwh.toFixed(1) + ' kWh' : '—'}</td>
                <td><strong>${r.amount ? inr(r.amount) : '₹0'}</strong></td>
                <td style="color:#3F6212; font-weight:700;">${r.points ? '+' + r.points + ' pts' : '0 pts'}</td>
                <td><span class="status-pill ${r.status === 'Completed' ? 'status-pill--green' : 'status-pill--red'}">${esc(r.status)}</span></td>
                <td><button type="button" class="btn btn--outline btn--sm" data-view-chg="${esc(r.id)}">Details</button></td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;

    $$('[data-view-chg]', mount).forEach((btn) => {
      btn.addEventListener('click', () => {
        const rec = state.driver.chargingHistory.find((x) => x.id === btn.getAttribute('data-view-chg'));
        if (!rec) return;
        openModal(
          `Session ${rec.id}`,
          rec.location,
          `<div class="ledger-box">
            <div class="ledger-row"><span>Date</span><strong>${esc(rec.date)}</strong></div>
            <div class="ledger-row"><span>Connector</span><strong>${esc(rec.connector)}</strong></div>
            <div class="ledger-row"><span>Duration</span><strong>${esc(rec.duration)}</strong></div>
            <div class="ledger-row"><span>Energy Delivered</span><strong>${rec.kwh.toFixed(1)} kWh</strong></div>
            <div class="ledger-row"><span>Points Earned</span><strong style="color:#15803D;">+${rec.points} pts</strong></div>
            <div class="ledger-row total"><span>Amount Paid</span><span>${inr(rec.amount)}</span></div>
          </div>
          <p style="font-size:0.78rem; color:var(--slate);">Simulated demo transaction receipt.</p>`
        );
      });
    });
  }

  function openVehicleModal() {
    const v = state.driver.vehicle;
    openModal(
      'Edit Vehicle Profile (Demo)',
      'Update your EV model and simulated battery reading.',
      `<form id="vehicleForm" class="form-grid">
        <div class="form-field form-field--full">
          <label for="vfModel">Vehicle Model</label>
          <input id="vfModel" class="form-input" value="${esc(v.model)}" required />
        </div>
        <div class="form-field">
          <label for="vfBat">Current Battery (%)</label>
          <input id="vfBat" type="number" min="5" max="100" class="form-input" value="${v.batteryPct}" required />
        </div>
        <div class="form-field">
          <label for="vfRange">Estimated Range (km)</label>
          <input id="vfRange" type="number" min="5" max="600" class="form-input" value="${v.rangeKm}" required />
        </div>
        <div class="form-field form-field--full">
          <label for="vfConn">Connector Standard</label>
          <select id="vfConn" class="form-input">
            <option ${v.connector === 'LECCS / 15A AC Socket' ? 'selected' : ''}>LECCS / 15A AC Socket</option>
            <option ${v.connector === 'Type-2 AC' ? 'selected' : ''}>Type-2 AC</option>
            <option ${v.connector === 'CCS2 DC / Type-2 AC' ? 'selected' : ''}>CCS2 DC / Type-2 AC</option>
          </select>
        </div>
        <div class="form-field form-field--full" style="flex-direction:row; justify-content:flex-end; gap:8px; margin-top:6px;">
          <button type="button" class="btn btn--outline" id="vfCancel">Cancel</button>
          <button type="submit" class="btn btn--lime">Save Vehicle</button>
        </div>
      </form>`
    );
    $('#vfCancel')?.addEventListener('click', closeModal);
    $('#vehicleForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.driver.vehicle.model = $('#vfModel').value.trim() || 'Ather 450X';
      state.driver.vehicle.batteryPct = Math.min(100, Math.max(5, Number($('#vfBat').value) || 68));
      state.driver.vehicle.rangeKm = Math.max(5, Number($('#vfRange').value) || 74);
      state.driver.vehicle.connector = $('#vfConn').value;
      saveState();
      closeModal();
      render();
      toast('Vehicle profile updated in demo state.');
    });
  }

  function openRedeemModal() {
    const pts = state.driver.points;
    if (pts.available < 1000) {
      toast('You need at least 1,000 EVLOOM Points to redeem a reward.');
      return;
    }
    const after = pts.available - 1000;
    openModal(
      'Redeem Free Charging Reward',
      'Confirm deduction of 1,000 EVLOOM Points.',
      `<div class="ledger-box">
        <div class="ledger-row"><span>Current Balance</span><strong>${num(pts.available)} pts</strong></div>
        <div class="ledger-row"><span>Reward Redemption</span><strong style="color:var(--red);">−1,000 pts</strong></div>
        <div class="ledger-row total"><span>Balance After Redemption</span><span>${num(after)} pts</span></div>
      </div>
      <p style="font-size:0.84rem; color:var(--slate-dark);">You are redeeming <strong>1 eligible free charging reward</strong> (prototype demonstration). No real payment occurs.</p>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button type="button" class="btn btn--outline" id="rdmCancel">Cancel</button>
        <button type="button" class="btn btn--lime" id="rdmConfirm">Confirm Redemption</button>
      </div>`
    );
    $('#rdmCancel')?.addEventListener('click', closeModal);
    $('#rdmConfirm')?.addEventListener('click', () => {
      state.driver.points.available -= 1000;
      state.driver.points.redeemed += 1000;
      state.driver.points.history.unshift({
        id: 'PT-' + Math.floor(910 + Math.random() * 80),
        label: 'Free Charging Reward Redeemed (Demo)',
        date: '27 Dec 2026',
        delta: -1000,
        type: 'redeemed'
      });
      state.notifications.unshift({
        id: 'N-' + Date.now(),
        role: 'driver',
        title: 'Reward redeemed',
        body: `1,000 EVLOOM Points redeemed. New balance: ${num(state.driver.points.available)} pts.`,
        time: 'Just now',
        unread: true
      });
      saveState();
      closeModal();
      render();
      toast(`Reward redeemed! New balance: ${num(state.driver.points.available)} EVLOOM Points.`);
    });
  }

  /* ------------------------------------------------------------------------
     DRIVER: FIND CHARGING (INTERACTIVE LEAFLET + OSM MAP, 40 SILCHAR HOSTS)
     ------------------------------------------------------------------------ */
  function renderFindCharging(view) {
    const origin = getActiveOrigin();
    const density = getActiveDensityMeta();
    const pool = getActiveHostPool();
    const showingSampleNote = density.total > pool.length ? ` (showing ${pool.length} sample pins)` : '';
    const quickChips = [
      ['Don Bosco School, Silchar', 'Don Bosco, Silchar'],
      ['Tarapur, Silchar', 'Tarapur'],
      ['Beltola, Guwahati', 'Beltola, Guwahati'],
      ['Shillong', 'Shillong'],
      ['Agartala', 'Agartala'],
      ['Haflong', 'Haflong']
    ];

    view.innerHTML = `
      <section class="map-shell">
        <div class="map-toolbar" style="flex-direction:column; align-items:stretch; gap:12px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:9px;">
              <strong style="font-family:var(--font-display); font-size:0.96rem; color:var(--navy);">${esc(origin.name)} — 5 km Radius</strong>
              <span class="status-pill ${density.tierMeta.badge}" style="${density.tier === 'metro' ? 'background:#101B2D;color:#B9F227;' : ''}">${density.total} Simulated Hosts / Users</span>
              <span class="status-pill status-pill--slate">${esc(density.tierMeta.label)}</span>
            </div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
              <select id="originSelect" class="ctrl-select" aria-label="Select driver reference location">
                <option value="donbosco" ${hostOriginMode === 'donbosco' ? 'selected' : ''}>Don Bosco School, Silchar</option>
                <option value="demoCurrent" ${hostOriginMode === 'demoCurrent' ? 'selected' : ''}>Current Demo Location (Tarapur)</option>
                <option value="manual" ${hostOriginMode === 'manual' ? 'selected' : ''}>Manual Map Selection (Click Map)</option>
                ${hostOriginMode === 'searched' ? `<option value="searched" selected>Searched: ${esc(origin.name)}</option>` : ''}
              </select>
              <button type="button" class="btn btn--outline btn--sm" id="resetOriginBtn">${ICONS.pin} Reset to Don Bosco</button>
            </div>
          </div>

          <!-- Search ANY location across Northeast India -->
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
            <form id="areaSearchForm" style="display:flex; gap:8px; flex:1; min-width:240px;">
              <input type="search" id="areaSearchInput" class="ctrl-input" style="flex:1;" value="${esc(areaQueryInput)}" placeholder="Search anywhere in NE India (e.g. Tarapur, Beltola Guwahati, Shillong, Haflong)..." />
              <button type="submit" class="btn btn--navy btn--sm" id="areaSearchBtn">Search Area</button>
            </form>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${quickChips.map(([q, lbl]) => `<button type="button" class="chip ${origin.name.toLowerCase().includes(lbl.toLowerCase()) ? 'active' : ''}" data-preset-loc="${esc(q)}">${esc(lbl)}</button>`).join('')}
            </div>
          </div>
        </div>
        <div id="silcharMap" class="ev-map-canvas" aria-label="Interactive OpenStreetMap showing simulated charging hosts across Northeast India"></div>
        <div class="map-legend-bar">
          <div class="legend-items">
            <span><i class="legend-dot" style="background:#16A34A;"></i>Available</span>
            <span><i class="legend-dot" style="background:#D97706;"></i>Currently occupied</span>
            <span><i class="legend-dot" style="background:#DC2626;"></i>Temporarily unavailable</span>
            <span><i class="legend-dot" style="background:#101B2D; border:2px solid #B9F227;"></i>Center: ${esc(origin.name)}</span>
          </div>
          <span>${density.total} est. density in 5 km${showingSampleNote} · OpenStreetMap · Simulated demo data</span>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h3 class="card-title">Nearest Charging Hosts</h3>
            <p class="card-sub">Distances calculated live via Haversine formula from <strong>${esc(origin.name)}</strong> · Density scaled by area tier (Rural 25–45 · Urban 50–95 · City 110–195 · Metro 240–485)</p>
          </div>
          <input type="search" id="hostSearchInput" class="ctrl-input" style="min-width:220px;" placeholder="Filter host name or area..." value="${esc(hostSearch)}" />
        </div>

        <div class="filter-chips" id="hostFilterChips">
          <button type="button" class="chip ${hostFilter === 'nearest' ? 'active' : ''}" data-hf="nearest">Nearest</button>
          <button type="button" class="chip ${hostFilter === 'available' ? 'active' : ''}" data-hf="available">Available now</button>
          <button type="button" class="chip ${hostFilter === 'price' ? 'active' : ''}" data-hf="price">Lowest price</button>
          <button type="button" class="chip ${hostFilter === 'fast' ? 'active' : ''}" data-hf="fast">Fast charging</button>
          <button type="button" class="chip ${hostFilter === 'compatible' ? 'active' : ''}" data-hf="compatible">Compatible with my vehicle</button>
        </div>

        <div id="hostListMount" class="host-list-grid"></div>
        ${renderTrustExplainer()}
      </section>
    `;

    $('#originSelect')?.addEventListener('change', (e) => {
      hostOriginMode = e.target.value;
      if (hostOriginMode === 'manual') toast('Click anywhere on the map to move your starting location pin.');
      syncChrome();
      initSilcharMap(false);
      renderHostList();
    });
    $('#resetOriginBtn')?.addEventListener('click', () => {
      hostOriginMode = 'donbosco';
      areaQueryInput = '';
      syncChrome();
      renderFindCharging(view);
      toast('Map centered on Don Bosco School, Silchar (40 default hosts).');
    });
    $('#areaSearchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      searchNortheastLocation($('#areaSearchInput')?.value || '');
    });
    $$('[data-preset-loc]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const q = chip.getAttribute('data-preset-loc');
        $('#areaSearchInput').value = q;
        searchNortheastLocation(q);
      });
    });
    $('#hostSearchInput')?.addEventListener('input', (e) => {
      hostSearch = e.target.value.trim().toLowerCase();
      renderHostList();
    });
    $$('[data-hf]').forEach((chip) => {
      chip.addEventListener('click', () => {
        hostFilter = chip.getAttribute('data-hf');
        $$('[data-hf]').forEach((c) => c.classList.toggle('active', c === chip));
        renderHostList();
      });
    });

    initSilcharMap(true);
    renderHostList();
  }

  function getFilteredHosts() {
    const origin = getActiveOrigin();
    let list = getActiveHostPool().map((h) => {
      const distKm = haversineKm(origin.lat, origin.lng, h.lat, h.lng);
      const mins = Math.max(2, Math.round((distKm / 22) * 60));
      return { ...h, distKm, mins };
    });

    if (hostSearch) {
      list = list.filter(
        (h) =>
          h.name.toLowerCase().includes(hostSearch) ||
          h.area.toLowerCase().includes(hostSearch) ||
          h.city.toLowerCase().includes(hostSearch) ||
          h.network.toLowerCase().includes(hostSearch)
      );
    }
    if (hostFilter === 'available') list = list.filter((h) => h.status === 'available');
    if (hostFilter === 'fast') list = list.filter((h) => h.isFast);
    if (hostFilter === 'compatible') list = list.filter((h) => h.compatibleAther);

    if (hostFilter === 'price') list.sort((a, b) => a.pricePerKwh - b.pricePerKwh);
    else list.sort((a, b) => a.distKm - b.distKm);

    return list;
  }

  function renderHostList() {
    const mount = $('#hostListMount');
    if (!mount) return;
    const list = getFilteredHosts();
    if (!list.length) {
      mount.innerHTML = `<div style="grid-column:1/-1; padding:24px; text-align:center; color:var(--slate); background:var(--cloud); border-radius:10px;">No simulated hosts match this search/filter.</div>`;
      return;
    }

    mount.innerHTML = list
      .map((h) => {
        const stClass = h.status === 'available' ? 'status-pill--green' : h.status === 'occupied' ? 'status-pill--amber' : 'status-pill--red';
        const stLabel = h.status === 'available' ? 'Available' : h.status === 'occupied' ? 'Occupied' : 'Unavailable';
        return `
          <article class="host-item ${selectedHostId === h.id ? 'highlighted' : ''}" data-host-card="${h.id}">
            <div class="host-item-top">
              <div>
                <div class="host-name">${esc(h.name)}</div>
                <div class="host-area">${esc(h.area)}, ${esc(h.city)} · ${esc(h.network)}</div>
              </div>
              <span class="status-pill ${stClass}">${stLabel}</span>
            </div>
            <div class="host-meta-grid">
              <div><b>${h.distKm.toFixed(2)} km</b><span>~${h.mins} min drive</span></div>
              <div><b>${h.powerKw} kW</b><span>${esc(h.chargingType)}</span></div>
              <div><b>₹${h.pricePerKwh}/kWh</b><span>Demo tariff</span></div>
            </div>
            <div style="font-size:0.76rem; color:var(--slate-dark);">Connector: <strong>${esc(h.connector)}</strong> · ${esc(h.availabilityNote)}</div>
            <div class="verify-row">${renderVerifyTags(h.checks)}</div>
            <div class="host-actions">
              <button type="button" class="btn btn--outline btn--sm" data-view-host="${h.id}">View Location</button>
              <button type="button" class="btn btn--lime btn--sm" data-book-host="${h.id}" ${h.status === 'unavailable' ? 'disabled style="opacity:0.45;"' : ''}>Book Charging</button>
            </div>
          </article>`;
      })
      .join('');

    $$('[data-view-host]', mount).forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-view-host');
        focusHostOnMap(id);
      });
    });

    $$('[data-book-host]', mount).forEach((btn) => {
      btn.addEventListener('click', () => {
        const h = getActiveHostPool().find((x) => x.id === btn.getAttribute('data-book-host'));
        if (!h) return;
        openBookHostModal(h);
      });
    });
  }

  function focusHostOnMap(id) {
    selectedHostId = id;
    $$('[data-host-card]').forEach((c) => c.classList.toggle('highlighted', c.getAttribute('data-host-card') === id));
    const marker = hostMarkers[id];
    if (marker && activeMap) {
      activeMap.setView(marker.getLatLng(), 15, { animate: true });
      marker.openPopup();
    }
    const card = $(`[data-host-card="${id}"]`);
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function initSilcharMap(animateFromNE = false) {
    const mapEl = document.getElementById('silcharMap');
    if (!mapEl) return;
    if (typeof window.L === 'undefined') {
      mapEl.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#475569;padding:24px;text-align:center;">Leaflet map library could not load offline. Connect to internet for interactive OpenStreetMap tiles.</div>`;
      return;
    }
    if (activeMap) {
      activeMap.remove();
      activeMap = null;
    }
    hostMarkers = {};
    const origin = getActiveOrigin();
    const startCenter = animateFromNE ? [25.6, 92.8] : [origin.lat, origin.lng];
    const startZoom = animateFromNE ? 7 : 13;

    activeMap = window.L.map('silcharMap', { zoomControl: true }).setView(startCenter, startZoom);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(activeMap);

    // 5 km search radius circle
    window.L.circle([origin.lat, origin.lng], {
      radius: 5000,
      color: '#101B2D',
      weight: 2,
      dashArray: '6 6',
      fillColor: '#B9F227',
      fillOpacity: 0.08
    }).addTo(activeMap);

    // Origin marker
    const originIcon = window.L.divIcon({ className: '', html: '<div class="ev-origin-pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
    window.L.marker([origin.lat, origin.lng], { icon: originIcon })
      .addTo(activeMap)
      .bindPopup(`<strong>${esc(origin.name)}</strong><br><small>Starting reference point (5 km radius)</small>`);

    // Active host marker pins (40 default Silchar or dynamic density sample up to 60 pins)
    getActiveHostPool().forEach((h) => {
      const dist = haversineKm(origin.lat, origin.lng, h.lat, h.lng);
      const pin = window.L.divIcon({
        className: '',
        html: `<div class="ev-marker-pin ev-marker-pin--${h.status}"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      });
      const stLabel = h.status === 'available' ? 'Available' : h.status === 'occupied' ? 'Occupied' : 'Unavailable';
      const m = window.L.marker([h.lat, h.lng], { icon: pin }).addTo(activeMap);
      m.bindPopup(`
        <div style="font-family:Inter,sans-serif; min-width:190px;">
          <strong style="color:#101B2D; font-size:13px;">${esc(h.name)}</strong><br>
          <span style="color:#64748B; font-size:11px;">${esc(h.area)} · ${dist.toFixed(2)} km away</span><br>
          <div style="margin:6px 0; font-size:12px;">
            <b>${h.powerKw} kW</b> · ${esc(h.connector)}<br>
            <b>₹${h.pricePerKwh}/kWh</b> · ${stLabel}
          </div>
          <small style="color:#64748B;">${esc(h.availabilityNote)}</small>
        </div>
      `);
      m.on('click', () => {
        selectedHostId = h.id;
        $$('[data-host-card]').forEach((c) => c.classList.toggle('highlighted', c.getAttribute('data-host-card') === h.id));
      });
      hostMarkers[h.id] = m;
    });

    // Click map to move manual origin
    activeMap.on('click', (e) => {
      if (hostOriginMode !== 'manual') return;
      manualOrigin = {
        id: 'manual',
        name: `Selected Pin (${e.latlng.lat.toFixed(3)}, ${e.latlng.lng.toFixed(3)})`,
        area: 'Custom Map Selection',
        lat: e.latlng.lat,
        lng: e.latlng.lng
      };
      initSilcharMap(false);
      renderHostList();
      toast('Manual starting pin updated — distances recalculated.');
    });

    if (animateFromNE) {
      setTimeout(() => {
        if (activeMap) activeMap.flyTo([origin.lat, origin.lng], 13, { duration: 1.4 });
      }, 380);
    }
  }

  function openBookHostModal(h) {
    openModal(
      `Book Charging — ${h.name}`,
      `${h.area}, ${h.city} · ${h.connector} · ₹${h.pricePerKwh}/kWh`,
      `<form id="bookHostForm" class="form-grid">
        <div class="form-field">
          <label for="bhDate">Preferred Date</label>
          <input id="bhDate" type="date" class="form-input" value="2026-12-29" required />
        </div>
        <div class="form-field">
          <label for="bhTime">Preferred Time</label>
          <input id="bhTime" type="time" class="form-input" value="17:30" required />
        </div>
        <div class="form-field form-field--full">
          <label for="bhDur">Estimated Duration</label>
          <select id="bhDur" class="form-input">
            <option value="1">1 hour (~₹${Math.round(h.pricePerKwh * Math.min(h.powerKw, 3.3))})</option>
            <option value="1.5">1.5 hours (~₹${Math.round(h.pricePerKwh * Math.min(h.powerKw, 3.3) * 1.5)})</option>
            <option value="2">2 hours (~₹${Math.round(h.pricePerKwh * Math.min(h.powerKw, 3.3) * 2)})</option>
          </select>
        </div>
        <div class="form-field form-field--full" style="font-size:0.78rem; color:var(--slate);">
          Prototype booking request — no real payment or live reservation occurs.
        </div>
        <div class="form-field form-field--full" style="flex-direction:row; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn--outline" id="bhCancel">Cancel</button>
          <button type="submit" class="btn btn--lime">Confirm Demo Booking</button>
        </div>
      </form>`
    );
    $('#bhCancel')?.addEventListener('click', closeModal);
    $('#bookHostForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const hrs = Number($('#bhDur').value);
      const est = Math.round(h.pricePerKwh * Math.min(h.powerKw, 3.3) * hrs);
      state.driver.bookings.unshift({
        id: 'BK-' + Math.floor(520 + Math.random() * 400),
        location: h.name,
        date: $('#bhDate').value,
        time: $('#bhTime').value,
        duration: `${hrs}h`,
        estCost: est,
        status: 'Confirmed'
      });
      saveState();
      closeModal();
      toast(`Demo booking confirmed at ${h.name}!`);
    });
  }

  /* ------------------------------------------------------------------------
     INDIVIDUAL HOST VIEWS
     ------------------------------------------------------------------------ */
  function renderHostOverview(view) {
    const h = state.host;
    const pendingCount = h.bookings.filter((b) => b.status === 'Pending').length;
    const exGross = 250;
    const exComm = Math.round(exGross * h.commissionRate);
    const exNet = exGross - exComm;

    view.innerHTML = `
      <section class="welcome-grid">
        <div class="welcome-card welcome-card--dark">
          <div>
            <span class="welcome-eyebrow">HomeHost Dashboard · 10% Commission</span>
            <h2 class="welcome-title" style="margin-top:12px;">Welcome back, Host.</h2>
            <p class="welcome-sub" style="margin-top:6px;">Your charging space is creating value while helping EV drivers move forward.</p>
          </div>
          <div class="welcome-actions">
            <button type="button" class="btn btn--lime" id="hostGoReqs">Review Requests (${pendingCount})</button>
            <button type="button" class="btn btn--outline-dark" id="hostEditLocBtn">Edit Location</button>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">${esc(h.location.name)}</h3>
              <p class="card-sub">${esc(h.location.address)}</p>
            </div>
            <div class="switch-row">
              <span style="font-size:0.78rem; color:${h.location.available ? '#15803D' : 'var(--red)'};">${h.location.available ? 'Open' : 'Paused'}</span>
              <button type="button" class="switch-btn ${h.location.available ? 'on' : ''}" id="hostAvailToggle" aria-label="Toggle charger availability"></button>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:10px; font-size:0.82rem;">
            <div><span style="color:var(--slate);">Equipment:</span> <strong>${esc(h.location.equipment)}</strong></div>
            <div><span style="color:var(--slate);">Connector:</span> <strong>${esc(h.location.connector)}</strong></div>
            <div><span style="color:var(--slate);">Power:</span> <strong>${h.location.powerKw} kW</strong></div>
            <div><span style="color:var(--slate);">Hours:</span> <strong>${esc(h.location.hours)}</strong></div>
          </div>
          <div class="verify-row">${renderVerifyTags(h.location.checks)}</div>
        </div>
      </section>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Total Earnings (Net INR)</span><span class="kpi-icon">${ICONS.wallet}</span></div>
          <div class="kpi-value">${inr(h.totalEarnings)}</div>
          <div class="kpi-foot"><span>After 10% fee</span><span class="trend-up">Demo payout</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Charging Sessions</span><span class="kpi-icon">${ICONS.bolt}</span></div>
          <div class="kpi-value">${h.sessions}</div>
          <div class="kpi-foot"><span>Hosted total</span><span class="trend-up">+6 this wk</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Energy Delivered</span><span class="kpi-icon">${ICONS.activity}</span></div>
          <div class="kpi-value">${h.energyKwh} kWh</div>
          <div class="kpi-foot"><span>Cumulative demo</span><span class="trend-up">AC smart box</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Host Rating</span><span class="kpi-icon kpi-icon--lime">${ICONS.star}</span></div>
          <div class="kpi-value">${h.rating.toFixed(1)}/5</div>
          <div class="kpi-foot"><span>Separate pts: <strong>${num(h.pointsBalance)}</strong></span><span class="trend-up">Trusted</span></div>
        </div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">Host Earnings Trend</h3>
              <p class="card-sub">Net host settlement in INR (after 10% EVLOOM commission)</p>
            </div>
            <div class="seg-group" id="hostPeriodToggle">
              <button type="button" class="seg-btn ${hostEarningsPeriod === 'daily' ? 'active' : ''}" data-hp="daily">Daily</button>
              <button type="button" class="seg-btn ${hostEarningsPeriod === 'weekly' ? 'active' : ''}" data-hp="weekly">Weekly</button>
              <button type="button" class="seg-btn ${hostEarningsPeriod === 'monthly' ? 'active' : ''}" data-hp="monthly">Monthly</button>
            </div>
          </div>
          <div class="chart-box"><canvas id="hostEarningsChart"></canvas></div>
        </div>

        <div class="card">
          <h3 class="card-title">Commission &amp; Settlement Breakdown</h3>
          <p class="card-sub">Example individual host transaction (INR kept strictly separate from loyalty points)</p>
          <div class="ledger-box">
            <div class="ledger-row"><span>Gross charging payment</span><strong>${inr(exGross)}</strong></div>
            <div class="ledger-row"><span>EVLOOM commission (10%)</span><strong style="color:var(--red);">−${inr(exComm)}</strong></div>
            <div class="ledger-row"><span>Other applicable deductions</span><strong>₹0</strong></div>
            <div class="ledger-row total"><span>Net host settlement</span><span style="color:#15803D;">${inr(exNet)}</span></div>
          </div>
          <div style="padding:14px; border-radius:10px; background:var(--navy); color:#FFF; display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div>
              <div style="font-size:0.72rem; color:#94A3B8; text-transform:uppercase; letter-spacing:0.06em;">Host Loyalty Balance (Non-Cash)</div>
              <strong style="font-family:var(--font-display); font-size:1.35rem; color:var(--lime);">${num(h.pointsBalance)} EVLOOM Points</strong>
            </div>
            <button type="button" class="btn btn--outline-dark btn--sm" id="hostGoPts">History</button>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h3 class="card-title">Incoming Booking Requests</h3>
            <p class="card-sub">Accepting updates your INR settlement, session count and separate Host Points balance</p>
          </div>
          <button type="button" class="btn btn--outline btn--sm" id="hostAddEquipBtn">+ Add Equipment</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;" id="hostRequestsList"></div>
      </section>
    `;

    $('#hostGoReqs')?.addEventListener('click', () => { state.activePage = 'requests'; saveState(); render(); });
    $('#hostGoPts')?.addEventListener('click', () => { state.activePage = 'host-points'; saveState(); render(); });
    $('#hostEditLocBtn')?.addEventListener('click', openEditHostLocationModal);
    $('#hostAddEquipBtn')?.addEventListener('click', () => toast('Demo: Additional charger equipment wizard queued.'));
    $('#hostAvailToggle')?.addEventListener('click', () => {
      state.host.location.available = !state.host.location.available;
      saveState();
      render();
      toast(`Host location marked ${state.host.location.available ? 'Open' : 'Paused'}.`);
    });

    $$('[data-hp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        hostEarningsPeriod = btn.getAttribute('data-hp');
        $$('[data-hp]').forEach((b) => b.classList.toggle('active', b === btn));
        renderHostEarningsChart();
      });
    });

    renderHostEarningsChart();
    renderHostRequests($('#hostRequestsList'));
  }

  function renderHostEarningsChart() {
    activeCharts.forEach((c) => c.destroy());
    activeCharts = [];
    const s = state.host.earningsSeries[hostEarningsPeriod];
    makeChart('hostEarningsChart', {
      type: 'line',
      data: {
        labels: s.labels,
        datasets: [
          {
            label: 'Net Host Settlement (₹)',
            data: s.values,
            borderColor: '#101B2D',
            backgroundColor: 'rgba(185, 242, 39, 0.28)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.35,
            pointBackgroundColor: '#B9F227',
            pointBorderColor: '#101B2D',
            pointRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#EEF2F6' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  function renderHostRequests(mount) {
    if (!mount) return;
    mount.innerHTML = state.host.bookings
      .map((b) => {
        const net = Math.round(b.gross * (1 - state.host.commissionRate));
        const stClass = b.status === 'Accepted' || b.status === 'Completed' ? 'status-pill--green' : b.status === 'Rejected' ? 'status-pill--red' : 'status-pill--amber';
        return `
          <div class="request-item">
            <div>
              <h4>${esc(b.driver)} — <span style="font-weight:600; color:var(--slate);">${esc(b.vehicle)}</span></h4>
              <p>${esc(b.time)} · ${esc(b.duration)} · Gross ${inr(b.gross)} (Net est. ${inr(net)})</p>
            </div>
            <div class="request-btns">
              <span class="status-pill ${stClass}">${esc(b.status)}</span>
              ${
                b.status === 'Pending'
                  ? `<button type="button" class="btn btn--success btn--sm" data-host-act="accept" data-bk-id="${b.id}">Accept</button>
                     <button type="button" class="btn btn--danger btn--sm" data-host-act="reject" data-bk-id="${b.id}">Reject</button>`
                  : ''
              }
              <button type="button" class="btn btn--outline btn--sm" data-host-view="${b.id}">Details</button>
            </div>
          </div>`;
      })
      .join('');

    $$('[data-host-act]', mount).forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-host-act');
        const bk = state.host.bookings.find((x) => x.id === btn.getAttribute('data-bk-id'));
        if (!bk || bk.status !== 'Pending') return;
        if (act === 'accept') {
          const comm = Math.round(bk.gross * state.host.commissionRate);
          const net = bk.gross - comm;
          bk.status = 'Accepted';
          state.host.totalEarnings += net;
          const mVals = state.host.earningsSeries.monthly.values;
          const wVals = state.host.earningsSeries.weekly.values;
          mVals[mVals.length - 1] += net;
          wVals[wVals.length - 1] += net;
          state.host.sessions += 1;
          state.host.energyKwh += 4;
          state.host.pointsBalance += 40;
          state.host.pointsHistory.unshift({ label: `Accepted booking ${bk.id} bonus`, date: '27 Dec 2026', delta: +40 });
          toast(`Accepted ${bk.driver}'s booking! +${inr(net)} net settlement & +40 Host Points.`);
        } else {
          bk.status = 'Rejected';
          toast(`Rejected booking request ${bk.id}.`);
        }
        saveState();
        render();
      });
    });

    $$('[data-host-view]', mount).forEach((btn) => {
      btn.addEventListener('click', () => {
        const bk = state.host.bookings.find((x) => x.id === btn.getAttribute('data-host-view'));
        if (!bk) return;
        const comm = Math.round(bk.gross * state.host.commissionRate);
        openModal(
          `Booking ${bk.id}`,
          `${bk.driver} · ${bk.vehicle}`,
          `<div class="ledger-box">
            <div class="ledger-row"><span>Gross charging payment</span><strong>${inr(bk.gross)}</strong></div>
            <div class="ledger-row"><span>EVLOOM commission (10%)</span><strong style="color:var(--red);">−${inr(comm)}</strong></div>
            <div class="ledger-row total"><span>Expected Host Settlement</span><span>${inr(bk.gross - comm)}</span></div>
          </div>
          <p style="font-size:0.82rem; color:var(--slate);">Status: <strong>${esc(bk.status)}</strong>. Upon completion, host also receives +40 EVLOOM Points (non-monetary loyalty reward).</p>`
        );
      });
    });
  }

  function openEditHostLocationModal() {
    const loc = state.host.location;
    openModal(
      'Edit Host Location (Demo)',
      loc.name,
      `<form id="hlForm" class="form-grid">
        <div class="form-field form-field--full"><label>Location Name</label><input id="hlName" class="form-input" value="${esc(loc.name)}" required /></div>
        <div class="form-field form-field--full"><label>Address</label><input id="hlAddr" class="form-input" value="${esc(loc.address)}" required /></div>
        <div class="form-field"><label>Power (kW)</label><input id="hlKw" type="number" step="0.1" class="form-input" value="${loc.powerKw}" /></div>
        <div class="form-field"><label>Operating Hours</label><input id="hlHrs" class="form-input" value="${esc(loc.hours)}" /></div>
        <div class="form-field form-field--full" style="flex-direction:row; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn--outline" id="hlCancel">Cancel</button>
          <button type="submit" class="btn btn--lime">Save Changes</button>
        </div>
      </form>`
    );
    $('#hlCancel')?.addEventListener('click', closeModal);
    $('#hlForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      loc.name = $('#hlName').value.trim();
      loc.address = $('#hlAddr').value.trim();
      loc.powerKw = Number($('#hlKw').value) || loc.powerKw;
      loc.hours = $('#hlHrs').value.trim();
      saveState();
      closeModal();
      render();
      toast('Host location details updated.');
    });
  }

  /* ------------------------------------------------------------------------
     BUSINESS PARTNER VIEWS
     ------------------------------------------------------------------------ */
  function renderBusinessOverview(view) {
    const b = state.business;
    const totalGross = b.locations.reduce((s, l) => s + l.grossRevenue, 0);
    const totalComm = Math.round(totalGross * b.commissionRate);
    const totalNet = totalGross - totalComm;

    view.innerHTML = `
      <section class="welcome-card welcome-card--dark">
        <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:16px; flex-wrap:wrap;">
          <div>
            <span class="welcome-eyebrow">PartnerPoint Commercial · 6% Commission</span>
            <h2 class="welcome-title" style="margin-top:12px;">Your business is part of the EV charging network.</h2>
            <p class="welcome-sub" style="margin-top:6px;">Monitor charging activity, customer visits, revenue and location performance from one place.</p>
          </div>
          <div class="welcome-actions">
            <button type="button" class="btn btn--lime" id="bzAddLocBtn">+ Add New Location</button>
            <button type="button" class="btn btn--outline-dark" id="bzDownloadCsv">Download CSV Report</button>
          </div>
        </div>
      </section>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Total Charging Revenue</span><span class="kpi-icon">${ICONS.wallet}</span></div>
          <div class="kpi-value">${inr(totalGross)}</div>
          <div class="kpi-foot"><span>Net after 6%: ${inr(totalNet)}</span><span class="trend-up">Gross</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Total Charging Sessions</span><span class="kpi-icon">${ICONS.bolt}</span></div>
          <div class="kpi-value">${b.sessions}</div>
          <div class="kpi-foot"><span>Across ${b.locations.length} sites</span><span class="trend-up">+14% MoM</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Energy Delivered</span><span class="kpi-icon">${ICONS.activity}</span></div>
          <div class="kpi-value">${num(b.energyKwh)} kWh</div>
          <div class="kpi-foot"><span>Commercial bays</span><span class="trend-up">Demo sum</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">EV Customers Served</span><span class="kpi-icon kpi-icon--lime">${ICONS.users}</span></div>
          <div class="kpi-value">${b.customersServed}</div>
          <div class="kpi-foot"><span>Unique drivers (demo)</span><span class="trend-up">High retention</span></div>
        </div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">Business Revenue Analytics</h3>
              <p class="card-sub">Gross charging revenue trend across PartnerPoint sites</p>
            </div>
            <div class="seg-group">
              <button type="button" class="seg-btn ${businessRevPeriod === 'daily' ? 'active' : ''}" data-bp="daily">Daily</button>
              <button type="button" class="seg-btn ${businessRevPeriod === 'monthly' ? 'active' : ''}" data-bp="monthly">Monthly</button>
            </div>
          </div>
          <div class="chart-box"><canvas id="bzRevChart"></canvas></div>
        </div>

        <div class="card">
          <h3 class="card-title">Peak Usage Hours</h3>
          <p class="card-sub">Average bay utilisation (%) by time of day</p>
          <div class="chart-box--sm" style="position:relative; height:170px;"><canvas id="bzPeakChart"></canvas></div>
          <div class="ledger-box">
            <div class="ledger-row"><span>Example gross revenue</span><strong>₹10,000</strong></div>
            <div class="ledger-row"><span>EVLOOM commission (6%)</span><strong style="color:var(--red);">−₹600</strong></div>
            <div class="ledger-row total"><span>Net partner amount</span><span style="color:#15803D;">₹9,400</span></div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h3 class="card-title">Multi-Location Performance</h3>
            <p class="card-sub">Click headers to sort · Showing ${b.locations.length} demo commercial sites</p>
          </div>
          <div style="font-size:0.8rem; color:var(--slate);">Total commission (6%): <strong>${inr(totalComm)}</strong></div>
        </div>
        <div id="bzTableMount"></div>
      </section>
    `;

    $('#bzAddLocBtn')?.addEventListener('click', openAddBusinessLocationModal);
    $('#bzDownloadCsv')?.addEventListener('click', downloadBusinessCsv);

    $$('[data-bp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        businessRevPeriod = btn.getAttribute('data-bp');
        $$('[data-bp]').forEach((x) => x.classList.toggle('active', x === btn));
        renderBusinessCharts();
      });
    });

    renderBusinessCharts();
    renderBusinessTable($('#bzTableMount'));
  }

  function renderBusinessCharts() {
    activeCharts.forEach((c) => c.destroy());
    activeCharts = [];
    const b = state.business;
    const rev = businessRevPeriod === 'daily' ? b.dailyRevenue : b.monthlyRevenue;
    makeChart('bzRevChart', {
      type: 'bar',
      data: {
        labels: rev.labels,
        datasets: [{ label: 'Revenue (₹)', data: rev.values, backgroundColor: rev.values.map((_, i) => (i === rev.values.length - 1 ? '#B9F227' : '#101B2D')), borderRadius: 7 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#EEF2F6' } }, x: { grid: { display: false } } } }
    });
    makeChart('bzPeakChart', {
      type: 'line',
      data: {
        labels: b.peakHours.labels,
        datasets: [{ label: 'Utilisation %', data: b.peakHours.values, borderColor: '#101B2D', backgroundColor: 'rgba(185,242,39,0.22)', fill: true, tension: 0.4, pointBackgroundColor: '#B9F227', pointRadius: 4 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100, grid: { color: '#EEF2F6' } }, x: { grid: { display: false } } } }
    });
  }

  function renderBusinessTable(mount) {
    if (!mount) return;
    const b = state.business;
    const rows = [...b.locations].sort((a, c) => {
      const av = a[businessSort.key], cv = c[businessSort.key];
      const mod = businessSort.dir === 'asc' ? 1 : -1;
      return typeof av === 'string' ? av.localeCompare(cv) * mod : (av - cv) * mod;
    });

    mount.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th class="sortable" data-sort="name">Location Name</th>
              <th class="sortable" data-sort="city">City</th>
              <th class="sortable" data-sort="chargers">Chargers</th>
              <th class="sortable" data-sort="sessions">Sessions</th>
              <th class="sortable" data-sort="grossRevenue">Gross Revenue</th>
              <th>EVLOOM Fee (6%)</th>
              <th>Net Earnings</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map((l) => {
                const fee = Math.round(l.grossRevenue * b.commissionRate);
                const net = l.grossRevenue - fee;
                const stCls = l.status === 'Available' ? 'status-pill--green' : 'status-pill--amber';
                return `
                <tr>
                  <td><strong>${esc(l.name)}</strong><div style="font-size:0.72rem; color:var(--slate);">${esc(l.hours)}</div></td>
                  <td>${esc(l.city)}</td>
                  <td>${l.chargers}</td>
                  <td>${l.sessions}</td>
                  <td><strong>${inr(l.grossRevenue)}</strong></td>
                  <td style="color:var(--red);">−${inr(fee)}</td>
                  <td style="color:#15803D; font-weight:700;">${inr(net)}</td>
                  <td><span class="status-pill ${stCls}">${esc(l.status)}</span></td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>`;

    $$('[data-sort]', mount).forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.getAttribute('data-sort');
        if (businessSort.key === key) businessSort.dir = businessSort.dir === 'asc' ? 'desc' : 'asc';
        else { businessSort.key = key; businessSort.dir = 'desc'; }
        renderBusinessTable(mount);
      });
    });
  }

  function openAddBusinessLocationModal() {
    openModal(
      'Add New Commercial Location (Demo)',
      'Onboard a new PartnerPoint bay to your demo portfolio.',
      `<form id="addBzForm" class="form-grid">
        <div class="form-field form-field--full"><label>Location Name</label><input id="bzName" class="form-input" placeholder="e.g. Cityview Hotel Bay" required /></div>
        <div class="form-field"><label>City</label><input id="bzCity" class="form-input" placeholder="e.g. Silchar" required /></div>
        <div class="form-field"><label>Chargers</label><input id="bzChg" type="number" min="1" max="20" class="form-input" value="2" required /></div>
        <div class="form-field form-field--full" style="flex-direction:row; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn--outline" id="bzCancel">Cancel</button>
          <button type="submit" class="btn btn--lime">Add Demo Location</button>
        </div>
      </form>`
    );
    $('#bzCancel')?.addEventListener('click', closeModal);
    $('#addBzForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.business.locations.push({
        id: 'BZ-0' + (state.business.locations.length + 1),
        name: $('#bzName').value.trim(),
        city: $('#bzCity').value.trim(),
        chargers: Number($('#bzChg').value) || 2,
        sessions: 0,
        grossRevenue: 0,
        status: 'Available',
        hours: '08:00 – 22:00'
      });
      saveState();
      closeModal();
      render();
      toast('New PartnerPoint location added to demo portfolio.');
    });
  }

  function downloadBusinessCsv() {
    const b = state.business;
    const header = ['Location', 'City', 'Chargers', 'Sessions', 'Gross Revenue (INR)', 'EVLOOM Commission 6% (INR)', 'Net Earnings (INR)', 'Status'];
    const lines = [header.join(',')];
    b.locations.forEach((l) => {
      const fee = Math.round(l.grossRevenue * b.commissionRate);
      lines.push([`"${l.name}"`, `"${l.city}"`, l.chargers, l.sessions, l.grossRevenue, fee, l.grossRevenue - fee, l.status].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'evloom-business-partner-demo-report.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Downloaded demo CSV report.');
  }

  /* ------------------------------------------------------------------------
     CHARGING STATION OPERATOR VIEWS (37 NE INDIA STATIONS)
     ------------------------------------------------------------------------ */
  function computeOpStats() {
    const st = state.operator.stations;
    const count = st.length;
    const online = st.filter((s) => s.status !== 'offline').length;
    const sessions = st.reduce((a, b) => a + b.dailySessions, 0);
    const energy = st.reduce((a, b) => a + b.energyKwh, 0);
    const revenue = st.reduce((a, b) => a + b.dailyRevenue, 0);
    const avgUtil = Math.round(st.reduce((a, b) => a + b.utilisationPct, 0) / count);
    const ownedCount = st.filter((s) => s.model === 'owned').length;
    const partnerCount = st.filter((s) => s.model === 'partner').length;
    const ownedNet = st.filter((s) => s.model === 'owned').reduce((a, b) => a + b.netContribution, 0);
    const partnerComm = st.filter((s) => s.model === 'partner').reduce((a, b) => a + b.commission, 0);
    const availabilityPct = ((online / count) * 100).toFixed(1);
    return { count, online, sessions, energy, revenue, avgUtil, ownedCount, partnerCount, ownedNet, partnerComm, availabilityPct };
  }

  function renderOperatorOverview(view) {
    const k = computeOpStats();
    view.innerHTML = `
      <section class="kpi-grid kpi-grid--5">
        <div class="kpi-card" style="background:var(--navy-900); color:#FFF; border-color:rgba(185,242,39,0.32);">
          <div class="kpi-head"><span class="kpi-label" style="color:#94A3B8;">Active Stations</span><span class="kpi-icon kpi-icon--lime">${ICONS.server}</span></div>
          <div class="kpi-value" style="color:var(--lime);">${k.count}</div>
          <div class="kpi-foot" style="color:#CBD5E1;"><span>${k.ownedCount} Owned · ${k.partnerCount} Partner</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Daily Sessions</span><span class="kpi-icon">${ICONS.bolt}</span></div>
          <div class="kpi-value">${num(k.sessions)}</div>
          <div class="kpi-foot"><span>Network total</span><span class="trend-up">Simulated</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Energy Sold</span><span class="kpi-icon">${ICONS.activity}</span></div>
          <div class="kpi-value">${num(k.energy)} kWh</div>
          <div class="kpi-foot"><span>Daily sum</span><span class="trend-up">7 NE States</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Gross Revenue</span><span class="kpi-icon">${ICONS.wallet}</span></div>
          <div class="kpi-value">${inr(k.revenue)}</div>
          <div class="kpi-foot"><span>EVLOOM net: ${inr(k.ownedNet + k.partnerComm)}</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-head"><span class="kpi-label">Availability / Util.</span><span class="kpi-icon">${ICONS.chart}</span></div>
          <div class="kpi-value">${k.availabilityPct}%</div>
          <div class="kpi-foot"><span>Avg utilisation: <strong>${k.avgUtil}%</strong></span></div>
        </div>
      </section>

      <section class="map-shell">
        <div class="map-toolbar">
          <div>
            <strong style="font-family:var(--font-display); font-size:0.96rem; color:var(--navy);">Northeast India Network Overview — 37 Simulated Stations</strong>
            <div style="font-size:0.75rem; color:var(--slate);">Click any station pin to inspect charger details or update status live</div>
          </div>
          <button type="button" class="btn btn--outline btn--sm" id="opCenterSilchar">Focus Silchar Corridor</button>
        </div>
        <div id="neMapCanvas" class="ev-map-canvas" style="height:400px;"></div>
        <div class="map-legend-bar">
          <div class="legend-items">
            <span><i class="legend-dot" style="background:#16A34A;"></i>Operational</span>
            <span><i class="legend-dot" style="background:#D97706;"></i>High utilisation</span>
            <span><i class="legend-dot" style="background:#2563EB;"></i>Maintenance</span>
            <span><i class="legend-dot" style="background:#DC2626;"></i>Temporarily offline</span>
          </div>
          <span>Assam · Meghalaya · Tripura · Manipur · Mizoram · Nagaland · Arunachal Pradesh</span>
        </div>
      </section>

      <section class="grid-2-eq">
        <div class="card">
          <div class="card-head">
            <div>
              <h3 class="card-title">Separate Revenue Accounting Models</h3>
              <p class="card-sub">EVLOOM never mixes owned station contribution with 3rd-party commission</p>
            </div>
          </div>
          <div class="grid-2-eq" style="gap:12px;">
            <div class="ledger-box" style="background:#FAFCF6; border-color:rgba(132,204,22,0.4);">
              <strong style="font-size:0.78rem; color:var(--navy); text-transform:uppercase; letter-spacing:0.05em;">Owned TrailHub Model</strong>
              <div class="ledger-row"><span>Customer payment</span><strong>₹500</strong></div>
              <div class="ledger-row"><span>Energy &amp; operating cost</span><strong style="color:var(--red);">−₹180</strong></div>
              <div class="ledger-row total"><span>Gross contribution</span><span style="color:#15803D;">₹320</span></div>
            </div>
            <div class="ledger-box">
              <strong style="font-size:0.78rem; color:var(--navy); text-transform:uppercase; letter-spacing:0.05em;">3rd-Party Partner Model</strong>
              <div class="ledger-row"><span>Customer payment</span><strong>₹500</strong></div>
              <div class="ledger-row"><span>Partner settlement</span><strong>−₹470</strong></div>
              <div class="ledger-row total"><span>EVLOOM commission</span><span style="color:#15803D;">₹30 (6%)</span></div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title">Station Status Distribution</h3>
          <p class="card-sub">Live breakdown across all 37 Northeast India nodes</p>
          <div class="chart-box--sm" style="position:relative; height:195px;"><canvas id="opStatusChart"></canvas></div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h3 class="card-title">Station Directory (37 Active Records)</h3>
            <p class="card-sub">Filter by state, operational status or accounting model</p>
          </div>
          <div class="table-controls">
            <input type="search" class="ctrl-input" id="opSearch" placeholder="Search city, station, NH..." value="${esc(operatorFilter.search)}" />
            <select class="ctrl-select" id="opState">
              <option value="all">All 7 States</option>
              ${['Assam', 'Meghalaya', 'Tripura', 'Manipur', 'Mizoram', 'Nagaland', 'Arunachal Pradesh']
                .map((s) => `<option value="${s}" ${operatorFilter.state === s ? 'selected' : ''}>${s}</option>`)
                .join('')}
            </select>
            <select class="ctrl-select" id="opStatus">
              <option value="all">All Status</option>
              <option value="operational" ${operatorFilter.status === 'operational' ? 'selected' : ''}>Operational</option>
              <option value="high" ${operatorFilter.status === 'high' ? 'selected' : ''}>High Utilisation</option>
              <option value="maintenance" ${operatorFilter.status === 'maintenance' ? 'selected' : ''}>Maintenance</option>
              <option value="offline" ${operatorFilter.status === 'offline' ? 'selected' : ''}>Offline</option>
            </select>
          </div>
        </div>
        <div id="opTableMount"></div>
      </section>
    `;

    $('#opCenterSilchar')?.addEventListener('click', () => {
      if (activeMap) activeMap.flyTo([24.8333, 92.7789], 9, { duration: 1.1 });
    });

    const refreshOp = () => {
      operatorFilter.search = $('#opSearch').value.trim().toLowerCase();
      operatorFilter.state = $('#opState').value;
      operatorFilter.status = $('#opStatus').value;
      renderOperatorTable($('#opTableMount'));
    };
    $('#opSearch')?.addEventListener('input', refreshOp);
    $('#opState')?.addEventListener('change', refreshOp);
    $('#opStatus')?.addEventListener('change', refreshOp);

    initNeIndiaMap();
    renderOperatorStatusChart();
    renderOperatorTable($('#opTableMount'));
  }

  function initNeIndiaMap() {
    const mapEl = document.getElementById('neMapCanvas');
    if (!mapEl) return;
    if (typeof window.L === 'undefined') {
      mapEl.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#475569;padding:24px;text-align:center;">Leaflet map unavailable offline.</div>`;
      return;
    }
    if (activeMap) { activeMap.remove(); activeMap = null; }
    operatorMarkers = {};

    activeMap = window.L.map('neMapCanvas').setView([25.45, 92.95], 7);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 17
    }).addTo(activeMap);

    state.operator.stations.forEach((s) => {
      const pin = window.L.divIcon({
        className: '',
        html: `<div class="ev-marker-pin ev-marker-pin--${s.status}"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      });
      const m = window.L.marker([s.lat, s.lng], { icon: pin }).addTo(activeMap);
      m.bindTooltip(`<strong>${esc(s.name)}</strong> (${esc(s.city)})`, { direction: 'top', offset: [0, -8] });
      m.on('click', () => openStationDetailModal(s.id));
      operatorMarkers[s.id] = m;
    });
  }

  function renderOperatorStatusChart() {
    activeCharts.forEach((c) => c.destroy());
    activeCharts = [];
    const st = state.operator.stations;
    const counts = [
      st.filter((s) => s.status === 'operational').length,
      st.filter((s) => s.status === 'high').length,
      st.filter((s) => s.status === 'maintenance').length,
      st.filter((s) => s.status === 'offline').length
    ];
    makeChart('opStatusChart', {
      type: 'doughnut',
      data: {
        labels: ['Operational', 'High Utilisation', 'Maintenance', 'Offline'],
        datasets: [{ data: counts, backgroundColor: ['#16A34A', '#D97706', '#2563EB', '#DC2626'], borderWidth: 2, borderColor: '#FFFFFF' }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: { legend: { position: 'right', labels: { boxWidth: 12, font: { size: 12 } } } }
      }
    });
  }

  function renderOperatorTable(mount) {
    if (!mount) return;
    const rows = state.operator.stations.filter((s) => {
      if (operatorFilter.state !== 'all' && s.state !== operatorFilter.state) return false;
      if (operatorFilter.status !== 'all' && s.status !== operatorFilter.status) return false;
      if (
        operatorFilter.search &&
        !`${s.name} ${s.city} ${s.state} ${s.area}`.toLowerCase().includes(operatorFilter.search)
      )
        return false;
      return true;
    });

    const stLabelMap = { operational: 'Operational', high: 'High Utilisation', maintenance: 'Maintenance', offline: 'Offline' };
    const stClsMap = { operational: 'status-pill--green', high: 'status-pill--amber', maintenance: 'status-pill--blue', offline: 'status-pill--red' };

    mount.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Station</th>
              <th>City / State</th>
              <th>Model</th>
              <th>Chargers</th>
              <th>Daily Sessions</th>
              <th>Gross Revenue</th>
              <th>EVLOOM Net</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (s) => `
              <tr>
                <td><strong>${esc(s.name)}</strong><div style="font-size:0.72rem; color:var(--slate);">${esc(s.id)} · ${esc(s.area)}</div></td>
                <td>${esc(s.city)}<div style="font-size:0.72rem; color:var(--slate);">${esc(s.state)}</div></td>
                <td><span class="status-pill ${s.model === 'owned' ? 'status-pill--lime' : 'status-pill--slate'}" style="${s.model === 'owned' ? 'background:#101B2D;color:#B9F227;' : ''}">${s.model === 'owned' ? 'Owned' : 'Partner'}</span></td>
                <td>${s.chargers} (${s.capacityKw} kW)</td>
                <td>${s.dailySessions}</td>
                <td><strong>${inr(s.dailyRevenue)}</strong></td>
                <td style="color:#15803D; font-weight:700;">${inr(s.netContribution)}</td>
                <td><span class="status-pill ${stClsMap[s.status]}">${stLabelMap[s.status]}</span></td>
                <td><button type="button" class="btn btn--outline btn--sm" data-open-st="${s.id}">Manage</button></td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`;

    $$('[data-open-st]', mount).forEach((btn) => {
      btn.addEventListener('click', () => openStationDetailModal(btn.getAttribute('data-open-st')));
    });
  }

  function openStationDetailModal(id) {
    const s = state.operator.stations.find((x) => x.id === id);
    if (!s) return;
    const isOwned = s.model === 'owned';
    openModal(
      `${s.name} (${s.id})`,
      `${s.area} · ${s.city}, ${s.state} · ${s.connectors}`,
      `<div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px;">
        <div class="trust-item"><strong>${s.chargers} Bays</strong>${s.capacityKw} kW capacity</div>
        <div class="trust-item"><strong>${s.dailySessions}</strong>Daily sessions</div>
        <div class="trust-item"><strong>${s.utilisationPct}%</strong>Utilisation</div>
      </div>
      <div class="ledger-box">
        <strong style="font-size:0.78rem; text-transform:uppercase; color:var(--navy);">${isOwned ? 'EVLOOM-Owned TrailHub Accounting' : 'Third-Party Partner Accounting (6%)'}</strong>
        <div class="ledger-row"><span>Customer Payment (Daily Gross)</span><strong>${inr(s.dailyRevenue)}</strong></div>
        ${
          isOwned
            ? `<div class="ledger-row"><span>Energy &amp; Direct Operating Cost</span><strong style="color:var(--red);">−${inr(s.energyCost)}</strong></div>
               <div class="ledger-row total"><span>Gross Contribution</span><span style="color:#15803D;">${inr(s.netContribution)}</span></div>`
            : `<div class="ledger-row"><span>Partner Settlement</span><strong>−${inr(s.partnerSettlement)}</strong></div>
               <div class="ledger-row total"><span>EVLOOM Commission (6%)</span><span style="color:#15803D;">${inr(s.commission)}</span></div>`
        }
      </div>
      <div class="form-field">
        <label for="stStatusSelect">Update Operational Status (updates map &amp; KPIs live)</label>
        <select id="stStatusSelect" class="form-input">
          <option value="operational" ${s.status === 'operational' ? 'selected' : ''}>Operational</option>
          <option value="high" ${s.status === 'high' ? 'selected' : ''}>High Utilisation</option>
          <option value="maintenance" ${s.status === 'maintenance' ? 'selected' : ''}>Maintenance</option>
          <option value="offline" ${s.status === 'offline' ? 'selected' : ''}>Temporarily Offline</option>
        </select>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px;">
        <button type="button" class="btn btn--outline" id="stCancel">Close</button>
        <button type="button" class="btn btn--lime" id="stSave">Update Status</button>
      </div>`,
      true
    );
    $('#stCancel')?.addEventListener('click', closeModal);
    $('#stSave')?.addEventListener('click', () => {
      const next = $('#stStatusSelect').value;
      s.status = next;
      if (next === 'offline') { s.utilisationPct = 0; }
      else if (next === 'maintenance') { s.utilisationPct = 22; }
      else if (next === 'high') { s.utilisationPct = 84; }
      else if (s.utilisationPct < 40) { s.utilisationPct = 58; }
      saveState();
      closeModal();
      render();
      toast(`${s.name} updated to ${next.toUpperCase()} — map & KPIs synced.`);
    });
  }

  /* ------------------------------------------------------------------------
     Focused Secondary Pages (reuse rich live state cleanly)
     ------------------------------------------------------------------------ */
  function renderSimplePage(view, role, page) {
    if (page === 'notifications') {
      view.innerHTML = `
        <section class="card">
          <div class="card-head">
            <div><h3 class="card-title">Notifications Center</h3><p class="card-sub">Activity alerts across the EVLOOM demo prototype</p></div>
            <button type="button" class="btn btn--outline btn--sm" id="markAllRead">Mark all read</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${state.notifications.map((n) => `
              <div class="request-item" style="${n.unread ? 'border-left:4px solid #B9F227;' : ''}">
                <div><h4>${esc(n.title)}</h4><p>${esc(n.body)}</p></div>
                <span class="status-pill status-pill--slate">${esc(n.time)}</span>
              </div>`).join('')}
          </div>
        </section>`;
      $('#markAllRead')?.addEventListener('click', () => {
        state.notifications.forEach((n) => (n.unread = false));
        saveState();
        render();
        toast('All notifications marked read.');
      });
      return;
    }

    if (page === 'settings') {
      view.innerHTML = `
        <section class="card" style="max-width:640px;">
          <h3 class="card-title">Demo Workspace Settings</h3>
          <p class="card-sub">Changes persist locally inside your browser using localStorage.</p>
          <div class="ledger-box">
            <div class="ledger-row"><span>Active Role</span><strong>${ROLE_META[state.activeRole].label}</strong></div>
            <div class="ledger-row"><span>Driver Points Balance</span><strong>${num(state.driver.points.available)} pts</strong></div>
            <div class="ledger-row"><span>Nearby Silchar Hosts</span><strong>${state.nearbyHosts.length} simulated locations</strong></div>
            <div class="ledger-row"><span>Regional NE Stations</span><strong>${state.operator.stations.length} simulated stations</strong></div>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn--danger" id="settingsResetBtn">Reset All Demo Data</button>
            <a href="index.html" class="btn btn--outline">Back to Landing Page</a>
          </div>
        </section>`;
      $('#settingsResetBtn')?.addEventListener('click', resetDemo);
      return;
    }

    // Driver dedicated pages
    if (role === 'driver' && page === 'activity') {
      view.innerHTML = `
        <section class="card">
          <div class="card-head">
            <div><h3 class="card-title">My Charging Activity</h3><p class="card-sub">Full searchable charging session ledger for ${esc(state.driver.vehicle.model)}</p></div>
            <div class="table-controls">
              <input type="search" class="ctrl-input" id="actSearch" placeholder="Search location..." value="${esc(driverHistFilter.search)}" />
              <select class="ctrl-select" id="actMonth">
                <option value="all" ${driverHistFilter.month === 'all' ? 'selected' : ''}>All Dates</option>
                <option value="2026-12" ${driverHistFilter.month === '2026-12' ? 'selected' : ''}>December 2026</option>
                <option value="2026-11" ${driverHistFilter.month === '2026-11' ? 'selected' : ''}>November 2026</option>
              </select>
              <select class="ctrl-select" id="actStatus">
                <option value="all" ${driverHistFilter.status === 'all' ? 'selected' : ''}>All Status</option>
                <option value="Completed" ${driverHistFilter.status === 'Completed' ? 'selected' : ''}>Completed</option>
                <option value="Cancelled" ${driverHistFilter.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
              </select>
            </div>
          </div>
          <div id="actTableMount"></div>
        </section>`;
      const refreshAct = () => {
        driverHistFilter.search = $('#actSearch').value.trim().toLowerCase();
        driverHistFilter.month = $('#actMonth').value;
        driverHistFilter.status = $('#actStatus').value;
        renderDriverHistoryTable($('#actTableMount'));
      };
      $('#actSearch')?.addEventListener('input', refreshAct);
      $('#actMonth')?.addEventListener('change', refreshAct);
      $('#actStatus')?.addEventListener('change', refreshAct);
      renderDriverHistoryTable($('#actTableMount'));
      return;
    }

    if (role === 'driver' && page === 'points') {
      const pts = state.driver.points;
      const availRew = Math.floor(pts.available / 1000);
      view.innerHTML = `
        <section class="grid-2">
          <div class="card reward-card">
            <h3 class="card-title">EVLOOM Points Wallet</h3>
            <div class="reward-balance"><strong>${num(pts.available)}</strong><span>EVLOOM Points</span></div>
            <p style="font-size:0.86rem; color:#CBD5E1;">1,000 EVLOOM Points = 1 eligible free charging reward. You currently have <strong>${availRew} reward${availRew === 1 ? '' : 's'}</strong> ready to redeem.</p>
            <div class="reward-progress-bar"><div style="width:${Math.min(100, (pts.available % 1000) / 10)}%;"></div></div>
            <button type="button" class="btn btn--lime" id="ptsRedeemNow" ${availRew < 1 ? 'disabled style="opacity:0.45;"' : ''}>Redeem 1,000 Points Now</button>
          </div>
          <div class="card">
            <h3 class="card-title">Points Transaction Ledger</h3>
            <div class="table-wrap"><table class="data-table"><thead><tr><th>Activity</th><th>Date</th><th>Points</th></tr></thead><tbody>
              ${pts.history.map((h) => `<tr><td><strong>${esc(h.label)}</strong></td><td>${esc(h.date)}</td><td style="font-weight:700; color:${h.delta > 0 ? '#15803D' : 'var(--red)'};">${h.delta > 0 ? '+' : ''}${h.delta} pts</td></tr>`).join('')}
            </tbody></table></div>
          </div>
        </section>`;
      $('#ptsRedeemNow')?.addEventListener('click', openRedeemModal);
      return;
    }

    if (role === 'driver' && page === 'bookings') {
      view.innerHTML = `
        <section class="card">
          <div class="card-head"><div><h3 class="card-title">My Bookings</h3><p class="card-sub">Upcoming &amp; confirmed demo reservations</p></div>
          <button type="button" class="btn btn--lime btn--sm" id="bkNewBtn">+ Book Charger</button></div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${state.driver.bookings.map((b) => `<div class="request-item"><div><h4>${esc(b.location)}</h4><p>${esc(b.date)} · ${esc(b.time)} · ${esc(b.duration)} · Est. ${inr(b.estCost)}</p></div><span class="status-pill ${b.status === 'Confirmed' ? 'status-pill--green' : 'status-pill--amber'}">${esc(b.status)}</span></div>`).join('')}
          </div>
        </section>`;
      $('#bkNewBtn')?.addEventListener('click', () => { state.activePage = 'find'; saveState(); render(); });
      return;
    }

    if (role === 'driver' && page === 'membership') {
      const m = state.driver.membership;
      view.innerHTML = `
        <section class="card" style="max-width:620px;">
          <span class="status-pill status-pill--green" style="align-self:flex-start;">${esc(m.status)}</span>
          <h3 class="card-title" style="font-size:1.5rem;">${esc(m.plan)}</h3>
          <p class="card-sub">${esc(m.price)} · Next illustrative renewal: ${esc(m.renewal)}</p>
          <div class="ledger-box">
            <div class="ledger-row"><span>Extended booking access</span><strong>Included</strong></div>
            <div class="ledger-row"><span>RouteGuard journey planner</span><strong>Included</strong></div>
            <div class="ledger-row"><span>EVLOOM Points earning</span><strong>Active</strong></div>
          </div>
          <a href="index.html#membership" class="btn btn--outline" style="align-self:flex-start;">Compare Plans on Website</a>
        </section>`;
      return;
    }

    if (role === 'host' && page === 'host-points') {
      view.innerHTML = `
        <section class="card">
          <div class="card-head"><div><h3 class="card-title">Host EVLOOM Points (Non-Cash Rewards)</h3><p class="card-sub">Points earned separately from your INR monetary settlements</p></div>
          <strong style="font-family:var(--font-display); font-size:1.45rem; color:var(--navy);">${num(state.host.pointsBalance)} pts</strong></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Event</th><th>Date</th><th>Points</th></tr></thead><tbody>
            ${state.host.pointsHistory.map((p) => `<tr><td><strong>${esc(p.label)}</strong></td><td>${esc(p.date)}</td><td style="color:#15803D; font-weight:700;">+${p.delta} pts</td></tr>`).join('')}
          </tbody></table></div>
        </section>`;
      return;
    }

    // Fallback routes smoothly show that role's rich main overview
    if (role === 'driver') renderDriverOverview(view);
    else if (role === 'host') renderHostOverview(view);
    else if (role === 'business') renderBusinessOverview(view);
    else renderOperatorOverview(view);
  }

  /* ------------------------------------------------------------------------
     Main Render Router
     ------------------------------------------------------------------------ */
  function render() {
    cleanupView();
    syncChrome();
    const view = $('#mainView');
    const { activeRole: role, activePage: page } = state;

    if (role === 'driver') {
      if (page === 'overview') return renderDriverOverview(view);
      if (page === 'find') return renderFindCharging(view);
      return renderSimplePage(view, role, page);
    }
    if (role === 'host') {
      if (page === 'overview' || page === 'location' || page === 'requests' || page === 'earnings') return renderHostOverview(view);
      return renderSimplePage(view, role, page);
    }
    if (role === 'business') {
      if (page === 'overview' || page === 'locations' || page === 'analytics' || page === 'reports') return renderBusinessOverview(view);
      return renderSimplePage(view, role, page);
    }
    if (page === 'overview' || page === 'ne-map' || page === 'directory' || page === 'accounting') return renderOperatorOverview(view);
    return renderSimplePage(view, role, page);
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    state = window.EVLOOM_DATA.createInitialState();
    hostOriginMode = 'donbosco';
    hostFilter = 'nearest';
    hostSearch = '';
    operatorFilter = { state: 'all', status: 'all', model: 'all', search: '' };
    destroyPopovers();
    render();
    toast('All EVLOOM demo data reset to initial pitch state.');
  }

  /* ------------------------------------------------------------------------
     Chrome Event Bindings
     ------------------------------------------------------------------------ */
  function closeSidebarMobile() {
    $('#sidebar')?.classList.remove('open');
    $('#sidebarScrim')?.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  $('#mobileMenuBtn')?.addEventListener('click', () => {
    const open = !$('#sidebar').classList.contains('open');
    $('#sidebar').classList.toggle('open', open);
    $('#sidebarScrim').classList.toggle('open', open);
    document.body.classList.toggle('no-scroll', open);
  });
  $('#sidebarScrim')?.addEventListener('click', closeSidebarMobile);

  $('#roleSelect')?.addEventListener('change', (e) => switchRole(e.target.value));
  $$('[data-switch-role]').forEach((b) => b.addEventListener('click', () => switchRole(b.getAttribute('data-switch-role'))));

  function bindPopover(btnId, popId) {
    const btn = $('#' + btnId);
    const pop = $('#' + popId);
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !pop.classList.contains('open');
      destroyPopovers();
      if (willOpen) {
        pop.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  }
  bindPopover('pointsBtn', 'pointsPopover');
  bindPopover('notifBtn', 'notifPopover');
  bindPopover('helpBtn', 'helpPopover');
  bindPopover('profileBtn', 'profilePopover');

  $('#popoverGoPoints')?.addEventListener('click', () => {
    destroyPopovers();
    state.activePage = state.activeRole === 'host' ? 'host-points' : 'points';
    if (state.activeRole === 'business' || state.activeRole === 'operator') {
      state.activeRole = 'driver';
      state.activePage = 'points';
    }
    saveState();
    render();
  });

  $('#resetDemoBtn')?.addEventListener('click', resetDemo);
  $('#dashModalClose')?.addEventListener('click', closeModal);
  $('#dashModal')?.addEventListener('click', (e) => { if (e.target.id === 'dashModal') closeModal(); });

  $('#globalSearch')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = e.target.value.trim().toLowerCase();
      if (!q) return;
      if (state.activeRole === 'driver') {
        state.activePage = 'find';
        areaQueryInput = q;
        render();
        searchNortheastLocation(q);
      } else if (state.activeRole === 'operator') {
        operatorFilter.search = q;
        state.activePage = 'directory';
        render();
      } else {
        toast(`Filtered view for "${q}" (switch to Driver or Operator for full map search).`);
      }
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.popover-anchor')) destroyPopovers();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      destroyPopovers();
      closeModal();
      closeSidebarMobile();
    }
  });

  /* ------------------------------------------------------------------------
     Initial Boot
     ------------------------------------------------------------------------ */
  render();
  setTimeout(() => {
    $('#dashLoader')?.classList.add('hidden');
  }, 420);
})();

