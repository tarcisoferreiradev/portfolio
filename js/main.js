/**
 * Bootstrap principal do portfólio.
 * Estrutura modular: tema claro/escuro com transição suave, utilitários, dados,
 * componentes puros, filtros, roteamento de views e controles de UI.
 */

// ==================================================
// 1. TEMA (CLARO PADRÃO / DARK COM TRANSIÇÃO SUAVE)
// ==================================================

const THEME_STORAGE_KEY = 'portfolio-theme';
const THEME_EXPLICIT_KEY = 'portfolio-theme-explicit';

function applyTheme(theme, save = false) {
    const validTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', validTheme);
    if (save) {
        localStorage.setItem(THEME_STORAGE_KEY, validTheme);
        localStorage.setItem(THEME_EXPLICIT_KEY, 'true');
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
        metaTheme.setAttribute('content', validTheme === 'dark' ? '#050505' : '#fafafa');
    }

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
        toggleBtn.setAttribute(
            'aria-label',
            validTheme === 'dark' ? 'Alternar para modo claro' : 'Alternar para modo escuro'
        );
    }
}

function transitionTheme(nextTheme, originEvent) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canUseViewTransition = typeof document.startViewTransition === 'function' && !prefersReducedMotion;

    if (!canUseViewTransition) {
        applyTheme(nextTheme, true);
        return;
    }

    const rect = originEvent?.currentTarget?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 0;
    const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
        applyTheme(nextTheme, true);
    });

    transition.ready.then(() => {
        document.documentElement.animate(
            {
                clipPath: [
                    `circle(0px at ${x}px ${y}px)`,
                    `circle(${endRadius}px at ${x}px ${y}px)`
                ]
            },
            {
                duration: 650,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)'
            }
        );
    });
}

function initThemeToggle() {
    const isExplicit = localStorage.getItem(THEME_EXPLICIT_KEY) === 'true';
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = isExplicit && (savedTheme === 'dark' || savedTheme === 'light')
        ? savedTheme
        : (prefersDark ? 'dark' : 'light');
    applyTheme(theme, false);

    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', (event) => {
        const current = document.documentElement.getAttribute('data-theme');
        transitionTheme(current === 'dark' ? 'light' : 'dark', event);
    });
}

// ==================================================
// 2. UTILITÁRIOS
// ==================================================

