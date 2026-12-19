const PHOTO_SEED = [
  { title: 'Cahaya Pertama', date: 'Jan 2024', description: 'Awal cerita kecil yang nggak disangka ternyata masih terus hangat sampai hari ini.' },
  { title: 'Tawa Spontan', date: 'Feb 2024', description: 'Momen sederhana tanpa pose yang justru paling sering bikin senyum sendiri saat dilihat ulang.' },
  { title: 'Sore Teduh', date: 'Mar 2024', description: 'Langit pelan berubah warna, dan obrolan kita tetap mengalir tanpa terasa waktu berjalan.' },
  { title: 'Sudut Favorit', date: 'Apr 2024', description: 'Tempat kecil dengan suasana tenang yang rasanya cocok sekali buat dikunjungi lagi suatu hari.' },
  { title: 'Catatan Kecil', date: 'Mei 2024', description: 'Potret dari hari biasa yang berubah jadi kenangan hangat karena cerita di baliknya.' },
  { title: 'Bintang Pagi', date: 'Jun 2024', description: 'Energi positif yang selalu kamu bawa bahkan di hari yang kelihatan paling padat.' },
  { title: 'Langkah Santai', date: 'Jul 2024', description: 'Nggak perlu terburu-buru, yang penting menikmati tiap jeda kecil di sepanjang jalan.' },
  { title: 'Senyum Tenang', date: 'Agu 2024', description: 'Satu frame yang rasanya pas sekali menggambarkan ketenangan khas Zaraa.' },
  { title: 'Meja Cerita', date: 'Sep 2024', description: 'Dari obrolan receh sampai rencana masa depan, semuanya selalu asyik dibahas di sini.' },
  { title: 'Gerimis Lembut', date: 'Okt 2024', description: 'Suasana hujan yang tenang dan perasaan hangat yang nggak mudah dilupakan.' },
  { title: 'Jeda Manis', date: 'Nov 2024', description: 'Mengingat kembali bahwa kebahagiaan besar sering hadir dari jeda-jeda kecil.' },
  { title: 'Kilau Desember', date: 'Des 2024', description: 'Penutup tahun yang terasa lengkap karena dipenuhi hal-hal sederhana yang tulus.' },
  { title: 'Bab Baru', date: 'Jan 2025', description: 'Halaman kosong yang mulai ditulis ulang dengan harapan dan keberanian baru.' },
  { title: 'Warna Hangat', date: 'Mar 2025', description: 'Perpaduan suasana sore dan tawa ringan yang rasanya selalu ingin disimpan.' },
  { title: 'Obrolan Larut', date: 'Mei 2025', description: 'Ketika malam terasa lebih singkat karena obrolan nggak pernah kehilangan topik.' },
  { title: 'Potret Candid', date: 'Jul 2025', description: 'Bukti kecil bahwa versi paling tulus selalu muncul saat kita nggak sadar sedang difoto.' },
  { title: 'Langit Biru', date: 'Agu 2025', description: 'Hari cerah yang pas banget buat dirayakan dengan rasa syukur yang ringan.' },
  { title: 'Momen Favorit', date: 'Okt 2025', description: 'Salah satu frame yang paling layak dipasang di kapsul waktu khusus ini.' },
  { title: 'Jejak Kecil', date: 'Nov 2025', description: 'Setiap langkah mungkin terasa biasa, tapi kalau disatukan semuanya jadi cerita indah.' },
  { title: 'Hari Spesialmu', date: 'Des 2026', description: 'Bingkai untuk bab berikutnya — semoga penuh cahaya, kesehatan, dan kabar baik.' },
]

const VIDEO_SEED = [
  { title: 'Klip Pembuka', date: 'Feb 2024', description: 'Rekaman singkat yang selalu berhasil mengembalikan mood hangat seketika.' },
  { title: 'Tawa 10 Detik', date: 'Apr 2024', description: 'Video singkat dengan energi ceria yang rasanya nggak pernah bosan diputar ulang.' },
  { title: 'Perjalanan Sore', date: 'Jun 2024', description: 'Potongan kecil perjalanan dengan langit lembut dan cerita random di latar belakang.' },
  { title: 'Behind The Scene', date: 'Agu 2024', description: 'Momen kocak di balik layar yang lebih seru daripada versi resminya.' },
  { title: 'Suara Kota', date: 'Okt 2024', description: 'Atmosfer malam tenang yang mengingatkan betapa nyamannya menikmati waktu pelan.' },
  { title: 'Highlight Kecil', date: 'Des 2024', description: 'Cuplikan cepat dari hari yang rasanya ingin diperlambat dua kali lipat.' },
  { title: 'Momen Random', date: 'Mar 2025', description: 'Spontan, jujur, dan persis seperti alasan kenapa kenangan ini layak disimpan.' },
  { title: 'Jeda Bahagia', date: 'Jun 2025', description: 'Satu klip sederhana untuk diingat saat sedang butuh senyum tambahan.' },
  { title: 'Menuju Malam', date: 'Sep 2025', description: 'Lampu-lampu lembut dan suasana hangat yang bikin betah berlama-lama.' },
  { title: 'Penutup Manis', date: 'Des 2026', description: 'Simpan klip ini untuk melihat kembali sejauh mana perjalanan hebatmu nanti.' },
]

