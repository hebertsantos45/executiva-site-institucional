(function () {
  'use strict';

  // =====================
  // Current Year
  // =====================
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // =====================
  // Mobile Menu Toggle
  // =====================
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('.mobile-link') || (!menuToggle.contains(e.target) && !mobileMenu.contains(e.target))) {
        mobileMenu.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // =====================
  // Scroll Reveal
  // =====================
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = parseInt(entry.target.dataset.delay || '0', 10);
              setTimeout(() => {
                entry.target.classList.add('visible');
              }, delay);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );

      reveals.forEach((el) => {
        if (el.dataset.direction === 'left') el.classList.add('from-left');
        observer.observe(el);
      });
    }
  } else {
    document.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('visible');
    });
  }

  // =====================
  // Stat Counter Animation
  // =====================
  const statCounters = document.querySelectorAll('.stat-counter');
  if (statCounters.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statCounters.forEach((el) => counterObserver.observe(el));
  }

  function animateCounter(el) {
    const target = parseInt(el.dataset.to || '0', 10);
    const suffix = el.dataset.suffix || '';
    const label = el.dataset.label || '';
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.round(eased * target);

      el.innerHTML =
        '<p class="stat-number">' + current + suffix + '</p>' +
        '<p class="stat-label">' + label + '</p>';

      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  // =====================
  // Equipment Filtering
  // =====================
  const equipmentCards = document.querySelectorAll('.equipment-card[data-category]');
  const categoryFilters = document.querySelectorAll('.filter-category');
  const brandFilters = document.querySelectorAll('.filter-brand');
  const searchInput = document.getElementById('busca-equipamento');
  const resultsCount = document.getElementById('resultsCount');
  const noResults = document.getElementById('noResults');

  let activeCategory = 'todos';
  let activeBrand = 'todas';

  function updateBrandChips() {
    const available = new Set();
    equipmentCards.forEach((card) => {
      if (activeCategory === 'todos' || card.dataset.category === activeCategory) {
        available.add(card.dataset.brand);
      }
    });

    if (activeBrand !== 'todas' && !available.has(activeBrand)) {
      activeBrand = 'todas';
      brandFilters.forEach((b) => {
        b.className = b.dataset.brand === 'todas'
          ? 'filter-brand chip chip-active'
          : 'filter-brand chip chip-inactive';
      });
    }

    brandFilters.forEach((btn) => {
      if (btn.dataset.brand === 'todas') return;
      btn.style.display = available.has(btn.dataset.brand) ? '' : 'none';
    });
  }

  if (categoryFilters.length) {
    categoryFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.category;
        categoryFilters.forEach((b) => b.className = 'filter-category chip chip-inactive');
        btn.className = 'filter-category chip chip-active';
        updateBrandChips();
        filterEquipment();
      });
    });
  }

  if (brandFilters.length) {
    brandFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBrand = btn.dataset.brand;
        brandFilters.forEach((b) => b.className = 'filter-brand chip chip-inactive');
        btn.className = 'filter-brand chip chip-active';
        filterEquipment();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterEquipment);
  }

  function filterEquipment() {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    let visible = 0;

    equipmentCards.forEach((card) => {
      const matchCategory = activeCategory === 'todos' || card.dataset.category === activeCategory;
      const matchBrand = activeBrand === 'todas' || card.dataset.brand === activeBrand;
      const matchSearch =
        !query ||
        (card.dataset.name && card.dataset.name.includes(query)) ||
        card.textContent.toLowerCase().includes(query);

      const show = matchCategory && matchBrand && matchSearch;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (resultsCount) {
      resultsCount.textContent = visible + ' equipamento' + (visible !== 1 ? 's' : '') + ' encontrado' + (visible !== 1 ? 's' : '');
    }

    if (noResults) {
      noResults.classList.toggle('hidden', visible !== 0);
    }
  }

  // Initialize result count with the actual number of cards
  if (equipmentCards.length) filterEquipment();

  // =====================
  // Blog Category Filtering
  // =====================
  const blogCards = document.querySelectorAll('.blog-card[data-category]');
  const blogFilters = document.querySelectorAll('.blog-category-filter');

  if (blogFilters.length && blogCards.length) {
    blogFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.category;
        blogFilters.forEach((b) => { b.className = 'blog-category-filter chip chip-inactive'; });
        btn.className = 'blog-category-filter chip chip-active';

        blogCards.forEach((card) => {
          const show = cat === 'todas' || card.dataset.category === cat;
          card.style.display = show ? '' : 'none';
        });
      });
    });
  }

  // =====================
  // URL Category Params (equipamentos page)
  // =====================
  if (categoryFilters.length) {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('categoria');
    if (cat) {
      const match = document.querySelector('.filter-category[data-category="' + cat + '"]');
      if (match) match.click();
    }
  }

  // =====================
  // Orçamento por máquina → WhatsApp
  // =====================
  function linkOrcamento(card, extra) {
    const link = card.querySelector('.equipment-link');
    const nome = card.querySelector('.equipment-name').textContent.trim();
    const text = 'Olá! Vi no site e gostaria de um orçamento de locação: *' + nome + '*.' + (extra || '');
    link.href = 'https://api.whatsapp.com/send?phone=5571992270657&text=' + encodeURIComponent(text);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Pedir orçamento no WhatsApp →';
    link.setAttribute('aria-label', 'Pedir orçamento da ' + nome + ' no WhatsApp');
  }

  document.querySelectorAll('.equipment-card').forEach((card) => linkOrcamento(card));

  // =====================
  // Guia "Qual máquina serve para mim?"
  // =====================
  const guiaForm = document.getElementById('guiaForm');
  if (guiaForm) {
    // Cópia: os cards do resultado não podem entrar na próxima busca
    const candidatas = Array.from(document.querySelectorAll('.equipment-card[data-ppm]'));

    guiaForm.addEventListener('change', () => {
      const data = new FormData(guiaForm);
      const tipo = data.get('tipo');
      const cor = data.get('cor');
      const papel = data.get('papel');
      if (!tipo || !data.get('volume') || !cor || !papel) return;

      // O volume vira velocidade mínima; quem imprime A3 também atende A4, mas fica depois
      const buscar = (t) => candidatas
        .filter((c) =>
          c.dataset.category === t + '-' + cor &&
          Number(c.dataset.ppm) >= Number(data.get('volume')) &&
          (papel === 'a4' || c.dataset.papel === 'a3'))
        .sort((a, b) =>
          (papel === 'a4' ? b.dataset.papel.localeCompare(a.dataset.papel) : 0) ||
          a.dataset.ppm - b.dataset.ppm)
        .slice(0, 3);

      // Nem toda combinação tem impressora simples (nenhuma é A3): aí indica multifuncional
      let indicadas = buscar(tipo);
      const trocou = !indicadas.length;
      if (trocou) indicadas = buscar('multifuncionais');

      const respostas = Array.from(guiaForm.querySelectorAll('input:checked'))
        .map((i) => i.nextElementSibling.textContent);
      const extra = '\n\nTipo: ' + respostas[0] + '\nPáginas por mês: ' + respostas[1] + '\nCores: ' + respostas[2] + '\nPapel: ' + respostas[3];

      document.getElementById('guiaStatus').textContent =
        (trocou ? 'Não temos uma impressora simples com essas características, mas uma multifuncional atende. ' : '') +
        (indicadas.length === 1
          ? 'Esta é a máquina indicada para você:'
          : 'Estas são as ' + indicadas.length + ' máquinas indicadas para você:');
      document.getElementById('guiaResultado').replaceChildren(...indicadas.map((c) => {
        const card = c.cloneNode(true);
        card.style.display = '';
        card.classList.add('visible');
        linkOrcamento(card, extra);
        return card;
      }));
    });
  }

  // =====================
  // Orcamento Form → WhatsApp
  // =====================
  const orcamentoForm = document.getElementById('orcamentoForm');
  if (orcamentoForm) {
    orcamentoForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const data = new FormData(orcamentoForm);
      const nome = data.get('nome') || '';
      const empresa = data.get('empresa') || '';
      const email = data.get('email') || '';
      const telefone = data.get('telefone') || '';
      const cidade = data.get('cidade') || '';
      const interesse = data.get('interesse') || '';
      const volume = data.get('volume') || '';
      const mensagem = data.get('mensagem') || '';

      const text =
        'Olá! Gostaria de solicitar um orçamento.\n\n' +
        '*Nome:* ' + nome + '\n' +
        '*Empresa:* ' + empresa + '\n' +
        '*E-mail:* ' + email + '\n' +
        '*Telefone:* ' + telefone + '\n' +
        (cidade ? '*Cidade:* ' + cidade + '\n' : '') +
        '*Equipamento:* ' + interesse + '\n' +
        '*Volume:* ' + volume + '\n' +
        (mensagem ? '*Mensagem:* ' + mensagem : '');

      const url = 'https://api.whatsapp.com/send?phone=5571996363349&text=' + encodeURIComponent(text);
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // =====================
  // Smooth scroll for hash links
  // =====================
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // =====================
  // Sliders (Vantagens, Segmentos) - 3 por vez, auto-rotate
  // =====================
  function initSlider(opts) {
    const track = document.getElementById(opts.trackId);
    if (!track) return;

    const slideCount = track.children.length;
    const dotsWrap = document.getElementById(opts.dotsId);
    const prevBtn = opts.prevSel ? document.querySelector(opts.prevSel) : null;
    const nextBtn = opts.nextSel ? document.querySelector(opts.nextSel) : null;

    let index = 0;
    let interval = null;
    let visible = opts.visibleByBreakpoint();

    function maxIndex() {
      return slideCount - opts.visibleByBreakpoint();
    }

    function render() {
      const visible = opts.visibleByBreakpoint();
      const percent = (100 / visible) * index;
      track.style.transform = 'translateX(-' + percent + '%)';
      if (dotsWrap) {
        for (let i = 0; i < dotsWrap.children.length; i++) {
          dotsWrap.children[i].classList.toggle('advantage-dot--active', i === index);
        }
      }
    }

    function buildDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = '';
      for (let i = 0; i <= maxIndex(); i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'advantage-dot';
        dot.setAttribute('aria-label', 'Ir para o slide ' + (i + 1));
        if (i === index) dot.classList.add('advantage-dot--active');
        dot.addEventListener('click', () => {
          index = i;
          render();
          restart();
        });
        dotsWrap.appendChild(dot);
      }
    }

    function next() {
      index = index >= maxIndex() ? 0 : index + 1;
      render();
    }

    function prev() {
      index = index <= 0 ? maxIndex() : index - 1;
      render();
    }

    function restart() {
      clearInterval(interval);
      interval = setInterval(next, opts.delay || 4500);
    }

    if (nextBtn) nextBtn.addEventListener('click', () => { next(); restart(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prev(); restart(); });

    const viewport = track.parentElement;
    if (viewport) {
      viewport.addEventListener('mouseenter', () => clearInterval(interval));
      viewport.addEventListener('mouseleave', restart);
    }

    window.addEventListener('resize', () => {
      const newVisible = opts.visibleByBreakpoint();
      if (newVisible !== visible) {
        visible = newVisible;
        index = Math.min(index, maxIndex());
        buildDots();
      }
      render();
    });

    buildDots();
    render();
    restart();
  }

  const visibleByBreakpoint = function () {
    if (window.matchMedia('(min-width: 1024px)').matches) return 3;
    if (window.matchMedia('(min-width: 640px)').matches) return 2;
    return 1;
  };

  initSlider({
    trackId: 'segmentTrack',
    dotsId: 'segmentDots',
    prevSel: '.segment-prev',
    nextSel: '.segment-next',
    delay: 5000,
    visibleByBreakpoint: visibleByBreakpoint
  });

  // =====================
  // Transicao de imagens (Suporte especializado)
  // =====================
  function initFadeSlider(opts) {
    const root = document.getElementById(opts.rootId);
    if (!root) return;

    const slides = Array.from(root.querySelectorAll('.media-slide'));
    if (slides.length < 2) return;

    const dotsWrap = document.getElementById(opts.dotsId);
    let index = 0;
    let interval = null;

    const dots = slides.map(function (_, i) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'media-dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Imagem ' + (i + 1) + ' de ' + slides.length);
      dot.addEventListener('click', function () {
        go(i);
        restart();
      });
      if (dotsWrap) dotsWrap.appendChild(dot);
      return dot;
    });

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (slide, k) {
        slide.classList.toggle('is-active', k === index);
      });
      dots.forEach(function (dot, k) {
        dot.classList.toggle('is-active', k === index);
      });
    }

    function restart() {
      clearInterval(interval);
      if (prefersReducedMotion) return;
      interval = setInterval(function () { go(index + 1); }, opts.delay || 5000);
    }

    root.addEventListener('mouseenter', function () { clearInterval(interval); });
    root.addEventListener('mouseleave', restart);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            restart();
          } else {
            clearInterval(interval);
          }
        });
      }, { threshold: 0.35 });
      observer.observe(root);
    } else {
      restart();
    }

    go(0);
  }

  initFadeSlider({ rootId: 'supportSlider', dotsId: 'supportDots', delay: 5500 });
})();

