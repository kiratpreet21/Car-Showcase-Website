import { assetUrl } from '../utils/assetUrl';

export const HERO_SLIDES = [
  { id: 0, video: assetUrl('/videos/Landing 1.mp4'), poster: assetUrl('/photos/download.jpg') },
  { id: 1, video: assetUrl('/videos/Landing 2.mp4'), poster: assetUrl('/photos/red ferrari.avif') },
  { id: 2, video: assetUrl('/videos/Landing 3.mp4'), poster: assetUrl('/photos/Lambo.jpeg') },
  { id: 3, video: assetUrl('/videos/Landing 4.mp4'), poster: assetUrl('/photos/BMW Black.jpg') },
  { id: 4, video: assetUrl('/videos/Landing 5.mp4'), poster: assetUrl('/photos/peter-broomfield-m3m-lnR90uM-unsplash.jpg') },
];

export const DISCOVER_CARDS = [
  {
    id: 'ferrari-812',
    carId: 'ferrari-812',
    titleLines: ['Ferrari 812', 'Superfast.'],
    img: assetUrl('/photos/red ferrari.avif'),
    alt: 'Ferrari 812 Superfast',
    imgStyle: { objectPosition: 'center 60%' },
  },
  {
    id: 'bmw-m4',
    carId: 'bmw-m4',
    titleLines: ['BMW M4', 'Competition.'],
    img: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=80',
    alt: 'BMW M4 Competition',
    imgStyle: {},
  },
  {
    id: 'mclaren-570s',
    carId: 'mclaren-570s',
    titleLines: ['McLaren 570S.'],
    img: 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=1200&q=80',
    alt: 'McLaren 570S',
    imgStyle: {},
  },
];

export const CAR_CATEGORIES = [
  'All',
  'Performance Coupe',
  'Grand Tourer',
  'Supercar',
  'Hybrid GT',
];