function normalizeText(value = '') {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function slugify(title) {
    return normalizeText(title)
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

function isMobileProject(item) {
    return item.type === 'mobile' || item.category === 'mobile';
}

// ==================================================
// 3. DADOS (CATEGORIAS E PROJETOS)
// ==================================================

const categoryConfig = [
    { id: 'health', title: 'Saúde e Bem-Estar', badgeClass: 'badge-health', glowClass: 'card-glow-health' },
    { id: 'multiplatform', title: 'Multiplataforma', badgeClass: 'badge-multiplatform', glowClass: 'card-glow-health' },
    { id: 'webgraphics', title: 'Web Graphics', badgeClass: 'badge-webgraphics', glowClass: 'card-glow-webgraphics' },
    { id: 'ecommerce', title: 'E-commerce', badgeClass: 'badge-ecommerce', glowClass: 'card-glow-ecommerce' },
    { id: 'landingpage', title: 'Landing Pages', badgeClass: 'badge-landingpage', glowClass: 'card-glow-systems' },
    { id: 'special', title: 'Projetos Especiais', badgeClass: 'badge-special', glowClass: 'card-glow-special' },
    { id: 'systems', title: 'Sistemas Web', badgeClass: 'badge-systems', glowClass: 'card-glow-systems' },
    { id: 'infra', title: 'Infraestrutura', badgeClass: 'badge-infra', glowClass: 'card-glow-infra' },
    { id: 'mobile', title: 'Mobile Development', badgeClass: 'badge-mobile', glowClass: 'card-glow-mobile' },
    { id: 'games', title: 'Game Center', badgeClass: 'badge-games', glowClass: 'card-glow-games' }
];

function renderLanguageBadges(item, basePath = '') {
    const langs = item.languages || (
        item.category === 'health' && item.title.includes('Alimentando') && !item.type
            ? ['javascript']
            : (item.type === 'mobile' || item.category === 'mobile'
                ? ['composemultiplatform']
                : ['html5', 'css3', 'javascript'])
    );

    const iconMap = {
        'html5': { file: 'html5.png', name: 'HTML5', extraClass: '' },
        'css3': { file: 'css3.png', name: 'CSS3', extraClass: 'scale-125' },
        'javascript': { file: 'javascript.png', name: 'JavaScript', extraClass: '' },
        'js': { file: 'javascript.png', name: 'JavaScript', extraClass: '' },
        'kotlin': { file: 'kotlin.png', name: 'Kotlin', extraClass: 'scale-110' },
        'composemultiplatform': { file: 'composemultiplatform.png', name: 'Compose Multiplatform', extraClass: '' },
        'compose': { file: 'composemultiplatform.png', name: 'Compose Multiplatform', extraClass: '' },
        'typescript': { file: 'typescript.png', name: 'TypeScript', extraClass: '' },
        'ts': { file: 'typescript.png', name: 'TypeScript', extraClass: '' },
        'gsap': { file: 'gsap.png', name: 'GSAP', extraClass: '' },
        'nextjs': { lightFile: 'nextjsmodoclaro.png', darkFile: 'nextjsmododark.png', name: 'Next.js', extraClass: '' },
        'next': { lightFile: 'nextjsmodoclaro.png', darkFile: 'nextjsmododark.png', name: 'Next.js', extraClass: '' },
        'threejs': { lightFile: 'threejsmodoclaro.png', darkFile: 'threejsmododark.png', name: 'Three.js', extraClass: '' },
        'three': { lightFile: 'threejsmodoclaro.png', darkFile: 'threejsmododark.png', name: 'Three.js', extraClass: '' }
    };

    const iconsHTML = langs.map(lang => {
        const info = iconMap[lang.toLowerCase()];
        if (info) {
            if (info.lightFile && info.darkFile) {
                return `
                    <div class="relative group/lang flex items-center justify-center cursor-pointer">
                        <img src="${basePath}img/languages/${info.lightFile}" alt="${info.name}" class="w-5 h-5 style="width: 20px; height: 20px;" sm:w-6 sm:h-6 object-contain ${info.extraClass} icon-light-version transition-all duration-300 ease-out group-hover/lang:scale-130 group-hover/lang:-translate-y-1" loading="lazy" decoding="async">
                        <img src="${basePath}img/languages/${info.darkFile}" alt="${info.name}" class="w-5 h-5 style="width: 20px; height: 20px;" sm:w-6 sm:h-6 object-contain ${info.extraClass} icon-dark-version transition-all duration-300 ease-out group-hover/lang:scale-130 group-hover/lang:-translate-y-1" loading="lazy" decoding="async">
                        <span class="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 pointer-events-none group-hover/lang:opacity-100 group-hover/lang:pointer-events-auto transition-all duration-300 transform translate-y-1 group-hover/lang:translate-y-0 text-[10px] font-bold text-white px-2 py-0.5 rounded-md bg-neutral-900/95 dark:bg-black/95 border border-[#5D8C4A]/60 shadow-xl whitespace-nowrap z-30">
                            ${info.name}
                        </span>
                    </div>
                `;
            } else if (info.file) {
                return `
                    <div class="relative group/lang flex items-center justify-center cursor-pointer">
                        <img src="${basePath}img/languages/${info.file}" alt="${info.name}" class="w-5 h-5 style="width: 20px; height: 20px;" sm:w-6 sm:h-6 object-contain ${info.extraClass} transition-all duration-300 ease-out group-hover/lang:scale-130 group-hover/lang:-translate-y-1" loading="lazy" decoding="async">
                        <span class="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 pointer-events-none group-hover/lang:opacity-100 group-hover/lang:pointer-events-auto transition-all duration-300 transform translate-y-1 group-hover/lang:translate-y-0 text-[10px] font-bold text-white px-2 py-0.5 rounded-md bg-neutral-900/95 dark:bg-black/95 border border-[#5D8C4A]/60 shadow-xl whitespace-nowrap z-30">
                            ${info.name}
                        </span>
                    </div>
                `;
            }
        }
        return `<span class="text-xs font-bold uppercase">${lang}</span>`;
    }).join('');

    return `<div class="flex items-center gap-1.5 sm:gap-2.5 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-neutral-900/5 dark:bg-white/5 border border-neutral-300 dark:border-subtle group-hover:border-[#5D8C4A]/60 transition-colors" title="Linguagens do projeto">${iconsHTML}</div>`;
}

const allProjects = [
    {
        title: 'Alimentando Fases',
        category: 'multiplatform',
        badge: 'Multiplataforma',
        languages: ['javascript'],
        featured: true,
        description:
            'Ecossistema completo de saúde e nutrição: plataforma web com rede social integrada e aplicativo móvel para acompanhamento contínuo.',
        image: 'img/alimentandofasescapa.png',
        link: 'https://alimentandofases.com/'
    },
    {
        title: "AURUM '25",
        category: 'webgraphics',
        badge: 'Web Graphics',
        languages: ['gsap', 'threejs', 'javascript'],
        featured: true,
        description:
            'Experiência imersiva em WebGL com estética Dark Luxury. Shaders customizados, física dinâmica e pós-processamento de alta fidelidade.',
        image: 'img/aurumcapa.png',
        link: 'https://aurum-dun.vercel.app/'
    },
    {
        title: 'Senses Landing Page',
        category: 'landingpage',
        badge: 'Landing Page',
        languages: ['typescript', 'nextjs'],
        featured: true,
        description:
            'Landing page para o Senses, uma plataforma inovadora que conecta pais, crianças e profissionais, criando uma comunidade de apoio e desenvolvimento.',
        image: 'img/senseslp.png',
        link: 'https://lp-senses-horizon-v1.vercel.app/'
    },
    {
        title: 'Sistema de Hospedagem',
        category: 'systems',
        badge: 'Sistemas Web',
        featured: false,
        description: 'Modelo de classes em C# para um sistema de hotel, com lógica para cálculo de diárias.',
        image: 'https://placehold.co/600x400/000/fff?text=Hospedagem+.NET',
        link: 'https://github.com/tarxdev/sistema-hospedagem-csharp.git'
    },
    {
        title: 'Sistema de Estacionamento',
        category: 'systems',
        badge: 'Sistemas Web',
        featured: false,
        description: 'Sistema de console em C# para gerenciar a entrada, saída e cobrança de veículos.',
        image: 'https://placehold.co/600x400/000/fff?text=C%23+Console',
        link: 'https://github.com/tarxdev/sistema-estacionamento-csharp.git'
    },
    {
        title: 'Site com Docker e Apache',
        category: 'infra',
        badge: 'Infraestrutura',
        featured: true,
        description: 'Uso de Docker Compose para servir um site estático com um container do servidor Apache.',
        image: 'https://placehold.co/600x400/000/fff?text=Docker+Compose',
        link: 'https://github.com/tarxdev/desafio-docker-compose-apache.git'
    },
    {
        title: 'Veloce',
        category: 'health',
        type: 'mobile',
        badge: 'Saúde e Bem-Estar',
        featured: false,
        description: 'Aplicativo de caminhada e corrida para acompanhar suas atividades físicas.',
        image: 'img/veloce.jpeg',
        link: '#'
    },
    {
        title: 'Alimentando Fases App',
        category: 'health',
        type: 'mobile',
        badge: 'Saúde e Bem-Estar',
        languages: ['composemultiplatform'],
        featured: false,
        description: 'Aplicativo móvel do ecossistema Alimentando Fases para acompanhamento contínuo e comunidade.',
        image: 'img/alimentandofasesapp.jpeg',
        link: '#'
    },

    {
        title: 'Senses App',
        category: 'mobile',
        type: 'mobile',
        badge: 'Aplicativo',
        featured: false,
        description: 'Aplicativo do Senses, uma plataforma de apoio e desenvolvimento para pais, crianças e profissionais.',
        image: 'img/sensesapp.jpeg',
        link: '#'
    },
    {
        title: 'Retro Arcade Game',
        category: 'games',
        badge: 'Game Center',
        featured: false,
        description: 'Jogo 2D clássico desenvolvido com HTML5 Canvas e JS puro.',
        image: 'https://placehold.co/600x400/1e293b/4079ff?text=Game',
        link: '#'
    },
    {
        title: 'Cartão de Natal Interativo',
        category: 'special',
        subCategory: 'natal',
        badge: 'Projetos Especiais',
        featured: false,
        description: 'Animação festiva com partículas de neve e mensagem personalizada.',
        image: 'https://placehold.co/600x400/1e293b/4079ff?text=Natal',
        link: '#'
    },
    {
        title: 'Convite de Aniversário Digital',
        category: 'special',
        subCategory: 'aniversario',
        badge: 'Projetos Especiais',
        featured: false,
        description: 'Sistema de RSVP digital com contagem regressiva.',
        image: 'https://placehold.co/600x400/1e293b/4079ff?text=Aniversario',
        link: '#'
    }
];

// ==================================================
// 4. FADE-IN INICIAL & PRELOADER (LOGO MORPH / ANCHOR)
// ==================================================

function revealBody() {
    if (typeof window.gsap !== 'undefined') {
        window.gsap.to(document.body, { duration: 0.5, opacity: 1, ease: 'power2.out' });
        return;
    }
    document.body.style.opacity = '1';
}

function initPreloader() {
    const preloader = document.getElementById('preloader');
    const preloaderTitle = document.getElementById('preloader-title');
    const preloaderUnderline = document.getElementById('preloader-underline');
    const navBrand = document.getElementById('nav-brand');

    if (!preloader) return;

    const alreadyShown = sessionStorage.getItem('preloaderShown') === 'true';
    const hasGsap = typeof window.gsap !== 'undefined';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (alreadyShown || !hasGsap || prefersReducedMotion || !preloaderTitle || !preloaderUnderline || !navBrand) {
        preloader.style.display = 'none';
        return;
    }

    sessionStorage.setItem('preloaderShown', 'true');
    preloaderTitle.style.visibility = 'visible';
    navBrand.style.visibility = 'hidden';

    const originalText = preloaderTitle.textContent || '';
    preloaderTitle.textContent = '';

    originalText.split('').forEach((character) => {
        const span = document.createElement('span');
        span.innerHTML = character === ' ' ? '&nbsp;' : character;
        preloaderTitle.appendChild(span);
    });

    const timeline = window.gsap.timeline();

    timeline.fromTo(
        '.preloader-title span',
        { autoAlpha: 0, y: 24 },
        {
            duration: 0.65,
            autoAlpha: 1,
            y: 0,
            stagger: 0.028,
            ease: 'power3.out',
            delay: 0.1
        }
    );

    timeline.to(
        preloaderUnderline,
        { duration: 0.45, scaleX: 1, ease: 'power3.out' },
        '-=0.35'
    );

    timeline.to(
        preloaderUnderline,
        { duration: 0.25, scaleX: 0, transformOrigin: 'right', ease: 'power2.in' },
        '+=0.1'
    );

    timeline.add(() => {
        const sourceRect = preloaderTitle.getBoundingClientRect();
        const targetRect = navBrand.getBoundingClientRect();

        const deltaX = targetRect.left - sourceRect.left;
        const deltaY = targetRect.top - sourceRect.top;
        const scale = targetRect.width / sourceRect.width;

        preloader.classList.add('is-fading');

        window.gsap.to(preloaderTitle, {
            x: deltaX,
            y: deltaY,
            scale: scale,
            duration: 0.85,
            ease: 'power4.inOut',
            onComplete: () => {
                navBrand.style.visibility = 'visible';
                preloader.style.display = 'none';
            }
        });
    });
}

// ==================================================
// 5. SCROLL REVEAL
// ==================================================

function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (elements.length === 0) return;

    if (!('IntersectionObserver' in window)) {
        elements.forEach((el) => el.classList.add('visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        },
        { threshold: 0.15 }
    );

    elements.forEach((element) => observer.observe(element));
}

// ==================================================
// 6. COMPONENTE DE CARD
// ==================================================

function createItemCardHTML(item, showBadge = false) {
    const title = (typeof getProjectTranslation === 'function' ? getProjectTranslation(item.title, 'title') : null) || item.title;
    const desc = (typeof getProjectTranslation === 'function' ? getProjectTranslation(item.title, 'desc') : null) || item.description;
    const subtext = item.institution || desc || 'Clique para ver mais';
    const isMobile = isMobileProject(item);
    const appId = slugify(item.title);
    const imageUrl = item.image?.trim();

    const imageHTML = imageUrl
        ? `<img src="${imageUrl}" alt="${isMobile ? 'Tela do aplicativo' : 'Imagem de'} ${item.title}" loading="lazy" decoding="async">`
        : isMobile
            ? `
                <div class="app-screenshot-placeholder">
                    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                        <rect x="6" y="2" width="12" height="20" rx="3" />
                        <path d="M10 5h4M11 18h2" />
                    </svg>
                    <span>${item.title}</span>
                    <small>Prévia em breve</small>
                </div>
            `
            : `<img src="https://placehold.co/600x400/141417/737373?text=${encodeURIComponent(item.title)}" alt="Imagem de ${item.title}" loading="lazy" decoding="async">`;

    const catConfig = categoryConfig.find((category) => category.id === item.category);
    let glowClass = catConfig?.glowClass || 'card-glow-default';

    if (!catConfig && item.institution) {
        glowClass = 'card-glow-health';
    }

    const badgeHTML =
        !isMobile && showBadge && catConfig
            ? renderLanguageBadges(item, '')
            : '';

    const actionHTML = isMobile
        ? `
            <a href="aplicativo.html?app=${encodeURIComponent(appId)}" class="app-details-btn" aria-label="Ver detalhes do aplicativo ${item.title}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="6" y="2" width="12" height="20" rx="3" />
                    <path d="M10 5h4M11 18h2" />
                </svg>
                <span>Ver Aplicativo</span>
                <svg class="app-details-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
            </a>
        `
        : `
            <a href="${item.link || '#'}" target="_blank" rel="noopener noreferrer" class="card-btn" aria-label="Acessar ${item.title}">
                ${item.institution ? 'Ver Certificado' : 'Ver site'}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
                </svg>
            </a>
        `;

    return `
        <article class="${glowClass} group${isMobile ? ' app-card' : ''}" role="article">
            <div class="card-image-container">${imageHTML}</div>
            <div class="card-content">
                <div>
                    <h2>${title}</h2>
                    <p>${subtext}</p>
                </div>
                <div class="card-footer">
                    ${actionHTML}
                    ${badgeHTML}
                </div>
            </div>
        </article>
    `;
}

// ==================================================
// 7. DESTAQUES
// ==================================================

function renderFeaturedProjects() {
    const container = document.getElementById('gallery-container-featured');
    if (!container) return;

    const featured = allProjects.filter((project) => project.featured).slice(0, 3);
    if (featured.length < 3) {
        const fallback = allProjects
            .filter((project) => !project.featured && !isMobileProject(project))
            .slice(0, 3 - featured.length);
        featured.push(...fallback);
    }

    container.innerHTML = featured.map((item) => createItemCardHTML(item, true)).join('');
}

function renderFeaturedApps() {
    const container = document.getElementById('gallery-container-apps-featured');
    if (!container) return;

    const apps = allProjects.filter(isMobileProject).slice(0, 3);
    container.innerHTML = apps.map((item) => createItemCardHTML(item, true)).join('');
}

// ==================================================
// 8. GALERIA COMPLETA, FILTROS E BUSCA
// ==================================================

function renderFullPortfolio() {
    const mainContainer = document.getElementById('full-portfolio-container');
    if (!mainContainer) return;

    mainContainer.innerHTML = `
        <div class="portfolio-type-filters" role="group" aria-label="Filtrar por tipo de projeto">
            <button type="button" class="portfolio-type-btn active" data-portfolio-type="site" aria-pressed="true">Sites</button>
            <button type="button" class="portfolio-type-btn" data-portfolio-type="app" aria-pressed="false">Aplicativos</button>
        </div>
        <p id="portfolio-empty-message" class="portfolio-empty-message hidden" role="status">
            Nenhum projeto encontrado para esse filtro.
        </p>
    `;

    categoryConfig.forEach((category) => {
        const projects = allProjects.filter((project) => project.category === category.id);
        if (projects.length === 0) return;

        const section = document.createElement('div');
        section.className = 'category-section';
        section.id = `section-${category.id}`;

        const title = document.createElement('h3');
        title.className = 'category-section-title';
        title.textContent = category.title;
        section.appendChild(title);

        const grid = document.createElement('div');
        grid.className = 'card-grid';
        grid.innerHTML = projects.map((project) => createItemCardHTML(project, true)).join('');

        grid.querySelectorAll('article').forEach((card, index) => {
            const project = projects[index];
            card.dataset.portfolioType = isMobileProject(project) ? 'app' : 'site';
            card.dataset.searchText = [project.title, project.description, project.badge, category.title]
                .filter(Boolean)
                .join(' ');
        });

        section.appendChild(grid);

        if (category.id === 'special') {
            const buttonContainer = document.createElement('div');
            buttonContainer.className = 'mt-8 text-center';
            buttonContainer.innerHTML = `
                <button id="view-special-projects-btn" class="gradient-btn font-bold px-6 py-2.5 text-sm">
                    Acessar Projetos Especiais (Filtros)
                </button>
            `;
            section.appendChild(buttonContainer);
        }

        mainContainer.appendChild(section);
    });

    const specialButton = document.getElementById('view-special-projects-btn');
    if (specialButton) {
        specialButton.addEventListener('click', openSpecialProjectsView);
    }

    const filterButtons = mainContainer.querySelectorAll('.portfolio-type-btn');
    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            filterButtons.forEach((filter) => {
                const isSelected = filter === button;
                filter.classList.toggle('active', isSelected);
                filter.setAttribute('aria-pressed', String(isSelected));
            });
            applyPortfolioFilters();
        });
    });

    applyPortfolioFilters();
}

