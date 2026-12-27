/* ==========================================================================
   EVLOOM Dashboard — Structured Prototype Data Store
   All figures, stations, hosts, bookings and transactions are fictional
   demonstration data designed for the EVLOOM pitch presentation.
   ========================================================================== */

window.EVLOOM_DATA = (() => {
  'use strict';

  // Pitch-day reference location: Don Bosco School, Silchar, Assam
  const REFERENCE_POINTS = {
    donbosco: {
      id: 'donbosco',
      name: 'Don Bosco School, Silchar',
      area: 'Ramnagar, Silchar, Assam',
      lat: 24.8195,
      lng: 92.7897
    },
    demoCurrent: {
      id: 'demoCurrent',
      name: 'Tarapur Market (Demo Location)',
      area: 'Tarapur, Silchar, Assam',
      lat: 24.8286,
      lng: 92.7812
    }
  };

  // Generate 40 plausible fictional charging host locations within ~4.8 km of Don Bosco School, Silchar
  const HOST_NAMES = [
    ['GreenCharge Residence', 'Tarapur', 'HomeHost'],
    ['Tarapur EV Point', 'Tarapur', 'PartnerPoint'],
    ['Valley View Charging', 'Meherpur', 'HomeHost'],
    ['Silchar Central Host', 'Premtola', 'PartnerPoint'],
    ['EcoDrive Parking', 'Hospital Road', 'PartnerPoint'],
    ['CityLink Charging', 'Link Road', 'PartnerPoint'],
    ['GreenNest HomeHost', 'Ambikapatty', 'HomeHost'],
    ['Barak Volt Hub', 'Rangirkhari', 'TrailHub'],
    ['Riverbend EV Bay', 'Sadarghat', 'HomeHost'],
    ['Kanakpur ChargePad', 'Kanakpur', 'HomeHost'],
    ['Ramnagar Courtyard EV', 'Ramnagar', 'HomeHost'],
    ['Malugram EcoStop', 'Malugram', 'HomeHost'],
    ['Shillongpatty PlugPoint', 'Shillongpatty', 'PartnerPoint'],
    ['Panchayat Rd HomeCharge', 'Panchayat Road', 'HomeHost'],
    ['Itkhola PowerBay', 'Itkhola', 'PartnerPoint'],
    ['Hailakandi Rd VoltNest', 'Hailakandi Road', 'HomeHost'],
    ['Club Road EV Lounge', 'Club Road', 'PartnerPoint'],
    ['Trunk Road QuickPlug', 'Trunk Road', 'PartnerPoint'],
    ['Nazirpatty ChargeCorner', 'Nazirpatty', 'HomeHost'],
    ['Narsingtola GreenBay', 'Narsingtola', 'HomeHost'],
    ['Ghungoor Medical EV', 'Ghungoor', 'PartnerPoint'],
    ['Ashram Road SparkHub', 'Ashram Road', 'HomeHost'],
    ['Sonai Rd EcoPoint', 'Sonai Road', 'PartnerPoint'],
    ['Ukilbazar SmartCharge', 'Ukilbazar', 'HomeHost'],
    ['Das Colony EV Spot', 'Das Colony', 'HomeHost'],
    ['Phatak Bazar ChargeStop', 'Phatak Bazar', 'PartnerPoint'],
    ['Chengkuri Rd HomeBay', 'Chengkuri Road', 'HomeHost'],
    ['Central Rd EV Suites', 'Central Road', 'PartnerPoint'],
    ['Public School Ln Plug', 'Public School Rd', 'HomeHost'],
    ['Bilpar EcoGarage', 'Bilpar', 'HomeHost'],
    ['Janiganj CityCharge', 'Janiganj', 'PartnerPoint'],
    ['Chawk Bazar VoltSpot', 'Chawk Bazar', 'PartnerPoint'],
    ['Subhashnagar HomeVolt', 'Subhashnagar', 'HomeHost'],
    ['Srikona Link Charger', 'Srikona Link', 'TrailHub'],
    ['Beresford Rd EV Point', 'Malugram', 'HomeHost'],
    ['Gopalganj PlugHouse', 'Gopalganj', 'HomeHost'],
    ['Silcoorie Rd ChargeBay', 'Silcoorie Rd', 'PartnerPoint'],
    ['Kalinagar SmartPlug', 'Kalinagar', 'HomeHost'],
    ['Park Rd BreezeCharge', 'Park Road', 'PartnerPoint'],
    ['Rangirkhari East Host', 'Rangirkhari', 'HomeHost']
  ];

  const HOST_CONNECTORS = [
    { type: 'AC Standard', connector: 'LECCS / 15A Socket', powerKw: 3.3, price: 11, compatibleAther: true },
    { type: 'AC Standard', connector: '15A AC Socket', powerKw: 3.3, price: 10, compatibleAther: true },
    { type: 'AC Type-2', connector: 'Type-2 AC', powerKw: 7.4, price: 13, compatibleAther: false },
    { type: 'AC Dual', connector: 'LECCS / Type-2 AC', powerKw: 7.4, price: 14, compatibleAther: true },
    { type: 'DC Fast', connector: 'CCS2 / Type-2', powerKw: 30, price: 18, compatibleAther: false },
    { type: 'DC Fast', connector: 'LECCS Fast / CCS2', powerKw: 60, price: 19, compatibleAther: true }
  ];

  // Deterministic pseudo-random helper so markers stay stable & evenly spread
  function seeded(i, salt) {
    const x = Math.sin((i + 1) * 127.1 + salt * 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // Density tiers for Northeast India 5 km area search (simulated demo counts)
  const DENSITY_TIERS = {
    rural: { label: 'Semi-Urban / Rural Area', min: 25, max: 45, badge: 'status-pill--slate' },
    urban: { label: 'Urban Town / District Hub', min: 50, max: 95, badge: 'status-pill--blue' },
    city: { label: 'Major City / State Capital', min: 110, max: 195, badge: 'status-pill--green' },
    metro: { label: 'Metropolitan Area', min: 240, max: 485, badge: 'status-pill--lime' }
  };

  // Curated Northeast India locations across all 7 states for instant pitch-day search
  const AREA_PRESETS = [
    { name: 'Don Bosco School, Silchar', area: 'Ramnagar, Silchar, Assam', lat: 24.8195, lng: 92.7897, tier: 'urban', fixedCount: 40, keys: ['don bosco', 'donbosco', 'don bosco school', 'ramnagar silchar'] },
    { name: 'Tarapur, Silchar', area: 'Tarapur, Silchar, Assam', lat: 24.8286, lng: 92.7812, tier: 'urban', keys: ['tarapur', 'tarapur silchar'] },
    { name: 'Silchar Central', area: 'Silchar, Cachar, Assam', lat: 24.8333, lng: 92.7789, tier: 'urban', keys: ['silchar', 'silchar central', 'cachar'] },
    { name: 'Beltola, Guwahati', area: 'Beltola, Guwahati, Assam', lat: 26.1292, lng: 91.7975, tier: 'metro', keys: ['beltola', 'beltola guwahati'] },
    { name: 'Dispur / GS Road, Guwahati', area: 'Dispur, Guwahati, Assam', lat: 26.1445, lng: 91.7362, tier: 'metro', keys: ['guwahati', 'dispur', 'gs road', 'guwahati metro'] },
    { name: 'Paltan Bazar, Guwahati', area: 'Paltan Bazar, Guwahati, Assam', lat: 26.1806, lng: 91.7495, tier: 'metro', keys: ['paltan bazar', 'paltan bazar guwahati'] },
    { name: 'Khanapara, Guwahati', area: 'Khanapara, Guwahati, Assam', lat: 26.1202, lng: 91.8255, tier: 'metro', keys: ['khanapara', 'khanapara guwahati'] },
    { name: 'Shillong', area: 'East Khasi Hills, Meghalaya', lat: 25.5788, lng: 91.8933, tier: 'city', keys: ['shillong', 'police bazar', 'meghalaya'] },
    { name: 'Agartala', area: 'West Tripura, Tripura', lat: 23.8315, lng: 91.2868, tier: 'city', keys: ['agartala', 'tripura'] },
    { name: 'Imphal', area: 'Imphal West, Manipur', lat: 24.8170, lng: 93.9368, tier: 'city', keys: ['imphal', 'manipur'] },
    { name: 'Aizawl', area: 'Aizawl, Mizoram', lat: 23.7271, lng: 92.7176, tier: 'city', keys: ['aizawl', 'mizoram'] },
    { name: 'Dimapur', area: 'Dimapur, Nagaland', lat: 25.9091, lng: 93.7266, tier: 'city', keys: ['dimapur'] },
    { name: 'Dibrugarh', area: 'Dibrugarh, Assam', lat: 27.4728, lng: 94.9120, tier: 'city', keys: ['dibrugarh'] },
    { name: 'Jorhat', area: 'Jorhat, Assam', lat: 26.7509, lng: 94.2037, tier: 'city', keys: ['jorhat'] },
    { name: 'Itanagar', area: 'Papum Pare, Arunachal Pradesh', lat: 27.0844, lng: 93.6053, tier: 'city', keys: ['itanagar', 'naharlagun', 'arunachal'] },
    { name: 'Kohima', area: 'Kohima, Nagaland', lat: 25.6751, lng: 94.1086, tier: 'urban', keys: ['kohima', 'nagaland'] },
    { name: 'Tezpur', area: 'Sonitpur, Assam', lat: 26.6528, lng: 92.7926, tier: 'urban', keys: ['tezpur'] },
    { name: 'Nagaon', area: 'Nagaon, Assam', lat: 26.3480, lng: 92.6840, tier: 'urban', keys: ['nagaon'] },
    { name: 'Karimganj', area: 'Karimganj, Assam', lat: 24.8696, lng: 92.3554, tier: 'urban', keys: ['karimganj'] },
    { name: 'Jowai', area: 'West Jaintia Hills, Meghalaya', lat: 25.4480, lng: 92.2016, tier: 'urban', keys: ['jowai'] },
    { name: 'Tura', area: 'West Garo Hills, Meghalaya', lat: 25.5141, lng: 90.2032, tier: 'urban', keys: ['tura'] },
    { name: 'Haflong', area: 'Dima Hasao, Assam', lat: 25.1645, lng: 93.0169, tier: 'rural', keys: ['haflong', 'dima hasao'] },
    { name: 'Badarpur', area: 'Karimganj, Assam', lat: 24.8686, lng: 92.5966, tier: 'rural', keys: ['badarpur'] },
    { name: 'Hailakandi', area: 'Hailakandi, Assam', lat: 24.6852, lng: 92.5646, tier: 'rural', keys: ['hailakandi'] },
    { name: 'Kalain', area: 'Cachar, Assam', lat: 24.9718, lng: 92.5872, tier: 'rural', keys: ['kalain'] },
    { name: 'Cherrapunji (Sohra)', area: 'East Khasi Hills, Meghalaya', lat: 25.2702, lng: 91.7323, tier: 'rural', keys: ['cherrapunji', 'sohra'] },
    { name: 'Kaziranga', area: 'Golaghat, Assam', lat: 26.5775, lng: 93.1711, tier: 'rural', keys: ['kaziranga', 'kohora'] },
    { name: 'Kolasib', area: 'Kolasib, Mizoram', lat: 24.2286, lng: 92.6778, tier: 'rural', keys: ['kolasib'] },
    { name: 'Udaipur', area: 'Gomati, Tripura', lat: 23.5326, lng: 91.4878, tier: 'rural', keys: ['udaipur', 'udaipur tripura'] },
    { name: 'Pasighat', area: 'East Siang, Arunachal Pradesh', lat: 28.0660, lng: 95.3260, tier: 'rural', keys: ['pasighat'] },
    { name: 'Tezu', area: 'Lohit, Arunachal Pradesh', lat: 27.9126, lng: 96.1656, tier: 'rural', keys: ['tezu'] },
    { name: 'Jiribam', area: 'Jiribam, Manipur', lat: 24.8054, lng: 93.1225, tier: 'rural', keys: ['jiribam'] }
  ];

  // Deterministic count inside tier range so the same place gives a believable stable number
  function computeAreaCount(name, tier, fixedCount) {
    if (typeof fixedCount === 'number') return fixedCount;
    const cfg = DENSITY_TIERS[tier] || DENSITY_TIERS.urban;
    const h = Array.from(String(name).toLowerCase()).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
    const span = cfg.max - cfg.min + 1;
    return cfg.min + (Math.abs(h) % span);
  }

  // Generate dynamic fictional charging hosts strictly within 5 km around ANY searched location
  function generateHostsForLocation(center, tier = 'urban', totalCount = null) {
    const resolvedTotal = computeAreaCount(center.name, tier, totalCount);
    const visibleCount = Math.min(resolvedTotal, 60); // cap DOM markers for smooth map rendering
    const shortArea = (center.area || center.name).split(',')[0].trim();
    const hostSuffixes = ['Residence', 'EV Point', 'ChargePad', 'GreenBay', 'Volt Hub', 'SmartPlug', 'EcoGarage', 'PlugPoint', 'PowerBay', 'SparkHub', 'EV Lounge', 'ChargeCorner'];

    const hosts = [];
    for (let i = 0; i < visibleCount; i++) {
      const salt = Math.round(center.lat * 100 + center.lng * 100) + i;
      const radiusKm = 0.25 + ((i * 0.075 + seeded(salt, 1) * 0.65) % 4.45);
      const angle = (i * 2.399963) + (seeded(salt, 2) - 0.5) * 0.4;
      const dLat = (radiusKm * Math.cos(angle)) / 111.32;
      const dLng = (radiusKm * Math.sin(angle)) / (111.32 * Math.cos((center.lat * Math.PI) / 180));
      const spec = HOST_CONNECTORS[salt % HOST_CONNECTORS.length];
      const statusRoll = seeded(salt, 3);
      const status = statusRoll < 0.68 ? 'available' : statusRoll < 0.88 ? 'occupied' : 'unavailable';
      const checks = {
        identity: salt % 11 !== 0,
        document: salt % 7 !== 0,
        equipment: salt % 5 !== 0,
        location: salt % 9 !== 0
      };
      const baseName = `${shortArea} ${hostSuffixes[i % hostSuffixes.length]} ${i >= hostSuffixes.length ? '#' + (i + 1) : ''}`.trim();
      hosts.push({
        id: `dyn-${i + 1}`,
        name: baseName,
        area: shortArea,
        city: center.name.split(',')[0].trim(),
        network: i % 5 === 0 ? 'TrailHub' : i % 2 === 0 ? 'PartnerPoint' : 'HomeHost',
        lat: Number((center.lat + dLat).toFixed(5)),
        lng: Number((center.lng + dLng).toFixed(5)),
        chargingType: spec.type,
        connector: spec.connector,
        powerKw: spec.powerKw,
        pricePerKwh: spec.price + (salt % 3),
        status,
        rating: Number((4.1 + seeded(salt, 4) * 0.85).toFixed(1)),
        sessionsCompleted: 6 + Math.floor(seeded(salt, 5) * 64),
        hours: i % 4 === 0 ? '24 × 7 Access' : '07:00 – 22:00',
        compatibleAther: spec.compatibleAther,
        isFast: spec.powerKw >= 30,
        checks,
        availabilityNote: i % 3 === 0 ? 'Integrated demo status' : 'Host-updated availability'
      });
    }

    return {
      totalInRadius: resolvedTotal,
      visibleCount,
      tier,
      tierMeta: DENSITY_TIERS[tier] || DENSITY_TIERS.urban,
      hosts
    };
  }

  function buildNearbyHosts() {
    const origin = REFERENCE_POINTS.donbosco;
    return HOST_NAMES.map(([name, area, network], i) => {
      // Polar offset within 0.35 km to 4.65 km radius of Don Bosco School, Silchar
      const radiusKm = 0.35 + ((i * 0.11 + seeded(i, 1) * 0.55) % 4.3);
      const angle = (i * 2.399963) + (seeded(i, 2) - 0.5) * 0.35; // golden angle spread
      const dLat = (radiusKm * Math.cos(angle)) / 111.32;
      const dLng = (radiusKm * Math.sin(angle)) / (111.32 * Math.cos((origin.lat * Math.PI) / 180));

      const spec = HOST_CONNECTORS[i % HOST_CONNECTORS.length];
      const statusRoll = seeded(i, 3);
      const status = statusRoll < 0.66 ? 'available' : statusRoll < 0.87 ? 'occupied' : 'unavailable';

      // Varied granular verification checks (never fake uniform "Fully Verified")
      const checks = {
        identity: i % 11 !== 0,
        document: i % 7 !== 0,
        equipment: i % 5 !== 0,
        location: i % 9 !== 0
      };

      return {
        id: `sil-host-${String(i + 1).padStart(2, '0')}`,
        name,
        area,
        city: 'Silchar',
        network,
        lat: Number((origin.lat + dLat).toFixed(5)),
        lng: Number((origin.lng + dLng).toFixed(5)),
        chargingType: spec.type,
        connector: spec.connector,
        powerKw: spec.powerKw,
        pricePerKwh: spec.price + (i % 3),
        status, // available | occupied | unavailable
        rating: Number((4.2 + (seeded(i, 4) * 0.75)).toFixed(1)),
        sessionsCompleted: 8 + Math.floor(seeded(i, 5) * 58),
        hours: i % 4 === 0 ? '24 × 7 Access' : '07:00 – 22:00',
        compatibleAther: spec.compatibleAther,
        isFast: spec.powerKw >= 30,
        checks,
        availabilityNote: i % 3 === 0 ? 'Integrated demo status' : 'Host-updated availability'
      };
    });
  }

  // 37 plausible simulated EVLOOM active charging stations across ALL 7 Northeast India states
  const REGIONAL_STATION_SEEDS = [
    // Assam (13 stations — strong focus on Silchar & Barak Valley + highway corridors)
    ['Silchar TrailHub Central', 'Silchar', 'Assam', 'NH-37 / Link Road', 24.8333, 92.7789, 'owned', 6, 'CCS2 · Type-2 · LECCS', 120, 'operational', 28, 8960],
    ['Silchar Rangirkhari FastBay', 'Silchar', 'Assam', 'NH-306 / Rangirkhari', 24.8122, 92.7945, 'partner', 4, 'CCS2 · Type-2', 60, 'high', 24, 7200],
    ['Kalain Corridor TrailHub', 'Kalain', 'Assam', 'NH-27 Barak Gateway', 24.9718, 92.5872, 'owned', 4, 'CCS2 · Type-2 · LECCS', 60, 'operational', 19, 5700],
    ['Badarpur Junction Bay', 'Badarpur', 'Assam', 'NH-37 Rail Hub', 24.8686, 92.5966, 'partner', 3, 'Type-2 · LECCS', 30, 'operational', 16, 4160],
    ['Karimganj Border Charge', 'Karimganj', 'Assam', 'NH-8 Main Bazaar', 24.8696, 92.3554, 'partner', 3, 'Type-2 · 15A AC', 30, 'operational', 14, 3640],
    ['Hailakandi Town EV Point', 'Hailakandi', 'Assam', 'NH-154 Town Road', 24.6852, 92.5646, 'partner', 2, 'Type-2 · LECCS', 22, 'maintenance', 7, 1750],
    ['Haflong Hill TrailHub', 'Haflong', 'Assam', 'NH-27 Hill Corridor', 25.1645, 93.0169, 'owned', 4, 'CCS2 · Type-2', 60, 'high', 21, 6930],
    ['Lumding Bypass Hub', 'Lumding', 'Assam', 'NH-27 East Junction', 25.7536, 93.1722, 'owned', 4, 'CCS2 · Type-2', 60, 'operational', 17, 5270],
    ['Guwahati Dispur Plaza', 'Guwahati', 'Assam', 'GS Road / Dispur', 26.1445, 91.7362, 'owned', 8, 'CCS2 · Type-2 · LECCS', 180, 'high', 46, 16560],
    ['Guwahati Khanapara Bay', 'Guwahati', 'Assam', 'NH-27 Meghalaya Gate', 26.1202, 91.8255, 'partner', 6, 'CCS2 · Type-2', 120, 'operational', 34, 11560],
    ['Nagaon Highway Inn Hub', 'Nagaon', 'Assam', 'NH-37 Bypass', 26.3480, 92.6840, 'partner', 4, 'CCS2 · Type-2', 60, 'operational', 22, 6820],
    ['Kaziranga Eco TrailHub', 'Kaziranga', 'Assam', 'NH-715 Kohora', 26.5775, 93.1711, 'owned', 4, 'CCS2 · Type-2', 60, 'operational', 20, 6600],
    ['Dibrugarh Airport Charge', 'Dibrugarh', 'Assam', 'NH-15 / Mohanbari', 27.4728, 94.9120, 'partner', 4, 'CCS2 · Type-2', 60, 'operational', 18, 5760],

    // Meghalaya (6 stations)
    ['Shillong Police Bazar Hub', 'Shillong', 'Meghalaya', 'NH-6 Central', 25.5788, 91.8933, 'owned', 6, 'CCS2 · Type-2 · LECCS', 120, 'high', 31, 10850],
    ['Shillong Umiam Viewpoint', 'Umiam', 'Meghalaya', 'NH-6 Lake Corridor', 25.6611, 91.8964, 'partner', 4, 'CCS2 · Type-2', 60, 'operational', 19, 6080],
    ['Jowai Plaza TrailHub', 'Jowai', 'Meghalaya', 'NH-6 Jaintia Link', 25.4480, 92.2016, 'owned', 4, 'CCS2 · Type-2', 60, 'operational', 17, 5440],
    ['Ladrymbai Express Stop', 'Ladrymbai', 'Meghalaya', 'NH-6 Highway Belt', 25.4148, 92.3408, 'partner', 3, 'CCS2 · Type-2', 60, 'high', 18, 5940],
    ['Cherrapunji Sohra Point', 'Sohra', 'Meghalaya', 'SH-5 Plateau Road', 25.2702, 91.7323, 'partner', 2, 'Type-2 · LECCS', 30, 'operational', 13, 3900],
    ['Tura Garo Hills Charge', 'Tura', 'Meghalaya', 'NH-51 West Hub', 25.5141, 90.2032, 'partner', 2, 'Type-2 · 15A AC', 22, 'maintenance', 6, 1560],

    // Tripura (4 stations)
    ['Agartala Heritage TrailHub', 'Agartala', 'Tripura', 'NH-8 City Centre', 23.8315, 91.2868, 'owned', 6, 'CCS2 · Type-2 · LECCS', 120, 'operational', 27, 8640],
    ['Dharmanagar North Bay', 'Dharmanagar', 'Tripura', 'NH-8 Assam Border', 24.3746, 92.1670, 'partner', 3, 'CCS2 · Type-2', 60, 'operational', 15, 4500],
    ['Udaipur Gomati Charge', 'Udaipur', 'Tripura', 'NH-8 South Link', 23.5326, 91.4878, 'partner', 2, 'Type-2 · LECCS', 30, 'operational', 11, 2860],
    ['Ambassa Transit Point', 'Ambassa', 'Tripura', 'NH-8 Corridor', 23.9278, 91.8520, 'partner', 2, 'Type-2 · LECCS', 30, 'offline', 0, 0],

    // Manipur (4 stations)
    ['Imphal Palace TrailHub', 'Imphal', 'Manipur', 'NH-2 / Kangla Road', 24.8170, 93.9368, 'owned', 4, 'CCS2 · Type-2 · LECCS', 60, 'high', 23, 7360],
    ['Jiribam Gateway Charge', 'Jiribam', 'Manipur', 'NH-37 Silchar Link', 24.8054, 93.1225, 'owned', 4, 'CCS2 · Type-2', 60, 'operational', 15, 4650],
    ['Thoubal Valley EV Bay', 'Thoubal', 'Manipur', 'NH-102 Corridor', 24.6392, 94.0040, 'partner', 2, 'Type-2 · LECCS', 30, 'operational', 10, 2600],
    ['Churachandpur PlugPoint', 'Churachandpur', 'Manipur', 'NH-2 South Link', 24.3335, 93.6795, 'partner', 2, 'Type-2 · 15A AC', 22, 'operational', 8, 2000],

    // Mizoram (4 stations)
    ['Aizawl Ridge TrailHub', 'Aizawl', 'Mizoram', 'NH-306 Bawngkawn', 23.7271, 92.7176, 'owned', 4, 'CCS2 · Type-2 · LECCS', 60, 'operational', 20, 6600],
    ['Kolasib Border Charge', 'Kolasib', 'Mizoram', 'NH-306 Silchar Route', 24.2286, 92.6778, 'partner', 3, 'CCS2 · Type-2', 60, 'operational', 14, 4340],
    ['Lunglei South Bay', 'Lunglei', 'Mizoram', 'NH-54 Ridge Road', 22.8886, 92.7383, 'partner', 2, 'Type-2 · LECCS', 30, 'operational', 9, 2430],
    ['Vairengte Foothill Point', 'Vairengte', 'Mizoram', 'NH-306 Entry Gate', 24.4998, 92.7478, 'partner', 2, 'Type-2 · 15A AC', 22, 'maintenance', 5, 1300],

    // Nagaland (3 stations)
    ['Dimapur Commercial Hub', 'Dimapur', 'Nagaland', 'NH-29 Airport Road', 25.9091, 93.7266, 'owned', 6, 'CCS2 · Type-2 · LECCS', 120, 'high', 26, 8840],
    ['Kohima Ridge TrailHub', 'Kohima', 'Nagaland', 'NH-29 Main Town', 25.6751, 94.1086, 'owned', 4, 'CCS2 · Type-2', 60, 'operational', 16, 5280],
    ['Mokokchung Hills Charge', 'Mokokchung', 'Nagaland', 'NH-2 Town Square', 26.3248, 94.5186, 'partner', 2, 'Type-2 · 15A AC', 22, 'offline', 0, 0],

    // Arunachal Pradesh (3 stations)
    ['Itanagar Capital TrailHub', 'Itanagar', 'Arunachal Pradesh', 'NH-415 Naharlagun', 27.0844, 93.6053, 'owned', 4, 'CCS2 · Type-2 · LECCS', 60, 'operational', 17, 5610],
    ['Pasighat Siang Bay', 'Pasighat', 'Arunachal Pradesh', 'NH-15 Riverfront', 28.0660, 95.3260, 'partner', 3, 'CCS2 · Type-2', 60, 'operational', 12, 3720],
    ['Tezu Lohit Corridor', 'Tezu', 'Arunachal Pradesh', 'NH-13 East Belt', 27.9126, 96.1656, 'partner', 2, 'Type-2 · 15A AC', 22, 'operational', 8, 2080]
  ];

  function buildRegionalStations() {
    return REGIONAL_STATION_SEEDS.map((s, i) => {
      const [name, city, state, area, lat, lng, model, chargers, connectors, capacityKw, status, dailySessions, dailyRevenue] = s;
      const energyKwh = Math.round(dailySessions * (capacityKw >= 60 ? 18.5 : 10.2));
      const energyCost = model === 'owned' ? Math.round(dailyRevenue * 0.36) : 0; // ₹180 per ₹500 (36%)
      const commission = model === 'partner' ? Math.round(dailyRevenue * 0.06) : 0; // 6% commission
      const partnerSettlement = model === 'partner' ? dailyRevenue - commission : 0;
      const netContribution = model === 'owned' ? dailyRevenue - energyCost : commission;

      return {
        id: `NE-${String(i + 1).padStart(2, '0')}`,
        name,
        city,
        state,
        area,
        lat,
        lng,
        model, // 'owned' (TrailHub) | 'partner' (3rd-party)
        chargers,
        connectors,
        capacityKw,
        status, // 'operational' | 'high' | 'maintenance' | 'offline'
        dailySessions,
        dailyRevenue,
        energyKwh,
        energyCost,
        commission,
        partnerSettlement,
        netContribution,
        utilisationPct: status === 'offline' ? 0 : status === 'maintenance' ? 22 : status === 'high' ? 84 : 52 + (i % 24),
        uptimePct: status === 'offline' ? 42.5 : status === 'maintenance' ? 81.2 : 97.4 + ((i % 22) * 0.1)
      };
    });
  }

  function createInitialState() {
    return {
      activeRole: 'driver', // driver | host | business | operator
      activePage: 'overview',
      driver: {
        name: 'Sudipto Paul',
        email: 'sudipto@evloom.example',
        city: 'Silchar, Assam',
        vehicle: {
          model: 'Ather 450X',
          profile: 'Demo vehicle profile · 3.7 kWh',
          batteryPct: 68,
          rangeKm: 74,
          status: 'Connected (Demo)',
          connector: 'LECCS / 15A AC Socket'
        },
        distanceThisMonth: 747,
        sessionsThisMonth: 15,
        moneySaved: 1240,
        points: {
          available: 2100,
          lifetimeEarned: 3100,
          redeemed: 1000,
          history: [
            { id: 'PT-904', label: 'Session bonus — GreenCharge Residence', date: '24 Dec 2026', delta: +75, type: 'earned' },
            { id: 'PT-903', label: 'Session bonus — Tarapur EV Point', date: '21 Dec 2026', delta: +65, type: 'earned' },
            { id: 'PT-902', label: 'Host referral bonus (Demo)', date: '18 Dec 2026', delta: +300, type: 'earned' },
            { id: 'PT-901', label: 'Monthly 15-session milestone bonus', date: '15 Dec 2026', delta: +160, type: 'earned' },
            { id: 'PT-889', label: 'Free Charging Reward Redeemed', date: '02 Nov 2026', delta: -1000, type: 'redeemed' }
          ]
        },
        monthlySeries: {
          labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          distance: [410, 520, 460, 630, 580, 747],
          sessions: [8, 10, 9, 12, 11, 15],
          expenditure: [480, 620, 550, 760, 690, 895]
        },
        chargingHistory: [
          { id: 'CHG-2408', location: 'GreenCharge Residence, Tarapur', date: '2026-12-24', kwh: 3.6, amount: 40, points: 75, status: 'Completed', connector: 'LECCS / 15A', duration: '1h 12m' },
          { id: 'CHG-2405', location: 'Tarapur EV Point', date: '2026-12-21', kwh: 3.2, amount: 42, points: 65, status: 'Completed', connector: 'LECCS / 15A', duration: '1h 04m' },
          { id: 'CHG-2401', location: 'Barak Volt Hub, Rangirkhari', date: '2026-12-18', kwh: 4.1, amount: 66, points: 80, status: 'Completed', connector: 'LECCS Fast', duration: '44m' },
          { id: 'CHG-2396', location: 'Valley View Charging, Meherpur', date: '2026-12-14', kwh: 3.0, amount: 33, points: 60, status: 'Completed', connector: '15A Socket', duration: '1h 18m' },
          { id: 'CHG-2391', location: 'CityLink Charging, Link Road', date: '2026-12-10', kwh: 3.4, amount: 48, points: 68, status: 'Completed', connector: 'LECCS / Type-2', duration: '56m' },
          { id: 'CHG-2387', location: 'GreenNest HomeHost, Ambikapatty', date: '2026-12-06', kwh: 2.8, amount: 31, points: 55, status: 'Completed', connector: '15A Socket', duration: '1h 08m' },
          { id: 'CHG-2382', location: 'Silchar Central Host, Premtola', date: '2026-12-03', kwh: 0, amount: 0, points: 0, status: 'Cancelled', connector: 'Type-2 AC', duration: '—' },
          { id: 'CHG-2374', location: 'EcoDrive Parking, Hospital Rd', date: '2026-11-28', kwh: 3.7, amount: 52, points: 72, status: 'Completed', connector: 'LECCS / Type-2', duration: '59m' }
        ],
        bookings: [
          { id: 'BK-512', location: 'GreenCharge Residence', date: '2026-12-28', time: '10:30 AM', duration: '1h 15m', estCost: 42, status: 'Confirmed' },
          { id: 'BK-509', location: 'Barak Volt Hub, Rangirkhari', date: '2026-12-30', time: '06:00 PM', duration: '45m', estCost: 68, status: 'Pending' }
        ],
        membership: { plan: 'Driver Plus', price: '₹79/mo (Illustrative)', status: 'Active (Demo)', renewal: '15 Jan 2027' }
      },

      host: {
        name: 'Sudipto Paul (Host)',
        totalEarnings: 8450,
        sessions: 42,
        energyKwh: 186,
        rating: 4.8,
        commissionRate: 0.10, // 10% EVLOOM commission
        pointsBalance: 640,
        pointsHistory: [
          { label: 'Completed hosting session — BK-H41', date: '24 Dec 2026', delta: +40 },
          { label: 'High-availability weekly streak', date: '20 Dec 2026', delta: +100 },
          { label: 'Completed hosting session — BK-H38', date: '17 Dec 2026', delta: +45 },
          { label: '5-star driver rating bonus', date: '12 Dec 2026', delta: +55 }
        ],
        location: {
          name: 'GreenCharge Residence (Demo)',
          address: 'Link Road Cross, Tarapur, Silchar, Assam 788003',
          equipment: 'Wall-mounted AC Smart Box',
          connector: 'LECCS / 15A AC Socket',
          powerKw: 3.3,
          hours: '07:00 AM – 10:00 PM',
          available: true,
          checks: { identity: true, document: true, equipment: true, location: true }
        },
        earningsSeries: {
          daily: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: [225, 315, 180, 405, 360, 495, 270] },
          weekly: { labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'], values: [1890, 2250, 1980, 2330] },
          monthly: { labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], values: [4230, 5130, 5940, 6660, 7560, 8450] }
        },
        bookings: [
          { id: 'BK-H45', driver: 'Rohan Das', vehicle: 'Ather 450X', time: 'Today, 05:30 PM', duration: '1h 30m', gross: 250, status: 'Pending' },
          { id: 'BK-H44', driver: 'Ananya Roy', vehicle: 'Ola S1 Pro', time: 'Tomorrow, 09:00 AM', duration: '2h 00m', gross: 220, status: 'Pending' },
          { id: 'BK-H43', driver: 'Debashish Kar', vehicle: 'TVS iQube', time: '29 Dec, 06:15 PM', duration: '1h 15m', gross: 180, status: 'Accepted' },
          { id: 'BK-H42', driver: 'Meera Nath', vehicle: 'Bajaj Chetak', time: '24 Dec, 04:00 PM', duration: '1h 45m', gross: 210, status: 'Completed' }
        ]
      },

      business: {
        company: 'Barak Hospitality Group (Demo)',
        grossRevenue: 38600,
        sessions: 164,
        energyKwh: 1420,
        customersServed: 138,
        commissionRate: 0.06, // 6% commercial partner commission
        locations: [
          { id: 'BZ-01', name: 'Hotel Barak Regency Bay', city: 'Silchar', chargers: 4, sessions: 54, grossRevenue: 13400, status: 'Available', hours: '24 × 7' },
          { id: 'BZ-02', name: 'Tarapur Dining Plaza', city: 'Silchar', chargers: 3, sessions: 38, grossRevenue: 8900, status: 'Available', hours: '09:00 – 23:00' },
          { id: 'BZ-03', name: 'Badarpur Transit Inn', city: 'Badarpur', chargers: 2, sessions: 26, grossRevenue: 6100, status: 'Occupied', hours: '06:00 – 22:00' },
          { id: 'BZ-04', name: 'Jowai Hillview Retreat', city: 'Jowai', chargers: 2, sessions: 24, grossRevenue: 5400, status: 'Available', hours: '24 × 7' },
          { id: 'BZ-05', name: 'Karimganj Central Mall', city: 'Karimganj', chargers: 3, sessions: 22, grossRevenue: 4800, status: 'Available', hours: '10:00 – 21:30' }
        ],
        dailyRevenue: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: [1050, 1200, 1280, 1400, 1550, 1720, 1450] },
        monthlyRevenue: { labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], values: [21400, 24800, 28200, 31900, 35400, 38600] },
        peakHours: { labels: ['6AM', '9AM', '12PM', '3PM', '6PM', '9PM', '12AM'], values: [18, 42, 61, 54, 88, 72, 24] }
      },

      operator: {
        name: 'EVLOOM Network Ops',
        stations: buildRegionalStations()
      },

      nearbyHosts: buildNearbyHosts(),

      notifications: [
        { id: 'N-1', role: 'driver', title: 'Reward ready to redeem', body: 'You have 2,100 EVLOOM Points. Redeem 1,000 points for one eligible free charging reward.', time: '10m ago', unread: true },
        { id: 'N-2', role: 'driver', title: 'Booking confirmed (Demo)', body: 'GreenCharge Residence confirmed your 10:30 AM slot on 28 Dec 2026.', time: '2h ago', unread: true },
        { id: 'N-3', role: 'host', title: 'New charging request', body: 'Rohan Das (Ather 450X) requested a 1h 30m slot today at 05:30 PM.', time: '25m ago', unread: true },
        { id: 'N-4', role: 'business', title: 'Weekend peak detected', body: 'Hotel Barak Regency Bay reached 84% bay utilisation during 6–9 PM.', time: '3h ago', unread: false },
        { id: 'N-5', role: 'operator', title: 'Station offline alert (Demo)', body: 'Ambassa Transit Point (NE-23) and Mokokchung Hills Charge (NE-34) marked offline.', time: '1h ago', unread: true }
      ]
    };
  }

  return {
    REFERENCE_POINTS,
    DENSITY_TIERS,
    AREA_PRESETS,
    computeAreaCount,
    generateHostsForLocation,
    createInitialState
  };
})();

