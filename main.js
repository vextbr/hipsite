/* Hip Luxo — protótipo visual independente, sem dependências ou serviços de dados.
 * Substitua as URLs abaixo pelas fotografias da marca quando estiverem disponíveis.
 * Fotografias ilustrativas: Unsplash (Andie Gómez-Acebo, Tahlia Doyle e outros)
 * e Time Centre Jewellers. Os nomes de peças são demonstrativos.
 */
(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  let category = 'Todas';
  let query = '';

  function handleImage(image) {
    image.addEventListener('error', () => {
      image.classList.add('media-failed');
      // O texto alternativo continua disponível se a hospedagem remota falhar.
    }, { once: true });
  }
  document.querySelectorAll('img').forEach(handleImage);
  document.querySelectorAll('[data-image]').forEach(image => { image.src = MEDIA[image.dataset.image]; });

  function renderProducts() {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    const selection = PRODUCTS.filter(piece =>
      (category === 'Todas' || piece.category === category) &&
      terms.every(term => normalize(`${piece.name} ${piece.category}`).includes(term))
    );
    const fragment = document.createDocumentFragment();
    selection.forEach(piece => {
      const article = document.createElement('article');
      article.className = 'product';
      const link = document.createElement('a');
      link.href = "pedido.html?modelo=" + encodeURIComponent(piece.name);
      link.target = '_self';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `Preparar ficha para ${piece.name}`);
      const cover = document.createElement('div');
      cover.className = 'product-photo';
      const image = document.createElement('img');
      image.alt = piece.alt;
      image.loading = 'lazy';
      image.width = 600;
      image.height = 750;
      handleImage(image);
      image.src = piece.image;
      if (piece.position) image.style.objectPosition = piece.position;
      const number = document.createElement('span');
      number.className = 'number';
      number.textContent = String(PRODUCTS.indexOf(piece) + 1).padStart(2, '0');
      const arrow = document.createElement('span');
      arrow.className = 'product-action';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';
      cover.append(image, number, arrow);
      const info = document.createElement('div');
      info.className = 'product-info';
      const title = document.createElement('div');
      const heading = document.createElement('h3');
      heading.textContent = piece.name;
      const label = document.createElement('small');
      label.textContent = piece.category;
      title.append(heading, label);
      const price = document.createElement('span');
      price.textContent = 'Preparar ficha';
      info.append(title, price);
      link.append(cover, info);
      article.append(link);
      fragment.append(article);
    });
    $('#products').replaceChildren(fragment);
    $('#empty-state').hidden = selection.length > 0;
    $('#result-count').textContent = `${String(selection.length).padStart(2, '0')} ${selection.length === 1 ? 'peça' : 'peças'}`;
    $('#active-search').hidden = !query;
    $('#search-description').textContent = query ? `Resultados para “${query}”` : '';
    document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  }
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    renderProducts();
  }));
  document.querySelectorAll('[data-category]').forEach(link => link.addEventListener('click', () => {
    category = link.dataset.category;
    query = '';
    $('#search-input').value = '';
    renderProducts();
  }));
  $('#clear-search').addEventListener('click', () => { query = ''; $('#search-input').value = ''; renderProducts(); });
  $('#reset-catalog').addEventListener('click', () => { category = 'Todas'; query = ''; $('#search-input').value = ''; renderProducts(); $('.filter').focus(); });
  renderProducts();

  const menu = $('#mobile-menu');
  const search = $('#search-dialog');
  const menuToggle = $('.menu-toggle');
  function openDialog(dialog) {
    dialog.showModal();
    document.body.classList.add('locked');
    if (dialog === menu) menuToggle.setAttribute('aria-expanded', 'true');
    if (dialog === search) $('#search-input').focus();
  }
  [menu, search].forEach(dialog => {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      document.body.classList.remove('locked');
      if (dialog === menu) menuToggle.setAttribute('aria-expanded', 'false');
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });
  menuToggle.addEventListener('click', () => openDialog(menu));
  document.querySelectorAll('[data-search-open]').forEach(button => button.addEventListener('click', () => openDialog(search)));
  menu.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    menu.close();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.setAttribute('tabindex', '-1');
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  }));
  window.matchMedia('(min-width: 801px)').addEventListener('change', event => { if (event.matches && menu.open) menu.close(); });
  $('#search-form').addEventListener('submit', event => {
    event.preventDefault();
    query = $('#search-input').value.trim();
    category = 'Todas';
    renderProducts();
    search.close();
    const catalog = $('#joias');
    catalog.setAttribute('tabindex', '-1');
    catalog.focus({ preventScroll: true });
    catalog.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });

  const updateHeader = () => $('#header').classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
  $('#year').textContent = new Date().getFullYear();
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !motionPreference.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-pending');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(element => {
      element.classList.add('is-pending');
      observer.observe(element);
    });
    motionPreference.addEventListener('change', event => {
      if (event.matches) {
        observer.disconnect();
        document.querySelectorAll('.is-pending').forEach(element => element.classList.remove('is-pending'));
      }
    });
  }
})();
