const ROTATIONS = [-2.4, 1.8, -1.3, 2.2, -1.9, 1.5, -1.6, 2.1]
const TAPE_POSITIONS = ['top-center', 'top-left', 'top-right']

const RAW_MEMORIES = [
  {
    id: 'mem-01',
    type: 'photo',
    src: '/media/FirstFotbar.jpg',
    date: '23 Nov 2022',
    title: 'First Fotbar',
    description: 'wkwkwk first time kita fotbar dan first time juga aku menerima ajakan fotbar dari cewe🤭 tapi fotonya ga bener bener fotbar hehe maaf yaa.',
  },
  {
    id: 'mem-02',
    type: 'photo',
    src: '/media/Sepanggung.jpg',
    date: '07 Mar 2023',
    title: 'Sepanggung',
    description: 'nah ini dia fotbar aseli wkwkw, seingetku kita hampir menggemparkan orang orang kelas hihi😘.',
  },
  {
    id: 'mem-03',
    type: 'photo',
    src: '/media/FirstdateMiko.jpg',
    date: '09 Jun 2023',
    title: 'First Date di Miko',
    description: 'hmm bisa di anggap first date kah? nonton apa coba hayoo, kamu masi ingat tidaaa?.',
  },
  {
    id: 'mem-04',
    type: 'photo',
    src: '/media/bocahkecil.jpg',
    date: '23 Jun 2023',
    title: 'Bocah Kecil',
    description: 'ini foto kamu kecill, ini buat kamu inget juga kamu sudah sejauh ini sayangg🫶 im so proud of u😘 lucu tapi gatau kenapa aku sudah langsung melihat bocah preman di sini🤭🤭.',
  },
  {
    id: 'mem-05',
    type: 'photo',
    src: '/media/scnddatecitililink.jpg',
    date: '11 Jul 2023',
    title: 'Second Date di Citilink',
    description: 'nah ini dia date, ga se date itu sih hehe, nah kalo ini di citilink kira kira ngapain aja hayo? kamu masi ingat tidaaa?.',
  },
  {
    id: 'mem-06',
    type: 'video',
    src: '/media/maincitilik.mp4',
    thumbnail: null,
    date: '14 Jul 2023',
    title: 'Main di Citilink',
    description: 'ini main tembak tembakan zombie, eh zombie atau monster ya aku agak lupa deh tapi ini seruu kita mengumpulkan tiket tiket di sana wkwkwk💖.',
  },
  {
    id: 'mem-07',
    type: 'photo',
    src: '/media/mybirthday1.jpg',
    date: '14 Agu 2023',
    title: 'My Birthday #1',
    description: 'Ulang tahun pertama yang dirayakan sama kamu, makasih yaa makasihhh banget, udah bikin hari itu spesial, sampai sekarang pun aku masih kaget wkwkwk.',
  },
  {
    id: 'mem-08',
    type: 'video',
    src: '/media/Mam permen part 2.mp4',
    thumbnail: null,
    date: '14 Agu 2023',
    title: 'bocah Mam Permen',
    description: 'gatau aku mau masukin ini aja sih karna kamu gemas, ini kamu ngebegal hp aku di lab, bocah random tapi aku sayang.',
  },
  {
    id: 'mem-09',
    type: 'video',
    src: '/media/Seblak Kuburan.mp4',
    thumbnail: null,
    date: '14 Sep 2023',
    title: 'Seblak Kuburan',
    description: 'pulang sekolaa, kita beli seblak kuburan, walaupun jarang sih tapi aku suka seblak ini, apalagi beli sama kamu hehe💗.',
  },
  {
    id: 'mem-10',
    type: 'photo',
    src: '/media/jakarta.jpg',
    date: '21 Nov 2023',
    title: 'Jakarta',
    description: 'ini di jakartaa, kelas 10 ini di kota tuaa, hp aku juga waktu itu error jadi kenangan kenangannya ga terselamatkan semua😔, tapi aku senang di sini karna main sama kamuu hehe.',
  },
  {
    id: 'mem-11',
    type: 'photo',
    src: '/media/firstbirthdayra.jpg',
    date: '22 Des 2023',
    title: 'First Birthday Zaraa',
    description: 'ini ultah kamuu, yang ke 2 kali aku kasi kadooo, hehe karena yang pertama kali aku juga ngasih cuma fotonya ilangg karna hp aku ke riset itu😔😔, tapi maaf kurang proper yah hehe.',
  },
  {
    id: 'mem-12',
    type: 'photo',
    src: '/media/apiu.jpg',
    date: '27 Des 2023',
    title: 'Misha',
    description: 'siapa iniii?😱😱.',
  },
  {
    id: 'mem-13',
    type: 'photo',
    src: '/media/bunga.jpg',
    date: '28 Jun 2024',
    title: 'Bunga',
    description: 'ini bunga waktu habis bagi rapot, tida tau kenapa tapi aku mau ngasi kamu bunga sajaa hehe mungkin ini juga bunga pertama yang aku kasih ke kamu kann?.',
  },
  {
    id: 'mem-14',
    type: 'photo',
    src: '/media/baso.jpg',
    date: '04 Jul 2024',
    title: 'Makan Baso',
    description: 'baso siapaa ini hayoo? kita mam baso mas eko, karna waktu itu aku udah janji ke kamu mam baso bareng hehe, nanti kesini lagi yaaa.',
  },
  {
    id: 'mem-15',
    type: 'video',
    src: '/media/mungutsampah.mp4',
    thumbnail: null,
    date: '09 Sep 2024',
    title: 'Mungut Sampah',
    description: 'ini juga aku pengen masukin aja sih videonya, mungut sampah wkwkwk random yaa.',
  },
  {
    id: 'mem-16',
    type: 'photo',
    src: '/media/nikahan.JPG',
    date: '20 Nov 2024',
    title: 'Kondangan',
    description: 'ini waktu nikahan kelas, lucu, kita juga bener bener bak bik buk malemnya buat mempersiapkan ini hehe kalo tida salah aku juga ngasih bunga putih.',
  },
  {
    id: 'mem-17',
    type: 'photo',
    src: '/media/lastdayschool.jpg',
    date: '22 Feb 2025',
    title: 'Last Day School',
    description: 'ini last kita di emjiay, ngga last banget sih tpi ini last event hehe makasi yaa udah ajak aku ikut waktu itu, kita hujan hujanan pulangnyaa wkwk kamu ingat?',
  },
  {
    id: 'mem-18',
    type: 'photo',
    src: '/media/villa.JPG',
    date: '28 Feb 2025',
    title: 'Villa',
    description: 'poto di pilaa, aku senang bisa ke villa bareng kamu lagii, apalagi pulangnya aku di tebengin kamu hehe🤭.',
  },
  {
    id: 'mem-19',
    type: 'photo',
    src: '/media/bocah kecil.jpg',
    date: '09 Mar 2025',
    title: 'Bocah Kecil Lagi',
    description: 'nah ini siapa coba? hihihi',
  },
  {
    id: 'mem-20',
    type: 'photo',
    src: '/media/lastschl.jpg',
    date: '17 Mar 2025',
    title: 'Last School',
    description: 'yap ini last day kita UAS, ini habis kimiaa sabunn, kamu masi ingatt?.',
  },
  {
    id: 'mem-21',
    type: 'video',
    src: '/media/lastkimia.mp4',
    thumbnail: null,
    date: '17 Mar 2025',
    title: 'Last Kimia',
    description: 'nah ini juga video random, waktu kita otw ke lab kimia buat ngasih sabunnn',
  },
  {
    id: 'mem-22',
    type: 'video',
    src: '/media/gasibu.mp4',
    thumbnail: null,
    date: '11 Mei 2025',
    title: 'Gasibu',
    description: 'akhirnya kita main ke gasibuu, kamu yang ajakk. Habis itu juga kita mam mama saleh, nanti kita lakukan lgi yaa.',
  },
  {
    id: 'mem-23',
    type: 'photo',
    src: '/media/tsb poto.jpg',
    date: '22 Mei 2025',
    title: 'TSB Photo',
    description: 'ini tsb, awalnya aku ga bisa karna ya begitulah hehe. tapi untungnya di bolehin sama dokter jadi kita mainn, walapun kurang lama sih tapi aku senangg sekali bisa mainn bareng kamu',
  },
  {
    id: 'mem-24',
    type: 'video',
    src: '/media/tsbmobil.mp4',
    thumbnail: null,
    date: '22 Mei 2025',
    title: 'TSB Mobil',
    description: ' di wahana mobil mobil! wkwkwk agak aneh sih nyetirnya tapi seruu sama kamu main mobil mobilan😘',
  },
  {
    id: 'mem-25',
    type: 'photo',
    src: '/media/graduate.jpg',
    date: '28 Mei 2025',
    title: 'Graduation Day',
    description: 'nah ini betul betul terakhir di emjiey, kamu ngasi aku bunga jugaa, tapi sayangnya bunganya matii😔. bunga dariku? semoga kamu suka yaa',
  },
  {
    id: 'mem-26',
    type: 'photo',
    src: '/media/beforesolo.jpg',
    date: '02 Agu 2025',
    title: 'Before Solo',
    description: 'ini last sebelum aku ke solo🥲 sedih, tapi aku senang juga karena bisa jalan jalan dulu sama kamu walaupun ga proper banget yah wkwkwk, spontan😁.',
  },
  {
    id: 'mem-27',
    type: 'photo',
    src: '/media/cekitb.jpg',
    date: '20 Des 2026',
    title: 'Cek ITB',
    description: 'nah ini surpey, sekalian kita nongki juga setelah itu, seru aku jalan jalan lagi sama kamu, selagi sama kamu pasti selalu seruu aku sukaa hehe😁',
  },
]