function setupSearchFunctionality() {
    const searchInput = document.getElementById('project-search-input');
    if (!searchInput || searchInput.dataset.searchReady === 'true') return;

    searchInput.dataset.searchReady = 'true';
    searchInput.addEventListener('input', applyPortfolioFilters);
}

function applyPortfolioFilters() {
    const container = document.getElementById('full-portfolio-container');
    if (!container) return;

    const searchInput = document.getElementById('project-search-input');
    const searchTerm = normalizeText(searchInput?.value || '');
    const activeButton = container.querySelector('.portfolio-type-btn[aria-pressed="true"]');
    const selectedType = activeButton?.dataset.portfolioType || 'site';

    let totalVisible = 0;

    container.querySelectorAll('.category-section').forEach((section) => {
        let sectionVisible = 0;
        const grid = section.querySelector('.card-grid');

        section.querySelectorAll('article').forEach((card) => {
            const matchesType = card.dataset.portfolioType === selectedType;
            const matchesSearch = normalizeText(card.dataset.searchText || '').includes(searchTerm);
            const isVisible = matchesType && matchesSearch;

            card.classList.toggle('hidden', !isVisible);

            if (isVisible) {
                sectionVisible++;
                totalVisible++;
            }
        });

        section.classList.toggle('hidden', sectionVisible === 0);
        if (grid) grid.classList.toggle('apps-grid', selectedType === 'app');
    });

    const emptyMessage = document.getElementById('portfolio-empty-message');
    if (emptyMessage) emptyMessage.classList.toggle('hidden', totalVisible > 0);

    const categoryMenu = document.getElementById('nav-menu-list');
    if (categoryMenu) {
        categoryMenu.querySelectorAll('.nav-menu-item').forEach((button) => {
            const section = document.getElementById(button.dataset.target);
            button.classList.toggle('hidden', !(section && !section.classList.contains('hidden')));
        });
    }
}

