// content.js - AssistivePlay Safari Extension (AssistiveTouch Style)
(function () {
    'use strict';

    // Prevent multiple injections
    if (window.__assistivePlayInjected) return;
    window.__assistivePlayInjected = true;

    // ====== STATE ======
    const state = {
        currentVideo: null,
        isMenuOpen: false,
        currentView: 'main', // 'main', 'speed', 'controls', 'watchlist', 'pro', 'filters'
        isDragging: false,
        dragOffset: { x: 0, y: 0 },
        position: { x: 20, y: 20 },
        lightsOff: false,
        currentSpeed: 1.0,
        abLoop: { start: null, end: null, active: false },
        activeFilter: null,
        skipInterval: 10,
        hideTimeout: null,
        isVideoPlaying: false,
        hasVideoDetected: false,
        // Audio/Video controls
        volume: 100,

        brightness: 100,
        audioContext: null,
        gainNode: null,
        mediaSource: null
    };

    // ====== ICONS ======
    const ICONS = {
        play: `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`,
        pip: `<svg viewBox="0 0 24 24"><path d="M19 7h-8v6h8V7zm2-4H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14z"/></svg>`,
        backward: `<svg viewBox="0 0 24 24"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>`,
        forward: `<svg viewBox="0 0 24 24"><path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/></svg>`,
        screenshot: `<svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>`,
        lightsOff: `<svg viewBox="0 0 24 24"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/></svg>`,
        save: `<svg viewBox="0 0 24 24"><path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/></svg>`,
        speed: `<svg viewBox="0 0 24 24"><path d="M20.38 8.57l-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44z"/><path d="M10.59 15.41a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z"/></svg>`,
        loop: `<svg viewBox="0 0 24 24"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/></svg>`,
        filter: `<svg viewBox="0 0 24 24"><path d="M17.66 7.93L12 2.27 6.34 7.93c-3.12 3.12-3.12 8.19 0 11.31A7.98 7.98 0 0 0 12 21.58c2.05 0 4.1-.78 5.66-2.34 3.12-3.12 3.12-8.19 0-11.31zM12 19.59c-1.6 0-3.11-.62-4.24-1.76C6.62 16.69 6 15.19 6 13.59s.62-3.11 1.76-4.24L12 5.1v14.49z"/></svg>`,
        close: `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
        back: `<svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>`,
        controls: `<svg viewBox="0 0 24 24"><path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"/></svg>`,
        watchlist: `<svg viewBox="0 0 24 24"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z"/></svg>`,
        star: `<svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`,
        record: `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>`,
        delete: `<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`,
        assistive: `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`
    };

    // ====== CREATE SHADOW DOM CONTAINER ======
    function createShadowContainer() {
        const host = document.createElement('div');
        host.id = 'assistive-play-host';
        host.style.cssText = 'all: initial; position: fixed; z-index: 2147483647;';

        const shadow = host.attachShadow({ mode: 'closed' });

        // Inject styles
        const styleEl = document.createElement('style');
        styleEl.textContent = window.ASSISTIVE_STYLES || '';
        shadow.appendChild(styleEl);

        document.body.appendChild(host);
        return { host, shadow };
    }

    // ====== CREATE FLOATING BUTTON ======
    function createFloatingButton(shadow) {
        const btn = document.createElement('button');
        btn.className = 'assistive-btn hidden';
        btn.innerHTML = ICONS.assistive;
        btn.setAttribute('aria-label', 'AssistivePlay Menu');

        // Load saved position
        loadPosition();
        updateButtonPosition(btn);

        shadow.appendChild(btn);
        return btn;
    }

    // ====== CREATE MENU ======
    function createMenu(shadow) {
        const menu = document.createElement('div');
        menu.className = 'assistive-menu';
        menu.innerHTML = `
            <!-- Main View Header -->
            <div class="menu-header" id="header-main">
                <h3 class="menu-title">AssistivePlay</h3>
                <button class="menu-close">${ICONS.close}</button>
            </div>
            
            <!-- Sub View Header (hidden by default) -->
            <div class="menu-header" id="header-sub" style="display: none;">
                <button class="back-btn" data-action="back">${ICONS.back}</button>
                <h3 class="menu-title" id="sub-title">Speed</h3>
                <button class="menu-close">${ICONS.close}</button>
            </div>
            
            <!-- MAIN VIEW - 2x2 Grid with Skip buttons -->
            <div class="menu-view active" id="view-main">
                <div class="skip-row" style="margin-bottom: 10px;">
                    <button class="skip-btn" data-action="backward">
                        ${ICONS.backward}
                        <span id="skip-backward-label">-10s</span>
                    </button>
                    <button class="skip-btn" data-action="forward">
                        ${ICONS.forward}
                        <span id="skip-forward-label">+10s</span>
                    </button>
                </div>
                <div class="main-grid">
                    <button class="category-btn" data-view="speed">
                        ${ICONS.speed}
                        <span>Speed</span>
                    </button>
                    <button class="category-btn" data-view="controls">
                        ${ICONS.controls}
                        <span>Controls</span>
                    </button>
                    <button class="category-btn" data-view="watchlist">
                        ${ICONS.watchlist}
                        <span>Watchlist</span>
                    </button>
                    <button class="category-btn" data-view="pro">
                        ${ICONS.star}
                        <span>Pro Tools</span>
                        <span class="pro-tag">PRO</span>
                    </button>
                </div>
            </div>
            
            <!-- SPEED VIEW -->
            <div class="menu-view" id="view-speed">
                <div class="submenu-content">
                    <div class="speed-row">
                        <button class="speed-btn" data-speed="0.5">0.5x</button>
                        <button class="speed-btn" data-speed="0.75">0.75x</button>
                    </div>
                    <div class="speed-row">
                        <button class="speed-btn" data-speed="1">1x</button>
                        <button class="speed-btn" data-speed="1.25">1.25x</button>
                    </div>
                    <div class="speed-row">
                        <button class="speed-btn" data-speed="1.5">1.5x</button>
                        <button class="speed-btn" data-speed="2">2x</button>
                    </div>
                </div>
            </div>
            
            <!-- CONTROLS VIEW -->
            <div class="menu-view" id="view-controls">
                <div class="submenu-content">
                    <div class="section-label">Volume</div>
                    <div class="slider-row">
                        <span class="slider-icon">🔊</span>
                        <input type="range" class="slider" id="volume-slider" min="0" max="200" value="100">
                        <span class="slider-value" id="volume-value">100%</span>
                    </div>

                    
                    <div class="section-label" style="margin-top: 12px;">Brightness</div>
                    <div class="slider-row">
                        <span class="slider-icon">☀️</span>
                        <input type="range" class="slider" id="brightness-slider" min="50" max="150" value="100">
                        <span class="slider-value" id="brightness-value">100%</span>
                    </div>
                    
                    <div class="section-label" style="margin-top: 12px;">Actions</div>
                    <div class="ctrl-grid" style="grid-template-columns: 1fr;">
                        <button class="ctrl-btn" data-action="screenshot">
                            ${ICONS.screenshot}
                            <span>Screenshot</span>
                        </button>
                    </div>
                </div>
            </div>
            
            <!-- WATCHLIST VIEW -->
            <div class="menu-view" id="view-watchlist">
                <div class="submenu-content">
                    <div class="section-label">Watch Later</div>
                    <div id="watchlist-container">
                        <div class="watchlist-empty">No videos saved yet</div>
                    </div>
                </div>
            </div>
            
            <!-- PRO TOOLS VIEW -->
            <div class="menu-view" id="view-pro">
                <div class="submenu-content">
                    <div class="pro-grid">
                        <button class="pro-btn" data-action="pip">
                            ${ICONS.pip}
                            <span>PiP Mode</span>
                        </button>
                        <button class="pro-btn" data-view="filters">
                            ${ICONS.filter}
                            <span>Filters</span>
                        </button>
                    </div>
                    
                    <div class="section-label" style="margin-top: 12px;">🔁 A-B Loop</div>
                    <div class="ab-row">
                        <button class="ab-btn" id="ab-start" data-action="ab-start">A</button>
                        <button class="ab-btn" id="ab-end" data-action="ab-end">B</button>
                        <button class="ab-clear" id="ab-clear" data-action="ab-clear">✕</button>
                    </div>
                </div>
            </div>
            
            <!-- FILTERS VIEW (sub of Pro Tools) -->
            <div class="menu-view" id="view-filters">
                <div class="submenu-content">
                    <div class="filter-grid">
                        <button class="filter-btn" data-filter="night">🌙 Night</button>
                        <button class="filter-btn" data-filter="vivid">✨ Vivid</button>
                        <button class="filter-btn" data-filter="warm">🔥 Warm</button>
                        <button class="filter-btn" data-filter="cool">❄️ Cool</button>
                        <button class="filter-btn" data-filter="grayscale">🖤 B&W</button>
                        <button class="filter-btn" data-filter="cinema">🎬 Cinema</button>
                        <button class="filter-btn" data-filter="sepia">📜 Sepia</button>
                        <button class="filter-btn" data-filter="retro">📺 Retro</button>
                    </div>
                </div>
            </div>
        `;

        shadow.appendChild(menu);
        return menu;
    }

    // ====== CREATE LIGHTS OFF OVERLAY ======
    function createLightsOffOverlay(shadow) {
        const overlay = document.createElement('div');
        overlay.className = 'lights-off-overlay';
        shadow.appendChild(overlay);
        return overlay;
    }

    // ====== CREATE TOAST ======
    function createToast(shadow) {
        const toast = document.createElement('div');
        toast.className = 'assistive-toast';
        shadow.appendChild(toast);
        return toast;
    }

    // ====== SHOW TOAST ======
    function showToast(message) {
        if (!elements.toast) return;
        elements.toast.textContent = message;
        elements.toast.classList.add('show');
        setTimeout(() => {
            elements.toast.classList.remove('show');
        }, 2000);
    }

    // ====== POSITION MANAGEMENT ======
    function loadPosition() {
        try {
            const saved = localStorage.getItem(`assistiveplay-pos-${location.hostname}`);
            if (saved) {
                state.position = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('AssistivePlay: Could not load position', e);
        }
    }

    function savePosition() {
        try {
            localStorage.setItem(`assistiveplay-pos-${location.hostname}`, JSON.stringify(state.position));
        } catch (e) {
            console.warn('AssistivePlay: Could not save position', e);
        }
    }

    function updateButtonPosition(btn) {
        btn.style.left = `${state.position.x}px`;
        btn.style.top = `${state.position.y}px`;
    }

    function updateMenuPosition() {
        if (!elements.menu) return;

        const btnRect = elements.button.getBoundingClientRect();
        const menuWidth = 320;
        const menuHeight = 480;

        let left = btnRect.right + 10;
        let top = btnRect.top;

        // Adjust if menu goes off screen
        if (left + menuWidth > window.innerWidth) {
            left = btnRect.left - menuWidth - 10;
        }
        if (top + menuHeight > window.innerHeight) {
            top = window.innerHeight - menuHeight - 20;
        }
        if (top < 10) top = 10;
        if (left < 10) left = 10;

        elements.menu.style.left = `${left}px`;
        elements.menu.style.top = `${top}px`;
    }

    // ====== DRAGGABLE LOGIC ======
    function initDraggable(btn) {
        btn.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            state.isDragging = true;
            state.dragOffset.x = e.clientX - state.position.x;
            state.dragOffset.y = e.clientY - state.position.y;
            btn.style.cursor = 'grabbing';
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!state.isDragging) return;

            const newX = e.clientX - state.dragOffset.x;
            const newY = e.clientY - state.dragOffset.y;

            // Constrain to viewport
            state.position.x = Math.max(0, Math.min(newX, window.innerWidth - 56));
            state.position.y = Math.max(0, Math.min(newY, window.innerHeight - 56));

            updateButtonPosition(btn);
        });

        document.addEventListener('mouseup', () => {
            if (state.isDragging) {
                state.isDragging = false;
                btn.style.cursor = 'grab';
                savePosition();
            }
        });

        // Click to toggle menu (only if not dragging)
        let startPos = { x: 0, y: 0 };
        let longPressTimer = null;
        let longPressTriggered = false;

        btn.addEventListener('mousedown', (e) => {
            startPos = { x: e.clientX, y: e.clientY };
            longPressTriggered = false;

            // Start long press timer (500ms)
            longPressTimer = setTimeout(() => {
                longPressTriggered = true;
                copyVideoLinkToWatchlist();
            }, 500);
        });

        btn.addEventListener('mouseup', () => {
            if (longPressTimer) {
                clearTimeout(longPressTimer);
                longPressTimer = null;
            }
        });

        btn.addEventListener('mouseleave', () => {
            if (longPressTimer) {
                clearTimeout(longPressTimer);
                longPressTimer = null;
            }
        });

        btn.addEventListener('click', (e) => {
            const dist = Math.hypot(e.clientX - startPos.x, e.clientY - startPos.y);
            // Only toggle menu if not a long press and not dragging
            if (dist < 5 && !longPressTriggered) {
                toggleMenu();
            }
        });
    }

    // Copy video link and save to watchlist (long-press action)
    function copyVideoLinkToWatchlist() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        // Always use the page URL, not video.src (which is often a blob URL)
        const pageUrl = window.location.href;
        const videoTitle = document.title || 'Untitled Video';

        // Clean up the title (remove common suffixes)
        const cleanTitle = videoTitle
            .replace(/ - YouTube$/, '')
            .replace(/ \| Netflix$/, '')
            .replace(/ - Watch.*$/, '')
            .trim();

        // Copy to clipboard
        navigator.clipboard.writeText(pageUrl).then(() => {
            // Also save to watchlist
            try {
                const watchLater = JSON.parse(localStorage.getItem('assistiveplay-watchlater') || '[]');

                // Check for duplicates
                const exists = watchLater.some(item => item.url === pageUrl);
                if (exists) {
                    showToast('Already in watchlist');
                    return;
                }

                const newItem = {
                    url: pageUrl,
                    title: cleanTitle,
                    timestamp: Date.now(),
                    currentTime: Math.floor(video.currentTime)
                };
                watchLater.unshift(newItem);
                localStorage.setItem('assistiveplay-watchlater', JSON.stringify(watchLater.slice(0, 50)));
                showToast('Link copied & saved!');
            } catch (e) {
                showToast('Link copied!');
            }
        }).catch(() => {
            showToast('Could not copy');
        });
    }

    // ====== MENU TOGGLE ======
    function toggleMenu() {
        state.isMenuOpen = !state.isMenuOpen;
        elements.menu.classList.toggle('open', state.isMenuOpen);
        if (state.isMenuOpen) {
            navigateToView('main');
            updateMenuPosition();
            updateSpeedButtons();
            clearHideTimer();
        } else {
            if (state.isVideoPlaying) {
                startHideTimer();
            }
        }
    }

    function closeMenu() {
        state.isMenuOpen = false;
        state.currentView = 'main';
        elements.menu.classList.remove('open');
        if (state.isVideoPlaying) {
            startHideTimer();
        }
    }

    // ====== VIEW NAVIGATION ======
    const viewTitles = {
        main: 'AssistivePlay',
        speed: 'Speed',
        controls: 'Controls',
        watchlist: 'Watchlist',
        pro: 'Pro Tools',
        filters: 'Filters'
    };

    function navigateToView(viewName) {
        state.currentView = viewName;

        // Hide all views
        elements.menu.querySelectorAll('.menu-view').forEach(v => {
            v.classList.remove('active');
        });

        // Show target view
        const targetView = elements.menu.querySelector(`#view-${viewName}`);
        if (targetView) {
            targetView.classList.add('active');
        }

        // Toggle headers
        const headerMain = elements.menu.querySelector('#header-main');
        const headerSub = elements.menu.querySelector('#header-sub');
        const subTitle = elements.menu.querySelector('#sub-title');

        if (viewName === 'main') {
            headerMain.style.display = 'flex';
            headerSub.style.display = 'none';
        } else {
            headerMain.style.display = 'none';
            headerSub.style.display = 'flex';
            if (subTitle) {
                subTitle.textContent = viewTitles[viewName] || viewName;
            }
        }

        // Update watchlist if navigating to watchlist view
        if (viewName === 'watchlist') {
            updateWatchlistView();
        }
    }

    function goBack() {
        // If in filters view, go back to pro tools, otherwise go to main
        if (state.currentView === 'filters') {
            navigateToView('pro');
        } else {
            navigateToView('main');
        }
    }

    function updateWatchlistView() {
        const container = elements.menu.querySelector('#watchlist-container');
        if (!container) return;

        try {
            const watchLater = JSON.parse(localStorage.getItem('assistiveplay-watchlater') || '[]');
            if (watchLater.length === 0) {
                container.innerHTML = '<div class="watchlist-empty">No videos saved yet.<br>Long-press the button to save.</div>';
            } else {
                container.innerHTML = watchLater.slice(0, 10).map((item, i) => `
                    <div class="watchlist-item">
                        <span class="watchlist-item-title" data-url="${item.url}" data-index="${i}">${item.title}</span>
                        <button class="watchlist-delete" data-index="${i}">${ICONS.delete}</button>
                    </div>
                `).join('');

                // Add click handlers for watchlist items
                container.querySelectorAll('.watchlist-item-title').forEach(el => {
                    el.addEventListener('click', () => {
                        const url = el.dataset.url;
                        if (url) {
                            window.open(url, '_blank');
                            showToast('Opening link...');
                        }
                    });
                });

                // Add click handlers for delete buttons
                container.querySelectorAll('.watchlist-delete').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const index = parseInt(btn.dataset.index);
                        deleteWatchlistItem(index);
                    });
                });
            }
        } catch (e) {
            container.innerHTML = '<div class="watchlist-empty">Could not load watchlist</div>';
        }
    }

    function deleteWatchlistItem(index) {
        try {
            const watchLater = JSON.parse(localStorage.getItem('assistiveplay-watchlater') || '[]');
            watchLater.splice(index, 1);
            localStorage.setItem('assistiveplay-watchlater', JSON.stringify(watchLater));
            updateWatchlistView();
            showToast('Removed from watchlist');
        } catch (e) {
            showToast('Could not delete');
        }
    }


    // ====== VIDEO DETECTION ======
    function findVideos() {
        return Array.from(document.querySelectorAll('video'));
    }

    function getActiveVideo() {
        const videos = findVideos();
        // Prefer playing video, otherwise largest visible video
        const playing = videos.find(v => !v.paused);
        if (playing) return playing;

        return videos.reduce((best, v) => {
            const rect = v.getBoundingClientRect();
            const area = rect.width * rect.height;
            const bestRect = best ? best.getBoundingClientRect() : { width: 0, height: 0 };
            const bestArea = bestRect.width * bestRect.height;
            return area > bestArea ? v : best;
        }, null);
    }

    function attachVideoListeners(video) {
        if (video.__assistivePlayAttached) return;
        video.__assistivePlayAttached = true;

        video.addEventListener('play', () => {
            state.currentVideo = video;
            state.hasVideoDetected = true;
            state.isVideoPlaying = true;
            // Show briefly then start auto-hide timer
            showButton();
            startHideTimer();
        });

        video.addEventListener('pause', () => {
            state.isVideoPlaying = false;
            // Show button and keep it visible when paused
            showButton();
            clearHideTimer();
        });

        video.addEventListener('ended', () => {
            state.isVideoPlaying = false;
            // Show button when video ends
            showButton();
            clearHideTimer();
        });

        // For A-B loop
        video.addEventListener('timeupdate', handleABLoop);
    }

    function showButton() {
        if (elements.button) {
            elements.button.classList.remove('hidden');
            elements.button.classList.add('visible');
        }
    }

    function hideButton() {
        if (elements.button) {
            elements.button.classList.remove('visible');
            elements.button.classList.add('hidden');
            // Don't close menu when hiding button - user might be using it
            if (!state.isMenuOpen) {
                closeMenu();
            }
        }
    }

    // ====== AUTO-HIDE TIMER ======
    function startHideTimer() {
        clearHideTimer();
        // Only auto-hide when video is playing and menu is closed
        if (state.isVideoPlaying && !state.isMenuOpen) {
            state.hideTimeout = setTimeout(() => {
                hideButton();
            }, 5000); // 5 seconds of inactivity
        }
    }

    function clearHideTimer() {
        if (state.hideTimeout) {
            clearTimeout(state.hideTimeout);
            state.hideTimeout = null;
        }
    }

    function handleUserActivity() {
        // Only respond to activity if a video has been detected
        if (!state.hasVideoDetected) return;

        // Show button on any activity
        showButton();

        // Restart hide timer if video is playing
        if (state.isVideoPlaying && !state.isMenuOpen) {
            startHideTimer();
        }
    }

    function initActivityListeners() {
        // Mouse movement
        document.addEventListener('mousemove', handleUserActivity);

        // Key press
        document.addEventListener('keydown', handleUserActivity);

        // Mouse click
        document.addEventListener('click', handleUserActivity);

        // Touch events for mobile
        document.addEventListener('touchstart', handleUserActivity);
    }

    // ====== VIDEO OBSERVER ======
    function initVideoObserver() {
        // Initial scan
        findVideos().forEach(attachVideoListeners);

        // Check if any video is already playing
        const playingVideo = findVideos().find(v => !v.paused);
        if (playingVideo) {
            state.currentVideo = playingVideo;
            showButton();
        }

        // Mutation observer for dynamic content
        const observer = new MutationObserver((mutations) => {
            let shouldCheck = false;
            for (const mutation of mutations) {
                if (mutation.addedNodes.length > 0) {
                    shouldCheck = true;
                    break;
                }
            }
            if (shouldCheck) {
                findVideos().forEach(attachVideoListeners);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Fallback interval for edge cases (throttled)
        setInterval(() => {
            findVideos().forEach(attachVideoListeners);
        }, 2000);
    }

    // ====== FULLSCREEN HANDLING ======
    function initFullscreenHandler() {
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    }

    function handleFullscreenChange() {
        const fsElement = document.fullscreenElement || document.webkitFullscreenElement;

        if (fsElement) {
            // Move our host into fullscreen element
            if (elements.host.parentElement !== fsElement) {
                fsElement.appendChild(elements.host);
            }
        } else {
            // Move back to body
            if (elements.host.parentElement !== document.body) {
                document.body.appendChild(elements.host);
            }
        }
    }

    // ====== CONTROL ACTIONS ======

    // Speed Control
    function setSpeed(speed) {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        video.playbackRate = parseFloat(speed);
        state.currentSpeed = parseFloat(speed);
        updateSpeedButtons();
        showToast(`Speed: ${speed}x`);
    }

    function updateSpeedButtons() {
        const speedBtns = elements.menu.querySelectorAll('.speed-btn');
        speedBtns.forEach(btn => {
            btn.classList.toggle('active', parseFloat(btn.dataset.speed) === state.currentSpeed);
        });

        const customSpeed = elements.menu.querySelector('#custom-speed');
        if (customSpeed) {
            customSpeed.value = state.currentSpeed;
        }
    }

    // Picture-in-Picture
    async function togglePiP() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
                showToast('PiP disabled');
            } else {
                await video.requestPictureInPicture();
                showToast('PiP enabled');
            }
        } catch (e) {
            showToast('PiP not supported');
            console.warn('PiP error:', e);
        }
    }

    // Screenshot
    function captureScreenshot() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        try {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const link = document.createElement('a');
            link.download = `screenshot-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();

            showToast('Screenshot saved');
        } catch (e) {
            showToast('Screenshot failed');
            console.warn('Screenshot error:', e);
        }
    }

    // Volume Control (0-200%, with boost using Web Audio API)
    function setVolume(value) {
        const video = getActiveVideo();
        if (!video) return;

        state.volume = parseInt(value);

        // Normal volume (0-100)
        if (state.volume <= 100) {
            video.volume = state.volume / 100;
            // Disconnect gain node if exists
            if (state.gainNode) {
                state.gainNode.gain.value = 1;
            }
        } else {
            // Volume boost (100-200) using Web Audio API
            video.volume = 1; // Set HTML5 volume to max

            // Initialize audio context if needed
            if (!state.audioContext) {
                try {
                    state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                    state.mediaSource = state.audioContext.createMediaElementSource(video);
                    state.gainNode = state.audioContext.createGain();
                    state.mediaSource.connect(state.gainNode);
                    state.gainNode.connect(state.audioContext.destination);
                } catch (e) {
                    console.warn('Could not create audio context:', e);
                    showToast('Volume boost unavailable');
                    return;
                }
            }

            // Set gain (1.0 = 100%, 2.0 = 200%)
            if (state.gainNode) {
                state.gainNode.gain.value = state.volume / 100;
            }
        }

        // Update UI
        const volumeValue = elements.menu.querySelector('#volume-value');
        if (volumeValue) volumeValue.textContent = `${state.volume}%`;
    }



    // Brightness Control (video only)
    function setBrightness(value) {
        const video = getActiveVideo();
        if (!video) return;

        state.brightness = parseInt(value);

        // Apply CSS filter to video
        const brightnessValue = state.brightness / 100;
        video.style.filter = `brightness(${brightnessValue})`;

        // Update UI
        const brightnessDisplay = elements.menu.querySelector('#brightness-value');
        if (brightnessDisplay) brightnessDisplay.textContent = `${state.brightness}%`;
    }

    // Screen Recording
    function startScreenRecord() {
        // Safari/macOS doesn't allow JavaScript to trigger system shortcuts
        // Show clear instructions for using macOS native screen recording

        // Close menu first so it's not in the way
        closeMenu();

        // Show longer toast with instructions
        const toast = elements.toast;
        toast.textContent = '⌘ + Shift + 5';
        toast.classList.add('show');

        // Keep toast visible longer for this instruction
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Lights Off - dims bright whites, not the entire screen
    function toggleLightsOff() {
        state.lightsOff = !state.lightsOff;

        // Apply filter to document body to dim bright elements
        if (state.lightsOff) {
            // Create a style element to inject the dimming CSS
            let dimStyle = document.getElementById('assistive-dim-style');
            if (!dimStyle) {
                dimStyle = document.createElement('style');
                dimStyle.id = 'assistive-dim-style';
                document.head.appendChild(dimStyle);
            }
            dimStyle.textContent = `
                html {
                    filter: brightness(0.85) saturate(0.95) !important;
                }
                video, img, canvas, iframe {
                    filter: brightness(1.18) saturate(1.05) !important;
                }
            `;
        } else {
            // Remove the dimming style
            const dimStyle = document.getElementById('assistive-dim-style');
            if (dimStyle) {
                dimStyle.remove();
            }
        }

        const btn = elements.menu.querySelector('[data-action="lights-off"]');
        if (btn) btn.classList.toggle('active', state.lightsOff);

        showToast(state.lightsOff ? 'Dimmed whites' : 'Normal brightness');
    }

    // Save to Library
    function saveToLibrary() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        const videoUrl = video.src || video.currentSrc || window.location.href;
        const encodedUrl = encodeURIComponent(videoUrl);
        const libraryUrl = `https://MyVideoSaver.com/library?add=${encodedUrl}`;

        window.open(libraryUrl, '_blank');
        showToast('Opening library...');
    }

    // Add to Watch Later (Pro feature)
    function addToWatchLater() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        const videoUrl = video.src || video.currentSrc || window.location.href;
        const videoTitle = document.title || 'Untitled Video';

        // Store in browser storage
        try {
            const watchLater = JSON.parse(localStorage.getItem('assistiveplay-watchlater') || '[]');
            const newItem = {
                url: videoUrl,
                title: videoTitle,
                timestamp: Date.now(),
                currentTime: video.currentTime
            };
            watchLater.unshift(newItem);
            // Keep only last 50 items
            localStorage.setItem('assistiveplay-watchlater', JSON.stringify(watchLater.slice(0, 50)));
            showToast('Added to Watch Later');
        } catch (e) {
            showToast('Could not save');
            console.warn('Watch Later error:', e);
        }
    }

    // Skip Forward
    function skipForward() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        video.currentTime = Math.min(video.duration, video.currentTime + state.skipInterval);
        showToast(`+${state.skipInterval}s`);
    }

    // Skip Backward
    function skipBackward() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        video.currentTime = Math.max(0, video.currentTime - state.skipInterval);
        showToast(`-${state.skipInterval}s`);
    }

    // Set Skip Interval (Pro feature)
    function setSkipInterval(seconds) {
        state.skipInterval = parseInt(seconds);
        updateSkipLabels();
    }

    function updateSkipLabels() {
        const backwardLabel = elements.menu.querySelector('#skip-backward-label');
        const forwardLabel = elements.menu.querySelector('#skip-forward-label');
        const skipValue = elements.menu.querySelector('#skip-value');

        if (backwardLabel) backwardLabel.textContent = `-${state.skipInterval}s`;
        if (forwardLabel) forwardLabel.textContent = `+${state.skipInterval}s`;
        if (skipValue) skipValue.textContent = `${state.skipInterval}s`;
    }

    // Volume Booster (Web Audio API)
    function initVolumeBooster(video) {
        if (!video || state.audioContext) return;

        try {
            state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            state.mediaSource = state.audioContext.createMediaElementSource(video);
            state.gainNode = state.audioContext.createGain();

            state.mediaSource.connect(state.gainNode);
            state.gainNode.connect(state.audioContext.destination);
        } catch (e) {
            console.warn('Volume booster init error:', e);
        }
    }

    function setVolumeBoost(percent) {
        const video = getActiveVideo();
        if (!video) return;

        if (!state.audioContext) {
            initVolumeBooster(video);
        }

        if (state.gainNode) {
            state.gainNode.gain.value = percent / 100;
            state.volumeBoost = percent;
        }

        const valueEl = elements.menu.querySelector('#volume-value');
        if (valueEl) valueEl.textContent = `${percent}%`;
    }

    // A-B Loop
    function setABStart() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        state.abLoop.start = video.currentTime;
        updateABButtons();
        showToast(`Loop start: ${formatTime(state.abLoop.start)}`);
    }

    function setABEnd() {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        state.abLoop.end = video.currentTime;

        if (state.abLoop.start !== null && state.abLoop.end > state.abLoop.start) {
            state.abLoop.active = true;
            showToast(`Loop: ${formatTime(state.abLoop.start)} - ${formatTime(state.abLoop.end)}`);
        }
        updateABButtons();
    }

    function clearABLoop() {
        state.abLoop = { start: null, end: null, active: false };
        updateABButtons();
        showToast('Loop cleared');
    }

    function handleABLoop() {
        if (!state.abLoop.active) return;

        const video = getActiveVideo();
        if (!video) return;

        if (video.currentTime >= state.abLoop.end) {
            video.currentTime = state.abLoop.start;
        }
    }

    function updateABButtons() {
        const startBtn = elements.menu.querySelector('#ab-start');
        const endBtn = elements.menu.querySelector('#ab-end');

        if (startBtn) {
            startBtn.classList.toggle('set', state.abLoop.start !== null);
        }
        if (endBtn) {
            endBtn.classList.toggle('set', state.abLoop.end !== null);
            endBtn.classList.toggle('looping', state.abLoop.active);
        }
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    // Video Filters (Pro - supports multiple filters)
    function applyFilter(filterName) {
        const video = getActiveVideo();
        if (!video) {
            showToast('No video found');
            return;
        }

        const filters = {
            night: 'brightness(0.7) sepia(0.3) saturate(0.8)',
            vivid: 'saturate(1.5) contrast(1.1) brightness(1.05)',
            warm: 'sepia(0.25) saturate(1.2) brightness(1.05)',
            cool: 'saturate(0.9) hue-rotate(15deg) brightness(1.05)',
            grayscale: 'grayscale(1) contrast(1.1)',
            sepia: 'sepia(0.8) contrast(1.05) brightness(0.95)',
            cinema: 'contrast(1.2) saturate(0.85) brightness(0.9)',
            retro: 'sepia(0.4) saturate(1.3) contrast(1.1) brightness(0.95) hue-rotate(-10deg)',
            none: 'none'
        };

        // Toggle filter - if same filter clicked, remove it
        if (state.activeFilter === filterName) {
            video.style.filter = 'none';
            state.activeFilter = null;
            showToast('Filter removed');
        } else {
            video.style.filter = filters[filterName] || 'none';
            state.activeFilter = filterName;
            showToast(`${filterName.charAt(0).toUpperCase() + filterName.slice(1)} filter`);
        }

        updateFilterButtons();
    }

    function updateFilterButtons() {
        const filterBtns = elements.menu.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === state.activeFilter);
        });
    }

    // ====== EVENT BINDINGS ======
    function initEventListeners() {
        // Close buttons (there are two - one in each header)
        elements.menu.querySelectorAll('.menu-close').forEach(btn => {
            btn.addEventListener('click', closeMenu);
        });

        // Back button
        const backBtn = elements.menu.querySelector('.back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', goBack);
        }

        // Category buttons (main menu navigation)
        elements.menu.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const viewName = btn.dataset.view;
                if (viewName) {
                    navigateToView(viewName);
                }
            });
        });

        // Speed buttons
        elements.menu.querySelectorAll('.speed-btn').forEach(btn => {
            btn.addEventListener('click', () => setSpeed(btn.dataset.speed));
        });

        // Volume slider
        const volumeSlider = elements.menu.querySelector('#volume-slider');
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => setVolume(e.target.value));
        }



        // Brightness slider
        const brightnessSlider = elements.menu.querySelector('#brightness-slider');
        if (brightnessSlider) {
            brightnessSlider.addEventListener('input', (e) => setBrightness(e.target.value));
        }

        // Control buttons (screenshot only)
        elements.menu.querySelectorAll('.ctrl-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                switch (action) {
                    case 'screenshot': captureScreenshot(); break;
                }
            });
        });

        // Pro buttons (pip action or filters navigation)
        elements.menu.querySelectorAll('.pro-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                const viewName = btn.dataset.view;

                if (action) {
                    switch (action) {
                        case 'pip': togglePiP(); break;
                    }
                } else if (viewName) {
                    navigateToView(viewName);
                }
            });
        });

        // Skip buttons
        elements.menu.querySelectorAll('.skip-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                switch (action) {
                    case 'forward': skipForward(); break;
                    case 'backward': skipBackward(); break;
                }
            });
        });

        // A-B Loop buttons
        elements.menu.querySelector('#ab-start')?.addEventListener('click', setABStart);
        elements.menu.querySelector('#ab-end')?.addEventListener('click', setABEnd);
        elements.menu.querySelector('#ab-clear')?.addEventListener('click', clearABLoop);

        // Filter buttons
        elements.menu.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (state.isMenuOpen &&
                !elements.host.contains(e.target) &&
                e.target !== elements.host) {
                closeMenu();
            }
        });

        // Handle escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && state.isMenuOpen) {
                closeMenu();
            }
        });
    }

    // ====== INITIALIZATION ======
    const elements = {};

    function init() {
        // Wait for body
        if (!document.body) {
            document.addEventListener('DOMContentLoaded', init);
            return;
        }

        // Create Shadow DOM container
        const { host, shadow } = createShadowContainer();
        elements.host = host;
        elements.shadow = shadow;

        // Create UI elements
        elements.button = createFloatingButton(shadow);
        elements.menu = createMenu(shadow);
        elements.lightsOverlay = createLightsOffOverlay(shadow);
        elements.toast = createToast(shadow);

        // Initialize functionality
        initDraggable(elements.button);
        initEventListeners();
        initVideoObserver();
        initFullscreenHandler();
        initActivityListeners();
        initCleanup();

        console.log('AssistivePlay: Initialized');
    }

    // ====== CLEANUP ON PAGE UNLOAD ======
    function initCleanup() {
        window.addEventListener('beforeunload', cleanup);
        window.addEventListener('pagehide', cleanup);
    }

    function cleanup() {
        try {
            // Close AudioContext to free resources
            if (state.audioContext) {
                state.audioContext.close();
                state.audioContext = null;
                state.gainNode = null;
                state.mediaSource = null;
            }

            // Clear any pending timeouts
            if (state.hideTimeout) {
                clearTimeout(state.hideTimeout);
                state.hideTimeout = null;
            }

            // Clear A-B loop interval if active
            if (state.abLoop.active) {
                state.abLoop.active = false;
            }
        } catch (e) {
            // Silent cleanup
        }
    }
    // Start with error handling
    try {
        init();
    } catch (e) {
        console.error('AssistivePlay: Failed to initialize', e);
    }
})();