export const FEATURED_CARS = [
  {
    id: 'bmw-m4',
    row: 1,
    shortTitle: 'M4',
    italicTitle: false,
    brand: 'BMW M',
    model: 'M4 Competition',
    manufacturer: 'BMW M',
    name: 'BMW M4 Competition',
    category: 'Performance Coupe',
    tag: 'Gasoline',
    bodyStyle: '2-Door Coupé',
    description: 'Iconic performance: 2 doors, 2 seats.',
    img: assetUrl('/photos/download.jpg'),
    images: [
      assetUrl('/photos/BMW sticker 1.png'),
      assetUrl('/photos/BMW sticker 2.png'),
      assetUrl('/photos/download.jpg'),
    ],
    availableColors: ['wht', 'chk', 'blk', 'gbk', 'sil', 'gry', 'red', 'blu', 'lav'],
    alt: 'BMW M4 Competition',
    video: assetUrl('/videos/BMW.mp4'),
    stickerMain: assetUrl('/photos/BMW sticker 1.png'),
    stickerSecondary: assetUrl('/photos/BMW sticker 2.png'),
    defaultColor: 'wht',
    year: '2026',
    fuel: 'Gasoline',
    engine: '3.0L Twin-Turbo Inline-6',
    drive: 'Rear-Wheel Drive',
    trans: '8-Speed M Steptronic Automatic',
    accel: '3.2 s',
    accelLabel: '0 – 100 km/h with Race Start',
    power: '585 HP / 800 Nm',
    hp: '585 HP',
    torque: '800 Nm',
    powerLabel: 'Power (HP) / Torque (Nm)',
    speed: '315 km/h',
    consumption:
      'Fuel consumption combined: 12.5 – 12.0 l/100 km, CO₂ emissions combined: 284 – 273 g/km',
    price: 105000,
    basePrice: 105000,
    overview:
      'The BMW M4 Competition pairs motorsport-derived chassis kinematics with a high-revving twin-turbocharged inline-six. Precision steering feedback, adaptive damping, and sculpted aerodynamic bodywork deliver composed agility on both road and circuit.',
    designHighlights: [
      'Sculpted widebody fenders with functional aerodynamic air curtains',
      'Signature frameless kidney grille and carbon-reinforced roof structure',
      'Driver-focused cockpit with M Carbon bucket seat geometry',
    ],
    specs: {
      Engine: '3.0L TwinPower Turbo Inline-6',
      Power: '585 HP (436 kW)',
      Torque: '800 Nm',
      '0 – 100 km/h': '3.2 seconds',
      'Top Speed': '315 km/h',
      Transmission: '8-Speed M Steptronic Automatic',
      Drivetrain: 'Rear-Wheel Drive',
      'Body Style': '2-Door Coupé',
    },
    has3DModel: true,
    hasCompleteInterior: true,
  },
  {
    id: 'ferrari-812',
    row: 1,
    shortTitle: '812',
    italicTitle: true,
    brand: 'Ferrari',
    model: '812 Superfast',
    manufacturer: 'Ferrari',
    name: 'Ferrari 812 Superfast',
    category: 'Grand Tourer',
    tag: 'Gasoline',
    bodyStyle: '2-Door Grand Tourer',
    description: 'Naturally aspirated V12: 2 doors, 2 seats.',
    img: assetUrl('/photos/red ferrari.avif'),
    images: [
      assetUrl('/photos/Ferrari sticker 1.jpg'),
      assetUrl('/photos/Ferrari sticker 2.webp'),
      assetUrl('/photos/red ferrari.avif'),
    ],
    availableColors: ['red', 'rred', 'wht', 'blk', 'sil', 'yel', 'blu', 'grn', 'ame'],
    alt: 'Ferrari 812 Superfast',
    video: assetUrl('/videos/911.mp4'),
    stickerMain: assetUrl('/photos/Ferrari sticker 1.jpg'),
    stickerSecondary: assetUrl('/photos/Ferrari sticker 2.webp'),
    defaultColor: 'red',
    year: '2026',
    fuel: 'Gasoline',
    engine: '6.5L Naturally Aspirated V12',
    drive: 'Rear-Wheel Drive',
    trans: '7-Speed F1 Dual-Clutch',
    accel: '2.9 s',
    accelLabel: '0 – 100 km/h',
    power: '800 HP / 718 Nm',
    hp: '800 HP',
    torque: '718 Nm',
    powerLabel: 'Power (HP) / Torque (Nm)',
    speed: '340 km/h',
    consumption:
      'Fuel consumption combined: 14.9 l/100 km, CO₂ emissions combined: 340 g/km',
    price: 335000,
    basePrice: 335000,
    overview:
      'A celebration of Maranello’s front-mid V12 lineage, the Ferrari 812 Superfast delivers instantaneous throttle response up to 8,900 rpm. Active rear-wheel steering and Side Slip Control translate 800 horsepower into effortless grand touring poise.',
    designHighlights: [
      'Fastback silhouette with integrated aero bypass ducts',
      'Quad circular LED taillights and aggressive rear diffuser',
      'Hand-stitched Italian leather cabin with driver-centric tachometer',
    ],
    specs: {
      Engine: '6.5L Naturally Aspirated 65° V12',
      Power: '800 HP (597 kW)',
      Torque: '718 Nm',
      '0 – 100 km/h': '2.9 seconds',
      'Top Speed': '340 km/h',
      Transmission: '7-Speed F1 Dual-Clutch',
      Drivetrain: 'Rear-Wheel Drive',
      'Body Style': '2-Door Grand Tourer',
    },
    has3DModel: true,
    hasCompleteInterior: true,
  },
  {
    id: 'mclaren-570s',
    row: 2,
    shortTitle: '570S',
    italicTitle: false,
    brand: 'McLaren',
    model: '570S',
    manufacturer: 'McLaren',
    name: 'McLaren 570S',
    category: 'Supercar',
    tag: 'Gasoline',
    bodyStyle: '2-Door Supercar',
    description: 'Twin-turbo V8: 2 doors, 2 seats.',
    img: assetUrl('/photos/Lambo.jpeg'),
    images: [
      assetUrl('/photos/McLaren sticker 1.png'),
      assetUrl('/photos/McLaren sticker 2.png'),
      assetUrl('/photos/Lambo.jpeg'),
    ],
    availableColors: ['lav', 'mia', 'yel', 'wht', 'blk', 'sil', 'gry', 'red', 'ame'],
    alt: 'McLaren 570S',
    video: assetUrl('/videos/Lambo.mp4'),
    stickerMain: assetUrl('/photos/McLaren sticker 1.png'),
    stickerSecondary: assetUrl('/photos/McLaren sticker 2.png'),
    defaultColor: 'lav',
    year: '2026',
    fuel: 'Gasoline',
    engine: '3.8L Twin-Turbocharged V8',
    drive: 'Rear-Wheel Drive',
    trans: '7-Speed Dual-Clutch SSG',
    accel: '3.2 s',
    accelLabel: '0 – 100 km/h',
    power: '570 HP / 600 Nm',
    hp: '570 HP',
    torque: '600 Nm',
    powerLabel: 'Power (HP) / Torque (Nm)',
    speed: '328 km/h',
    consumption:
      'Fuel consumption combined: 10.7 l/100 km, CO₂ emissions combined: 249 g/km',
    price: 195000,
    basePrice: 195000,
    overview:
      'Built around McLaren’s ultra-lightweight Carbon Fibre MonoCell II tub, the 570S brings true supercar rigidity and dihedral-door theatre to everyday driving. Electro-hydraulic steering preserves pure, unfiltered road feel.',
    designHighlights: [
      'Signature dihedral doors with shrink-wrapped aluminium bodywork',
      'Floating flying buttresses channeling airflow over the rear deck',
      'Minimalist carbon and Alcantara cabin with portrait IRIS display',
    ],
    specs: {
      Engine: '3.8L Twin-Turbocharged V8',
      Power: '570 HP (425 kW)',
      Torque: '600 Nm',
      '0 – 100 km/h': '3.2 seconds',
      'Top Speed': '328 km/h',
      Transmission: '7-Speed Seamless Shift Dual-Clutch',
      Drivetrain: 'Rear-Wheel Drive',
      'Body Style': '2-Door Supercar',
    },
    has3DModel: true,
    hasCompleteInterior: true,
  },
  {
    id: 'bmw-m8',
    row: 2,
    shortTitle: 'M8',
    italicTitle: true,
    brand: 'BMW M',
    model: 'M8 Competition',
    manufacturer: 'BMW M',
    name: 'BMW M8 Competition',
    category: 'Hybrid GT',
    tag: 'Hybrid',
    bodyStyle: '2-Door Luxury GT',
    description: 'Superlight supercar: 2 doors, 2 seats.',
    img: assetUrl('/photos/BMW Black.jpg'),
    images: [
      assetUrl('/photos/BMW Black.jpg'),
      assetUrl('/photos/josh-berquist-_4sWbzH5fp8-unsplash.jpg'),
      assetUrl('/photos/kevin-jiner-Tos5GOUnnHo-unsplash.jpg'),
    ],
    availableColors: ['blk', 'gbk', 'wht', 'sil', 'gry', 'blu', 'grn', 'red'],
    alt: 'BMW M8 Competition',
    video: assetUrl('/videos/BMW Black.mp4'),
    stickerMain: assetUrl('/photos/BMW Black.jpg'),
    stickerSecondary: assetUrl('/photos/BMW Black.jpg'),
    defaultColor: 'blk',
    year: '2026',
    fuel: 'Hybrid',
    engine: '4.4L Twin-Turbo V8 Hybrid',
    drive: 'Rear-Wheel Drive',
    trans: '8-Speed M Steptronic Automatic',
    accel: '2.8 s',
    accelLabel: '0 – 100 km/h',
    power: '710 HP / 770 Nm',
    hp: '710 HP',
    torque: '770 Nm',
    powerLabel: 'Power (HP) / Torque (Nm)',
    speed: '341 km/h',
    consumption:
      'Fuel consumption combined: 10.7 l/100 km, CO₂ emissions combined: 249 g/km',
    price: 138000,
    basePrice: 138000,
    overview:
      'The BMW M8 Competition combines flagship grand touring refinement with relentless hybrid-assisted V8 velocity. Its long-wheelbase stability, carbon-ceramic braking poise, and tailored cabin appointments make transcontinental sprints effortless.',
    designHighlights: [
      'Low-slung flagship coupé stance with sculpted rear haunches',
      'Laserlight headlamps and quad M Sport exhaust finishers',
      'Hand-crafted Merino leather cabin with digital M cockpit',
    ],
    specs: {
      Engine: '4.4L Twin-Turbo V8 Hybrid',
      Power: '710 HP (529 kW)',
      Torque: '770 Nm',
      '0 – 100 km/h': '2.8 seconds',
      'Top Speed': '341 km/h',
      Transmission: '8-Speed M Steptronic Automatic',
      Drivetrain: 'Rear-Wheel Drive',
      'Body Style': '2-Door Luxury GT',
    },
    has3DModel: true,
    hasCompleteInterior: true,
  },
];

