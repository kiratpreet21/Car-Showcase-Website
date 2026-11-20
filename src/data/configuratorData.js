export const CONFIG_DB = {
  basePrice: 105000,
  exterior: {
    categories: {
      'Shades': [
        { id: 'wht', name: 'Carrara White', hex: '#f5f6f8', price: 0 },
        { id: 'blk', name: 'Jet Black Metallic', hex: '#111215', price: 0 },
        { id: 'sil', name: 'GT Silver Metallic', hex: '#b0b5ba', price: 850 },
        { id: 'gry', name: 'Agate Grey Metallic', hex: '#4a4d53', price: 850 }
      ],
      'Premium': [
        { id: 'red', name: 'Signature Red', hex: '#d4001a', price: 3200 },
        { id: 'blu', name: 'Sapphire Blue', hex: '#0055b3', price: 3200 },
        { id: 'yel', name: 'Racing Yellow', hex: '#ffcc00', price: 3200 },
        { id: 'grn', name: 'British Racing Green', hex: '#0b532c', price: 3200 }
      ],
      'Exclusive': [
        { id: 'mia', name: 'Miami Blue', hex: '#00a3cc', price: 5500 },
        { id: 'lav', name: 'Lava Orange', hex: '#ff5500', price: 5500 },
        { id: 'chk', name: 'Chalk', hex: '#d8d6d0', price: 5500 },
        { id: 'ame', name: 'Amethyst Metallic', hex: '#4a154b', price: 5500 }
      ]
    }
  },
  wheels: [
    { id: 'w1', name: '20" Sport Alloy (Silver)', price: 0, hex: '#c8c8c8' },
    { id: 'w2', name: '21" RS Design (Gloss Black)', price: 2400, hex: '#161616' },
    { id: 'w3', name: '21" Exclusive (Satin Bronze)', price: 4200, hex: '#9d754c' }
  ],
  interior: [
    { id: 'int_blk', name: 'Black Merino Leather', price: 0, hex: '#1a1a1a' },
    { id: 'int_red', name: 'Fiona Red / Black Merino', price: 2500, hex: '#8a1c14' },
    { id: 'int_cog', name: 'Tartufo Full Merino Leather', price: 3500, hex: '#8b5a2b' },
    { id: 'int_sil', name: 'Silverstone / Black Merino', price: 2500, hex: '#d9d9d9' }
  ],
  options: [
    { id: 'opt_perf', name: 'Performance Package', desc: 'Sport exhaust and dynamic chassis.', price: 4500 },
    { id: 'opt_tech', name: 'Technology Package', desc: 'HUD, night vision, premium assist.', price: 3200 },
    { id: 'opt_audio', name: 'Premium 3D Surround Sound', desc: '16 speakers, 1400 watts.', price: 1800 }
  ],
  accessories: [
    { id: 'acc_cover', name: 'Indoor Car Cover', desc: 'Custom tailored with LuxeAuto logo.', price: 400 },
    { id: 'acc_mats', name: 'All-Weather Floor Mats', desc: 'Set of 4, high-quality rubber.', price: 250 },
    { id: 'acc_charger', name: 'Battery Maintainer', desc: 'For extended parking periods.', price: 180 }
  ],
  views: ['front', 'side', 'rear', 'interior']
};
