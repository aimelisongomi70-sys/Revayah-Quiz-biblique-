import type {AvatarItem} from '../types/revayah';

export const HERO_BANNER_SRC = '/src/assets/images/revayah_hero_bg_1798393771959.jpg';

export const AVATARS: AvatarItem[] = [
  {
    id: 'david',
    name: 'David',
    subtitle: 'Berger et roi',
    type: 'image',
    src: '/src/assets/images/avatar_david_1798393771755.jpg',
    accentFrom: '#F59E0B',
    accentTo: '#DC2626',
  },
  {
    id: 'esther',
    name: 'Esther',
    subtitle: 'Reine courageuse',
    type: 'image',
    src: '/src/assets/images/avatar_esther_1798393772586.jpg',
    accentFrom: '#EAB308',
    accentTo: '#B91C1C',
  },
  {
    id: 'moise',
    name: 'Moïse',
    subtitle: 'Guide du peuple',
    type: 'image',
    src: '/src/assets/images/avatar_moise_1798393772828.jpg',
    accentFrom: '#F97316',
    accentTo: '#9A3412',
  },
  {
    id: 'paul',
    name: 'Paul',
    subtitle: 'Apôtre et scribe',
    type: 'image',
    src: '/src/assets/images/avatar_paul_1798393772600.jpg',
    accentFrom: '#DC2626',
    accentTo: '#EAB308',
  },
  {
    id: 'myriam',
    name: 'Myriam',
    subtitle: 'Louange et joie',
    type: 'image',
    src: '/src/assets/images/avatar_myriam_1798393773863.jpg',
    accentFrom: '#FB923C',
    accentTo: '#EAB308',
  },
  {
    id: 'ruth',
    name: 'Couronne',
    subtitle: 'Fidélité de Ruth',
    type: 'emblem',
    symbol: 'crown',
    accentFrom: '#F59E0B',
    accentTo: '#B45309',
  },
  {
    id: 'daniel',
    name: 'Lampe',
    subtitle: 'Sagesse de Daniel',
    type: 'emblem',
    symbol: 'lamp',
    accentFrom: '#F97316',
    accentTo: '#DC2626',
  },
  {
    id: 'salomon',
    name: 'Colombe',
    subtitle: 'Paix et esprit',
    type: 'emblem',
    symbol: 'dove',
    accentFrom: '#FDE047',
    accentTo: '#F97316',
  },
];

export function getAvatarById(id: string): AvatarItem {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
