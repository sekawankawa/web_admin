// Data dummy dengan bentuk yang sama seperti respons backend (entity User dan Vendor).

const iso = (daysAgo) => new Date(Date.now() - daysAgo * 86400000).toISOString();

export const mockAdmin = { id: 'u-admin', name: 'Administrator', email: 'admin@weddingplus.local', role: 'admin' };

const vendorSeeds = [
  ['The Royale Hall', 'Tegal', 'pending', 'Gedung pernikahan kapasitas 800 tamu dengan area outdoor dan ballroom ber-AC.', 'Raka Pratama'],
  ['Calista Florist', 'Slawi', 'active', 'Dekorasi bunga segar, pelaminan, dan rangkaian meja untuk pernikahan adat maupun modern.', 'Calista Dewi'],
  ['Kirana Catering', 'Brebes', 'active', 'Katering prasmanan dan buffet dengan menu nusantara, minimal 100 porsi.', 'Kirana Sari'],
  ['Lensa Cerita Studio', 'Tegal', 'pending', 'Foto dan video pernikahan, prewedding, serta paket drone.', 'Bagas Wicaksono'],
  ['Anggun Rias Pengantin', 'Pemalang', 'active', 'Rias pengantin, busana adat, dan perawatan pra-nikah.', 'Anggun Lestari'],
  ['Melody Entertainment', 'Tegal', 'rejected', 'Live band, MC, dan sound system untuk resepsi.', 'Dimas Aryo'],
  ['Pelaminan Nusantara', 'Cirebon', 'pending', 'Penyewaan pelaminan, tenda, kursi, dan dekorasi panggung.', 'Hendra Saputra'],
  ['Sweet Tier Cakes', 'Slawi', 'active', 'Kue pengantin bertingkat dan dessert table custom.', 'Putri Maharani'],
  ['Gedung Serbaguna Harmoni', 'Brebes', 'active', 'Gedung serbaguna kapasitas 500 tamu dengan parkir luas.', 'Wahyu Nugroho'],
  ['Undangan Kita', 'Tegal', 'pending', 'Cetak undangan, souvenir, dan undangan digital.', 'Salsa Nabila'],
  ['Dokumentasi Satu Hari', 'Pemalang', 'rejected', 'Paket dokumentasi satu hari penuh.', 'Fajar Ramadhan'],
  ['Mahkota Wedding Car', 'Tegal', 'active', 'Sewa mobil pengantin klasik dan modern lengkap dengan dekorasi.', 'Yusuf Hakim'],
];

export const mockVendors = vendorSeeds.map(([storeName, city, status, description, owner], i) => ({
  id: `v-${i + 1}`,
  userId: `u-v${i + 1}`,
  storeName,
  description,
  phone: `0812${String(30000000 + i * 1111111).slice(0, 8)}`,
  address: `Jl. Merdeka No. ${10 + i * 3}, ${city}`,
  city,
  logoUrl: null,
  ratingAvg: status === 'active' ? Number((4.2 + (i % 8) / 10).toFixed(2)) : 0,
  reviewCount: status === 'active' ? 12 + i * 7 : 0,
  verificationStatus: status,
  rejectionReason:
    status === 'rejected' ? 'Data alamat usaha tidak sesuai dengan dokumen yang diunggah.' : null,
  verifiedAt: status === 'pending' ? null : iso(20 - i),
  verifiedById: status === 'pending' ? null : 'u-admin',
  bankName: ['BCA', 'BRI', 'Mandiri', 'BNI'][i % 4],
  bankAccountNumber: `${1200000000 + i * 7654321}`,
  bankAccountHolder: owner,
  createdAt: iso(40 - i * 3),
  user: { id: `u-v${i + 1}`, name: owner, email: `${owner.split(' ')[0].toLowerCase()}@mail.com` },
}));

const userSeeds = [
  ['Deka Anindya', 'deka@mail.com', 'user', 'Tegal', 'Jawa Tengah'],
  ['Fahri Maulana', 'fahri@mail.com', 'user', 'Slawi', 'Jawa Tengah'],
  ['Tesa Permata', 'tesa@mail.com', 'user', 'Brebes', 'Jawa Tengah'],
  ['Ayu Lestari', 'ayu@mail.com', 'user', 'Tegal', 'Jawa Tengah'],
  ['Rina Wulandari', 'rina@mail.com', 'user', 'Pemalang', 'Jawa Tengah'],
  ['Bima Satria', 'bima@mail.com', 'user', 'Cirebon', 'Jawa Barat'],
  ['Nadia Putri', 'nadia@mail.com', 'user', 'Tegal', 'Jawa Tengah'],
  ['Rizky Ananda', 'rizky@mail.com', 'user', 'Slawi', 'Jawa Tengah'],
  ['Maya Safitri', 'maya@mail.com', 'user', 'Brebes', 'Jawa Tengah'],
  ['Galih Prakoso', 'galih@mail.com', 'user', 'Tegal', 'Jawa Tengah'],
];

export const mockUsers = [
  { id: 'u-admin', name: 'Administrator', email: 'admin@weddingplus.local', phone: null, role: 'admin', isActive: true, city: null, province: null, createdAt: iso(90) },
  ...mockVendors.map((v, i) => ({
    id: v.userId,
    name: v.user.name,
    email: v.user.email,
    phone: v.phone,
    role: 'vendor',
    isActive: v.verificationStatus !== 'rejected',
    city: v.city,
    province: 'Jawa Tengah',
    createdAt: v.createdAt,
  })),
  ...userSeeds.map(([name, email, role, city, province], i) => ({
    id: `u-${i + 1}`,
    name,
    email,
    phone: `0857${String(40000000 + i * 2222222).slice(0, 8)}`,
    role,
    isActive: i !== 6,
    city,
    province,
    createdAt: iso(60 - i * 4),
  })),
];

export const mockCategories = [
  ['Gedung / Venue', 'venue'],
  ['Katering', 'catering'],
  ['Dekorasi', 'decoration'],
  ['Dokumentasi', 'camera'],
  ['Rias dan Busana', 'makeup'],
  ['Hiburan', 'music'],
  ['Undangan dan Souvenir', 'mail'],
  ['Transportasi', 'car'],
].map(([name, icon], i) => ({ id: `c-${i + 1}`, name, icon, sortOrder: i + 1 }));