export const CONFIG_DB = {
  basePrice: 105000,
  exterior: {
    categories: {
      Shades: [
        { id: 'wht', name: 'Carrara White', hex: '#f5f6f8', price: 0 },
        { id: 'chk', name: 'Chalk', hex: '#d8d6d0', price: 2200 },
        { id: 'blk', name: 'Jet Black', hex: '#111215', price: 0 },
        { id: 'gbk', name: 'Gloss Black', hex: '#08090b', price: 1400 },
        { id: 'sil', name: 'Silver Metallic', hex: '#b0b5ba', price: 850 },
        { id: 'gry', name: 'Gunmetal Grey', hex: '#4a4d53', price: 1100 },
      ],
      Premium: [
        { id: 'red', name: 'Guards Red', hex: '#d4001a', price: 3200 },
        { id: 'rred', name: 'Racing Red', hex: '#b80014', price: 3500 },
        { id: 'blu', name: 'Sapphire Blue', hex: '#0055b3', price: 3200 },
        { id: 'grn', name: 'British Racing Green', hex: '#0b532c', price: 3200 },
        { id: 'yel', name: 'Racing Yellow', hex: '#ffcc00', price: 3200 },
      ],
      Exclusive: [
        { id: 'mia', name: 'Miami Blue', hex: '#00a3cc', price: 5500 },
        { id: 'lav', name: 'Lava Orange', hex: '#ff5500', price: 5500 },
        { id: 'ame', name: 'Amethyst Metallic', hex: '#4a154b', price: 5500 },
      ],
    },
  },
  wheelDesigns: [
    { id: 'sport_alloy', name: 'Sport Alloy', size: '20"', price: 0, desc: 'Factory lightweight split-alloy wheel.' },
    { id: 'multi_spoke', name: 'Multi-Spoke', size: '20"', price: 1800, desc: '15-spoke motorsport radial design.' },
    { id: 'twin_spoke', name: 'Twin-Spoke', size: '21"', price: 2400, desc: 'Parallel twin-spoke performance geometry.' },
    { id: 'five_spoke', name: 'Five-Spoke Performance', size: '21"', price: 2900, desc: 'Sculpted 5-spoke track-bred architecture.' },
    { id: 'y_spoke', name: 'Y-Spoke', size: '21"', price: 3400, desc: 'Forged Y-spoke mesh for optimal stiffness.' },
    { id: 'forged_perf', name: 'Forged Performance', size: '21"', price: 4200, desc: 'Ultra-lightweight 7-spoke forged monoblock.' },
    { id: 'aero_wheels', name: 'Aero Wheels', size: '21"', price: 3800, desc: 'Directional turbine aero blades for low drag.' },
    { id: 'black_edition', name: 'Black Edition', size: '21"', price: 4500, desc: 'Deep concave 6-twin-spoke dark series.' },
  ],
  wheelFinishes: [
    { id: 'fin_silver', name: 'Silver', hex: '#cfd4da', price: 0, metalness: 0.90, roughness: 0.18, clearcoat: 0.6 },
    { id: 'fin_gloss_black', name: 'Gloss Black', hex: '#121316', price: 950, metalness: 0.72, roughness: 0.12, clearcoat: 1.0 },
    { id: 'fin_matte_black', name: 'Matte Black', hex: '#1c1d20', price: 1100, metalness: 0.42, roughness: 0.58, clearcoat: 0.08 },
    { id: 'fin_gunmetal', name: 'Gunmetal', hex: '#4b5058', price: 1200, metalness: 0.86, roughness: 0.24, clearcoat: 0.7 },
    { id: 'fin_titanium', name: 'Titanium', hex: '#8c9298', price: 1400, metalness: 0.92, roughness: 0.26, clearcoat: 0.5 },
    { id: 'fin_diamond_cut', name: 'Diamond Cut', hex: '#e2e6eb', price: 1850, metalness: 0.96, roughness: 0.12, clearcoat: 0.9, twoTone: true },
    { id: 'fin_bronze', name: 'Bronze', hex: '#9d754c', price: 1600, metalness: 0.82, roughness: 0.28, clearcoat: 0.65 },
  ],
  interiorColors: [
    { id: 'int_black', name: 'Black', hex: '#18191c', price: 0 },
    { id: 'int_ivory', name: 'Ivory', hex: '#e6e1d5', price: 2400 },
    { id: 'int_cognac', name: 'Cognac', hex: '#8c532b', price: 2800 },
    { id: 'int_espresso', name: 'Espresso', hex: '#3e271c', price: 2600 },
    { id: 'int_burgundy', name: 'Burgundy', hex: '#61161f', price: 2900 },
    { id: 'int_racing_red', name: 'Racing Red', hex: '#a8141a', price: 3200 },
    { id: 'int_slate', name: 'Slate Grey', hex: '#545860', price: 2200 },
    { id: 'int_cream', name: 'Cream Beige', hex: '#cbbba0', price: 2400 },
  ],
  interiorMaterials: [
    { id: 'mat_standard_leather', name: 'Standard Leather', price: 0, roughness: 0.60, metalness: 0.03, clearcoat: 0.08, textureType: 'leather' },
    { id: 'mat_premium_leather', name: 'Premium Leather', price: 1200, roughness: 0.50, metalness: 0.04, clearcoat: 0.14, textureType: 'leather' },
    { id: 'mat_nappa', name: 'Nappa Leather', price: 2200, roughness: 0.38, metalness: 0.05, clearcoat: 0.22, textureType: 'leather' },
    { id: 'mat_alcantara', name: 'Alcantara', price: 2400, roughness: 0.88, metalness: 0.0, clearcoat: 0.0, textureType: 'alcantara' },
    { id: 'mat_suede', name: 'Suede', price: 2100, roughness: 0.92, metalness: 0.0, clearcoat: 0.0, textureType: 'alcantara' },
    { id: 'mat_carbon', name: 'Carbon Fibre', price: 3200, roughness: 0.24, metalness: 0.25, clearcoat: 0.92, textureType: 'carbon' },
    { id: 'mat_aluminium', name: 'Brushed Aluminium', price: 2500, roughness: 0.30, metalness: 0.88, clearcoat: 0.35, textureType: 'brushed' },
    { id: 'mat_piano_black', name: 'Piano Black', price: 1600, roughness: 0.06, metalness: 0.12, clearcoat: 1.0, textureType: 'gloss' },
  ],
  interiorZones: [
    { id: 'seats', name: 'Seats' },
    { id: 'dashboard', name: 'Dashboard' },
    { id: 'steering', name: 'Steering Wheel' },
    { id: 'doors', name: 'Door Panels' },
    { id: 'console', name: 'Centre Console' },
  ],
  stitchingColors: [
    { id: 'st_matching', name: 'Tone-on-Tone', hex: '#44464c', price: 0 },
    { id: 'st_red', name: 'Guards Red', hex: '#d4001a', price: 650 },
    { id: 'st_yellow', name: 'Racing Yellow', hex: '#ffcc00', price: 650 },
    { id: 'st_silver', name: 'Silverstone', hex: '#d4d8de', price: 550 },
    { id: 'st_orange', name: 'Lava Orange', hex: '#ff5500', price: 650 },
    { id: 'st_blue', name: 'Miami Blue', hex: '#00a3cc', price: 650 },
  ],
  interiorTrims: [
    { id: 'trim_anthracite', name: 'Anthracite Matte Trim', hex: '#2e3138', price: 0, textureType: 'leather', roughness: 0.62, metalness: 0.12, clearcoat: 0.1 },
    { id: 'trim_carbon', name: 'Carbon Fibre Trim', hex: '#1e2024', price: 2400, textureType: 'carbon', roughness: 0.24, metalness: 0.28, clearcoat: 0.9 },
    { id: 'trim_aluminium', name: 'Brushed Aluminium Trim', hex: '#a8aeb5', price: 1200, textureType: 'brushed', roughness: 0.30, metalness: 0.88, clearcoat: 0.35 },
    { id: 'trim_piano', name: 'Piano Black Trim', hex: '#0c0d10', price: 900, textureType: 'gloss', roughness: 0.06, metalness: 0.12, clearcoat: 1.0 },
  ],
  options: [
    { id: 'opt_perf', name: 'Performance Package', desc: 'Sport exhaust calibration and dynamic chassis tuning.', price: 4500 },
    { id: 'opt_chrono', name: 'Sport Chrono Package', desc: 'Lap-trigger telemetry, launch control, and drive mode dial.', price: 2900 },
    { id: 'opt_sound', name: 'Premium Sound System', desc: '16-speaker 1,400W surround audio architecture.', price: 1800 },
    { id: 'opt_susp', name: 'Adaptive Suspension', desc: 'Electronically controlled dampers with Comfort & Track modes.', price: 3200 },
    { id: 'opt_carbon', name: 'Carbon Fibre Package', desc: 'Lightweight carbon structural trim and aero elements.', price: 5400 },
    { id: 'opt_assist', name: 'Driver Assistance Package', desc: 'Adaptive cruise, surround camera, and blind-spot assist.', price: 2400 },
    { id: 'opt_light', name: 'Premium Lighting Package', desc: 'Matrix LED headlamps with dynamic cornering illumination.', price: 1950 },
    { id: 'opt_track', name: 'Track Package', desc: 'High-temp brake fluid, track telemetry, and cooling upgrade.', price: 6200 },
  ],
  accessories: [
    { id: 'acc_exhaust', name: 'Performance Exhaust', desc: 'Titanium rear silencer with valved acoustic profile.', price: 3600 },
    { id: 'acc_carbon_ext', name: 'Carbon Fibre Exterior Package', desc: 'Mirror caps, front splitter, and rear diffuser inlays.', price: 4200 },
    { id: 'acc_sport_design', name: 'Sport Design Package', desc: 'Sculpted side skirts and aero front apron trim.', price: 2800 },
    { id: 'acc_mats', name: 'Premium Floor Mats', desc: 'Tailored velour & all-weather set with LuxeAuto badging.', price: 350 },
    { id: 'acc_plate', name: 'Custom Number Plate', desc: 'Laser-etched anodised showroom plate frame.', price: 220 },
    { id: 'acc_int_light', name: 'Interior Lighting Package', desc: 'Multi-zone ambient cabin illumination.', price: 650 },
    { id: 'acc_badge', name: 'Personalised Badging', desc: 'Custom machined sill plates and rear script finish.', price: 480 },
  ],
};

export function formatCurrency(val) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(val || 0);
}

export function getCarById(id) {
  return FEATURED_CARS.find((c) => c.id === id) || null;
}

export function getCarByName(name = '') {
  const lower = name.toLowerCase();
  return (
    FEATURED_CARS.find((c) => c.name.toLowerCase() === lower) ||
    FEATURED_CARS.find((c) => lower.includes(c.shortTitle.toLowerCase())) ||
    FEATURED_CARS[0]
  );
}

export function getBasePriceForCar(carName = '') {
  const found = getCarByName(carName);
  return found ? found.basePrice : 105000;
}

export function resolveDefaultColor(car = {}) {
  if (car.defaultColor) return car.defaultColor;
  const nameL = (car.name || '').toLowerCase();
  const imgL = (car.img || '').toLowerCase();
  if (imgL.includes('red') || nameL.includes('812') || nameL.includes('ferrari')) {
    return 'red';
  }
  if (imgL.includes('black') || nameL.includes('m8')) {
    return 'blk';
  }
  if (nameL.includes('570') || nameL.includes('mclaren')) {
    return 'lav';
  }
  return 'wht';
}
