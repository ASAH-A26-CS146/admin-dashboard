import { AdminNavigationSection } from '../types/admin.types';

export interface NavigationMenuItem {
  key: AdminNavigationSection;
  label: string;
  description: string;
}

export const ADMIN_NAVIGATION_ITEMS: NavigationMenuItem[] = [
  {
    key: 'overview',
    label: 'Ringkasan',
    description: 'Statistik aset aktif dan pintasan pengelolaan toko',
  },
  {
    key: 'assets',
    label: 'Aset Kanvas',
    description: 'Kelola elemen bunga dan lapisan kertas wrapping kanvas interaktif',
  },
  {
    key: 'catalog',
    label: 'Katalog Produk',
    description: 'Kelola koleksi buket siap pesan untuk halaman Katalog dan rekomendasi AI',
  },
  {
    key: 'workshops',
    label: 'Workshop',
    description: 'Kelola jadwal kelas merangkai bunga dan fasilitas peserta',
  },
  {
    key: 'settings',
    label: 'Pengaturan & AI',
    description: 'Profil toko, kontak WhatsApp, kalkulasi harga AI, dan pesan pembuka ChatBot',
  },
];