function setupCategoryNavigation() {
    const menuList = document.getElementById('nav-menu-list');
    const menuContainer = document.getElementById('category-navigation-menu');
    const toggleButton = document.getElementById('filter-toggle-btn');

    if (!menuList || !menuContainer || !toggleButton) return;

    menuList.innerHTML = categoryConfig
        .map((category) => `<button type="button" class="nav-menu-item" data-target="section-${category.id}">${category.title}</button>`)
        .join('');

    if (toggleButton.dataset.menuReady !== 'true') {
        toggleButton.dataset.menuReady = 'true';

        toggleButton.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = menuContainer.classList.toggle('active');
            toggleButton.setAttribute('aria-expanded', String(isOpen));
        });

        document.addEventListener('click', (event) => {
            if (!menuContainer.contains(event.target) && !toggleButton.contains(event.target)) {
                menuContainer.classList.remove('active');
                toggleButton.setAttribute('aria-expanded', 'false');
            }
        });
    }

    menuList.querySelectorAll('.nav-menu-item').forEach((button) => {
        button.addEventListener('click', () => {
            const target = document.getElementById(button.getAttribute('data-target'));
            if (target && !target.classList.contains('hidden')) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
            menuContainer.classList.remove('active');
            toggleButton.setAttribute('aria-expanded', 'false');
        });
    });

    applyPortfolioFilters();
}

