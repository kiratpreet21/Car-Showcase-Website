import { assetUrl } from '../utils/assetUrl';

export const JOURNAL_CATEGORIES = [
  'All',
  'New Releases',
  'Automotive Design',
  'Performance',
  'Technology',
  'Electric Mobility',
  'Luxury Lifestyle',
];

export const JOURNAL_ARTICLES = [
  {
    slug: 'architecture-of-automotive-paint',
    category: 'Automotive Design',
    title: 'The Architecture of Automotive Paint: Depth, Metallic Flake, and Clearcoat',
    excerpt:
      'An editorial look at how multi-layer clearcoat chemistry and metallic flake orientation transform sculpted bodywork under studio light.',
    image: assetUrl('/photos/red ferrari.avif'),
    date: 'December 2026',
    readTime: '5 min read',
    featured: true,
    isSample: true,
    content: [
      'A luxury automobile’s silhouette is only half the visual story; the rest is written by how light travels across its paintwork. Modern multi-stage automotive finishes combine a high-saturation pigment base with suspended metallic or pearlescent flakes, sealed beneath an optically clear urethane topcoat.',
      'Under directional showroom illumination, high-metalness hues such as Sapphire Blue and Amethyst Metallic create sharp specular highlights along fender creases while allowing recessed intakes and flanks to fall into deep shadow.',
      'By contrast, solid-leaning heritage shades like Chalk and Carrara White rely on ultra-smooth clearcoat reflection rather than flake sparkle, emphasizing panel gaps and pure sculptural volume.',
    ],
  },
  {
    slug: 'naturally-aspirated-v12-heritage',
    category: 'Performance',
    title: 'Why the Naturally Aspirated V12 Remains an Engineering Benchmark',
    excerpt:
      'Exploring linear throttle response, harmonic exhaust acoustics, and high-rpm mechanical purity in modern grand tourers.',
    image: assetUrl('/photos/download.jpg'),
    date: 'November 2026',
    readTime: '6 min read',
    featured: false,
    isSample: true,
    content: [
      'Even in an era defined by forced induction and hybrid torque-fill, a front-mid naturally aspirated twelve-cylinder engine offers an immediacy that no turbocharger can fully replicate.',
      'With twelve individual combustion events every two crankshaft rotations, power delivery builds smoothly toward an 8,900 rpm crescendo, turning every downshift into a tactile conversation between driver and machine.',
    ],
  },
  {
    slug: 'bespoke-cabin-craftsmanship',
    category: 'Luxury Lifestyle',
    title: 'Inside the Bespoke Cabin: Leather, Alcantara, and Carbon Fibre',
    excerpt:
      'How material pairing—from Nappa hides to matte twill carbon and contrast stitching—shapes the sensory experience of a grand tourer.',
    image: assetUrl('/photos/peter-broomfield-m3m-lnR90uM-unsplash.jpg'),
    date: 'November 2026',
    readTime: '4 min read',
    featured: false,
    isSample: true,
    content: [
      'Configuring an interior is an exercise in balancing tactility and visual restraint. Soft-touch Alcantara on the steering rim and seat bolsters provides lateral grip during spirited driving, while full-grain Nappa or Cognac leather warms the cabin for long-distance touring.',
      'Subtle contrast stitching—whether Guards Red or Silverstone—traces the architectural lines of the dashboard and door panels without overwhelming the driver.',
    ],
  },
  {
    slug: 'forged-wheels-and-unsprung-mass',
    category: 'Technology',
    title: 'Forged Monoblock Wheels and the Physics of Unsprung Mass',
    excerpt:
      'Reducing rotational inertia at all four corners sharpens turn-in, improves ride compliance, and elevates braking stability.',
    image: assetUrl('/photos/BMW Black.jpg'),
    date: 'October 2026',
    readTime: '5 min read',
    featured: false,
    isSample: true,
    content: [
      'Every kilogram saved at the wheel hub behaves like several kilograms removed from the sprung chassis. Forged alloy and multi-spoke motorsport geometries achieve high structural stiffness with minimal material cross-section.',
      'Whether finished in Diamond Cut machined alloy or Satin Bronze, wheel design directly influences brake cooling airflow and visual stance.',
    ],
  },
  {
    slug: 'hybrid-hypercars-instant-torque',
    category: 'Electric Mobility',
    title: 'Electrified Precision: Pairing Twin-Turbo V8s with Hybrid Torque',
    excerpt:
      'How high-voltage electric motors eliminate turbo lag and unlock all-new levels of grand touring efficiency and pace.',
    image: assetUrl('/photos/Lambo.jpeg'),
    date: 'October 2026',
    readTime: '4 min read',
    featured: false,
    isSample: true,
    content: [
      'Modern performance hybrids use compact axial-flux electric motors to bridge the milliseconds between throttle input and peak boost pressure.',
      'The result is instantaneous low-end urge paired with refined urban cruising capability—proving electrification enhances rather than dilutes driver engagement.',
    ],
  },
  {
    slug: '2026-luxeauto-curated-lineup',
    category: 'New Releases',
    title: 'Curating the 2026 LuxeAuto Showcase Collection',
    excerpt:
      'An introduction to our 2026 lineup—spanning German twin-turbo precision, British carbon-tub agility, and Italian V12 grand touring.',
    image: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=80',
    date: 'September 2026',
    readTime: '3 min read',
    featured: false,
    isSample: true,
    content: [
      'Our 2026 collection brings together four distinct philosophies of high-performance engineering: the BMW M4 Competition, Ferrari 812 Superfast, McLaren 570S, and BMW M8 Competition.',
      'Each vehicle can be inspected in our interactive 3D showroom, compared side-by-side, and saved directly to your personal LuxeAuto Garage.',
    ],
  },
];
