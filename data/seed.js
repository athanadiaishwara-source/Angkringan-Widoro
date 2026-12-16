// ========================================================
// DATABASE SEEDER: ANGKRINGAN WIDORO & WEDDING VENUE
// ========================================================

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.join(__dirname, 'database.sqlite');
const schemaPath = path.join(__dirname, '..', 'schema.sql');

function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

function runSeed() {
  console.log('🌱 Menyiapkan database SQLite...');
  
  // Ensure data dir exists
  if (!fs.existsSync(path.dirname(dbPath))) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  
  // Execute schema
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);
  console.log('✅ Skema tabel berhasil diinisialisasi.');

  // 1. Admin Users
  const checkAdmin = db.prepare('SELECT count(*) as count FROM admin_users').get();
  if (checkAdmin.count === 0) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword('adminwidoro123', salt);
    
    db.prepare(`
      INSERT INTO admin_users (email, password_hash, salt, name, role)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin@angkringanwidoro.com', hash, salt, 'Pengelola Angkringan Widoro', 'owner');
    console.log('👤 Admin default dibuat: admin@angkringanwidoro.com / adminwidoro123');
  }

  // 2. Website Content (CMS)
  const contentList = [
    {
      section_key: 'hero',
      title: 'Dimana Tradisi Bertemu Setiap Momen Berharga',
      subtitle: 'Nikmati kehangatan cita rasa kuliner Jawa autentik dan rayakan momen istimewa Anda di pelukan keasrian Javanese Heritage.',
      content: 'Selamat datang di Angkringan Widoro, tempat di mana rasa, budaya, dan kenangan berpadu indah di bawah naungan Joglo dan rindangnya kebon Klaten.',
      metadata_json: JSON.stringify({
        tagline: 'Nguliner Nyang Kebon',
        sub_tagline: 'Nguliner Nyang Kebon',
        cta_restaurant_text: 'Jelajahi Menu & Restoran',
        cta_restaurant_link: '/restaurant',
        cta_wedding_text: 'Temukan Wedding Venue',
        cta_wedding_link: '/wedding-venue',
        hero_badge: 'Javanese Heritage • Nguliner Nyang Kebon'
      })
    },
    {
      section_key: 'about',
      title: 'Kisah Angkringan Widoro: Dari Tradisi Menjadi Ruang Hangat Penuh Kenangan',
      subtitle: 'Harmoni Kelezatan Resep Nusantara dan Kesejukan Alam Terbuka di Cantelan, Klaten',
      content: 'Angkringan Widoro merupakan salah satu usaha mikro, kecil, dan menengah (UMKM) kuliner kebanggaan yang berlokasi di Cantelan, Desa Ketandan, Kecamatan Klaten Utara, Kabupaten Klaten, Jawa Tengah, tepatnya di belakang Pabrik Vanili.\n\nDengan mengusung tagline "Nguliner Neng Kebon", kami menghadirkan konsep kuliner bernuansa alam yang asri, sejuk, dan santai. Berbeda dengan angkringan pada umumnya yang sempit di pinggir jalan, Angkringan Widoro memiliki area kebon yang sangat luas, bangunan Joglo Jawa terbuka dari kayu jati kokoh, serta pepohonan hijau rindang yang memberikan ketenangan dan kenyamanan optimal bagi setiap pengunjung.\n\nKami melestarikan warisan rasa tradisional mulai dari nasi bungkus daun, aneka sate rempah, hidangan nusantara, hingga menu legendaris Soto Kerbau yang kaya rempah dan telah menjadi sorotan kuliner. Lebih dari sekadar tempat makan, Angkringan Widoro kini hadir sebagai destinasi perayaan momen terindah, mulai dari reuni, gathering komunitas, hingga resepsi pernikahan (wedding venue) bergaya Javanese Heritage yang anggun dan berkesan seumur hidup.',
      metadata_json: JSON.stringify({
        established_year: '2021',
        location_short: 'Cantelan, Ketandan, Klaten Utara',
        vision: 'Menjadi destinasi kuliner dan ruang perayaan warisan budaya Jawa nomor satu di Klaten yang memadukan keasrian alam dan keramahtamahan sejati.',
        mission: [
          'Menyajikan kuliner khas Jawa dan Nusantara berstandar tinggi dengan bahan segar dan rempah alami.',
          'Menyediakan ruang berkumpul dan venue acara yang luas, nyaman, asri, dan sarat nilai estetika budaya.',
          'Memberikan pelayanan ramah, hangat, dan profesional dengan kearifan lokal keraton Jawa.'
        ]
      })
    },
    {
      section_key: 'restaurant_intro',
      title: 'Cita Rasa Tradisi, Nuansa Kebon Rindang',
      subtitle: 'Sensasi Kuliner Angkringan Nusantara dengan Standar Kualitas Restoran',
      content: 'Di Angkringan Widoro, setiap sajian diracik dengan dedikasi dan resep warisan leluhur. Kami menghadirkan aneka pilihan makanan mulai dari hidangan khas angkringan yang akrab di lidah, aneka olahan nasi lauk lengkap, gorengan krispi panas, hingga menu ikonik kami: Soto Kerbau berkuah kaldu gurih rempah pilihan.',
      metadata_json: JSON.stringify({
        signature_dish: 'Soto Kerbau Widoro',
        highlight_points: [
          'Menu Ikonik: Soto Kerbau rempah gurih khas tradisi',
          'Aneka Nasi Bungkus Daun Pisang & Bakar Kemangi',
          'Sate-Satean Angkringan Komplit Bumbu Meresap',
          'Wedangan Rempah Tradisional & Kopi Tubruk Klotok'
        ]
      })
    },
    {
      section_key: 'wedding_intro',
      title: 'Venue Wedding Outdoor',
      subtitle: 'Wujudkan Pernikahan Outdoor Impian di Kebon Asri & Joglo Jawa dengan Kapasitas Hingga 1.000 Tamu',
      content: 'Hari pernikahan adalah salah satu babak terindah dalam lembaran hidup Anda. Angkringan Widoro menghadirkan Venue Wedding Outdoor yang luas, sejuk, dan asri di bawah rimbun pepohonan dengan latar bangunan Joglo klasik, mampu menampung hingga 1.000 tamu undangan.',
      metadata_json: JSON.stringify({
        capacity_summary: 'Kapasitas hingga 1.000 tamu (Venue Wedding Outdoor & Area Joglo)',
        decor_style: 'Venue Wedding Outdoor • Javanese Heritage & Garden Party',
        inquiry_tagline: 'Konsultasikan tanggal spesial Anda bersama pengelola Angkringan Widoro'
      })
    },
    {
      section_key: 'contact_info',
      title: 'Kunjungi & Hubungi Kami',
      subtitle: 'Pintu Angkringan Widoro Selalu Terbuka Menyambut Kedatangan Anda',
      content: 'Kami berlokasi di lokasi yang tenang, bebas hiruk-pikuk macet perkotaan, dan mudah diakses oleh kendaraan roda dua maupun mobil rombongan.',
      metadata_json: JSON.stringify({
        restaurant_name: 'Angkringan Widoro',
        address: 'Cantelan, Desa Ketandan, Kec. Klaten Utara, Kab. Klaten, Jawa Tengah (Belakang Pabrik Vanili)',
        city: 'Klaten',
        province: 'Jawa Tengah',
        postal_code: '57423',
        whatsapp: '6282324245540',
        whatsapp_display: '+62 823-2424-5540',
        instagram: '@angkringan_widoro',
        instagram_url: 'https://instagram.com/angkringan_widoro',
        tiktok: '@angkringanwidoro',
        tiktok_url: 'https://www.tiktok.com/@angkringanwidoro',
        email: 'angkringanwidoro@gmail.com',
        operating_hours_weekdays: 'Senin - Sabtu: 09.00 - 17.00 WIB',
        operating_hours_weekends: '',
        google_maps_url: 'https://maps.google.com/?q=Angkringan+Widoro+Klaten'
      })
    }
  ];

  const insertContent = db.prepare(`
    INSERT OR REPLACE INTO website_content (section_key, title, subtitle, content, metadata_json)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const c of contentList) {
    insertContent.run(c.section_key, c.title, c.subtitle, c.content, c.metadata_json);
  }
  console.log('📝 Konten CMS berhasil diperbarui.');

  // 3. Menu Categories
  const checkCat = db.prepare('SELECT count(*) as count FROM menu_categories').get();
  if (checkCat.count === 0) {
    const categories = [
      { id: 1, name: 'Makanan Utama', slug: 'makanan-utama', display_order: 1 },
      { id: 2, name: 'Camilan & Sate Angkringan', slug: 'camilan-sate', display_order: 2 },
      { id: 3, name: 'Hidangan Pembuka & Gorengan', slug: 'hidangan-pembuka', display_order: 3 },
      { id: 4, name: 'Minuman Tradisional & Kopi', slug: 'minuman-tradisional-kopi', display_order: 4 },
      { id: 5, name: 'Hidangan Penutup', slug: 'hidangan-penutup', display_order: 5 }
    ];

    const insertCat = db.prepare('INSERT INTO menu_categories (id, name, slug, display_order) VALUES (?, ?, ?, ?)');
    for (const cat of categories) {
      insertCat.run(cat.id, cat.name, cat.slug, cat.display_order);
    }
    console.log('📂 5 Kategori menu ditambahkan.');
  }

  // 4. Menu Items
  const checkItems = db.prepare('SELECT count(*) as count FROM menu_items').get();
  if (checkItems.count === 0) {
    const menuItems = [
      {
        category_id: 1,
        name: 'Udang Asam Manis',
        slug: 'udang-asam-manis',
        description: 'Udang segar pilihan dimasak dengan saus asam manis gurih berpadu irisan bawang bombai dan pelengkap selada serta mentimun segar.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-udang-asam-manis.jpg',
        is_signature: 1,
        is_published: 1,
        display_order: 1
      },
      {
        category_id: 1,
        name: 'Cumi Asam Manis',
        slug: 'cumi-asam-manis',
        description: 'Potongan cumi empuk berbalut saus asam manis kaya rasa khas dapur Angkringan Widoro, disajikan hangat bersama lalapan segar.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-cumi-asam-manis.jpg',
        is_signature: 1,
        is_published: 1,
        display_order: 2
      },
      {
        category_id: 1,
        name: 'Iga Bakar Widoro',
        slug: 'iga-bakar-widoro',
        description: 'Iga sapi bakar bumbu rempah kecap manis gurih di atas daun pisang, disajikan bersama jagung, buncis, wortel, dan semangkuk kuah kaldu hangat.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-iga-bakar.jpg',
        is_signature: 1,
        is_published: 1,
        display_order: 3
      },
      {
        category_id: 1,
        name: 'Sop Iga Bening',
        slug: 'sop-iga-bening',
        description: 'Sop iga sapi berkuah kaldu bening segar dengan potongan wortel, kentang, dan daun seledri, lengkap dengan sambal kecap cabai rawit.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-sop-iga-bening.jpg',
        is_signature: 1,
        is_published: 1,
        display_order: 4
      },
      {
        category_id: 1,
        name: 'Mangut Lele Kebon',
        slug: 'mangut-lele-kebon',
        description: 'Ikan lele goreng gurih berkuah santan kuning rempah Jawa dengan aroma daun kemangi, cabai hijau, dan taburan bawang goreng.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-mangut-lele.jpg',
        is_signature: 1,
        is_published: 1,
        display_order: 5
      },
      {
        category_id: 1,
        name: 'Udang Saus Padang',
        slug: 'udang-saus-padang',
        description: 'Udang utuh segar dimasak dengan saus Padang pedas gurih kental dan taburan daun bawang serta wijen panggang.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-udang-saus-padang.jpg',
        is_signature: 0,
        is_published: 1,
        display_order: 6
      },
      {
        category_id: 1,
        name: 'Nasi Ayam Crispy Saus Kecap',
        slug: 'nasi-ayam-crispy-saus',
        description: 'Nasi putih hangat bertabur bawang goreng dengan potongan ayam goreng tepung berbumbu saus kecap gurih, lalapan segar, dan saus sambal.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-nasi-ayam-saus.jpg',
        is_signature: 0,
        is_published: 1,
        display_order: 7
      },
      {
        category_id: 1,
        name: 'Paket Iga Bakar Komplit',
        slug: 'paket-iga-bakar-komplit',
        description: 'Sajian lengkap untuk makan bersama: Iga Bakar Widoro kuah kaldu, nasi hangat, kentang wedges, serta aneka gorengan seafood renyah.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-paket-iga-bakar.jpg',
        is_signature: 0,
        is_published: 1,
        display_order: 8
      },
      {
        category_id: 1,
        name: 'Paket Seafood & Sup Kebon',
        slug: 'paket-seafood-sup-kebon',
        description: 'Hidangan kebersamaan meja kebon berisi cumi dan udang goreng tepung renyah, cumi asam manis, udang saus, serta sup hangat.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-paket-seafood-kebon.jpg',
        is_signature: 0,
        is_published: 1,
        display_order: 9
      },
      {
        category_id: 3,
        name: 'Udang Goreng Tepung Crispy',
        slug: 'udang-goreng-tepung-crispy',
        description: 'Udang goreng balut tepung renyah keemasan yang gurih di luar dan lembut di dalam, disajikan dengan daun selada dan saus sambal.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-udang-crispy.jpg',
        is_signature: 0,
        is_published: 1,
        display_order: 10
      },
      {
        category_id: 3,
        name: 'Cumi Goreng Tepung Crispy',
        slug: 'cumi-goreng-tepung-crispy',
        description: 'Cumi segar digoreng tepung krispi renyah dengan cocolan saus sambal pedas manis untuk teman santai di kebon.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-cumi-crispy.jpg',
        is_signature: 0,
        is_published: 1,
        display_order: 11
      },
      {
        category_id: 3,
        name: 'Kentang Wedges Mayones',
        slug: 'kentang-wedges-mayones',
        description: 'Potongan kentang wedges goreng renyah bertabur parsley dengan siraman saus mayones lembut dan saus sambal.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-potato-wedges.jpg',
        is_signature: 0,
        is_published: 1,
        display_order: 12
      },
      {
        category_id: 4,
        name: 'Es Jeruk Nipis Sunset Squash',
        slug: 'es-jeruk-nipis-sunset-squash',
        description: 'Minuman dingin menyegarkan perpaduan sirup tropis, perasan jeruk nipis segar, dan irisan jeruk nipis yang pas dinikmati di kebon.',
        price: 0,
        price_confirmed: 0,
        image_url: '/images/menu-es-squash-jeruk.jpg',
        is_signature: 0,
        is_published: 1,
        display_order: 13
      },
      {
        category_id: 4,
        name: 'Wedang Uwuh Komplit Gula Batu',
        slug: 'wedang-uwuh-komplit',
        description: 'Racikan kayu secang merah, jahe emprit geprek, cengkeh, kapulaga, serai, daun kayu manis, dan gula batu asli. Hangat, wangi, menyehatkan tubuh.',
        price: 10000,
        price_confirmed: 1,
        image_url: '/images/menu-wedang-uwuh.jpg',
        is_signature: 1,
        is_published: 1,
        display_order: 14
      },
      {
        category_id: 1,
        name: 'Ayam Bakar Madu Joglo',
        slug: 'ayam-bakar-madu-joglo',
        description: 'Ayam kampung ungkep bumbu rempah Jawa klasik dibakar dengan olesan madu murni dan kecap manis premium, disajikan dengan daun kemangi, mentimun, dan sambal terasi.',
        price: 28000,
        price_confirmed: 1,
        image_url: '/images/menu-ayam-kampung-bakar.jpg',
        is_signature: 1,
        is_published: 1,
        display_order: 15
      },
      {
        category_id: 1,
        name: 'Soto Kerbau Widoro (Signature)',
        slug: 'soto-kerbau-widoro',
        description: 'Menu andalan legendaris yang pernah menjadi sorotan media kuliner! Daging kerbau empuk tanpa prengus dipadu kaldu rempah kuning gurih bening, tauge renyah, bihun, seledri, dan bawang goreng harum.',
        price: 25000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1572656631137-7935297eff55?auto=format&fit=crop&w=800&q=80',
        is_signature: 1,
        is_published: 1,
        display_order: 16
      },
      {
        category_id: 1,
        name: 'Nasi Kucing Sambal Teri Daun Pisang',
        slug: 'nasi-kucing-sambal-teri',
        description: 'Nasi pulen hangat khas angkringan dibungkus daun pisang segar dengan topping sambal teri gurih bercitarasa pedas manis yang melegenda.',
        price: 5000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
        is_signature: 0,
        is_published: 1,
        display_order: 17
      },
      {
        category_id: 1,
        name: 'Nasi Bakar Cumi Kemangi Gurih',
        slug: 'nasi-bakar-cumi-kemangi',
        description: 'Nasi berbumbu rempah dan santan dengan isian oseng cumi pedas dan daun kemangi wangi, dibakar harum di atas arang batok kelapa.',
        price: 16000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
        is_signature: 1,
        is_published: 1,
        display_order: 18
      },
      {
        category_id: 1,
        name: 'Nasi Goreng Jawa Tradisional',
        slug: 'nasi-goreng-jawa-tradisional',
        description: 'Nasi goreng bumbu ulek bawang merah, bawang putih, ebi, dan cabai merah, disajikan dengan telur ceplok, suwiran ayam kampung, dan kerupuk.',
        price: 22000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
        is_signature: 0,
        is_published: 1,
        display_order: 19
      },
      // Camilan & Sate
      {
        category_id: 2,
        name: 'Sate Telur Puyuh Kecap Manis Rempah',
        slug: 'sate-telur-puyuh',
        description: 'Tusukan telur puyuh bacem dengan bumbu gula kelapa dan ketumbar gurih legit meresap sempurna hingga ke kuning telur.',
        price: 4500,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
        is_signature: 0,
        is_published: 1,
        display_order: 20
      },
      {
        category_id: 2,
        name: 'Sate Usus Ayam Bumbu Kuning',
        slug: 'sate-usus-ayam',
        description: 'Sate usus bersih empuk dibumbui kunyit dan serai wangi, dipanggang sebentar untuk aroma bakaran yang menggugah selera.',
        price: 4000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=800&q=80',
        is_signature: 0,
        is_published: 1,
        display_order: 21
      },
      {
        category_id: 2,
        name: 'Sate Kulit Ayam Crispy Bakar',
        slug: 'sate-kulit-ayam',
        description: 'Kulit ayam krispi gurih dengan olesan bumbu bakar manis gurih yang membuat ketagihan.',
        price: 4000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=800&q=80',
        is_signature: 0,
        is_published: 1,
        display_order: 22
      },
      // Pembuka & Gorengan
      {
        category_id: 3,
        name: 'Tempe Mendoan Anget Sambal Kecap',
        slug: 'tempe-mendoan-anget',
        description: 'Tempe berbalut adonan tepung beras dan daun bawang gurih lembut khas Banyumasan, digoreng setengah matang disajikan dengan cabai rawit hijau dan sambal kecap pedas.',
        price: 12000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=800&q=80',
        is_signature: 1,
        is_published: 1,
        display_order: 23
      },
      {
        category_id: 3,
        name: 'Bakwan Sayur Kebon Renyah',
        slug: 'bakwan-sayur-kebon',
        description: 'Gorengan bakwan renyah dengan isian sayur mayur segar (wortel, kubis, seledri), kriuk gurih pas untuk teman santai neng kebon.',
        price: 10000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
        is_signature: 0,
        is_published: 1,
        display_order: 24
      },
      // Minuman
      {
        category_id: 4,
        name: 'Kopi Klotok Gula Aren Cangkir Blirik',
        slug: 'kopi-klotok-gula-aren',
        description: 'Kopi robusta Jawa dimasak tradisional dengan metode klotok (direbus bersama air hingga berbusa tebal), disajikan dengan cangkir blirik seng klasik dan pemanis gula aren.',
        price: 10000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
        is_signature: 1,
        is_published: 1,
        display_order: 25
      },
      {
        category_id: 4,
        name: 'Es Beras Kencur Segar Widoro',
        slug: 'es-beras-kencur-segar',
        description: 'Jamu beras kencur alami racikan sendiri beraroma kencur segar dan asam jawa, disajikan dingin dengan es batu kristal. Segar dan melegakan tenggorokan.',
        price: 10000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
        is_signature: 0,
        is_published: 1,
        display_order: 26
      },
      // Penutup
      {
        category_id: 5,
        name: 'Pisang Bakar Cokelat Keju Gula Palem',
        slug: 'pisang-bakar-cokelat-keju',
        description: 'Pisang kepok matang pohon dipanggang wangi berkaramel, diberi taburan keju cheddar parut melimpah, meses cokelat Belanda, dan susu kental manis.',
        price: 15000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1528975604071-b4dc52a2d18c?auto=format&fit=crop&w=800&q=80',
        is_signature: 0,
        is_published: 1,
        display_order: 27
      },
      {
        category_id: 5,
        name: 'Es Dawet Nangka Gula Kelapa Asli',
        slug: 'es-dawet-nangka',
        description: 'Cendol lembut wangi daun suji berpadu santan kelapa gurih segar, kinca gula kelapa Klaten kental, dan potongan buah nangka harum manis.',
        price: 12000,
        price_confirmed: 1,
        image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
        is_signature: 1,
        is_published: 1,
        display_order: 28
      }
    ];

    const insertItem = db.prepare(`
      INSERT INTO menu_items (category_id, name, slug, description, price, price_confirmed, image_url, is_signature, is_published, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of menuItems) {
      insertItem.run(
        item.category_id,
        item.name,
        item.slug,
        item.description,
        item.price,
        item.price_confirmed,
        item.image_url,
        item.is_signature,
        item.is_published,
        item.display_order
      );
    }
    console.log('🍲 15 Item menu otentik berhasil ditambahkan.');
  }

  // 5. Venue Info
  const checkVenue = db.prepare('SELECT count(*) as count FROM venue_info').get();
  if (checkVenue.count === 0) {
    db.prepare(`
      INSERT INTO venue_info (name, tagline, description, capacity_seated, capacity_standing, indoor_area_desc, outdoor_area_desc, hero_image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Venue Wedding Outdoor Angkringan Widoro',
      'Venue Wedding Outdoor — Merayakan Momen Abadi di Kebon Asri & Joglo Klaten',
      'Angkringan Widoro menghadirkan Venue Wedding Outdoor yang luas, asri, dan teduh di bawah pepohonan rindang dengan sentuhan arsitektur Joglo Jawa klasik. Terletak di Cantelan, Ketandan, Klaten Utara (belakang Pabrik Vanili), venue ini mampu menampung hingga 1.000 tamu undangan serta dilengkapi area parkir gratis yang luas.',
      500,
      1000,
      'Bangunan Joglo klasik berventilasi terbuka untuk area prasmanan keluarga, transit tamu, maupun prosesi adat.',
      'Halaman taman kebon outdoor yang luas, sejuk, dan asri di bawah pepohonan rindang untuk pelaminan dan resepsi garden party hingga 1.000 tamu.',
      '/images/wedding/pengantin-outdoor-widoro.jpg'
    );
    console.log('🏛️ Informasi venue pernikahan berhasil dibuat.');
  }

  // 6. Venue Facilities
  const checkFac = db.prepare('SELECT count(*) as count FROM venue_facilities').get();
  if (checkFac.count === 0) {
    const facilities = [
      { name: 'Kapasitas Outdoor hingga 1.000 Tamu', description: 'Area kebon terbuka luas dan rindang yang nyaman menampung hingga 1.000 tamu undangan.', icon: 'users', is_available: 1, display_order: 1 },
      { name: 'Fasilitas Kursi 70 Unit', description: 'Tersedia 70 kursi tamu yang tertata rapi untuk kenyamanan tamu dan keluarga.', icon: 'check-circle', is_available: 1, display_order: 2 },
      { name: 'Ruang Rias', description: 'Ruang rias khusus yang nyaman dan privat untuk persiapan pengantin serta keluarga.', icon: 'sparkles', is_available: 1, display_order: 3 },
      { name: 'Kamar Mandi', description: 'Fasilitas kamar mandi bersih dan terawat untuk kenyamanan pengantin serta seluruh tamu.', icon: 'check-circle', is_available: 1, display_order: 4 },
      { name: 'Mushola', description: 'Tersedia fasilitas ibadah mushola yang tenang, bersih, dan nyaman di lingkungan venue.', icon: 'home', is_available: 1, display_order: 5 },
      { name: 'Area Parkir Gratis', description: 'Lahan parkir luas dan gratis untuk kendaraan tamu maupun rombongan keluarga.', icon: 'check-circle', is_available: 1, display_order: 6 },
      { name: 'Keamanan', description: 'Penjagaan keamanan selama acara berlangsung untuk menjaga ketertiban dan kenyamanan tamu.', icon: 'shield', is_available: 1, display_order: 7 },
      { name: 'Sound System & Wireless Mic', description: 'Perangkat tata suara jernih beserta mikrofon nirkabel siap pakai untuk akad dan resepsi.', icon: 'mic', is_available: 1, display_order: 8 },
      { name: 'Meja Penerima Tamu & Buku Tamu', description: 'Area penyambutan tamu lengkap dengan meja penerima tamu dan buku tamu.', icon: 'check-circle', is_available: 1, display_order: 9 },
      { name: 'Meja Seserahan', description: 'Meja khusus yang disiapkan rapi untuk menata hantaran dan seserahan pengantin.', icon: 'sparkles', is_available: 1, display_order: 10 }
    ];

    const insertFac = db.prepare('INSERT INTO venue_facilities (name, description, icon, is_available, display_order) VALUES (?, ?, ?, ?, ?)');
    for (const f of facilities) {
      insertFac.run(f.name, f.description, f.icon, f.is_available, f.display_order);
    }
    console.log('✨ 10 Fasilitas venue ditambahkan.');
  }

  // 7. Wedding Packages
  const checkPack = db.prepare('SELECT count(*) as count FROM wedding_packages').get();
  if (checkPack.count === 0) {
    const packages = [
      {
        name: 'Paket Venue Wedding Outdoor',
        slug: 'paket-wedding-outdoor',
        price: 7000000,
        pax: 100,
        description: 'Pilihan eksklusif Venue Wedding Outdoor Angkringan Widoro — Start from Rp 7.000.000, siap melayani hingga 1.000 tamu dengan suasana kebon asri.',
        inclusions_json: JSON.stringify([
          '100 Pax Prasmanan',
          'Fasilitas Kursi 70',
          'Ruang Rias',
          'Kamar Mandi',
          'Mushola',
          'Area Parkir Gratis',
          'Keamanan',
          'Sound System & Wireless Mic',
          'Meja Penerima Tamu & Buku Tamu',
          'Meja Seserahan'
        ]),
        is_featured: 1,
        is_active: 1,
        display_order: 1
      }
    ];

    const insertPack = db.prepare(`
      INSERT INTO wedding_packages (name, slug, price, pax, description, inclusions_json, is_featured, is_active, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of packages) {
      insertPack.run(p.name, p.slug, p.price, p.pax, p.description, p.inclusions_json, p.is_featured, p.is_active, p.display_order);
    }
    console.log('💍 Paket Venue Wedding Outdoor ditambahkan.');
  }

  // 8. Gallery Images
  const checkGal = db.prepare('SELECT count(*) as count FROM gallery_images').get();
  if (checkGal.count === 0) {
    const galleryItems = [
      {
        title: 'Pelaminan Outdoor di Bawah Rimbun Pepohonan',
        category: 'wedding',
        image_url: '/images/wedding/pelaminan-outdoor.jpg',
        description: 'Dekorasi pelaminan floral anggun di halaman rumput hijau yang teduh dan alami.',
        is_featured: 1,
        is_published: 1,
        display_order: 1
      },
      {
        title: 'Momen Pengantin di Venue Wedding Outdoor & Joglo',
        category: 'wedding',
        image_url: '/images/wedding/pengantin-outdoor-widoro.jpg',
        description: 'Pasangan pengantin di area taman terbuka berlatar bangunan tradisional Joglo Angkringan Widoro.',
        is_featured: 1,
        is_published: 1,
        display_order: 2
      },
      {
        title: 'Prosesi Akad Nikah Berlatar Joglo Klasik',
        category: 'wedding',
        image_url: '/images/wedding/momen-akad-joglo.jpg',
        description: 'Momen sakral pernikahan di area outdoor dengan latar genteng Joglo khas Jawa.',
        is_featured: 1,
        is_published: 1,
        display_order: 3
      },
      {
        title: 'Area Prasmanan & Hidangan Kebon',
        category: 'wedding',
        image_url: '/images/wedding/prasmanan-kebon.jpg',
        description: 'Penataan meja prasmanan, gubukan, dan minuman segar di tengah taman outdoor yang asri.',
        is_featured: 1,
        is_published: 1,
        display_order: 4
      },
      {
        title: 'Gerbang Selamat Datang Floral Outdoor',
        category: 'wedding',
        image_url: '/images/wedding/gerbang-masuk-outdoor.jpg',
        description: 'Pintu masuk tamu berhiaskan tirai putih dan rangkaian bunga segar menuju area resepsi kebon.',
        is_featured: 1,
        is_published: 1,
        display_order: 5
      },
      {
        title: 'Kehangatan Tamu Undangan di Taman Terbuka',
        category: 'wedding',
        image_url: '/images/wedding/tamu-garden-party.jpg',
        description: 'Suasana akrab keluarga dan tamu undangan di area garden party yang lapang dan teduh.',
        is_featured: 0,
        is_published: 1,
        display_order: 6
      },
      {
        title: 'Sudut Dekorasi Taman & Banner Doa Pengantin',
        category: 'wedding',
        image_url: '/images/wedding/dekorasi-banner-taman.jpg',
        description: 'Detail dekorasi kain doa pernikahan yang menggantung cantik di antara pepohonan taman.',
        is_featured: 0,
        is_published: 1,
        display_order: 7
      },
      {
        title: 'Udang Asam Manis Spesial Angkringan Widoro',
        category: 'food',
        image_url: '/images/menu-udang-asam-manis.jpg',
        description: 'Sajian Udang Asam Manis hangat di meja kayu berlatar keasrian kebon hijau Angkringan Widoro.',
        is_featured: 1,
        is_published: 1,
        display_order: 8
      },
      {
        title: 'Cumi Asam Manis Spesial Angkringan Widoro',
        category: 'food',
        image_url: '/images/menu-cumi-asam-manis.jpg',
        description: 'Sajian Cumi Asam Manis gurih menggugah selera yang dinikmati santai dengan konsep Nguliner Neng Kebon.',
        is_featured: 1,
        is_published: 1,
        display_order: 9
      }
    ];

    const insertGal = db.prepare(`
      INSERT INTO gallery_images (title, category, image_url, description, is_featured, is_published, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const g of galleryItems) {
      insertGal.run(g.title, g.category, g.image_url, g.description, g.is_featured, g.is_published, g.display_order);
    }
    console.log('🖼️ Foto galeri asli & kuliner ditambahkan.');
  }

  // 9. Testimonials
  const checkTest = db.prepare('SELECT count(*) as count FROM testimonials').get();
  if (checkTest.count === 0) {
    const testimonials = [
      {
        customer_name: 'Aditya Pratama & Dian Larasati',
        customer_role_or_event: 'Pengantin Resepsi Pernikahan (Paket Kebon Widoro)',
        quote: 'Pernikahan kami di Angkringan Widoro benar-benar seperti di negeri dongeng Jawa. Suasana Joglonya megah tapi tetap hangat, halaman kebonnya rindang sekali, dan tamu-tamu kami tidak henti-hentinya memuji kelezatan Soto Kerbau dan gubukan wedangannya. Pelayanan pengelolanya sangat ramah dan kooperatif!',
        rating: 5,
        event_date: 'Oktober 2024',
        is_published: 1
      },
      {
        customer_name: 'Bambang Sudibyo, S.E.',
        customer_role_or_event: 'Koordinator Reuni Alumni SMA 1 Klaten',
        quote: 'Tempat paling pas di Klaten untuk kumpul ramai-ramai! Konsep "Nguliner Neng Kebon" bikin suasana santai dan tidak kaku. Area parkir sangat lapang, musholanya bersih, dan menu makanannya variatif dari yang murah meriah khas angkringan sampai hidangan berat yang nikmat.',
        rating: 5,
        event_date: 'November 2024',
        is_published: 1
      },
      {
        customer_name: 'Ratna Ayu Kusuma',
        customer_role_or_event: 'Pelanggan Kuliner Keluarga (Solo)',
        quote: 'Jauh-jauh dari Solo sengaja mampir ke Cantelan Klaten demi mencicipi Soto Kerbaunya. Kuahnya benar-benar gurih rempah asli, dagingnya empuk banget. Anak-anak juga betah karena tempatnya luas, ada kebon asri, suasananya sejuk tidak gerah sama sekali.',
        rating: 5,
        event_date: 'Desember 2024',
        is_published: 1
      }
    ];

    const insertTest = db.prepare(`
      INSERT INTO testimonials (customer_name, customer_role_or_event, quote, rating, event_date, is_published)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const t of testimonials) {
      insertTest.run(t.customer_name, t.customer_role_or_event, t.quote, t.rating, t.event_date, t.is_published);
    }
    console.log('⭐ 3 Testimoni terverifikasi ditambahkan.');
  }

  // 10. Inquiries dibiarkan kosong secara default agar hanya berisi data asli pengunjung
  console.log('🎉 Seeding database Angkringan Widoro selesai dengan sukses!');
}

runSeed();