// Ampliação das imagens do catálogo
(function () {
  const zoomable = document.querySelectorAll('.equipment-card .equipment-img img');
  if (!zoomable.length) return;

  let overlay = null;
  let bigImage = null;
  let caption = null;
  let closeButton = null;
  let lastFocused = null;

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Imagem ampliada do equipamento');
    overlay.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Fechar imagem ampliada">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg>' +
      '</button>' +
      '<figure class="lightbox-figure">' +
      '<img class="lightbox-img" alt="">' +
      '<figcaption class="lightbox-caption"></figcaption>' +
      '</figure>';
    document.body.appendChild(overlay);

    bigImage = overlay.querySelector('.lightbox-img');
    caption = overlay.querySelector('.lightbox-caption');
    closeButton = overlay.querySelector('.lightbox-close');

    closeButton.addEventListener('click', close);

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
    });

    document.addEventListener('keydown', function (event) {
      if (overlay.hidden) return;
      if (event.key === 'Escape' || event.key === 'Esc') {
        close();
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        closeButton.focus();
      }
    });
  }

  function open(trigger) {
    if (!overlay) build();

    lastFocused = trigger;
    const card = trigger.closest('.equipment-card');
    const nameEl = card ? card.querySelector('.equipment-name') : null;
    const name = nameEl ? nameEl.textContent.trim() : trigger.alt;

    bigImage.src = trigger.currentSrc || trigger.src;
    bigImage.alt = trigger.alt || name;
    caption.textContent = name;

    overlay.hidden = false;
    document.body.classList.add('lightbox-open');
    closeButton.focus();
  }

  function close() {
    if (!overlay || overlay.hidden) return;

    overlay.hidden = true;
    document.body.classList.remove('lightbox-open');
    bigImage.removeAttribute('src');

    if (lastFocused && document.body.contains(lastFocused)) {
      lastFocused.focus();
    }
  }

  zoomable.forEach(function (img) {
    img.setAttribute('role', 'button');
    img.setAttribute('tabindex', '0');
    img.setAttribute(
      'aria-label',
      'Ampliar imagem: ' + (img.alt || 'equipamento')
    );

    img.addEventListener('click', function () {
      open(img);
    });

    img.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        open(img);
      }
    });
  });
})();