let photoCounter = 0
let videoCounter = 0

export const memoriesData = RAW_MEMORIES.map((item, idx) => {
  const isVideo = item.type === 'video'
  const num = isVideo ? ++videoCounter : ++photoCounter
  return {
    ...item,
    index: idx + 1,
    rotation: ROTATIONS[idx % ROTATIONS.length],
    tapePosition: TAPE_POSITIONS[idx % TAPE_POSITIONS.length],
    tag: isVideo
      ? `Video #${String(num).padStart(2, '0')}`
      : `Foto #${String(num).padStart(2, '0')}`,
  }
})

export const MEMORIES = memoriesData
export const PHOTO_MEMORIES = memoriesData.filter((m) => m.type === 'photo')
export const VIDEO_MEMORIES = memoriesData.filter((m) => m.type === 'video')

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Generates an on-palette Soft 3D Doodle SVG fallback when a local media file
 * cannot be loaded.
 */
export function getPlaceholderDataUri(memory) {
  const isVideo = memory?.type === 'video'
  const label = escapeXml(memory?.tag || (isVideo ? 'Video' : 'Foto'))
  const fileHint = escapeXml(memory?.thumbnail || memory?.src || '/media/...')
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
      <text x="200" y="262" text-anchor="middle" fill="#f3e9da" fill-opacity="0.72" font-family="sans-serif" font-size="12">${fileHint}</text>
    </svg>
  `.trim()

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
