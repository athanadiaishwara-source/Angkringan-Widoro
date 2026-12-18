// ========================================================
// PUBLIC USER INTERFACE JAVASCRIPT: ANGKRINGAN WIDORO
// Client-Side Routing, Dynamic Data Fetching & Interactive Components
// ========================================================

const PublicApp = {
  currentPath: window.location.pathname,
  cachedData: {},
  heroSlideTimer: null,
  scrollObserver: null,

  init() {
    this.setupNavigation();
    this.setupLightbox();
    this.syncGlobalContact();
    this.renderPage(this.currentPath);

    // Handle browser back/forward buttons
    window.addEventListener('popstate', () => {
      this.currentPath = window.location.pathname;
      this.renderPage(this.currentPath);
    });
  },

  formatWaNumber(raw) {
    let digits = String(raw || '6282324245540').replace(/\D/g, '');
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    else if (!digits.startsWith('62')) digits = '62' + digits;
    return digits;
  },

  formatWaDisplay(raw) {
    const digits = this.formatWaNumber(raw);
    const local = digits.startsWith('62') ? digits.slice(2) : digits;
    if (local.length >= 10) {
      return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`;
    }
    return `+62 ${local}`;
  },

  getDefaultWeddingMenu() {
    return {
      prasmanan: [
        {
          name: 'Paket Widoro 1',
          subtitle: 'Prasmanan Wedding',
          price: 32000,
          featured: false,
          minum: 'Teh Manis, Air Putih Mineral',
          snack: 'Sosis Solo / Kacang, Roti Mandarin',
          menu_utama: 'Nasi Putih, Sop Manten, Bestik, Sambel Goreng Krecek, Ca Sayur, Acar, Kerupuk',
          penutup: 'Es Buah / Es Cream'
        },
        {
          name: 'Paket Widoro 2',
          subtitle: 'Prasmanan Wedding',
          price: 35000,
          featured: true,
          minum: 'Teh Manis, Air Putih Mineral',
          snack: 'Sosis Solo / Kacang, Roti Mandarin',
          menu_utama: 'Nasi Putih, Sop Manten, Rica Ayam, Sambel Goreng Krecek, Ca Sayur, Acar, Kerupuk',
          penutup: 'Buah Potong, Es Buah / Es Cream'
        },
        {
          name: 'Paket Widoro 3',
          subtitle: 'Prasmanan Wedding Lengkap',
          price: 40000,
          featured: false,
          minum: 'Teh Manis, Air Putih Mineral',
          snack: 'Sosis Solo / Kacang, Roti Mandarin',
          menu_utama: 'Nasi Putih, Sop Manten, Bestik, Ca Sayur, Gurameh Fillet, Sambel Goreng Krecek, Sambal, Lalapan, Kerupuk',
          penutup: 'Es Buah / Es Cream'
        }
      ],
      street_food: [
        { name: 'Soto Kebo', price: 7000 },
        { name: 'Pempek', price: 7000 },
        { name: 'Tahu Gejrot', price: 5000 },
        { name: 'Dimsum', price: 6000 },
        { name: 'Es Kuwut', price: 6000 },
        { name: 'Es Cream', price: 4000 },
        { name: 'Es Cendol', price: 4000 },
        { name: 'Sushi', price: 6000 },
        { name: 'Siomay', price: 7000 }
      ]
    };
  },

  formatOperatingHoursHtml(meta) {
    const wd = meta.operating_hours_weekdays || 'Senin – Sabtu: 09.00 – 17.00 WIB';
    const we = meta.operating_hours_weekends || '';
    if (we.trim()) {
      return `${wd}<br>${we}`;
    }
    return wd;
  },

  getOpenStatusBadgeHtml() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Jakarta',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);
      const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
      const isSunday = map.weekday === 'Sun';
      const hour = parseInt(map.hour, 10);
      const isOpen = !isSunday && hour >= 9 && hour < 17;
      if (isOpen) {
        return `<div class="open-status-badge is-open"><span class="status-dot"></span> Sedang Buka &bull; Hingga 17.00 WIB</div>`;
      }
      return `<div class="open-status-badge is-closed"><span class="status-dot"></span> Sedang Tutup &bull; Buka Senin–Sabtu 09.00 WIB</div>`;
    } catch (_) {
      return '';
    }
  },

  async syncGlobalContact() {
    try {
      const content = await API.get('/content');
      this.cachedData.content = content;
      const meta = (content.contact_info && content.contact_info.metadata) || {};
      const waNum = this.formatWaNumber(meta.whatsapp || '6282324245540');
      const waDisplay = meta.whatsapp_display || this.formatWaDisplay(waNum);
      const instagram = meta.instagram || '@angkringan_widoro';
      const igHandle = instagram.replace(/^@/, '');
      const tiktok = meta.tiktok || '@angkringanwidoro';
      const ttHandle = tiktok.replace(/^@/, '');
      const email = meta.email || 'angkringanwidoro@gmail.com';
      const address = meta.address || 'Cantelan, Desa Ketandan, Kec. Klaten Utara, Kab. Klaten, Jawa Tengah (Belakang Pabrik Vanili)';
      this.cachedData.contactMeta = {
        ...meta,
        waNum,
        waDisplay,
        instagram,
        instagram_url: `https://instagram.com/${igHandle}`,
        tiktok,
        tiktok_url: `https://www.tiktok.com/@${ttHandle}`,
        email,
        address
      };

      const footerAddr = document.getElementById('footer-address-display');
      const footerHours = document.getElementById('footer-hours-display');
      const footerWaDisp = document.getElementById('footer-whatsapp-display');
      const footerIgDisp = document.getElementById('footer-instagram-display');
      const footerTtDisp = document.getElementById('footer-tiktok-display');
      const footerEmailDisp = document.getElementById('footer-email-display');
      const footerWaLink = document.getElementById('footer-whatsapp-link');
      const floatingWaLink = document.getElementById('floating-whatsapp-link');

      if (footerAddr) footerAddr.textContent = address;
      if (footerHours) footerHours.innerHTML = this.formatOperatingHoursHtml(meta);
      if (footerWaDisp) footerWaDisp.textContent = waDisplay;
      if (footerIgDisp) {
        footerIgDisp.textContent = instagram;
        footerIgDisp.href = `https://instagram.com/${igHandle}`;
      }
      if (footerTtDisp) {
        footerTtDisp.textContent = tiktok;
        footerTtDisp.href = `https://www.tiktok.com/@${ttHandle}`;
      }
      if (footerEmailDisp) {
        footerEmailDisp.textContent = email;
        footerEmailDisp.href = `mailto:${email}`;
      }
      if (footerWaLink) {
        footerWaLink.href = `https://wa.me/${waNum}?text=${encodeURIComponent('Halo Angkringan Widoro, saya ingin bertanya')}`;
      }
      if (floatingWaLink) {
        floatingWaLink.href = `https://wa.me/${waNum}?text=${encodeURIComponent('Halo Angkringan Widoro, saya ingin reservasi atau konsultasi venue')}`;
      }
    } catch (e) {}
  },

  setupNavigation() {
    // Intercept clicks on internal links
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;

      const href = link.getAttribute('href');
      if (href && href.startsWith('/') && !href.startsWith('/admin') && !href.startsWith('/api') && !link.hasAttribute('target')) {
        e.preventDefault();
        this.navigateTo(href);
      }
    });

    // Mobile nav toggle
    const toggleBtn = document.getElementById('mobile-toggle');
    const navLinks = document.getElementById('nav-links');
    if (toggleBtn && navLinks) {
      toggleBtn.addEventListener('click', () => {
        navLinks.classList.toggle('mobile-open');
      });
    }

    // Header scroll background
    window.addEventListener('scroll', () => {
      const header = document.querySelector('.site-header');
      if (header) {
        if (window.scrollY > 40) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }
      const backToTop = document.getElementById('back-to-top-btn');
      if (backToTop) {
        if (window.scrollY > 360) {
          backToTop.classList.add('visible');
        } else {
          backToTop.classList.remove('visible');
        }
      }
    });

    const backToTop = document.getElementById('back-to-top-btn');
    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  },

  copyAddress(btnEl) {
    const addr = (this.cachedData.contactMeta && this.cachedData.contactMeta.address)
      || 'Cantelan, Desa Ketandan, Kec. Klaten Utara, Kab. Klaten, Jawa Tengah (Belakang Pabrik Vanili) — 8J4M+XR Ketandan';
    const done = () => {
      if (!btnEl) return;
      const orig = btnEl.innerHTML;
      btnEl.innerHTML = '✓ Alamat Tersalin';
      setTimeout(() => { btnEl.innerHTML = orig; }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(addr).then(done).catch(done);
    } else {
      const ta = document.createElement('textarea');
      ta.value = addr;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      done();
    }
  },

  toggleFaq(btnEl) {
    const item = btnEl && btnEl.closest('.faq-item');
    if (!item) return;
    item.classList.toggle('open');
  },

  navigateTo(path) {
    if (path === this.currentPath) return;
    this.currentPath = path;
    window.history.pushState({}, '', path);
    this.renderPage(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Close mobile nav if open
    const navLinks = document.getElementById('nav-links');
    if (navLinks) navLinks.classList.remove('mobile-open');
  },

  updateActiveNav(path) {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(l => {
      const href = l.getAttribute('href');
      if (href === path || (path !== '/' && href !== '/' && path.startsWith(href))) {
        l.classList.add('active');
      } else {
        l.classList.remove('active');
      }
    });
  },

  async renderPage(path) {
    if (this.heroSlideTimer) {
      clearInterval(this.heroSlideTimer);
      this.heroSlideTimer = null;
    }

    // If an /admin route is being requested on the public template, forward to admin template
    if (path.startsWith('/admin')) {
      window.location.replace('/admin/index.html?route=' + encodeURIComponent(path));
      return;
    }

    this.updateActiveNav(path);
    const contentEl = document.getElementById('main-content');
    if (!contentEl) return;

    // Show smooth loading state
    contentEl.style.opacity = '0.5';

    try {
      if (path === '/' || path === '') {
        await this.renderHome(contentEl);
      } else if (path === '/about') {
        await this.renderAbout(contentEl);
      } else if (path === '/restaurant') {
        await this.renderRestaurant(contentEl);
      } else if (path === '/wedding-venue') {
        await this.renderWeddingVenue(contentEl);
      } else if (path === '/gallery') {
        await this.renderGallery(contentEl);
      } else if (path === '/contact') {
        await this.renderContact(contentEl);
      } else {
        await this.renderHome(contentEl);
      }
    } catch (err) {
      console.error('Error rendering page:', err);
      contentEl.innerHTML = `
        <div class="section container text-center" style="padding: 100px 20px; text-align: center;">
          <h2 class="section-title">Halaman Tidak Ditemukan</h2>
          <p>Mohon maaf, halaman yang Anda tuju sedang tidak tersedia.</p>
          <a href="/" class="btn btn-primary" style="margin-top: 20px;">Kembali ke Beranda</a>
        </div>
      `;
    } finally {
      contentEl.style.opacity = '1';
      this.setupScrollReveal(contentEl);
    }
  },

  setupScrollReveal(rootEl = document) {
    if (this.scrollObserver) {
      this.scrollObserver.disconnect();
      this.scrollObserver = null;
    }

    const selector = [
      '.section-header',
      '.experience-card',
      '.menu-card',
      '.testimonial-card',
      '.gallery-item',
      '.facility-card',
      '.package-card',
      '.prasmanan-card',
      '.streetfood-chip',
      '.story-grid > div',
      '.contact-info-card',
      '.contact-form-card',
      '.inquiry-box',
      '.map-container',
      '.about-card',
      '.venue-highlight-card',
      '.stat-item',
      '.faq-item'
    ].join(', ');

    const targets = Array.from(rootEl.querySelectorAll(selector)).filter(el => !el.closest('.hero'));
    if (!targets.length) return;

    const parentCounts = new WeakMap();
    targets.forEach(el => {
      el.classList.add('reveal-on-scroll');
      const parent = el.parentElement;
      if (parent) {
        const idx = parentCounts.get(parent) || 0;
        parentCounts.set(parent, idx + 1);
        el.style.transitionDelay = `${(idx % 4) * 80}ms`;
      }
    });

    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }

    this.scrollObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -36px 0px'
    });

    targets.forEach(el => this.scrollObserver.observe(el));
  },

  // ========================================================
  // 1. HOMEPAGE
  // ========================================================
  async renderHome(container) {
    document.title = 'Angkringan Widoro — Nguliner Nyang Kebon & Javanese Heritage Wedding Venue';

    // Fetch required homepage data in parallel
    const [content, menuRes, packagesRes, galleryRes, testimonialsRes] = await Promise.all([
      API.get('/content').catch(() => ({})),
      API.get('/menu?signature=1').catch(() => ({ data: [] })),
      API.get('/packages').catch(() => ({ data: [] })),
      API.get('/gallery?limit=6').catch(() => ({ data: [] })),
      API.get('/testimonials').catch(() => ({ data: [] }))
    ]);

    const hero = content.hero || {};
    const heroMeta = hero.metadata || {};
    const contactMeta = (content.contact_info && content.contact_info.metadata) || {};
    const waNum = this.formatWaNumber(contactMeta.whatsapp || '6282324245540');
    const waDisplay = contactMeta.whatsapp_display || this.formatWaDisplay(waNum);
    const signatureMenus = menuRes.data || [];
    const packages = packagesRes.data || [];
    const galleryItems = galleryRes.data || [];
    const testimonials = testimonialsRes.data || [];

    const heroSlides = [
      '/images/wedding/momen-akad-joglo.jpg',
      '/images/menu-udang-asam-manis.jpg',
      '/images/wedding/pelaminan-outdoor.jpg',
      '/images/menu-cumi-asam-manis.jpg',
      '/images/wedding/pengantin-outdoor-widoro.jpg',
      '/images/menu-wedang-uwuh.jpg',
      '/images/wedding/prasmanan-kebon.jpg'
    ];

    container.innerHTML = `
      <!-- HERO SECTION -->
      <section class="hero-section">
        <div class="hero-slides" id="hero-slides">
          ${heroSlides.map((src, idx) => `
            <div class="hero-slide ${idx === 0 ? 'active' : ''}" style="background-image: url('${src}');${src.includes('pengantin-outdoor') ? ' background-position: center 20%;' : ''}"></div>
          `).join('')}
        </div>
        <div class="hero-slide-dots" id="hero-slide-dots" aria-label="Navigasi foto beranda">
          ${heroSlides.map((_, idx) => `
            <button type="button" class="hero-slide-dot ${idx === 0 ? 'active' : ''}" data-slide="${idx}" aria-label="Foto ${idx + 1}"></button>
          `).join('')}
        </div>
        <div class="container hero-content">
          <div class="hero-tagline-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            ${heroMeta.tagline || 'Nguliner Nyang Kebon'}
          </div>
          <h1 class="hero-title">${hero.title || 'Dimana Tradisi Bertemu Setiap Momen Berharga'}</h1>
          <p class="hero-lead">${hero.subtitle || 'Nikmati kehangatan cita rasa kuliner Jawa autentik dan rayakan momen istimewa Anda di pelukan keasrian Javanese Heritage.'}</p>
          <div class="hero-actions">
            <a href="/restaurant" class="btn btn-secondary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>
              Jelajahi Menu & Restoran
            </a>
            <a href="/wedding-venue" class="btn btn-outline-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
              Temukan Wedding Venue
            </a>
          </div>
        </div>
      </section>

      <!-- HIGHLIGHT STATS STRIP -->
      <section class="stats-strip">
        <div class="container">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value">★ 4,5 / 5</div>
              <div class="stat-label">375+ Ulasan Google Maps</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">Hingga 1.000 Tamu</div>
              <div class="stat-label">Kapasitas Venue Wedding Outdoor</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">Start From Rp 7 Jt</div>
              <div class="stat-label">Paket Venue Wedding & Prasmanan</div>
            </div>
          </div>
        </div>
      </section>

      <!-- BRAND INTRODUCTION -->
      <section class="section section-cream">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">Warisan Budaya & Suasana</span>
            <h2 class="section-title">Selamat Datang di Angkringan Widoro</h2>
            <p class="section-subtitle">Kombinasi harmonis antara kehangatan tradisi kuliner Jawa, kemegahan bangunan Joglo kayu jati terbuka, dan kesegaran kebon asri rindang di Cantelan, Klaten.</p>
          </div>

          <!-- TWO MAIN EXPERIENCES -->
          <div class="experiences-grid">
            <!-- 1. Restoran & Kuliner -->
            <div class="experience-card">
              <div class="experience-img-wrap">
                <img src="/images/menu-udang-asam-manis.jpg" alt="Pengalaman Kuliner Angkringan Widoro" class="experience-img">
                <span class="experience-overlay-badge">Kuliner Otentik</span>
              </div>
              <div class="experience-body">
                <h3 class="experience-title font-serif">Pengalaman Santap "Nguliner Nyang Kebon"</h3>
                <p class="experience-text">Nikmati sensasi bersantap santai di bawah rindangnya pepohonan dengan aneka menu tradisional khas angkringan, aneka nasi bungkus daun, sate rempah komplit, wedangan hangat, serta menu ikonik kami: <strong>Soto Kerbau Widoro</strong>.</p>
                <ul class="experience-features">
                  <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Soto Kerbau rempah gurih khas legendaris</li>
                  <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Aneka nasi kucing & nasi bakar kemangi wangi</li>
                  <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Wedangan rempah jahe susu, kopi klotok & wedang uwuh</li>
                </ul>
                <a href="/restaurant" class="btn btn-outline">Lihat Daftar Menu Lengkap &rarr;</a>
              </div>
            </div>

            <!-- 2. Wedding & Special Events -->
            <div class="experience-card">
              <div class="experience-img-wrap">
                <img src="/images/wedding/pengantin-outdoor-widoro.jpg" alt="Venue Wedding Outdoor Angkringan Widoro" class="experience-img" style="object-position: center 20%;">
                <span class="experience-overlay-badge">Venue Wedding Outdoor</span>
              </div>
              <div class="experience-body">
                <h3 class="experience-title font-serif">Venue Wedding Outdoor</h3>
                <p class="experience-text">Rayakan momen sakral pernikahan Anda di ruang terbuka yang luas dan sejuk di tengah kebon asri dengan latar Joglo Jawa klasik, berkapasitas hingga <strong>1.000 tamu</strong>.</p>
                <ul class="experience-features">
                  <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Venue Wedding Outdoor asri di bawah pepohonan rindang</li>
                  <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Kapasitas luas hingga 1.000 tamu undangan</li>
                  <li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Paket eksklusif mulai Rp 7 Juta (100 Pax Prasmanan) & parkir gratis</li>
                </ul>
                <a href="/wedding-venue" class="btn btn-primary">Eksplorasi Venue Wedding Outdoor &rarr;</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SIGNATURE MENU PREVIEW -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">Pilihan Istimewa</span>
            <h2 class="section-title">Menu Ikonik & Andalan</h2>
            <p class="section-subtitle">Cicipi cita rasa otentik yang paling banyak dicari dan dinikmati para pecinta kuliner di Angkringan Widoro.</p>
          </div>

          <div class="menu-grid">
            ${signatureMenus.slice(0, 4).map(item => `
              <div class="menu-card">
                <div class="menu-img-wrap">
                  <img src="${item.image_url || '/images/menu-cumi-asam-manis.jpg'}" alt="${item.name}" class="menu-img">
                  ${item.is_signature ? '<span class="badge-signature">Menu Ikonik</span>' : ''}
                </div>
                <div class="menu-body">
                  <span class="menu-category-tag">${item.category_name || 'Spesial Widoro'}</span>
                  <h4 class="menu-item-name font-serif">${item.name}</h4>
                  <p class="menu-desc">${item.description}</p>
                  <div class="menu-footer">
                    <span class="menu-price">${item.price_confirmed ? formatRupiah(item.price) : '<span class="menu-price-unconfirmed">Hubungi kami</span>'}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="text-align: center; margin-top: var(--spacing-2xl);">
            <a href="/restaurant" class="btn btn-secondary">Lihat Semua Kategori Menu &rarr;</a>
          </div>
        </div>
      </section>

      <!-- WEDDING VENUE PREVIEW -->
      <section class="section section-walnut">
        <div class="container">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 40px; align-items: center;">
            <div>
              <span class="badge-heritage">Venue Wedding Outdoor</span>
              <h2 class="section-title" style="color: var(--color-warm-cream); text-align: left;">Venue Wedding Outdoor Berkapasitas Hingga 1.000 Tamu</h2>
              <p style="font-size: 1.05rem; line-height: 1.7; margin-bottom: 24px;">
                Wujudkan resepsi pernikahan outdoor impian Anda di hamparan kebon hijau rindang dengan latar arsitektur Joglo Jawa klasik. Tersedia paket pilihan eksklusif mulai dari <strong>Rp 7.000.000</strong> (100 pax prasmanan) lengkap dengan kursi, ruang rias, mushola, sound system, dan area parkir gratis.
              </p>
              <div style="display: flex; gap: 20px; margin-bottom: 30px; flex-wrap: wrap;">
                <div>
                  <div style="font-size: 2rem; font-weight: 800; color: var(--color-warm-cream); font-family: var(--font-serif);">1.000</div>
                  <div style="font-size: 0.85rem; color: var(--color-wood-lighter);">Kapasitas Tamu</div>
                </div>
                <div style="width: 1px; background: rgba(233,223,201,0.2);"></div>
                <div>
                  <div style="font-size: 2rem; font-weight: 800; color: var(--color-warm-cream); font-family: var(--font-serif);">Start 7 Jt</div>
                  <div style="font-size: 0.85rem; color: var(--color-wood-lighter);">Paket Wedding Outdoor</div>
                </div>
                <div style="width: 1px; background: rgba(233,223,201,0.2);"></div>
                <div>
                  <div style="font-size: 2rem; font-weight: 800; color: var(--color-warm-cream); font-family: var(--font-serif);">Gratis</div>
                  <div style="font-size: 0.85rem; color: var(--color-wood-lighter);">Area Parkir & Keamanan</div>
                </div>
              </div>
              <a href="/wedding-venue" class="btn btn-secondary">Pelajari Paket & Kirim Inquiry &rarr;</a>
            </div>
            <div style="position: relative;">
              <img src="/images/wedding/pelaminan-outdoor.jpg" alt="Venue Wedding Outdoor Angkringan Widoro" style="border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); border: 2px solid var(--color-natural-wood); width: 100%; max-height: 440px; object-fit: cover;">
            </div>
          </div>
        </div>
      </section>

      <!-- GALLERY PREVIEW -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">Potret Kenangan</span>
            <h2 class="section-title">Galeri Suasana & Momen</h2>
            <p class="section-subtitle">Intip keindahan arsitektur Joglo, kesegaran taman kebon, dan kehangatan pesta perayaan di Angkringan Widoro.</p>
          </div>

          <div class="gallery-grid">
            ${galleryItems.slice(0, 6).map(g => `
              <div class="gallery-item" onclick="PublicApp.openLightbox('${g.image_url}', '${g.title}', '${g.description || ''}')">
                <img src="${g.image_url}" alt="${g.title}" class="gallery-thumb" loading="lazy">
                <div class="gallery-caption-overlay">
                  <span class="gallery-caption-cat">${g.category}</span>
                  <h5 class="gallery-caption-title font-serif">${g.title}</h5>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="text-align: center; margin-top: var(--spacing-2xl);">
            <a href="/gallery" class="btn btn-outline">Lihat Semua Koleksi Galeri &rarr;</a>
          </div>
        </div>
      </section>

      <!-- TESTIMONIALS -->
      <section class="section section-cream">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">★ 4,5 / 5 • 375 Ulasan Google Maps</span>
            <h2 class="section-title">Apa Kata Mereka?</h2>
            <p class="section-subtitle">Ulasan asli dari pengunjung yang telah menikmati suasana kebon asri dan kuliner Angkringan Widoro.</p>
          </div>

          <div class="testimonials-grid" style="${testimonials.length === 1 ? 'grid-template-columns: minmax(300px, 680px); justify-content: center;' : ''}">
            ${testimonials.map(t => `
              <div class="testimonial-card">
                <div class="testimonial-stars">
                  ${'★'.repeat(t.rating || 5)}
                </div>
                <p class="testimonial-quote">"${t.quote}"</p>
                <div class="testimonial-author-wrap">
                  <div class="testimonial-author">${t.customer_name}</div>
                  <div class="testimonial-role">${t.customer_role_or_event || 'Pelanggan'} • ${t.event_date || ''}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- CONTACT & LOCATION PREVIEW -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">Akses & Lokasi</span>
            <h2 class="section-title">Kunjungi Angkringan Widoro</h2>
            <p class="section-subtitle">Suasana tenang di Cantelan, Ketandan, Klaten Utara — mudah dijangkau dari pusat Klaten maupun jalan raya Jogja-Solo.</p>
          </div>

          <div class="contact-grid">
            <div class="contact-info-card">
              <div class="contact-item">
                <div class="contact-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                </div>
                <div>
                  <h4 class="contact-item-title font-serif">Alamat Restoran & Venue</h4>
                  <p class="contact-item-text">${contactMeta.address || 'Cantelan, Desa Ketandan, Kec. Klaten Utara, Kab. Klaten, Jawa Tengah (Tepat di Belakang Pabrik Vanili)'}</p>
                </div>
              </div>

              <div class="contact-item">
                <div class="contact-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                </div>
                <div>
                  <h4 class="contact-item-title font-serif">Jam Operasional</h4>
                  <p class="contact-item-text">${this.formatOperatingHoursHtml(contactMeta)}</p>
                  ${this.getOpenStatusBadgeHtml()}
                </div>
              </div>

              <div class="contact-item">
                <div class="contact-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                </div>
                <div>
                  <h4 class="contact-item-title font-serif">WhatsApp Reservasi & Pertanyaan</h4>
                  <p class="contact-item-text">
                    <a href="https://wa.me/${waNum}?text=Halo%20Angkringan%20Widoro,%20saya%20ingin%20bertanya%20informasi%20menu%20dan%20venue" target="_blank" class="btn btn-whatsapp" style="margin-top: 8px; display: inline-flex; padding: 8px 18px; font-size: 0.88rem;">
                      Chat via WhatsApp (${waDisplay})
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div class="map-embed-wrap">
              <iframe 
                src="https://maps.google.com/maps?q=8J4M%2BXR%20Ketandan%2C%20Kabupaten%20Klaten%2C%20Jawa%20Tengah&t=&z=17&ie=UTF8&iwloc=&output=embed" 
                allowfullscreen="" 
                loading="lazy">
              </iframe>
            </div>
          </div>
        </div>
      </section>
    `;

    // Start Hero Fade-In Slideshow
    const slideEls = container.querySelectorAll('.hero-slide');
    const dotEls = container.querySelectorAll('.hero-slide-dot');
    if (slideEls.length > 1) {
      let currentSlide = 0;
      const showSlide = (idx) => {
        slideEls.forEach((el, i) => el.classList.toggle('active', i === idx));
        dotEls.forEach((dot, i) => dot.classList.toggle('active', i === idx));
        currentSlide = idx;
      };

      const startTimer = () => {
        if (this.heroSlideTimer) clearInterval(this.heroSlideTimer);
        this.heroSlideTimer = setInterval(() => {
          showSlide((currentSlide + 1) % slideEls.length);
        }, 5000);
      };

      dotEls.forEach((dot) => {
        dot.addEventListener('click', () => {
          const idx = parseInt(dot.getAttribute('data-slide'), 10);
          showSlide(idx);
          startTimer();
        });
      });

      startTimer();
    }
  },

  // ========================================================
  // 2. PAGE: ABOUT US
  // ========================================================
  async renderAbout(container) {
    document.title = 'Tentang Kami — Angkringan Widoro ("Nguliner Nyang Kebon")';

    const content = await API.get('/content').catch(() => ({}));
    const about = content.about || {};
    const aboutMeta = about.metadata || {};

    container.innerHTML = `
      <section class="section" style="padding-top: var(--spacing-3xl);">
        <div class="container container-narrow">
          <div class="section-header">
            <span class="badge-heritage">Kisah & Filosofi</span>
            <h1 class="section-title">${about.title || 'Kisah Angkringan Widoro'}</h1>
            <p class="section-subtitle">${about.subtitle || 'Nguliner Nyang Kebon: Harmoni Cita Rasa Tradisi, Nuansa Joglo, dan Kesejukan Alam Klaten'}</p>
          </div>

          <div style="margin-bottom: var(--spacing-2xl); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-heritage);">
            <img src="/images/wedding-couple-joglo.jpg" alt="Bangunan Joglo Angkringan Widoro" style="width: 100%; height: 380px; object-fit: cover; object-position: center 20%;">
          </div>

          <div style="font-size: 1.05rem; line-height: 1.8; color: var(--color-charcoal); margin-bottom: var(--spacing-3xl); text-align: justify;">
            ${(about.content || '').split('\n\n').map(p => `<p style="margin-bottom: 20px; text-align: justify;">${p}</p>`).join('')}
          </div>

          <!-- Nilai-Nilai & Konsep -->
          <div style="background-color: #fff; border-radius: var(--radius-lg); padding: var(--spacing-2xl); border: 1px solid var(--color-border-subtle); box-shadow: var(--shadow-sm); margin-bottom: var(--spacing-3xl);">
            <h3 class="font-serif" style="font-size: 1.5rem; margin-bottom: 16px; color: var(--color-dark-walnut);">Konsep "Nguliner Nyang Kebon"</h3>
            <p style="color: var(--color-charcoal-muted); margin-bottom: 20px; text-align: justify;">
              Konsep ini lahir dari kerinduan akan suasana makan yang hangat, santai, dan tidak terburu-buru. Berbeda dari angkringan konvensional yang kerap berhimpitan di tepi jalan, Angkringan Widoro menghadirkan:
            </p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px;">
              <div style="padding: 16px; background-color: var(--color-cream-light); border-radius: var(--radius-md); text-align: justify;">
                <strong style="color: var(--color-dark-walnut); display: block; margin-bottom: 6px; text-align: left;">Arsitektur Joglo Jati</strong>
                <span style="font-size: 0.9rem; color: var(--color-charcoal-muted);">Bangunan kayu jati asli dengan sistem ventilasi terbuka khas Jawa yang teduh dan menenangkan.</span>
              </div>
              <div style="padding: 16px; background-color: var(--color-cream-light); border-radius: var(--radius-md); text-align: justify;">
                <strong style="color: var(--color-dark-walnut); display: block; margin-bottom: 6px; text-align: left;">Kebon Asri Rindang</strong>
                <span style="font-size: 0.9rem; color: var(--color-charcoal-muted);">Area pepohonan hijau luas yang menyegarkan pikiran, cocok untuk berkumpul bersama keluarga besar.</span>
              </div>
              <div style="padding: 16px; background-color: var(--color-cream-light); border-radius: var(--radius-md); text-align: justify;">
                <strong style="color: var(--color-dark-walnut); display: block; margin-bottom: 6px; text-align: left;">Kuliner Beragam</strong>
                <span style="font-size: 0.9rem; color: var(--color-charcoal-muted);">Kombinasi sajian khas angkringan, menu Soto Kerbau legendaris, masakan Nusantara hingga cita rasa modern.</span>
              </div>
            </div>
          </div>

          <!-- Visi & Misi -->
          <div style="background-color: var(--color-dark-walnut); color: var(--color-ivory); border-radius: var(--radius-lg); padding: var(--spacing-2xl); margin-bottom: var(--spacing-3xl);">
            <h3 class="font-serif" style="color: var(--color-warm-cream); font-size: 1.4rem; margin-bottom: 12px;">Visi & Komitmen Kami</h3>
            <p style="color: rgba(247,243,234,0.9); margin-bottom: 16px; font-style: italic; text-align: justify;">
              "${aboutMeta.vision || 'Menjadi destinasi kuliner dan ruang perayaan warisan budaya Jawa nomor satu di Klaten yang memadukan keasrian alam dan keramahtamahan sejati.'}"
            </p>
            <ul style="padding-left: 20px; color: rgba(247,243,234,0.85); font-size: 0.95rem; line-height: 1.6; text-align: justify;">
              ${(aboutMeta.mission || []).map(m => `<li>${m}</li>`).join('')}
            </ul>
          </div>

          <div style="text-align: center;">
            <a href="/restaurant" class="btn btn-secondary" style="margin-right: 12px;">Lihat Menu Kami</a>
            <a href="/contact" class="btn btn-outline">Kunjungi Lokasi</a>
          </div>
        </div>
      </section>
    `;
  },

  // ========================================================
  // 3. PAGE: RESTAURANT & MENU CATALOG
  // ========================================================
  async renderRestaurant(container) {
    document.title = 'Katalog Menu & Restoran — Angkringan Widoro';

    const [categoriesRes, menuRes] = await Promise.all([
      API.get('/categories').catch(() => ({ data: [] })),
      API.get('/menu').catch(() => ({ data: [] }))
    ]);

    const categories = categoriesRes.data || [];
    const allItems = menuRes.data || [];

    container.innerHTML = `
      <section class="section" style="padding-top: var(--spacing-3xl);">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">Kuliner Nusantara</span>
            <h1 class="section-title">Katalog Menu Angkringan Widoro</h1>
            <p class="section-subtitle">Dari Soto Kerbau legendaris hingga aneka nasi kucing, sate rempah, dan wedangan tradisional khas Jawa.</p>
          </div>

          <!-- Search & Filter Controls -->
          <div style="max-width: 500px; margin: 0 auto var(--spacing-xl) auto;">
            <input type="text" id="menu-search-input" class="form-control" placeholder="Cari nama menu (misal: soto, wedang, nasi)..." style="background-color: #fff; box-shadow: var(--shadow-sm);">
          </div>

          <div class="menu-filter-bar" id="menu-category-filters">
            <button class="menu-filter-btn active" data-cat="all">Semua Menu</button>
            ${categories.map(c => `
              <button class="menu-filter-btn" data-cat="${c.id}">${c.name}</button>
            `).join('')}
          </div>

          <!-- Menu Catalog Grid -->
          <div class="menu-grid" id="menu-catalog-grid">
            ${this.renderMenuItemsHtml(allItems)}
          </div>
        </div>
      </section>
    `;

    // Category filter handler
    const filterBtns = container.querySelectorAll('.menu-filter-btn');
    const searchInput = container.querySelector('#menu-search-input');
    const grid = container.querySelector('#menu-catalog-grid');

    let activeCat = 'all';
    let searchQuery = '';

    const applyFilter = () => {
      let filtered = allItems;
      if (activeCat !== 'all') {
        filtered = filtered.filter(item => String(item.category_id) === String(activeCat));
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(item => 
          item.name.toLowerCase().includes(q) || 
          (item.description && item.description.toLowerCase().includes(q))
        );
      }
      grid.innerHTML = this.renderMenuItemsHtml(filtered);
    };

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCat = btn.getAttribute('data-cat');
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        applyFilter();
      });
    }
  },

  renderMenuItemsHtml(items) {
    if (items.length === 0) {
      return `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: #fff; border-radius: var(--radius-md);">
          <p style="font-size: 1.1rem; color: var(--color-charcoal-muted); margin-bottom: 8px;">Tidak ada menu yang sesuai dengan pencarian Anda.</p>
          <span style="font-size: 0.9rem; color: var(--color-natural-wood);">Silakan pilih kategori lain atau reset kata kunci.</span>
        </div>
      `;
    }

    return items.map(item => `
      <div class="menu-card">
        <div class="menu-img-wrap">
          <img src="${item.image_url || '/images/menu-cumi-asam-manis.jpg'}" alt="${item.name}" class="menu-img" loading="lazy">
          ${item.is_signature ? '<span class="badge-signature">Menu Ikonik</span>' : ''}
        </div>
        <div class="menu-body">
          <span class="menu-category-tag">${item.category_name || 'Kuliner Widoro'}</span>
          <h4 class="menu-item-name font-serif">${item.name}</h4>
          <p class="menu-desc">${item.description}</p>
          <div class="menu-footer">
            <span class="menu-price">${item.price_confirmed ? formatRupiah(item.price) : '<span class="menu-price-unconfirmed">Harga Dikonfirmasi</span>'}</span>
          </div>
        </div>
      </div>
    `).join('');
  },

  // ========================================================
  // 4. PAGE: WEDDING VENUE & SPECIAL EVENTS
  // ========================================================
  async renderWeddingVenue(container) {
    document.title = 'Wedding & Event Venue — Angkringan Widoro';

    const [venueRes, packagesRes, facilitiesRes, galleryRes, contentRes] = await Promise.all([
      API.get('/venue').catch(() => ({ data: {} })),
      API.get('/packages').catch(() => ({ data: [] })),
      API.get('/facilities').catch(() => ({ data: [] })),
      API.get('/gallery?category=wedding').catch(() => ({ data: [] })),
      API.get('/content').catch(() => ({}))
    ]);

    const venue = venueRes.data || {};
    const packages = packagesRes.data || [];
    const facilities = facilitiesRes.data || [];
    const weddingPhotos = galleryRes.data || [];
    const defaultWm = this.getDefaultWeddingMenu();
    const wmMeta = (contentRes.wedding_menu && contentRes.wedding_menu.metadata) || {};
    const prasmananList = (Array.isArray(wmMeta.prasmanan) && wmMeta.prasmanan.length > 0) ? wmMeta.prasmanan : defaultWm.prasmanan;
    const streetFoodList = (Array.isArray(wmMeta.street_food) && wmMeta.street_food.length > 0) ? wmMeta.street_food : defaultWm.street_food;
    const waNum = (this.cachedData.contactMeta && this.cachedData.contactMeta.waNum) || '6282324245540';

    container.innerHTML = `
      <!-- VENUE HERO -->
      <section class="section" style="padding-top: var(--spacing-3xl);">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">Venue Wedding Outdoor • Kapasitas Hingga 1.000 Tamu</span>
            <h1 class="section-title">Venue Wedding Outdoor</h1>
            <p class="section-subtitle">Wujudkan pernikahan outdoor impian di taman kebon rindang nan asri berlatar Joglo Jawa klasik dengan daya tampung hingga <strong>1.000 tamu</strong>.</p>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 40px; align-items: center; margin-bottom: var(--spacing-4xl);">
            <div>
              <h2 class="font-serif" style="font-size: 1.8rem; margin-bottom: 16px; color: var(--color-dark-walnut);">${venue.name || 'Venue Wedding Outdoor Angkringan Widoro'}</h2>
              <p style="font-size: 1.05rem; line-height: 1.7; color: var(--color-charcoal); margin-bottom: 20px;">
                ${venue.description || 'Angkringan Widoro menghadirkan Venue Wedding Outdoor yang luas, asri, dan teduh di bawah pepohonan rindang dengan sentuhan arsitektur Joglo Jawa klasik. Cocok untuk akad nikah maupun resepsi garden party berkapasitas hingga 1.000 tamu.'}
              </p>
              
              <div style="background-color: #fff; border-radius: var(--radius-md); padding: 18px; border: 1px solid var(--color-border-subtle); margin-bottom: 24px;">
                <h4 class="font-serif" style="color: var(--color-dark-walnut); margin-bottom: 8px;">Kapasitas & Area Venue:</h4>
                <p style="margin-bottom: 6px; font-size: 0.92rem;"><strong>Area Outdoor Kebon Utama:</strong> ${venue.outdoor_area_desc || 'Halaman taman outdoor yang luas dan teduh di bawah pepohonan rindang untuk konsep resepsi garden party.'}</p>
                <p style="margin-bottom: 6px; font-size: 0.92rem;"><strong>Area Joglo Pendamping:</strong> ${venue.indoor_area_desc || 'Bangunan Joglo klasik berventilasi terbuka untuk area prasmanan keluarga, transit tamu, maupun prosesi adat.'}</p>
                <p style="margin-bottom: 0; font-size: 0.95rem; color: var(--color-natural-wood);"><strong>Kapasitas Tamu:</strong> Hingga ${venue.capacity_standing || 1000} Tamu</p>
              </div>

              <a href="#wedding-inquiry-section" class="btn btn-secondary">Kirim Formulir Wedding Inquiry &darr;</a>
            </div>

            <div>
              <div style="border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-xl);">
                <img src="${venue.hero_image || '/images/wedding/pengantin-outdoor-widoro.jpg'}" alt="Venue Wedding Outdoor Angkringan Widoro" style="width: 100%; height: 420px; object-fit: cover; object-position: center 20%;">
              </div>
            </div>
          </div>

          <!-- WEDDING VENUE GALLERY -->
          <div style="margin-bottom: var(--spacing-4xl);">
            <div class="section-header" style="margin-bottom: var(--spacing-2xl);">
              <span class="badge-heritage">Dokumentasi Asli Venue</span>
              <h3 class="section-title" style="font-size: 2rem;">Galeri Dekorasi & Suasana Wedding Outdoor</h3>
            </div>
            <div class="gallery-grid">
              ${weddingPhotos.map(g => `
                <div class="gallery-item" onclick="PublicApp.openLightbox('${g.image_url}', '${g.title}', '${g.description || ''}')">
                  <img src="${g.image_url}" alt="${g.title}" class="gallery-thumb" loading="lazy">
                  <div class="gallery-caption-overlay">
                    <span class="gallery-caption-cat">Venue Wedding Outdoor</span>
                    <h5 class="gallery-caption-title font-serif">${g.title}</h5>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- FACILITIES -->
          <div style="margin-bottom: var(--spacing-4xl);">
            <div class="section-header" style="margin-bottom: var(--spacing-2xl);">
              <span class="badge-heritage">Kenyamanan Maksimal</span>
              <h3 class="section-title" style="font-size: 2rem;">Fasilitas Lengkap Venue</h3>
            </div>
            <div class="facilities-grid">
              ${facilities.map(f => `
                <div class="facility-card">
                  <div class="facility-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                  </div>
                  <div>
                    <h4 class="facility-name font-serif">${f.name}</h4>
                    <p class="facility-desc">${f.description}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- WEDDING PACKAGES -->
          <div style="margin-bottom: var(--spacing-4xl);">
            <div class="section-header" style="margin-bottom: var(--spacing-2xl);">
              <span class="badge-heritage">Pilihan Eksklusif</span>
              <h3 class="section-title" style="font-size: 2rem;">Paket Venue Wedding Outdoor</h3>
              <p class="section-subtitle">Paket pernikahan outdoor terjangkau dan lengkap dengan kapasitas area hingga 1.000 tamu.</p>
            </div>

            <div class="packages-grid" style="${packages.length === 1 ? 'grid-template-columns: minmax(300px, 560px); justify-content: center;' : ''}">
              ${packages.map(p => {
                let inclusions = [];
                try {
                  inclusions = JSON.parse(p.inclusions_json || '[]');
                } catch(e) {
                  inclusions = [];
                }

                return `
                  <div class="package-card ${p.is_featured ? 'featured' : ''}">
                    ${p.is_featured ? '<div class="package-featured-badge">Pilihan Eksklusif</div>' : ''}
                    <h3 class="package-name font-serif">${p.name}</h3>
                    <div class="package-pax-badge">${p.pax} Pax Prasmanan • Kapasitas Venue hingga 1.000 Tamu</div>
                    
                    <div class="package-price-wrap">
                      <div style="font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: var(--color-natural-wood); margin-bottom: 4px;">Start From</div>
                      <div class="package-price-num">${formatRupiah(p.price)}</div>
                      <span style="font-size: 0.82rem; color: var(--color-charcoal-muted);">Sudah Termasuk 100 Pax Prasmanan & Fasilitas Venue</span>
                    </div>

                    ${p.description ? `<p style="font-size: 0.9rem; color: var(--color-charcoal-muted); margin-bottom: 18px; text-align: center;">${p.description}</p>` : ''}

                    <ul class="package-inclusions">
                      ${inclusions.map(inc => `
                        <li>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                          <span>${inc}</span>
                        </li>
                      `).join('')}
                    </ul>

                    <a href="#wedding-inquiry-section" class="btn ${p.is_featured ? 'btn-primary' : 'btn-outline'}" onclick="PublicApp.prefillPackage('${p.name}')">
                      Konsultasikan Paket Ini
                    </a>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- MENU WEDDING: PAKET PRASMANAN & STREET FOOD -->
          <div style="margin-bottom: var(--spacing-4xl);">
            <div class="section-header" style="margin-bottom: var(--spacing-2xl);">
              <span class="badge-heritage">Menu Wedding Angkringan Widoro</span>
              <h3 class="section-title" style="font-size: 2rem;">Paket Prasmanan & Menu Street Food</h3>
              <p class="section-subtitle">Melayani Wedding, Kumpul Keluarga / Arisan, Reuni, serta Partai Besar maupun Kecil.</p>
            </div>

            <!-- Paket Prasmanan (Dinamis dari CMS) -->
            <div class="packages-grid" style="margin-bottom: var(--spacing-2xl);">
              ${prasmananList.map(p => `
                <div class="package-card ${p.featured ? 'featured' : ''}">
                  ${p.featured ? '<div class="package-featured-badge">Favorit</div>' : ''}
                  <h3 class="package-name font-serif">${p.name}</h3>
                  <div class="package-pax-badge">${p.subtitle || 'Prasmanan Wedding'}</div>
                  <div class="package-price-wrap">
                    <div class="package-price-num">${formatRupiah(p.price)}</div>
                    <span style="font-size: 0.82rem; color: var(--color-charcoal-muted);">per pax</span>
                  </div>
                  <div style="font-size: 0.9rem; color: var(--color-charcoal); line-height: 1.65; flex-grow: 1; margin-bottom: var(--spacing-lg);">
                    ${p.minum ? `<p style="margin-bottom: 8px;"><strong>Minum:</strong> ${p.minum}</p>` : ''}
                    ${p.snack ? `<p style="margin-bottom: 8px;"><strong>Snack 2 Macam:</strong> ${p.snack}</p>` : ''}
                    ${p.menu_utama ? `<p style="margin-bottom: 8px;"><strong>Menu Utama:</strong> ${p.menu_utama}</p>` : ''}
                    ${p.penutup ? `<p style="margin-bottom: 0;"><strong>Penutup:</strong> ${p.penutup}</p>` : ''}
                  </div>
                  <a href="#wedding-inquiry-section" class="btn ${p.featured ? 'btn-primary' : 'btn-outline'}" onclick="PublicApp.prefillPackage('${p.name} (${formatRupiah(p.price)}/pax)')">Pilih ${p.name}</a>
                </div>
              `).join('')}
            </div>

            <!-- Menu Street Food / Gubukan (Dinamis dari CMS) -->
            <div style="background-color: #fff; border-radius: var(--radius-lg); padding: var(--spacing-2xl); border: 1px solid var(--color-border-subtle); box-shadow: var(--shadow-sm); max-width: 780px; margin: 0 auto;">
              <h4 class="font-serif" style="font-size: 1.45rem; color: var(--color-dark-walnut); text-align: center; margin-bottom: var(--spacing-lg);">Menu Street Food (Gubukan Wedding)</h4>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px 28px; font-size: 0.95rem;">
                ${streetFoodList.map((sf, idx) => `
                  <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed var(--color-border-subtle);">
                    <span>${idx + 1}. ${sf.name}</span>
                    <strong style="color: var(--color-dark-walnut);">${formatRupiah(sf.price)}</strong>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- FAQ WEDDING VENUE -->
          <div class="faq-section">
            <div class="section-header" style="margin-bottom: var(--spacing-xl);">
              <span class="badge-heritage">Pertanyaan Umum</span>
              <h3 class="section-title" style="font-size: 1.8rem;">FAQ Venue Wedding Outdoor</h3>
              <p class="section-subtitle" style="font-size: 0.95rem;">Jawaban cepat seputar survei lokasi, fasilitas, dan pemesanan tanggal di Angkringan Widoro.</p>
            </div>
            <div class="faq-list">
              <div class="faq-item">
                <button type="button" class="faq-question" onclick="PublicApp.toggleFaq(this)">
                  <span>Apakah bisa melakukan survei lokasi terlebih dahulu sebelum booking?</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <div class="faq-answer">Tentu bisa! Anda dapat berkunjung langsung pada jam operasional (Senin – Sabtu, 09.00 – 17.00 WIB) atau membuat janji survei terlebih dahulu melalui WhatsApp agar tim kami siap mendampingi.</div>
              </div>
              <div class="faq-item">
                <button type="button" class="faq-question" onclick="PublicApp.toggleFaq(this)">
                  <span>Berapa kapasitas maksimal tamu dan apakah area parkirnya luas?</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <div class="faq-answer">Area outdoor dan Joglo Angkringan Widoro mampu menampung hingga 1.000 tamu undangan, lengkap dengan area parkir gratis yang luas serta dukungan keamanan untuk kenyamanan tamu.</div>
              </div>
              <div class="faq-item">
                <button type="button" class="faq-question" onclick="PublicApp.toggleFaq(this)">
                  <span>Apa saja yang sudah termasuk dalam paket Start From Rp 7 Juta?</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <div class="faq-answer">Paket sudah mencakup 100 pax prasmanan, 70 kursi tamu, ruang rias, kamar mandi, mushola, area parkir gratis, keamanan, sound system &amp; wireless mic, meja penerima tamu &amp; buku tamu, serta meja seserahan.</div>
              </div>
              <div class="faq-item">
                <button type="button" class="faq-question" onclick="PublicApp.toggleFaq(this)">
                  <span>Apakah formulir Wedding Inquiry langsung mengunci tanggal acara?</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <div class="faq-answer">Formulir Wedding Inquiry berfungsi untuk pengecekan ketersediaan tanggal dan konsultasi awal. Pengelola kami akan menghubungi Anda via WhatsApp untuk konfirmasi jadwal dan detail reservasi.</div>
              </div>
            </div>
          </div>

          <!-- WEDDING INQUIRY FORM -->
          <div id="wedding-inquiry-section" class="inquiry-box">
            <div class="section-header" style="margin-bottom: var(--spacing-xl);">
              <span class="badge-heritage">Konsultasi Tanggal & Acara</span>
              <h3 class="section-title" style="font-size: 1.8rem;">Formulir Pengajuan Wedding Inquiry</h3>
              <p class="section-subtitle" style="font-size: 0.95rem;">
                Kirimkan rencana hari bahagia Anda. Pengelola Angkringan Widoro akan memeriksa ketersediaan tanggal dan menghubungi Anda secara pribadi.
              </p>
            </div>

            <div id="wedding-form-alert" class="form-alert"></div>

            <form id="wedding-inquiry-form">
              <input type="hidden" name="inquiry_type" value="wedding">
              
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Nama Lengkap / Pasangan <span class="req">*</span></label>
                  <input type="text" name="customer_name" class="form-control" placeholder="Contoh: Bramantyo & Sekar" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Nomor WhatsApp Aktif <span class="req">*</span></label>
                  <input type="tel" name="whatsapp" class="form-control" placeholder="Contoh: 082324245540" required>
                  <div class="form-note">Pengelola akan menghubungi Anda via WhatsApp ini.</div>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Alamat Email (Opsional)</label>
                  <input type="email" name="email" class="form-control" placeholder="nama@email.com">
                </div>
                <div class="form-group">
                  <label class="form-label">Jenis Acara <span class="req">*</span></label>
                  <select name="event_type" id="wedding-event-type" class="form-control" required>
                    <option value="Pernikahan (Wedding)">Pernikahan (Wedding Resepsi/Akad)</option>
                    <option value="Lamaran / Tunangan">Lamaran / Tunangan Keluarga</option>
                    <option value="Intimate Wedding">Intimate Wedding (< 150 Pax)</option>
                    <option value="Gathering & Reuni">Gathering Perusahaan / Reuni</option>
                    <option value="Ulang Tahun / Syukuran">Ulang Tahun / Syukuran</option>
                    <option value="Lainnya">Acara Lainnya</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Perkiraan Tanggal Acara <span class="req">*</span></label>
                  <input type="date" name="event_date" class="form-control" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Estimasi Jumlah Undangan (Pax) <span class="req">*</span></label>
                  <input type="number" name="guest_count" class="form-control" placeholder="Contoh: 250" min="20" max="1000" required>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Pesan Tambahan, Permintaan Khusus, atau Paket yang Diminati</label>
                <textarea name="message" id="wedding-message" class="form-control" placeholder="Tuliskan jika ada permintaan tambahan (misal: tambahan porsi prasmanan, tema dekorasi outdoor, atau jadwal survei lokasi)..."></textarea>
              </div>

              <div style="background-color: rgba(164, 119, 79, 0.1); border-left: 4px solid var(--color-natural-wood); padding: 12px 16px; border-radius: var(--radius-sm); margin-bottom: var(--spacing-lg); font-size: 0.85rem; color: var(--color-charcoal);">
                <strong>Catatan Penting:</strong> Formulir ini merupakan pengajuan permohonan konsultasi tanggal & venue (bukan reservasi otomatis). Pengelola Angkringan Widoro akan segera memverifikasi jadwal dan menghubungi Anda.
              </div>

              <button type="submit" class="btn btn-primary" style="width: 100%; font-size: 1.05rem; padding: 14px;">
                Kirim Pengajuan Wedding Inquiry
              </button>
            </form>

            <div style="text-align: center; margin-top: var(--spacing-lg); font-size: 0.9rem; color: var(--color-charcoal-muted);">
              Atau ingin konsultasi langsung via WhatsApp? 
              <a href="https://wa.me/${waNum}?text=Halo%20Pengelola%20Angkringan%20Widoro,%20saya%20ingin%20konsultasi%20mengenai%20Wedding%20Venue%20dan%20Paket%20Acara" target="_blank" style="color: #25D366; font-weight: 700; text-decoration: underline;">
                Klik di Sini untuk Chat WA
              </a>
            </div>
          </div>
        </div>
      </section>
    `;

    // Handle wedding inquiry form submission
    const form = container.querySelector('#wedding-inquiry-form');
    const alertBox = container.querySelector('#wedding-form-alert');

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const payload = Object.fromEntries(formData.entries());

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerText = 'Mengirim pengajuan...';

        try {
          const res = await API.post('/inquiries', payload);
          alertBox.className = 'form-alert success';
          alertBox.innerHTML = `
            <strong>Berhasil Mengirim Pengajuan!</strong><br>
            Terima kasih Bapak/Ibu <strong>${payload.customer_name}</strong>. Pengajuan wedding inquiry Anda telah tersimpan di sistem pengelola Angkringan Widoro. Tim kami akan segera menghubungi WhatsApp <strong>${payload.whatsapp}</strong> untuk konfirmasi ketersediaan tanggal dan jadwal survei.
          `;
          form.reset();
        } catch(err) {
          alertBox.className = 'form-alert error';
          alertBox.innerText = `Gagal mengirim pengajuan: ${err.message}`;
        } finally {
          submitBtn.disabled = false;
          submitBtn.innerText = 'Kirim Pengajuan Wedding Inquiry';
        }
      });
    }
  },

  prefillPackage(packageName) {
    const textarea = document.getElementById('wedding-message');
    if (textarea) {
      textarea.value = `Saya berminat dengan ${packageName}. Mohon informasi ketersediaan tanggal dan detail paket kateringnya.`;
    }
  },

  // ========================================================
  // 5. PAGE: GALLERY
  // ========================================================
  async renderGallery(container) {
    document.title = 'Galeri Foto — Angkringan Widoro';

    const galleryRes = await API.get('/gallery').catch(() => ({ data: [] }));
    const allGallery = galleryRes.data || [];

    container.innerHTML = `
      <section class="section" style="padding-top: var(--spacing-3xl);">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">Dokumentasi Visual</span>
            <h1 class="section-title">Galeri Angkringan Widoro</h1>
            <p class="section-subtitle">Potret arsitektur Joglo, kehangatan hidangan kuliner, keasrian kebon, dan dekorasi acara pernikahan.</p>
          </div>

          <!-- Category Filter Bar -->
          <div class="menu-filter-bar" id="gallery-category-filters">
            <button class="menu-filter-btn active" data-cat="all">Semua Foto</button>
            <button class="menu-filter-btn" data-cat="food">Makanan & Minuman</button>
            <button class="menu-filter-btn" data-cat="wedding">Pernikahan & Acara</button>
          </div>

          <div class="gallery-grid" id="gallery-items-grid">
            ${this.renderGalleryItemsHtml(allGallery)}
          </div>
        </div>
      </section>
    `;

    const filterBtns = container.querySelectorAll('.menu-filter-btn');
    const grid = container.querySelector('#gallery-items-grid');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.getAttribute('data-cat');
        const filtered = cat === 'all' ? allGallery : allGallery.filter(g => g.category === cat);
        grid.innerHTML = this.renderGalleryItemsHtml(filtered);
      });
    });
  },

  renderGalleryItemsHtml(items) {
    if (items.length === 0) {
      return `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: #fff; border-radius: var(--radius-md);">
          <p style="color: var(--color-charcoal-muted);">Belum ada foto dalam kategori ini.</p>
        </div>
      `;
    }

    return items.map(g => `
      <div class="gallery-item" onclick="PublicApp.openLightbox('${g.image_url}', '${g.title}', '${g.description || ''}')">
        <img src="${g.image_url}" alt="${g.title}" class="gallery-thumb" loading="lazy">
        <div class="gallery-caption-overlay">
          <span class="gallery-caption-cat">${g.category}</span>
          <h5 class="gallery-caption-title font-serif">${g.title}</h5>
        </div>
      </div>
    `).join('');
  },

  // ========================================================
  // 6. PAGE: CONTACT & GENERAL INQUIRY
  // ========================================================
  async renderContact(container) {
    document.title = 'Kontak & Lokasi — Angkringan Widoro';

    if (!this.cachedData.contactMeta) {
      await this.syncGlobalContact();
    }
    const contactMeta = this.cachedData.contactMeta || {};
    const waNum = contactMeta.waNum || '6282324245540';
    const waDisplay = contactMeta.waDisplay || '+62 823-2424-5540';

    container.innerHTML = `
      <section class="section" style="padding-top: var(--spacing-3xl);">
        <div class="container">
          <div class="section-header">
            <span class="badge-heritage">Pintu Terbuka</span>
            <h1 class="section-title">Hubungi Angkringan Widoro</h1>
            <p class="section-subtitle">Ada pertanyaan, saran, atau ingin reservasi meja? Kami siap membantu Anda dengan senang hati.</p>
          </div>

          <div class="contact-grid" style="margin-bottom: var(--spacing-4xl);">
            <div class="contact-info-card">
              <h3 class="font-serif" style="font-size: 1.5rem; color: var(--color-dark-walnut); margin-bottom: 24px;">Informasi Lengkap</h3>

              <div class="contact-item">
                <div class="contact-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                </div>
                <div>
                  <h4 class="contact-item-title font-serif">Alamat Lengkap</h4>
                  <p class="contact-item-text">
                    ${contactMeta.address || 'Cantelan, Desa Ketandan, Kec. Klaten Utara, Kab. Klaten, Jawa Tengah (Belakang Pabrik Vanili) — Kode Pos 57423'}
                  </p>
                  <div class="address-actions">
                    <button type="button" class="btn-copy-address" onclick="PublicApp.copyAddress(this)">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                      Salin Alamat
                    </button>
                    <a href="https://maps.google.com/?q=8J4M%2BXR+Ketandan,+Kabupaten+Klaten,+Jawa+Tengah" target="_blank" class="btn-copy-address">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                      Buka di Google Maps
                    </a>
                  </div>
                </div>
              </div>

              <div class="contact-item">
                <div class="contact-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                </div>
                <div>
                  <h4 class="contact-item-title font-serif">Waktu Operasional</h4>
                  <p class="contact-item-text">
                    ${this.formatOperatingHoursHtml(contactMeta)}
                  </p>
                  ${this.getOpenStatusBadgeHtml()}
                </div>
              </div>

              <div class="contact-item">
                <div class="contact-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                </div>
                <div>
                  <h4 class="contact-item-title font-serif">Media Sosial & Email</h4>
                  <p class="contact-item-text">
                    Instagram: <a href="${contactMeta.instagram_url || 'https://instagram.com/angkringan_widoro'}" target="_blank" style="font-weight: 700;">${contactMeta.instagram || '@angkringan_widoro'}</a><br>
                    TikTok: <a href="${contactMeta.tiktok_url || 'https://www.tiktok.com/@angkringanwidoro'}" target="_blank" style="font-weight: 700;">${contactMeta.tiktok || '@angkringanwidoro'}</a><br>
                    Email: <a href="mailto:${contactMeta.email || 'angkringanwidoro@gmail.com'}" style="font-weight: 700;">${contactMeta.email || 'angkringanwidoro@gmail.com'}</a>
                  </p>
                </div>
              </div>

              <div class="contact-item">
                <div class="contact-icon" style="background-color: #E8F5E9; color: #2E7D32;">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                </div>
                <div>
                  <h4 class="contact-item-title font-serif">WhatsApp Langsung</h4>
                  <p class="contact-item-text">
                    <a href="https://wa.me/${waNum}?text=Halo%20Angkringan%20Widoro,%20saya%20ingin%20bertanya" target="_blank" class="btn btn-whatsapp" style="margin-top: 6px; padding: 10px 20px;">
                      Kirim Pesan WhatsApp (${waDisplay})
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <!-- General Inquiry Form -->
            <div class="contact-info-card">
              <h3 class="font-serif" style="font-size: 1.5rem; color: var(--color-dark-walnut); margin-bottom: 20px;">Formulir Pertanyaan & Pesan</h3>
              
              <div id="general-form-alert" class="form-alert"></div>

              <form id="general-inquiry-form">
                <input type="hidden" name="inquiry_type" value="general">
                
                <div class="form-group">
                  <label class="form-label">Nama Anda <span class="req">*</span></label>
                  <input type="text" name="customer_name" class="form-control" placeholder="Nama lengkap Anda" required>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">WhatsApp <span class="req">*</span></label>
                    <input type="tel" name="whatsapp" class="form-control" placeholder="08xxxxxxxxxx" required>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Email (Opsional)</label>
                    <input type="email" name="email" class="form-control" placeholder="nama@email.com">
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Kategori Pertanyaan <span class="req">*</span></label>
                  <select name="event_type" class="form-control" required>
                    <option value="Informasi Umum">Informasi Umum Restoran</option>
                    <option value="Reservasi Meja Restoran">Reservasi Meja / Rombongan Santap</option>
                    <option value="Wedding Venue">Wedding & Event Venue</option>
                    <option value="Saran & Kritik">Saran & Kritik</option>
                    <option value="Kerjasama & Lainnya">Kerjasama & Lainnya</option>
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label">Pesan Anda <span class="req">*</span></label>
                  <textarea name="message" class="form-control" placeholder="Tuliskan pertanyaan atau kebutuhan Anda secara jelas..." required></textarea>
                </div>

                <button type="submit" class="btn btn-primary" style="width: 100%;">
                  Kirim Pesan Sekarang
                </button>
              </form>
            </div>
          </div>

          <!-- Maps Embed -->
          <div>
            <h3 class="font-serif" style="font-size: 1.6rem; color: var(--color-dark-walnut); margin-bottom: 16px; text-align: center;">Peta Lokasi Angkringan Widoro</h3>
            <div class="map-embed-wrap">
              <iframe 
                src="https://maps.google.com/maps?q=8J4M%2BXR%20Ketandan%2C%20Kabupaten%20Klaten%2C%20Jawa%20Tengah&t=&z=17&ie=UTF8&iwloc=&output=embed" 
                allowfullscreen="" 
                loading="lazy">
              </iframe>
            </div>
          </div>
        </div>
      </section>
    `;

    // Handle general form
    const form = container.querySelector('#general-inquiry-form');
    const alertBox = container.querySelector('#general-form-alert');

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const payload = Object.fromEntries(formData.entries());

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerText = 'Mengirim pesan...';

        try {
          await API.post('/inquiries', payload);
          alertBox.className = 'form-alert success';
          alertBox.innerHTML = `
            <strong>Pesan Berhasil Terkirim!</strong><br>
            Terima kasih <strong>${payload.customer_name}</strong>. Pesan Anda telah tersimpan dan akan segera ditanggapi oleh tim pengelola Angkringan Widoro via WhatsApp <strong>${payload.whatsapp}</strong>.
          `;
          form.reset();
        } catch(err) {
          alertBox.className = 'form-alert error';
          alertBox.innerText = `Gagal mengirim pesan: ${err.message}`;
        } finally {
          submitBtn.disabled = false;
          submitBtn.innerText = 'Kirim Pesan Sekarang';
        }
      });
    }
  },

  // ========================================================
  // LIGHTBOX MODAL HANDLER
  // ========================================================
  setupLightbox() {
    let modal = document.getElementById('lightbox-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'lightbox-modal';
      modal.className = 'lightbox-modal';
      modal.innerHTML = `
        <div class="lightbox-content">
          <button class="lightbox-close" onclick="PublicApp.closeLightbox()">&times;</button>
          <img id="lightbox-img" class="lightbox-img" src="" alt="Pratinjau Foto">
          <div id="lightbox-caption" class="lightbox-caption"></div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeLightbox();
        }
      });
    }
  },

  openLightbox(src, title, desc) {
    const modal = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-img');
    const caption = document.getElementById('lightbox-caption');

    if (modal && img && caption) {
      img.src = src;
      caption.innerHTML = `<strong>${title}</strong>${desc ? `<br><span style="font-size: 0.88rem; color: #ccc;">${desc}</span>` : ''}`;
      modal.classList.add('active');
    }
  },

  closeLightbox() {
    const modal = document.getElementById('lightbox-modal');
    if (modal) modal.classList.remove('active');
  }
};

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  PublicApp.init();
});