const ROTATIONS = [-2.5, 1.8, -1.2, 2.4, -2.0, 1.5, -1.6, 2.2]
const TAPE_POSITIONS = ['top-center', 'top-left', 'top-right']

const photos = PHOTO_SEED.map((item, idx) => {
  const num = idx + 1
  return {
    id: `foto-${num}`,
    type: 'image',
    index: num,
    src: `/media/foto-${num}.webp`,
    date: item.date,
    title: item.title,
    description: item.description,
    rotation: ROTATIONS[idx % ROTATIONS.length],
    tapePosition: TAPE_POSITIONS[idx % TAPE_POSITIONS.length],
    tag: `Foto #${String(num).padStart(2, '0')}`,
  }
})

const videos = VIDEO_SEED.map((item, idx) => {
  const num = idx + 1
  return {
    id: `video-${num}`,
    type: 'video',
    index: num,
    src: `/media/video-${num}.mp4`,
    date: item.date,
    title: item.title,
    description: item.description,
    rotation: ROTATIONS[(idx + 3) % ROTATIONS.length],
    tapePosition: TAPE_POSITIONS[(idx + 1) % TAPE_POSITIONS.length],
    tag: `Video #${String(num).padStart(2, '0')}`,
  }
})

export const MEMORIES = [...photos, ...videos]
export const PHOTO_MEMORIES = photos
export const VIDEO_MEMORIES = videos

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Generates an on-palette Soft 3D Doodle SVG fallback when local media
 * hasn't been placed inside public/media/ yet.
 */
export function getPlaceholderDataUri(memory) {
  const isVideo = memory?.type === 'video'
  const label = escapeXml(memory?.tag || (isVideo ? 'Video' : 'Foto'))
  const fileHint = escapeXml(memory?.src || '/media/...')
  const title = escapeXml(memory?.title || 'Kenangan Zaraa')

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
      <rect width="400" height="320" fill="#1a3156"/>
      <rect x="14" y="14" width="372" height="292" rx="22" fill="#0b1630" fill-opacity="0.55" stroke="#d5b26b" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="6 6"/>
      <circle cx="72" cy="68" r="3" fill="#d5b26b" fill-opacity="0.7"/>
      <circle cx="332" cy="60" r="2.5" fill="#f7f4ee" fill-opacity="0.6"/>
      <circle cx="318" cy="248" r="3.5" fill="#d5b26b" fill-opacity="0.55"/>
      <circle cx="88" cy="252" r="2" fill="#f3e9da" fill-opacity="0.5"/>
      <g transform="translate(200, 128)">
        <rect x="-46" y="-38" width="92" height="76" rx="20" fill="#f3e9da" fill-opacity="0.14" stroke="#d5b26b" stroke-opacity="0.65" stroke-width="2.5"/>
        ${
          isVideo
            ? `<polygon points="-10,-16 20,0 -10,16" fill="#d5b26b" stroke="#f3e9da" stroke-width="2" stroke-linejoin="round"/>`
            : `<path d="M-24 14 L-8 -6 L6 10 L16 -2 L28 14 Z" fill="#d5b26b" fill-opacity="0.85"/><circle cx="14" cy="-16" r="6" fill="#f3e9da"/>`
        }
      </g>
      <text x="200" y="206" text-anchor="middle" fill="#d5b26b" font-family="Georgia, serif" font-size="14" letter-spacing="2">${label.toUpperCase()}</text>
      <text x="200" y="232" text-anchor="middle" fill="#f7f4ee" font-family="Georgia, serif" font-size="20" font-weight="600">${title}</text>
      <text x="200" y="262" text-anchor="middle" fill="#f3e9da" fill-opacity="0.72" font-family="sans-serif" font-size="12">Letakkan file di ${fileHint}</text>
    </svg>
  `.trim()

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