// ==================================================
// 9. PROJETOS ESPECIAIS
// ==================================================

function renderSpecialProjects(subFilter = 'all') {
    const container = document.getElementById('gallery-container-special');
    if (!container) return;

    let specialProjects = allProjects.filter((project) => project.category === 'special');
    if (subFilter !== 'all') {
        specialProjects = specialProjects.filter((project) => project.subCategory === subFilter);
    }

    if (specialProjects.length === 0) {
        container.innerHTML = `<p class="section-text-secondary col-span-full text-center py-8">Nenhum projeto encontrado neste tema.</p>`;
        return;
    }

    container.innerHTML = specialProjects.map((item) => createItemCardHTML(item, true)).join('');
}

function openSpecialProjectsView() {
    const projectsView = document.getElementById('projects-view');
    const specialView = document.getElementById('special-projects-view');
    if (!projectsView || !specialView) return;

    document.querySelectorAll('#special-filters .filter-btn').forEach((button) => button.classList.remove('active'));
    const allButton = document.querySelector('#special-filters .filter-btn[data-subfilter="all"]');
    if (allButton) allButton.classList.add('active');

    renderSpecialProjects('all');

    projectsView.style.opacity = '0';
    setTimeout(() => {
        projectsView.classList.add('hidden');
        specialView.classList.remove('hidden');
        requestAnimationFrame(() => {
            specialView.style.opacity = '1';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }, 350);
}

// ==================================================
// 10. NAVEGAÇÃO ENTRE VIEWS (SPA)
// ==================================================

function initSPA() {
    const homeView = document.getElementById('home-view');
    const projectsView = document.getElementById('projects-view');
    const specialView = document.getElementById('special-projects-view');
    if (!homeView || !projectsView || !specialView) return;

    const viewAllProjectsButton = document.getElementById('view-all-projects-btn');
    const backButton = document.getElementById('back-to-home-btn');
    const backToProjectsButton = document.getElementById('back-to-projects-btn');
    const navBrand = document.getElementById('nav-brand');
    const navLinks = document.querySelectorAll('.nav-link-scroll');

    function switchView(hideView, showView) {
        hideView.style.opacity = '0';
        setTimeout(() => {
            hideView.classList.add('hidden');
            showView.classList.remove('hidden');
            void showView.offsetWidth;
            requestAnimationFrame(() => {
                showView.style.opacity = '1';
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }, 350);
    }

    if (viewAllProjectsButton) {
        viewAllProjectsButton.addEventListener('click', () => {
            renderFullPortfolio();
            setupCategoryNavigation();
            setupSearchFunctionality();
            switchView(homeView, projectsView);
        });
    }

    if (backButton) backButton.addEventListener('click', () => switchView(projectsView, homeView));
    if (backToProjectsButton) backToProjectsButton.addEventListener('click', () => switchView(specialView, projectsView));

    if (navBrand) {
        navBrand.addEventListener('click', (event) => {
            event.preventDefault();
            projectsView.classList.add('hidden');
            projectsView.style.opacity = '0';
            specialView.classList.add('hidden');
            specialView.style.opacity = '0';
            homeView.classList.remove('hidden');
            requestAnimationFrame(() => {
                homeView.style.opacity = '1';
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        });
    }

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            const isAnotherViewOpen =
                !projectsView.classList.contains('hidden') || !specialView.classList.contains('hidden');
            if (!isAnotherViewOpen) return;

            projectsView.classList.add('hidden');
            projectsView.style.opacity = '0';
            specialView.classList.add('hidden');
            specialView.style.opacity = '0';
            homeView.classList.remove('hidden');

            setTimeout(() => {
                homeView.style.opacity = '1';
                const target = document.querySelector(link.getAttribute('href'));
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            }, 400);
        });
    });

    const specialFilters = document.querySelectorAll('#special-filters .filter-btn');
    specialFilters.forEach((button) => {
        button.addEventListener('click', () => {
            specialFilters.forEach((filter) => filter.classList.remove('active'));
            button.classList.add('active');
            renderSpecialProjects(button.getAttribute('data-subfilter'));
        });
    });
}

// ==================================================
// 11. MENU MOBILE & HEADER AO ROLAR
// ==================================================

function initMobileMenu() {
    const hamburger = document.getElementById('hamburger-btn');
    const menuNav = document.getElementById('main-nav');
    const overlay = document.getElementById('menu-overlay');
    if (!hamburger || !menuNav || !overlay) return;

    function finishClose() {
        menuNav.classList.add('translate-x-full');
        hamburger.classList.remove('is-active');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
        overlay.classList.add('pointer-events-none');
    }

    function toggleMenu() {
        if (hamburger.classList.contains('is-active')) {
            if (typeof window.gsap !== 'undefined') {
                window.gsap.to('.mobile-nav-link', { opacity: 0, x: 30, stagger: 0.04 });
                window.gsap.to(menuNav, { x: '100%', duration: 0.35, delay: 0.05 });
                window.gsap.to(overlay, { opacity: 0, duration: 0.35, onComplete: finishClose });
                return;
            }
            finishClose();
            return;
        }

        document.body.classList.add('menu-open');
        hamburger.classList.add('is-active');
        hamburger.setAttribute('aria-expanded', 'true');
        menuNav.classList.remove('translate-x-full');
        overlay.classList.remove('pointer-events-none');

        if (typeof window.gsap !== 'undefined') {
            window.gsap.to(overlay, { opacity: 1, duration: 0.3 });
            window.gsap.fromTo(menuNav, { x: '100%' }, { x: '0%', duration: 0.35 });
            window.gsap.to('.mobile-nav-link', { opacity: 1, x: 0, delay: 0.15, stagger: 0.06 });
            return;
        }
        overlay.style.opacity = '1';
    }

    hamburger.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleMenu();
    });
    overlay.addEventListener('click', toggleMenu);
    document.querySelectorAll('.mobile-nav-link').forEach((link) => link.addEventListener('click', toggleMenu));
}

function initHeaderScroll() {
    const header = document.querySelector('header');
    if (!header) return;

    const handleHeaderScroll = () => header.classList.toggle('header-scrolled', window.scrollY > 30);
    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();
}

// ==================================================
// 12. INICIALIZAÇÃO ÚNICA
// ==================================================

document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    renderFeaturedProjects();
    renderFeaturedApps();
    initScrollReveal();
    initMobileMenu();
    initHeaderScroll();
    initSPA();
});

window.addEventListener('load', () => {
    revealBody();
    initPreloader();
});