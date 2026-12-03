import type { AboutContent, TeamMember } from '@/lib/api/types'

export const seedAbout: AboutContent = {
  title: 'Resep rumahan, warisan rasa untuk keluarga tercinta.',
  intro:
    'Resep Ibu adalah kumpulan resep masakan rumahan autentik yang disusun terstruktur agar mudah diikuti siapa saja. Dimulai dari kepedulian mendalam terhadap resep-resep keluarga yang seringkali tersimpan dalam catatan kertas usang dan ingatan para ibu.',
  story: [
    'Situs ini dibangun kembali dari arsip resep lama menjadi antarmuka ramah pengguna yang rapi dan mudah diakses. Setiap resep menampilkan bahan dan tahapan dalam format terstruktur, sehingga bisa dibaca dengan nyaman di ponsel saat memasak di dapur maupun layar laptop.',
    '"Setiap hidangan memiliki cerita, dan setiap dapur rumah adalah tempat kenangan hangat tercipta."',
  ],
  values: [
    {
      title: 'Jelas & Teruji',
      description:
        'Bahan dan langkah ditulis ringkas, takaran presisi dengan bahan lokal yang mudah dijumpai di pasar dekat rumah agar ramah pemula.',
    },
    {
      title: 'Ramah Keluarga',
      description:
        'Porsi, tingkat kepedasan, dan estimasi waktu memasak disesuaikan untuk kebutuhan santap harian seluruh anggota keluarga.',
    },
    {
      title: 'Terbuka & Berbagi',
      description:
        'Khazanah rasa dirawat secara inklusif. Resep dapat diakses bebas tanpa sekat, dan siapa pun dapat mengirimkan resep khas daerahnya.',
    },
  ],
}

/** Tiga anggota tim di balik layar Resep Ibu. */
export const seedTeam: TeamMember[] = [
  {
    id: 'team-rafi',
    name: 'Rafi Muhammad',
    role: 'Full Stack Developer',
    bio: 'Pengembang aplikasi dan infrastruktur web Resep Ibu secara menyeluruh dari antarmuka pengguna hingga sistem database.',
    avatar: '/media/avatars/default.webp',
    status: 'active',
    order: 1,
  },
  {
    id: 'team-ardar',
    name: 'Ardar Azizah',
    role: 'System Analyst',
    bio: 'Menganalisis kebutuhan sistem, arsitektur data resep, dan alur integrasi fitur agar platform berjalan optimal dan terstruktur.',
    avatar: '/media/avatars/default.webp',
    status: 'active',
    order: 2,
  },
  {
    id: 'team-rahmad',
    name: 'Muhammad Rahmad Jalaludin',
    role: 'UI/UX Designer',
    bio: 'Merancang pengalaman pengguna yang intuitif, tata letak visual hangat bertema kuliner Nusantara, dan sistem desain yang konsisten.',
    avatar: '/media/avatars/default.webp',
    status: 'active',
    order: 3,
  },
]
