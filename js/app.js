/* ==========================================================================
   EVLOOM — Interactive Application Logic
   All prototype/demo metrics, pricing, stations, and vehicle range profiles
   live inside EVLOOM_CONFIG below for straightforward future editing.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Editable Configuration & Illustrative Demo Data
     ------------------------------------------------------------------------ */
  const EVLOOM_CONFIG = {
    metrics: [
      { value: 'Coming at launch', label: 'Charging locations' },
      { value: 'Illustrative metric', label: 'Registered drivers' },
      { value: 'Open for EOI', label: 'Network partners' },
      { value: 'Pilot phase pending', label: 'Completed charging sessions' }
    ],

    // Configurable demo efficiency/range model for RouteGuard
    // Formula: estRangeKm = round(fullRangeKm * (batteryPct / 100) * tempFactor)
    // Reserve buffer defines Caution vs Safe margin thresholds.
    vehicles: {
      scooter: [
        {
          id: 'evloom-demo-ev',
          name: 'EVLOOM Demo EV (Scooter)',
          fullRangeKm: 92,
          usableFactor: 0.93, // models real-world conditions vs IDC (~28% => 24 km)
          efficiency: '29 Wh/km',
          connector: 'Type-2 / AC Socket',
          reserveKm: 12
        },
        {
          id: 'urban-commuter-s',
          name: 'Urban Commuter 3.4 kWh (Demo)',
          fullRangeKm: 112,
          usableFactor: 0.92,
          efficiency: '30 Wh/km',
          connector: 'Portable AC / 15A',
          reserveKm: 14
        },
        {
          id: 'city-range-s',
          name: 'City Range Plus 4.0 kWh (Demo)',
          fullRangeKm: 135,
          usableFactor: 0.91,
          efficiency: '31 Wh/km',
          connector: 'LECCS / AC Socket',
          reserveKm: 16
        }
      ],
      motorcycle: [
        {
          id: 'trail-moto-demo',
          name: 'EVLOOM Tourer Moto (Demo)',
          fullRangeKm: 165,
          usableFactor: 0.92,
          efficiency: '42 Wh/km',
          connector: 'Type-2 AC / Fast',
          reserveKm: 20
        },
        {
          id: 'highway-e-bike',
          name: 'Highway E-Bike 6.5 kWh (Demo)',
          fullRangeKm: 195,
          usableFactor: 0.9,
          efficiency: '46 Wh/km',
          connector: 'CCS2 / Type-2',
          reserveKm: 22
        }
      ],
      car: [
        {
          id: 'compact-ev-demo',
          name: 'EVLOOM Compact SUV (Demo)',
          fullRangeKm: 315,
          usableFactor: 0.9,
          efficiency: '132 Wh/km',
          connector: 'CCS2 DC / Type-2',
          reserveKm: 35
        },
        {
          id: 'longrange-sedan-demo',
          name: 'Long-Range Crossover (Demo)',
          fullRangeKm: 420,
          usableFactor: 0.91,
          efficiency: '141 Wh/km',
          connector: 'CCS2 DC / Type-2',
          reserveKm: 45
        }
      ]
    },

    // Realistic corridor demo routes (origin|destination normalised lowercase)
    routes: {
      'silchar|haflong': {
        distanceKm: 108,
        stops: [
          { name: 'EVLOOM Demo Hub — Kalain Corridor', km: 31, network: 'TrailHub', status: 'Host-updated', connectors: 'Type-2 / AC Socket · CCS2', note: 'Primary stop before hill ascent.' },
          { name: 'PartnerPoint — Harangajao Wayside (Demo)', km: 68, network: 'PartnerPoint', status: 'Host-updated', connectors: 'Type-2 / 15A AC', note: 'Hospitality bay along NH-27.' },
          { name: 'HomeHost — Haflong Viewpoint (Demo)', km: 102, network: 'HomeHost', status: 'Host-updated', connectors: 'AC Socket / Type-2', note: 'Pre-booking recommended.' }
        ]
      },
      'silchar|karimganj': {
        distanceKm: 54,
        stops: [
          { name: 'PartnerPoint — Badarpur Junction (Demo)', km: 22, network: 'PartnerPoint', status: 'Integrated demo', connectors: 'Type-2 / AC Socket', note: 'Commercial parking bay near rail junction.' },
          { name: 'HomeHost — Karimganj Station Rd (Demo)', km: 49, network: 'HomeHost', status: 'Host-updated', connectors: '15A AC / LECCS', note: 'Residential covered carport.' }
        ]
      },
      'silchar|shillong': {
        distanceKm: 214,
        stops: [
          { name: 'EVLOOM Demo Hub — Kalain Corridor', km: 31, network: 'TrailHub', status: 'Host-updated', connectors: 'Type-2 / CCS2', note: 'Pre-highway top-up point.' },
          { name: 'TrailHub — Ladrymbai Express (Demo)', km: 112, network: 'TrailHub', status: 'Integrated demo', connectors: 'CCS2 DC / Type-2', note: 'Fast corridor stop.' },
          { name: 'PartnerPoint — Jowai Plaza (Demo)', km: 162, network: 'PartnerPoint', status: 'Host-updated', connectors: 'Type-2 / 15A AC', note: 'Retail complex parking.' }
        ]
      },
      'silchar|guwahati': {
        distanceKm: 308,
        stops: [
          { name: 'EVLOOM Demo Hub — Kalain Corridor', km: 31, network: 'TrailHub', status: 'Host-updated', connectors: 'Type-2 / CCS2', note: 'Gateway charging bay.' },
          { name: 'TrailHub — Lumding Bypass (Demo)', km: 148, network: 'TrailHub', status: 'Integrated demo', connectors: 'CCS2 DC / Type-2', note: 'Planned corridor hub.' },
          { name: 'PartnerPoint — Nagaon Highway Inn (Demo)', km: 224, network: 'PartnerPoint', status: 'Host-updated', connectors: 'Type-2 / CCS2', note: 'Overnight & dining stop.' }
        ]
      },
      'guwahati|kaziranga': {
        distanceKm: 196,
        stops: [
          { name: 'PartnerPoint — Jagiroad Plaza (Demo)', km: 56, network: 'PartnerPoint', status: 'Integrated demo', connectors: 'Type-2 / CCS2', note: 'Highway cafe & rest stop.' },
          { name: 'TrailHub — Nagaon East (Demo)', km: 122, network: 'TrailHub', status: 'Host-updated', connectors: 'CCS2 DC / Type-2', note: 'Fast corridor bay.' },
          { name: 'PartnerPoint — Kohora Retreat (Demo)', km: 191, network: 'PartnerPoint', status: 'Host-updated', connectors: 'Type-2 / 15A AC', note: 'Hotel guest & visitor charging.' }
        ]
      }
    },

    demoStations: [
      {
        name: 'EVLOOM Demo Hub — Kalain Corridor',
        network: 'TrailHub',
        distance: '31 km from Silchar',
        connector: 'CCS2 DC 60 kW · Type-2 AC',
        fast: true,
        availability: 'Host-updated (Demo)',
        live: false,
        price: 'Illustrative tariff at launch'
      },
      {
        name: 'PartnerPoint — Badarpur Junction (Demo)',
        network: 'PartnerPoint',
        distance: '22 km from Silchar',
        connector: 'Type-2 AC 7.4 kW · 15A Socket',
        fast: false,
        availability: 'Integrated feed (Demo)',
        live: true,
        price: 'Illustrative tariff at launch'
      },
      {
        name: 'HomeHost — Meherpur Greenbay (Demo)',
        network: 'HomeHost',
        distance: '4.8 km from Silchar',
        connector: 'AC Socket 3.3 kW · LECCS',
        fast: false,
        availability: 'Host-updated (Demo)',
        live: false,
        price: 'Set by host · Demo listing'
      },
      {
        name: 'PartnerPoint — Tarapur Business Plaza (Demo)',
        network: 'PartnerPoint',
        distance: '6.2 km from Silchar',
        connector: 'Type-2 AC 11 kW · CCS2 30 kW',
        fast: true,
        availability: 'Integrated feed (Demo)',
        live: true,
        price: 'Commercial parking · Demo'
      },
      {
        name: 'TrailHub — Ladrymbai Express (Demo)',
        network: 'TrailHub',
        distance: '112 km corridor stop',
        connector: 'CCS2 DC 60 kW · Type-2 AC',
        fast: true,
        availability: 'Host-updated (Demo)',
        live: false,
        price: 'Illustrative tariff at launch'
      },
      {
        name: 'HomeHost — Haflong Viewpoint (Demo)',
        network: 'HomeHost',
        distance: '102 km corridor stop',
        connector: 'AC Socket 3.3 kW · Type-2',
        fast: false,
        availability: 'Host-updated (Demo)',
        live: false,
        price: 'Pre-booking concept'
      }
    ],

    plans: [
      {
        id: 'driver-free',
        category: 'Driver',
        name: 'Driver Free',
        role: 'driver',
        monthly: 0,
        annual: 0,
        annualDisplay: '₹0',
        badge: 'Starter',
        features: [
          'Basic charging discovery.',
          'Limited booking requests.',
          'Basic location information.'
        ],
        cta: 'Get Started'
      },
      {
        id: 'driver-plus',
        category: 'Driver',
        name: 'Driver Plus',
        role: 'driver',
        monthly: 79,
        annual: 699,
        badge: 'Popular',
        defaultSelected: true,
        features: [
          'Extended booking access.',
          'Advanced charging filters.',
          'RouteGuard access.',
          'Journey assistance features.'
        ],
        cta: 'Choose Driver Plus'
      },
      {
        id: 'host-standard',
        category: 'Host',
        name: 'Host Standard',
        role: 'host',
        monthly: 99,
        annual: 899,
        badge: '',
        features: [
          'Charging location listing.',
          'Booking management.',
          'Host dashboard.',
          'Basic listing visibility.'
        ],
        cta: 'Become a Host'
      },
      {
        id: 'host-pro',
        category: 'Host',
        name: 'Host Pro',
        role: 'host',
        monthly: 199,
        annual: 1799,
        badge: 'Best for Hosts',
        features: [
          'Enhanced listing visibility.',
          'Advanced host analytics.',
          'Promotional tools.',
          'Reduced platform commission where applicable.'
        ],
        cta: 'Choose Host Pro'
      },
      {
        id: 'duo-standard',
        category: 'Driver + Host',
        name: 'Duo Standard',
        role: 'host',
        monthly: 149,
        annual: 1299,
        badge: '',
        features: [
          'Driver and host account.',
          'Charging discovery.',
          'Host listing management.',
          'Combined dashboard.'
        ],
        cta: 'Choose Duo'
      },
      {
        id: 'duo-pro',
        category: 'Driver + Host',
        name: 'Duo Pro',
        role: 'host',
        monthly: 249,
        annual: 2299,
        badge: 'All-in-One',
        features: [
          'All Duo Standard features.',
          'Advanced analytics.',
          'Promotional benefits.',
          'Enhanced platform features.'
        ],
        cta: 'Choose Duo Pro'
      },
      {
        id: 'business-starter',
        category: 'Business',
        name: 'Business Starter',
        role: 'business',
        monthly: 999,
        annual: null, // Custom annual sales quote
        badge: 'Commercial',
        features: [
          'Business listing.',
          'Location management.',
          'Booking dashboard.',
          'Basic usage reporting.'
        ],
        cta: 'Contact Sales'
      }
    ],

    services: {
      homehost: {
        title: 'EVLOOM HomeHost',
        subtitle: 'Your charging space. A new opportunity.',
        description: 'HomeHost allows eligible residential or private charging hosts to list compatible charging equipment, define available hours and accept driver booking requests with transparent settlement workflows.',
        role: 'host',
        cta: 'Apply as a HomeHost',
        items: [
          { heading: 'Simple Listing Setup', text: 'Document your parking bay, charger rating, connector type and access instructions so compatible EV drivers know what to expect before arriving.' },
          { heading: 'Full Availability Control', text: 'Toggle open time windows, approve booking requests manually or pause listings anytime you need personal access to your charger.' },
          { heading: 'Host Earnings Dashboard', text: 'Track session summaries, platform fees and eligible settlements in one clean interface (available at network launch).' }
        ]
      },
      partnerpoint: {
        title: 'EVLOOM PartnerPoint',
        subtitle: 'Turn your location into a charging destination.',
        description: 'Built for hotels, restaurants, shopping centres, parking operators, dealerships and offices looking to attract EV drivers and manage on-site charging facilities cleanly.',
        role: 'business',
        cta: 'Become a Partner',
        items: [
          { heading: 'Commercial Visibility', text: 'Surface your charging bays to nearby drivers filtering by connector compatibility, amenities and route position.' },
          { heading: 'Booking & Bay Management', text: 'Prevent unexpected congestion with scheduled charging requests, operating hours and staff oversight tools.' },
          { heading: 'Analytics & Partnerships', text: 'Review usage patterns, peak arrival times and explore co-branded charging expansion opportunities with EVLOOM.' }
        ]
      },
      trailhub: {
        title: 'EVLOOM TrailHub',
        subtitle: 'Strategically placed. Ready for the journey.',
        description: 'TrailHub represents EVLOOM’s corridor-focused charging hub concept, prioritising important intercity links and underserved routes where charging confidence matters most.',
        role: 'business',
        cta: 'Discuss a TrailHub Site',
        items: [
          { heading: 'Route-Oriented Placement', text: 'Selected around highway transitions, hill-road gateways and distance gaps to reduce range anxiety for two- and four-wheel EVs.' },
          { heading: 'Mixed Charging Options', text: 'Designed to combine fast DC and reliable AC options so multiple EV categories can top up efficiently.' },
          { heading: 'Network Expansion', text: 'Site owners, highway plazas and infrastructure investors can register interest for future TrailHub corridors.' }
        ]
      },
      routeguard: {
        title: 'EVLOOM RouteGuard',
        subtitle: 'Know your range before the road runs out.',
        description: 'An intelligent journey-assistance concept designed to compare estimated remaining range against compatible chargers along a route before entering low-coverage corridors.',
        role: 'driver',
        cta: 'Try RouteGuard Demo',
        scrollTo: '#routeguard',
        items: [
          { heading: 'Configurable Range Model', text: 'Evaluates vehicle battery capacity, current state of charge and reserve buffer to warn before margin turns critical.' },
          { heading: 'Honest Data Connectivity', text: 'This web prototype uses manual entry or simulated telemetry. Live battery reading requires supported OEM APIs, telematics or compatible hardware.' },
          { heading: 'Always Guidance Only', text: 'Terrain, traffic, load, weather and riding style directly impact real range. Drivers should always follow manufacturer battery warnings.' }
        ]
      }
    },

    guides: {
      driver: {
        title: 'Driver Guide',
        subtitle: 'Everything drivers need to discover, book and plan smarter EV journeys.',
        role: 'driver',
        cta: 'Join as a Driver',
        articles: [
          { heading: 'How to find charging locations', text: 'Open the Charging Finder to browse locations across HomeHost, PartnerPoint and TrailHub. Filter by network type or DC fast charging where available.' },
          { heading: 'How to check vehicle compatibility', text: 'Select your EV category and connector profile during onboarding. Each listing clearly labels connector standards such as 15A AC Socket, LECCS, Type-2 or CCS2.' },
          { heading: 'How to book a charging session', text: 'Choose a compatible time window, review whether availability is host-updated or live-integrated, confirm estimated tariff and submit your request.' },
          { heading: 'How to use RouteGuard', text: 'Enter your current battery percentage (or simulated telemetry mode), select origin and destination, and review Safe, Caution or Charging Gap alerts before departure.' },
          { heading: 'How to manage subscriptions', text: 'Start on Driver Free or upgrade to Driver Plus for extended booking tools and RouteGuard features. Monthly and illustrative annual plans can be adjusted inside your account.' }
        ]
      },
      host: {
        title: 'Host Guide',
        subtitle: 'Steps for listing a private or residential charging space on EVLOOM.',
        role: 'host',
        cta: 'Register as a Host',
        articles: [
          { heading: 'How to register as a host', text: 'Create a Host profile via Get Started, provide basic contact details and confirm eligibility for your charging location and power supply.' },
          { heading: 'How to list charging equipment', text: 'Enter accurate charger wattage, connector type, parking clearance, photo verification and safe access instructions.' },
          { heading: 'How to manage availability', text: 'Set recurring open hours and update live status honestly whenever your charger is temporarily unavailable or occupied.' },
          { heading: 'How booking settlements work', text: 'Completed bookings generate a clear statement summarising session value, applicable platform fee and eligible payout schedule once the live payment system launches.' }
        ]
      },
      business: {
        title: 'Business Guide',
        subtitle: 'Onboard commercial sites onto EVLOOM PartnerPoint.',
        role: 'business',
        cta: 'Partner With EVLOOM',
        articles: [
          { heading: 'How to register a commercial location', text: 'Submit your business category (hotel, mall, restaurant, dealership or parking facility), street location and primary contact through the Business onboarding tab.' },
          { heading: 'How to add charging facilities', text: 'Detail the number of bays, AC/DC charger specs, operating schedule and on-site amenities drivers can use while charging.' },
          { heading: 'How to manage bookings', text: 'Assign staff permissions to confirm requests, update bay status and coordinate peak commercial traffic cleanly.' },
          { heading: 'How to access business analytics', text: 'Monitor utilisation trends, repeat driver visits and booking performance inside the Business dashboard (planned for platform release).' }
        ]
      }
    },

    legal: {
      privacy: {
        title: 'Privacy Policy (Prototype Notice)',
        subtitle: 'Placeholder legal document for the EVLOOM demonstration website.',
        paragraphs: [
          'This website is a prototype concept demonstration for EVLOOM. No forms on this site transmit personal data to external servers, process payments, or store tracking cookies.',
          'Before commercial launch, EVLOOM will publish a complete Privacy Policy covering account data, booking history, optional vehicle telematics consent, location permissions and data retention rules.',
          'Any names, emails or preferences submitted into demo modals exist solely within your current browser session for UI preview purposes.'
        ]
      },
      terms: {
        title: 'Terms and Conditions (Prototype Notice)',
        subtitle: 'Placeholder terms outlining illustrative prototype information.',
        paragraphs: [
          'All pricing figures, demo stations, vehicle efficiency profiles and metrics displayed on this site are illustrative placeholders designed to demonstrate the EVLOOM network concept.',
          'RouteGuard provides estimated range guidance only. Drivers remain solely responsible for monitoring actual battery charge levels, observing vehicle manufacturer warnings and complying with road safety regulations.',
          'Listed third-party brand names represent prospective ecosystem compatibility targets and do not indicate endorsed or active partnerships.'
        ]
      },
      refund: {
        title: 'Refund Policy (Prototype Notice)',
        subtitle: 'No real payments are processed in this demonstration.',
        paragraphs: [
          'Because this prototype does not process live payments or subscriptions, no charges occur when selecting a membership plan or submitting a demo booking request.',
          'At commercial launch, a transparent refund policy will govern cancelled charging reservations, failed charging sessions, host cancellations and membership billing adjustments.'
        ]
      }
    },

    faqs: [
      {
        q: 'What is EVLOOM?',
        a: 'EVLOOM is a connected EV charging access network concept designed to bring EV drivers, private charging hosts, commercial destinations and corridor charging hubs onto one unified digital platform.'
      },
      {
        q: 'How does EVLOOM work?',
        a: 'Drivers discover compatible charging locations, check whether status is live-integrated or host-updated, request a booking and plan routes using RouteGuard. Hosts and businesses list charging facilities, manage availability and oversee bookings through one platform.'
      },
      {
        q: 'Can I find charging stations for my vehicle?',
        a: 'Yes. EVLOOM is structured around electric scooters, electric motorcycles and electric cars. During onboarding you select your vehicle profile so discovery filters highlight compatible connectors.'
      },
      {
        q: 'How does vehicle compatibility work?',
        a: 'Each charging listing clearly documents its connector type and output rating (for example 15A AC Socket, LECCS, Type-2 AC or CCS2 DC). Matching this against your vehicle profile helps reduce arrival surprises.'
      },
      {
        q: 'What is RouteGuard?',
        a: 'RouteGuard is EVLOOM’s journey-assistance feature that compares your estimated remaining range with compatible charging stops along a selected corridor, alerting you in advance if a charging gap lies ahead.'
      },
      {
        q: 'Does RouteGuard connect directly to my vehicle?',
        a: 'Live battery integration depends on supported vehicle data access (such as OEM APIs, vehicle telematics or compatible Bluetooth/OBD hardware). A standard website cannot universally read live battery levels over Bluetooth from every EV. This web demo uses manually entered or simulated telemetry.'
      },
      {
        q: 'Does EVLOOM provide real-time charging availability?',
        a: 'EVLOOM distinguishes clearly between live integrated availability (available only where stations provide an active data feed) and host-updated availability (maintained directly by individual hosts or commercial partners). Universal real-time availability is not claimed without an active integration.'
      },
      {
        q: 'Can I register as a charging host?',
        a: 'Yes — eligible hosts can submit an expression of interest through the Get Started modal under the Host tab, detailing their city, charger type and parking space.'
      },
      {
        q: 'Can a business list its charging facility?',
        a: 'Absolutely. Hotels, restaurants, malls, offices, dealerships and parking operators can apply through EVLOOM PartnerPoint to make commercial charging bays discoverable to EV drivers.'
      },
      {
        q: 'How do bookings and payments work?',
        a: 'At platform launch, drivers will book available time slots and complete digital session payments inside EVLOOM, with eligible settlements routed to hosts and business partners. This prototype simulates the booking flow without charging real money.'
      },
      {
        q: 'How can I become a network partner?',
        a: 'Select "Become a Network Partner" or open the Business tab in Get Started to submit your location details and discuss PartnerPoint or TrailHub collaboration opportunities.'
      },
      {
        q: 'What membership plans are available?',
        a: 'Illustrative plans include Driver Free (₹0), Driver Plus (₹79/mo or ₹699/yr), Host Standard (₹99/mo or ₹899/yr), Host Pro (₹199/mo or ₹1,799/yr), Duo Standard (₹149/mo or ₹1,299/yr), Duo Pro (₹249/mo or ₹2,299/yr) and Business Starter (₹999/mo).'
      }
    ]
  };

  /* ------------------------------------------------------------------------
     2. Utility Helpers
     ------------------------------------------------------------------------ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(message) {
    const toast = $('#toast');
    const text = $('#toastText');
    if (!toast || !text) return;
    text.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  }

  function formatINR(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
  }

  /* ------------------------------------------------------------------------
     3. Header Scroll, Mobile Menu & Active Section Highlighting
     ------------------------------------------------------------------------ */
  const siteHeader = $('#siteHeader');
  const hero = $('.hero');
  const navToggle = $('#navToggle');
  const navToggleIcon = $('#navToggleIcon');
  const mobileMenu = $('#mobileMenu');

  function handleScroll() {
    if (window.scrollY > 36) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (hero) {
    requestAnimationFrame(() => hero.classList.add('is-ready'));
  }

  function setMobileMenu(open) {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('no-scroll', open);
    if (navToggleIcon) {
      navToggleIcon.innerHTML = open
        ? '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'
        : '<line x1="4" y1="7" x2="20" y2="7"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="17" x2="20" y2="17"></line>';
    }
  }

  navToggle?.addEventListener('click', () => {
    setMobileMenu(!mobileMenu.classList.contains('open'));
  });

  $$('[data-mobile-link], [data-close-mobile]').forEach((el) => {
    el.addEventListener('click', () => setMobileMenu(false));
  });

  // Active nav highlighting on scroll
  const navLinks = $$('[data-nav-link]');
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? $(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const targetHref = '#' + entry.target.id;
            navLinks.forEach((lnk) => {
              lnk.classList.toggle('active', lnk.getAttribute('href') === targetHref);
            });
          }
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0.01 }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. Scroll-triggered Reveals
     ------------------------------------------------------------------------ */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ------------------------------------------------------------------------
     5. Render Editable Metrics Strip
     ------------------------------------------------------------------------ */
  const metricsGrid = $('#metricsGrid');
  if (metricsGrid) {
    metricsGrid.innerHTML = EVLOOM_CONFIG.metrics
      .map(
        (m) => `
        <div class="metric-item">
          <div class="metric-value">${m.value}</div>
          <div class="metric-label">${m.label}</div>
        </div>`
      )
      .join('');
  }

  /* ------------------------------------------------------------------------
     6. RouteGuard Interactive Demo
     ------------------------------------------------------------------------ */
  const rgState = {
    type: 'scooter',
    modelId: 'evloom-demo-ev',
    battery: 28,
    origin: 'Silchar',
    dest: 'Haflong',
    sourceMode: 'manual',
    selectedStopIdx: 0
  };

  const rgWorkbench = $('#rgWorkbench');
  const rgStage = $('#rgStage');
  const rgModelSelect = $('#rgModel');
  const rgBatterySlider = $('#rgBattery');
  const rgBatteryLabel = $('#rgBatteryLabel');
  const rgBatteryPct = $('#rgBatteryPct');
  const rgBatteryFill = $('#rgBatteryFill');
  const rgOriginInput = $('#rgOrigin');
  const rgDestInput = $('#rgDest');
  const rgSourceNote = $('#rgSourceNote');
  const rgMapSvg = $('#rgMapSvg');

  function populateModels() {
    const list = EVLOOM_CONFIG.vehicles[rgState.type] || [];
    rgModelSelect.innerHTML = list
      .map((v) => `<option value="${v.id}">${v.name} — ${v.fullRangeKm} km max</option>`)
      .join('');
    if (!list.some((v) => v.id === rgState.modelId)) {
      rgState.modelId = list[0]?.id || '';
    }
    rgModelSelect.value = rgState.modelId;
  }

  function getActiveVehicle() {
    const list = EVLOOM_CONFIG.vehicles[rgState.type] || [];
    return list.find((v) => v.id === rgState.modelId) || list[0];
  }

  function resolveRoute(originRaw, destRaw) {
    const o = (originRaw || 'Silchar').trim() || 'Silchar';
    const d = (destRaw || 'Haflong').trim() || 'Haflong';
    const key = `${o.toLowerCase()}|${d.toLowerCase()}`;
    const revKey = `${d.toLowerCase()}|${o.toLowerCase()}`;

    if (EVLOOM_CONFIG.routes[key]) {
      return { origin: o, dest: d, ...EVLOOM_CONFIG.routes[key] };
    }
    if (EVLOOM_CONFIG.routes[revKey]) {
      const r = EVLOOM_CONFIG.routes[revKey];
      return {
        origin: o,
        dest: d,
        distanceKm: r.distanceKm,
        stops: r.stops
          .map((s) => ({ ...s, km: Math.max(8, r.distanceKm - s.km) }))
          .sort((a, b) => a.km - b.km)
      };
    }

    // Deterministic fallback for custom user-entered routes
    const hash = Array.from(key).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const distanceKm = 62 + (hash % 150);
    const s1 = Math.round(distanceKm * 0.34);
    const s2 = Math.round(distanceKm * 0.71);
    return {
      origin: o,
      dest: d,
      distanceKm,
      stops: [
        { name: `TrailHub — ${o} Outskirts (Demo)`, km: s1, network: 'TrailHub', status: 'Host-updated', connectors: 'CCS2 / Type-2', note: 'Simulated corridor checkpoint.' },
        { name: `PartnerPoint — Mid-Corridor Bay (Demo)`, km: s2, network: 'PartnerPoint', status: 'Host-updated', connectors: 'Type-2 / AC Socket', note: 'Illustrative wayside stop.' }
      ]
    };
  }

  function renderRouteMap(route, estRangeKm, stateKey, activeStopIdx) {
    if (!rgMapSvg) return;
    const W = 720;
    const padX = 56;
    const spanX = W - padX * 2;
    const total = Math.max(route.distanceKm, 1);

    // Subtle elevation corridor curve
    const getPos = (km) => {
      const t = Math.min(Math.max(km / total, 0), 1);
      const x = padX + t * spanX;
      const y = 104 - Math.sin(t * Math.PI * 1.15) * 24 + Math.cos(t * Math.PI * 2.2) * 8;
      return { x, y, t };
    };

    const points = [];
    for (let i = 0; i <= 40; i++) {
      const p = getPos((i / 40) * total);
      points.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
    }
    const basePath = points.join(' ');

    const reachRatio = Math.min(Math.max(estRangeKm / total, 0), 1);
    const reachPoints = [];
    const steps = Math.max(2, Math.round(reachRatio * 40));
    for (let i = 0; i <= steps; i++) {
      const p = getPos((Math.min(i / 40, reachRatio)) * total);
      reachPoints.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
    }
    const reachPath = reachPoints.join(' ');
    const reachEnd = getPos(Math.min(estRangeKm, total));

    const firstStop = route.stops[0];
    const gapExists = estRangeKm < firstStop.km;
    const gapPoints = [];
    if (gapExists) {
      const gSteps = 14;
      for (let i = 0; i <= gSteps; i++) {
        const km = estRangeKm + (firstStop.km - estRangeKm) * (i / gSteps);
        const p = getPos(km);
        gapPoints.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
      }
    }

    const reachColor = stateKey === 'safe' ? '#B9F227' : stateKey === 'caution' ? '#F59E0B' : '#EF4444';

    const stopNodes = route.stops
      .map((s, idx) => {
        const p = getPos(s.km);
        const isActive = idx === activeStopIdx;
        const reachable = estRangeKm >= s.km;
        const strokeCol = reachable ? '#B9F227' : '#F59E0B';
        return `
          <g class="rg-stop-marker" data-stop-idx="${idx}" style="cursor:pointer;">
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isActive ? 16 : 11}" fill="rgba(11,18,32,0.8)" stroke="${strokeCol}" stroke-width="${isActive ? 2.5 : 1.5}" opacity="${isActive ? 1 : 0.72}" />
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${strokeCol}" />
            <text x="${p.x.toFixed(1)}" y="${(p.y - 22).toFixed(1)}" text-anchor="middle" fill="${isActive ? '#FFFFFF' : '#CBD5E1'}" font-family="Manrope, sans-serif" font-size="11" font-weight="700">${s.km} km</text>
            <text x="${p.x.toFixed(1)}" y="${(p.y + 34).toFixed(1)}" text-anchor="middle" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">${s.network}</text>
          </g>
        `;
      })
      .join('');

    const originPos = getPos(0);
    const destPos = getPos(total);

    rgMapSvg.innerHTML = `
      <defs>
        <pattern id="rgGrid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(255,255,255,0.035)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect x="0" y="0" width="720" height="196" fill="url(#rgGrid)" rx="10" />
      <path d="${basePath}" fill="none" stroke="rgba(148,163,184,0.28)" stroke-width="6" stroke-linecap="round" />
      <path d="${reachPath}" fill="none" stroke="${reachColor}" stroke-width="6" stroke-linecap="round" />
      ${gapExists ? `<path d="${gapPoints.join(' ')}" fill="none" stroke="#EF4444" stroke-width="3.5" stroke-dasharray="6 6" stroke-linecap="round" />` : ''}

      <!-- Reach Limit Indicator -->
      <line x1="${reachEnd.x.toFixed(1)}" y1="${(reachEnd.y - 18).toFixed(1)}" x2="${reachEnd.x.toFixed(1)}" y2="${(reachEnd.y + 18).toFixed(1)}" stroke="${reachColor}" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.85" />
      <text x="${Math.min(Math.max(reachEnd.x, 70), 650).toFixed(1)}" y="176" text-anchor="middle" fill="${reachColor}" font-family="Manrope, sans-serif" font-size="11" font-weight="700">Est. range: ${estRangeKm} km</text>

      <!-- Origin Marker -->
      <circle cx="${originPos.x.toFixed(1)}" cy="${originPos.y.toFixed(1)}" r="8" fill="#FFFFFF" stroke="#101B2D" stroke-width="2.5" />
      <text x="${originPos.x.toFixed(1)}" y="${(originPos.y + 28).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-family="Manrope, sans-serif" font-size="11" font-weight="700">${escapeHtml(route.origin)}</text>

      <!-- Destination Marker -->
      <circle cx="${destPos.x.toFixed(1)}" cy="${destPos.y.toFixed(1)}" r="8" fill="#101B2D" stroke="#CBD5E1" stroke-width="2.5" />
      <text x="${destPos.x.toFixed(1)}" y="${(destPos.y + 28).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-family="Manrope, sans-serif" font-size="11" font-weight="700">${escapeHtml(route.dest)}</text>
      <text x="${destPos.x.toFixed(1)}" y="${(destPos.y - 18).toFixed(1)}" text-anchor="middle" fill="#94A3B8" font-family="Inter, sans-serif" font-size="10">${route.distanceKm} km</text>

      ${stopNodes}
    `;

    $$('.rg-stop-marker', rgMapSvg).forEach((node) => {
      node.addEventListener('click', () => {
        rgState.selectedStopIdx = Number(node.getAttribute('data-stop-idx')) || 0;
        updateRouteGuard();
      });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function updateRouteGuard(pulse = false) {
    const vehicle = getActiveVehicle();
    if (!vehicle) return;

    const route = resolveRoute(rgState.origin, rgState.dest);
    const firstStop = route.stops[0];
    const safeIdx = Math.min(rgState.selectedStopIdx, route.stops.length - 1);
    const selectedStop = route.stops[safeIdx] || firstStop;

    // Configurable efficiency / range model
    const estRangeKm = Math.round(vehicle.fullRangeKm * (rgState.battery / 100) * vehicle.usableFactor);
    const marginKm = estRangeKm - firstStop.km;

    // Determine 3 RouteGuard states
    let stateKey = 'safe';
    let statusLabel = 'Safe Route';
    let alertTag = 'ROUTEGUARD CLEAR';
    let alertTitle = 'Compatible stop comfortably within range.';
    let alertText = `Your estimated range (${estRangeKm} km) reaches ${firstStop.name} (${firstStop.km} km away) with a healthy reserve buffer.`;
    let alertAction = 'Proceed as planned and confirm host-updated status prior to arrival.';
    let vdmHead = 'ROUTE CLEAR';
    let vdmSub = `Stop ahead: ${firstStop.km} km`;
    let batColor = '#B9F227';

    if (marginKm < 0) {
      stateKey = 'danger';
      statusLabel = 'Charging Gap';
      alertTag = 'ROUTEGUARD ALERT';
      alertTitle = 'Charging gap detected ahead.';
      alertText = 'Charging gap detected. Your estimated range may not be sufficient to reach the next compatible charging location.';
      alertAction = 'Recommended action: Find a charging location before continuing.';
      vdmHead = 'CHARGE BEFORE CONTINUING';
      vdmSub = `Next compatible stop: ${firstStop.km} km`;
      batColor = '#EF4444';
    } else if (marginKm < vehicle.reserveKm) {
      stateKey = 'caution';
      statusLabel = 'Caution';
      alertTag = 'ROUTEGUARD CAUTION';
      alertTitle = 'Remaining range approaching next charger.';
      alertText = `You have roughly ${marginKm} km of estimated buffer before reaching ${firstStop.name} (${firstStop.km} km away). Terrain, speed or load could narrow this margin.`;
      alertAction = 'Recommended action: Conserve energy or top up nearby before departing.';
      vdmHead = 'PLAN A TOP-UP SOON';
      vdmSub = `Margin: +${marginKm} km to stop`;
      batColor = '#F59E0B';
    }

    // Update container state class
    rgWorkbench.classList.remove('rg-state-safe', 'rg-state-caution', 'rg-state-danger');
    rgWorkbench.classList.add(`rg-state-${stateKey}`);

    // Controls
    rgBatteryLabel.textContent = `${rgState.battery}%`;
    rgBatteryPct.textContent = `${rgState.battery}%`;
    rgBatteryFill.style.width = `${Math.max(rgState.battery, 2)}%`;
    rgBatteryFill.style.backgroundColor = batColor;

    // KPIs
    $('#rgEstRange').textContent = `${estRangeKm} km`;
    $('#rgEffNote').textContent = `${vehicle.efficiency} demo · ${rgState.battery}% SoC`;
    $('#rgNextDist').textContent = `${firstStop.km} km`;
    $('#rgNextConnector').textContent = vehicle.connector;
    $('#rgMargin').textContent = `${marginKm >= 0 ? '+' : ''}${marginKm} km`;
    $('#rgTripTotal').textContent = `Demo route: ${route.distanceKm} km`;
    $('#rgStatusBadge').textContent = statusLabel;
    $('#rgMapRouteLabel').textContent = `${route.origin} → ${route.dest} Corridor (Simulated Map)`;

    // Alerts
    $('#rgAlertTag').textContent = alertTag;
    $('#rgAlertTitle').textContent = alertTitle;
    $('#rgAlertText').textContent = alertText;
    $('#rgAlertAction').textContent = alertAction;
    $('#vdmHeadline').textContent = vdmHead;
    $('#vdmSub').textContent = vdmSub;
    $('#vdmRange').textContent = String(estRangeKm);

    // Stop info
    $('#rgSelectedStopInfo').innerHTML = `Selected stop: <strong>${escapeHtml(selectedStop.name)}</strong> (${selectedStop.km} km · ${selectedStop.connectors} · Demo availability: ${selectedStop.status})`;

    renderRouteMap(route, estRangeKm, stateKey, safeIdx);

    if (pulse && rgStage) {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      $('#rgUpdatedAt').textContent = `Recalculated ${now} (sim)`;
      rgStage.classList.remove('rg-recalc-pulse');
      void rgStage.offsetWidth;
      rgStage.classList.add('rg-recalc-pulse');
    }
  }

  // Bind RouteGuard events
  $$('[data-vehicle-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('[data-vehicle-type]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      rgState.type = btn.getAttribute('data-vehicle-type');
      populateModels();
      updateRouteGuard(true);
    });
  });

  rgModelSelect?.addEventListener('change', (e) => {
    rgState.modelId = e.target.value;
    updateRouteGuard(true);
  });

  rgBatterySlider?.addEventListener('input', (e) => {
    rgState.battery = Number(e.target.value);
    updateRouteGuard(false);
  });

  rgOriginInput?.addEventListener('change', (e) => {
    rgState.origin = e.target.value;
    rgState.selectedStopIdx = 0;
    updateRouteGuard(true);
  });

  rgDestInput?.addEventListener('change', (e) => {
    rgState.dest = e.target.value;
    rgState.selectedStopIdx = 0;
    updateRouteGuard(true);
  });

  const SOURCE_NOTES = {
    manual: 'Manual prototype mode: adjust the slider above to model your current state of charge. Not connected to live vehicle telemetry.',
    simulated: 'Simulated telemetry mode: loaded a sample demo battery snapshot (42% SoC) for illustration. No vehicle hardware is paired.',
    integration: 'Future integration concept: live state-of-charge sync requires supported OEM APIs, vehicle telematics, or compatible Bluetooth/OBD hardware. Universal browser Bluetooth pairing is not supported across all EVs.'
  };

  $$('[data-source-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('[data-source-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.getAttribute('data-source-mode');
      rgState.sourceMode = mode;
      rgSourceNote.textContent = SOURCE_NOTES[mode] || SOURCE_NOTES.manual;
      if (mode === 'simulated') {
        rgState.battery = 42;
        rgBatterySlider.value = '42';
        showToast('Loaded simulated vehicle telemetry snapshot (42% demo SoC).');
      } else if (mode === 'integration') {
        showToast('Showing future OEM API / telematics integration concept.');
      }
      updateRouteGuard(true);
    });
  });

  $('#rgRecalcBtn')?.addEventListener('click', () => {
    rgState.origin = rgOriginInput.value || 'Silchar';
    rgState.dest = rgDestInput.value || 'Haflong';
    updateRouteGuard(true);
    showToast('RouteGuard corridor estimate recalculated.');
  });

  populateModels();
  updateRouteGuard(false);

  /* ------------------------------------------------------------------------
     7. How EVLOOM Works — Mobile Tabs
     ------------------------------------------------------------------------ */
  $$('[data-journey-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-journey-tab');
      $$('[data-journey-tab]').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      $$('[data-journey-panel]').forEach((p) => {
        p.classList.toggle('mobile-active', p.getAttribute('data-journey-panel') === target);
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Slideable Membership Carousel + Monthly/Annual Toggle
     ------------------------------------------------------------------------ */
  let billingMode = 'monthly';
  let selectedPlanId = 'driver-plus';
  const membershipTrack = $('#membershipTrack');
  const membershipViewport = $('#membershipViewport');
  const carouselDots = $('#carouselDots');
  const carouselPrev = $('#carouselPrev');
  const carouselNext = $('#carouselNext');

  function renderPlans() {
    if (!membershipTrack) return;
    membershipTrack.innerHTML = EVLOOM_CONFIG.plans
      .map((plan) => {
        const isAnnual = billingMode === 'annual';
        let priceText = '';
        let periodText = '';
        let altNote = '';

        if (plan.monthly === 0) {
          priceText = '₹0';
          periodText = isAnnual ? '/year' : '/month';
          altNote = 'Free forever starter tier (illustrative)';
        } else if (isAnnual && plan.annual !== null) {
          priceText = formatINR(plan.annual);
          periodText = '/year';
          altNote = `Equivalent to ~${formatINR(Math.round(plan.annual / 12))}/mo · was ${formatINR(plan.monthly * 12)}/yr`;
        } else if (isAnnual && plan.annual === null) {
          priceText = formatINR(plan.monthly);
          periodText = '/month';
          altNote = 'Custom annual commercial pricing via sales';
        } else {
          priceText = formatINR(plan.monthly);
          periodText = '/month';
          altNote = plan.annual ? `Or ${formatINR(plan.annual)}/year on annual billing` : 'Illustrative commercial tier';
        }

        const isSelected = plan.id === selectedPlanId;
        const btnClass = isSelected ? 'btn btn--lime btn--sm' : 'btn btn--navy btn--sm';

        return `
          <article class="plan-card ${isSelected ? 'is-selected' : ''}" data-plan-card="${plan.id}">
            <div class="plan-top">
              <span class="plan-category">${plan.category}</span>
              ${plan.badge ? `<span class="plan-badge">${plan.badge}</span>` : ''}
            </div>
            <h3 class="plan-name">${plan.name}</h3>
            <div class="plan-price-row">
              <span class="plan-price">${priceText}</span>
              <span class="plan-period">${periodText}</span>
            </div>
            <p class="plan-alt-note">${altNote}</p>
            <ul class="plan-features">
              ${plan.features
                .map(
                  (f) => `<li>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                    <span>${f}</span>
                  </li>`
                )
                .join('')}
            </ul>
            <button type="button" class="${btnClass}" data-select-plan="${plan.id}" data-plan-role="${plan.role}">
              ${plan.cta}
            </button>
          </article>
        `;
      })
      .join('');

    // Highlight card on click
    $$('[data-plan-card]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-select-plan]')) return;
        selectedPlanId = card.getAttribute('data-plan-card');
        $$('[data-plan-card]').forEach((c) => {
          const active = c === card;
          c.classList.toggle('is-selected', active);
          const ctaBtn = $('[data-select-plan]', c);
          if (ctaBtn) {
            ctaBtn.classList.toggle('btn--lime', active);
            ctaBtn.classList.toggle('btn--navy', !active);
          }
        });
      });
    });

    // Plan CTA -> onboarding modal pre-populated
    $$('[data-select-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPlanId = btn.getAttribute('data-select-plan');
        const role = btn.getAttribute('data-plan-role');
        openOnboardingModal(role, selectedPlanId);
      });
    });

    renderCarouselDots();
    updateCarouselArrows();
  }

  function getCardStep() {
    const first = $('.plan-card', membershipTrack);
    return first ? first.getBoundingClientRect().width + 20 : 338;
  }

  function renderCarouselDots() {
    if (!carouselDots) return;
    carouselDots.innerHTML = EVLOOM_CONFIG.plans
      .map(
        (p, i) => `<button type="button" class="carousel-dot ${i === 0 ? 'active' : ''}" data-dot-idx="${i}" aria-label="View plan ${p.name}"></button>`
      )
      .join('');
    $$('[data-dot-idx]', carouselDots).forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.getAttribute('data-dot-idx'));
        membershipViewport.scrollTo({ left: idx * getCardStep(), behavior: 'smooth' });
      });
    });
  }

  function updateCarouselArrows() {
    if (!membershipViewport) return;
    const maxScroll = Math.max(0, membershipViewport.scrollWidth - membershipViewport.clientWidth);
    const left = membershipViewport.scrollLeft;
    if (carouselPrev) carouselPrev.disabled = left <= 8;
    if (carouselNext) carouselNext.disabled = left >= maxScroll - 8;

    const activeIdx = Math.min(
      EVLOOM_CONFIG.plans.length - 1,
      Math.max(0, Math.round(left / getCardStep()))
    );
    $$('.carousel-dot', carouselDots).forEach((d, i) => d.classList.toggle('active', i === activeIdx));
  }

  carouselPrev?.addEventListener('click', () => {
    membershipViewport.scrollBy({ left: -getCardStep(), behavior: 'smooth' });
  });
  carouselNext?.addEventListener('click', () => {
    membershipViewport.scrollBy({ left: getCardStep(), behavior: 'smooth' });
  });
  membershipViewport?.addEventListener('scroll', updateCarouselArrows, { passive: true });
  window.addEventListener('resize', updateCarouselArrows);

  // Pointer drag support for desktop mouse swiping
  if (membershipViewport) {
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    membershipViewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
      isDown = true;
      startX = e.pageX;
      startScroll = membershipViewport.scrollLeft;
      membershipViewport.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.pageX - startX;
      membershipViewport.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!isDown) return;
      isDown = false;
      membershipViewport.classList.remove('is-dragging');
    });
    membershipViewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') membershipViewport.scrollBy({ left: getCardStep(), behavior: 'smooth' });
      if (e.key === 'ArrowLeft') membershipViewport.scrollBy({ left: -getCardStep(), behavior: 'smooth' });
    });
  }

  // Monthly / Annual toggle
  $$('[data-billing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      billingMode = btn.getAttribute('data-billing');
      $$('[data-billing]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderPlans();
    });
  });

  renderPlans();

  /* ------------------------------------------------------------------------
     9. FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqList = $('#faqList');
  if (faqList) {
    faqList.innerHTML = EVLOOM_CONFIG.faqs
      .map(
        (item, idx) => `
        <div class="faq-item ${idx === 0 ? 'open' : ''}">
          <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="faq-panel-${idx}">
            <span>${item.q}</span>
            <span class="faq-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </span>
          </button>
          <div class="faq-panel" id="faq-panel-${idx}" role="region">
            <div class="faq-panel-inner">
              <p class="faq-answer">${item.a}</p>
            </div>
          </div>
        </div>`
      )
      .join('');

    $$('.faq-trigger', faqList).forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.faq-item');
        const isOpen = item.classList.contains('open');
        // Keep accordion crisp by closing sibling items
        $$('.faq-item', faqList).forEach((other) => {
          other.classList.remove('open');
          $('.faq-trigger', other).setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Modals: Onboarding, Login, Station Finder, Guides, Services, Legal
     ------------------------------------------------------------------------ */
  let lastFocusedEl = null;

  function closeAllModals() {
    $$('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    document.body.classList.remove('no-scroll');
    if (lastFocusedEl) {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  function openModal(id) {
    lastFocusedEl = document.activeElement;
    $$('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    const modal = $(`#modal-${id}`);
    if (!modal) return;
    modal.classList.add('open');
    document.body.classList.add('no-scroll');
    const firstInput = $('button, input, select, a', modal);
    if (firstInput) setTimeout(() => firstInput.focus(), 60);
  }

  $$('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeAllModals));
  $$('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if ($('.modal-backdrop.open')) closeAllModals();
      if (mobileMenu?.classList.contains('open')) setMobileMenu(false);
    }
  });

  // Onboarding modal logic
  const ROLE_COPY = {
    driver: {
      title: 'Driver Registration (Demo)',
      subtitle: 'Select your EV profile and preview compatible charging access.',
      label: 'Primary EV Type / Model',
      placeholder: 'e.g. Electric Scooter, Motorcycle or Car'
    },
    host: {
      title: 'Become a Charging Host (Demo)',
      subtitle: 'Register interest in listing your private charging space on HomeHost.',
      label: 'Charger Rating & Connector Type',
      placeholder: 'e.g. 3.3 kW AC Socket / 7.4 kW Type-2'
    },
    business: {
      title: 'PartnerPoint / Business Inquiry (Demo)',
      subtitle: 'Register a hotel, mall, parking site or corridor location.',
      label: 'Business Name & Category',
      placeholder: 'e.g. Green Valley Inn — Hospitality'
    }
  };

  function populateOnboardingPlans(selectedId) {
    const sel = $('#obPlan');
    if (!sel) return;
    sel.innerHTML = EVLOOM_CONFIG.plans
      .map((p) => {
        const priceLabel = p.monthly === 0 ? '₹0' : billingMode === 'annual' && p.annual ? `${formatINR(p.annual)}/yr` : `${formatINR(p.monthly)}/mo`;
        return `<option value="${p.id}">${p.name} — ${priceLabel} (illustrative)</option>`;
      })
      .join('');
    if (selectedId) sel.value = selectedId;
  }

  function setOnboardingRole(role, planId) {
    const copy = ROLE_COPY[role] || ROLE_COPY.driver;
    $('#onboardingTitle').textContent = copy.title;
    $('#onboardingSubtitle').textContent = copy.subtitle;
    $('#obDetailLabel').textContent = copy.label;
    $('#obDetail').placeholder = copy.placeholder;
    $$('[data-onboard-tab]').forEach((t) => t.classList.toggle('active', t.getAttribute('data-onboard-tab') === role));
    $('#onboardingForm').hidden = false;
    $('#onboardingSuccess').hidden = true;
    populateOnboardingPlans(planId || selectedPlanId);
  }

  function openOnboardingModal(role = 'driver', planId = null) {
    setOnboardingRole(role, planId);
    openModal('onboarding');
  }

  $$('[data-onboard-tab]').forEach((tab) => {
    tab.addEventListener('click', () => setOnboardingRole(tab.getAttribute('data-onboard-tab')));
  });

  $$('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-open-modal');
      if (target === 'onboarding') {
        openOnboardingModal(btn.getAttribute('data-onboard-role') || 'driver');
      } else if (target === 'finder') {
        renderStations('all');
        openModal('finder');
      } else if (target === 'login') {
        $('#loginForm').hidden = false;
        $('#loginSuccess').hidden = true;
        openModal('login');
      }
    });
  });

  $('#onboardingForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#obName').value.trim();
    const email = $('#obEmail').value.trim();
    const planText = $('#obPlan').options[$('#obPlan').selectedIndex]?.text || '';
    $('#onboardingForm').hidden = true;
    const box = $('#onboardingSuccess');
    box.hidden = false;
    box.innerHTML = `
      <h4>Demo Request Recorded</h4>
      <p>Thank you, <strong>${escapeHtml(name)}</strong>. Your prototype onboarding request (${escapeHtml(planText)}) was previewed for <strong>${escapeHtml(email)}</strong>.</p>
      <p style="font-size:0.84rem; color:var(--slate-dark);">No data left your browser and no payment was processed.</p>
      <button type="button" class="btn btn--navy btn--sm" data-dismiss-ok style="align-self:flex-start; margin-top:4px;">Done</button>
    `;
    $('[data-dismiss-ok]', box)?.addEventListener('click', closeAllModals);
    showToast('Prototype onboarding request previewed.');
  });

  $('#loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#loginEmail').value.trim();
    $('#loginForm').hidden = true;
    const box = $('#loginSuccess');
    box.hidden = false;
    box.innerHTML = `
      <h4>Demo Access Active</h4>
      <p>Signed in visually as <strong>${escapeHtml(email)}</strong> in prototype preview mode. Live account dashboards will connect after backend deployment.</p>
      <button type="button" class="btn btn--navy btn--sm" data-dismiss-login style="align-self:flex-start; margin-top:4px;">Return to EVLOOM</button>
    `;
    $('[data-dismiss-login]', box)?.addEventListener('click', closeAllModals);
    showToast('Demo login preview complete.');
  });

  // Charging Finder modal
  function renderStations(filter = 'all') {
    const list = $('#stationList');
    if (!list) return;
    const items = EVLOOM_CONFIG.demoStations.filter((s) => {
      if (filter === 'all') return true;
      if (filter === 'fast') return s.fast;
      return s.network === filter;
    });
    list.innerHTML = items
      .map(
        (s) => `
        <div class="station-card">
          <div>
            <h4>${s.name}</h4>
            <div class="station-meta">
              <span class="station-pill">${s.network}</span>
              <span class="station-pill ${s.live ? 'station-pill--live' : ''}">${s.availability}</span>
              <span>${s.distance}</span>
              <span>${s.connector}</span>
            </div>
          </div>
          <button type="button" class="btn btn--outline btn--sm" data-demo-book="${escapeHtml(s.name)}">Preview Booking</button>
        </div>`
      )
      .join('');

    $$('[data-demo-book]', list).forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast(`Demo booking preview opened for ${btn.getAttribute('data-demo-book')}.`);
        openOnboardingModal('driver');
      });
    });
  }

  $$('[data-station-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('[data-station-filter]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      renderStations(chip.getAttribute('data-station-filter'));
    });
  });

  // Guide / Service / Legal Detail modal
  function openDetailModal(title, subtitle, bodyHtml) {
    $('#detailTitle').textContent = title;
    $('#detailSubtitle').textContent = subtitle;
    $('#detailBody').innerHTML = bodyHtml;
    openModal('detail');
  }

  $$('[data-open-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-open-service');
      const svc = EVLOOM_CONFIG.services[key];
      if (!svc) return;
      const html = `
        <p style="font-size:0.96rem; line-height:1.62; color:var(--slate-dark);">${svc.description}</p>
        <div class="guide-article-list">
          ${svc.items.map((it) => `<div class="guide-article-item"><h4>${it.heading}</h4><p>${it.text}</p></div>`).join('')}
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px; padding-top:4px;">
          <button type="button" class="btn btn--outline btn--sm" data-detail-close>Close</button>
          <button type="button" class="btn btn--navy btn--sm" data-detail-action>${svc.cta}</button>
        </div>
      `;
      openDetailModal(svc.title, svc.subtitle, html);
      $('[data-detail-close]', $('#detailBody'))?.addEventListener('click', closeAllModals);
      $('[data-detail-action]', $('#detailBody'))?.addEventListener('click', () => {
        if (svc.scrollTo) {
          closeAllModals();
          $(svc.scrollTo)?.scrollIntoView({ behavior: 'smooth' });
        } else {
          openOnboardingModal(svc.role);
        }
      });
    });
  });

  $$('[data-open-guide]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-open-guide');
      const guide = EVLOOM_CONFIG.guides[key];
      if (!guide) return;
      const html = `
        <div class="guide-article-list">
          ${guide.articles.map((a, i) => `<div class="guide-article-item"><h4>0${i + 1}. ${a.heading}</h4><p>${a.text}</p></div>`).join('')}
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px; padding-top:4px;">
          <button type="button" class="btn btn--outline btn--sm" data-detail-close>Close</button>
          <button type="button" class="btn btn--lime btn--sm" data-detail-action>${guide.cta}</button>
        </div>
      `;
      openDetailModal(guide.title, guide.subtitle, html);
      $('[data-detail-close]', $('#detailBody'))?.addEventListener('click', closeAllModals);
      $('[data-detail-action]', $('#detailBody'))?.addEventListener('click', () => openOnboardingModal(guide.role));
    });
  });

  $$('[data-open-legal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-open-legal');
      const doc = EVLOOM_CONFIG.legal[key];
      if (!doc) return;
      const html = doc.paragraphs.map((p) => `<p style="font-size:0.94rem; line-height:1.65; color:var(--slate-dark);">${p}</p>`).join('') +
        `<div style="display:flex; justify-content:flex-end; padding-top:6px;"><button type="button" class="btn btn--navy btn--sm" data-detail-close>Understood</button></div>`;
      openDetailModal(doc.title, doc.subtitle, html);
      $('[data-detail-close]', $('#detailBody'))?.addEventListener('click', closeAllModals);
    });
  });

  $$('[data-social]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-social');
      showToast(`Official EVLOOM ${name} link placeholder — configure before launch.`);
    });
  });

  /* ------------------------------------------------------------------------
     11. Hidden Demo Dashboard Entry (Navbar Search -> "admin")
     ------------------------------------------------------------------------ */
  const navSearch = $('#navSearch');
  const navSearchToggle = $('#navSearchToggle');
  const navSearchInput = $('#navSearchInput');
  const navSearchDropdown = $('#navSearchDropdown');

  function setSearchOpen(open) {
    if (!navSearch || !navSearchToggle || !navSearchInput) return;
    navSearch.classList.toggle('open', open);
    navSearchToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      setTimeout(() => navSearchInput.focus(), 60);
    } else {
      navSearchInput.value = '';
      if (navSearchDropdown) navSearchDropdown.hidden = true;
    }
  }

  function updateSearchSuggestions() {
    if (!navSearchInput || !navSearchDropdown) return;
    const val = navSearchInput.value.trim().toLowerCase();
    const matchAdmin = val.length > 0 && ('admin'.startsWith(val) || val === 'admin' || val.includes('admin') || val === 'dashboard');
    navSearchDropdown.hidden = !matchAdmin;
  }

  navSearchToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navSearch.classList.contains('open');
    if (isOpen && navSearchInput.value.trim().toLowerCase() === 'admin') {
      window.location.href = 'dashboard.html';
      return;
    }
    setSearchOpen(!isOpen);
  });

  navSearchInput?.addEventListener('input', updateSearchSuggestions);

  navSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = navSearchInput.value.trim().toLowerCase();
      if (val === 'admin' || val === 'dashboard') {
        e.preventDefault();
        window.location.href = 'dashboard.html';
      } else if (val) {
        e.preventDefault();
        showToast('No direct match. Try a section or type "admin" for the demo dashboard.');
      }
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
    }
  });

  document.addEventListener('click', (e) => {
    if (navSearch?.classList.contains('open') && !navSearch.contains(e.target)) {
      setSearchOpen(false);
    }
  });
})();
