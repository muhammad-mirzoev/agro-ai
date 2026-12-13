// All app icons in one place: simple 24×24 line drawings.
const PATHS = {
  market: 'M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6M4 9c0 2 3 2 4 0 1 2 3 2 4 0 1 2 3 2 4 0 1 2 4 2 4 0',
  tractor: 'M3 16a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM9 15h6M8 13V6h5l2 5h5v6M4 13V9h3',
  seeder: 'M12 21V9M12 9c-3 0-4-2-4-4 3 0 4 2 4 4zM12 9c3 0 4-2 4-4-3 0-4 2-4 4zM5 21h14M7 15h10',
  sprayer: 'M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11zM9 14a3 3 0 0 0 3 3',
  combine: 'M3 17h15M5 17v-6h7l2-4h4v10M18 7V4M7 20a1.5 1.5 0 1 0 .1 0M15 20a1.5 1.5 0 1 0 .1 0',
  truck: 'M2 7h11v9H2zM13 10h4l3 3v3h-7M6 19a1.5 1.5 0 1 0 .1 0M16 19a1.5 1.5 0 1 0 .1 0',
  rent: 'M3 16a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM9 15h6M8 13V6h5l2 5h5v6M4 13V9h3',
  buy: 'M12 21V8M12 8c-3 0-4-2-4-4 3 0 4 2 4 4zM12 8c3 0 4-2 4-4-3 0-4 2-4 4zM12 14c-3 0-4-2-4-4 3 0 4 2 4 4zM12 14c3 0 4-2 4-4-3 0-4 2-4 4z',
  prices: 'M4 19V5M4 19h16M7 15l4-4 3 3 5-6',
  goods: 'M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0',
  profit: 'M6 3h12v18H6zM9 7h6M9 12h2M13 12h2M9 16h2M13 16h2',
  support: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  school: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 7h6',
  mine: 'M4 13l2-8h12l2 8v6H4zM4 13h5l1 2h4l1-2h5',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  soil: 'M3 18c3-2 6-2 9 0s6 2 9 0M3 13c3-2 6-2 9 0s6 2 9 0M3 8c3-2 6-2 9 0s6 2 9 0',
  care: 'M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11zM9 14a3 3 0 0 0 3 3',
  harvest: 'M3 17h15M5 17v-6h7l2-4h4v10M18 7V4',
  sale: 'M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0',
  sowing: 'M12 21V9M12 9c-3 0-4-2-4-4 3 0 4 2 4 4zM12 9c3 0 4-2 4-4-3 0-4 2-4 4zM5 21h14',
  field: 'M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3zM9 4v13M15 7v13',
  plan: 'M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2-5-6-5 0 3 2 5 6 5zM5 21h14',
  agro: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  about: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  locate: 'M12 2v3M12 19v3M2 12h3M19 12h3M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
  satellite: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3.5 3.5 3.5 14.5 0 18M12 3c-3.5 3.5-3.5 14.5 0 18',
  map: 'M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3zM9 4v13M15 7v13',
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  expand: 'M9 6l6 6-6 6',
  collapse: 'M15 6l-6 6 6 6',
  pdf: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6',
  whatsapp: 'M21 12a9 9 0 0 1-13.5 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12zM9 9c0 3 3 6 6 6',
  telegram: 'M22 3L2 11l7 3 3 7zM9 14L22 3',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  check: 'M5 12l5 5 9-10',
  canal: 'M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z',
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
