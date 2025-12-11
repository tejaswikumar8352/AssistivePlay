// styles.js - CSS for Shadow DOM injection (AssistiveTouch Style)
const ASSISTIVE_STYLES = `
/* ====== FLOATING BUTTON - LIQUID GLASS BUBBLE ====== */
.assistive-btn {
    position: fixed;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(50px) saturate(300%) brightness(1.1);
    -webkit-backdrop-filter: blur(50px) saturate(300%) brightness(1.1);
    border: 0.5px solid rgba(255, 255, 255, 0.4);
    cursor: grab;
    z-index: 2147483647;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 
        0 8px 32px rgba(0, 0, 0, 0.12),
        inset 0 1px 0 rgba(255, 255, 255, 0.5),
        inset 0 -1px 0 rgba(0, 0, 0, 0.05);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    user-select: none;
    touch-action: none;
}

.assistive-btn::before {
    content: '';
    position: absolute;
    top: 3px;
    left: 6px;
    width: 24px;
    height: 12px;
    background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.7) 0%,
        rgba(255, 255, 255, 0) 100%
    );
    border-radius: 50%;
    pointer-events: none;
}

.assistive-btn:hover {
    transform: scale(1.08);
    box-shadow: 
        0 12px 40px rgba(0, 0, 0, 0.15),
        inset 0 1px 0 rgba(255, 255, 255, 0.6),
        inset 0 -1px 0 rgba(0, 0, 0, 0.05);
}

.assistive-btn:active {
    cursor: grabbing;
    transform: scale(1.02);
}

.assistive-btn svg {
    width: 24px;
    height: 24px;
    fill: rgba(0, 0, 0, 0.8);
    pointer-events: none;
}

.assistive-btn.hidden {
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease;
}

.assistive-btn.visible {
    opacity: 1;
    pointer-events: auto;
    transition: opacity 0.3s ease;
}

/* ====== MENU PANEL - TRUE LIQUID GLASS ====== */
.assistive-menu {
    position: fixed;
    width: 260px;
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(80px) saturate(300%) brightness(1.05) contrast(1.05);
    -webkit-backdrop-filter: blur(80px) saturate(300%) brightness(1.05) contrast(1.05);
    border-radius: 28px;
    border: 0.5px solid rgba(255, 255, 255, 0.3);
    box-shadow: 
        0 25px 70px rgba(0, 0, 0, 0.15),
        0 0 0 0.5px rgba(255, 255, 255, 0.2) inset,
        0 1px 0 rgba(255, 255, 255, 0.4) inset;
    z-index: 2147483647;
    overflow: hidden;
    display: none;
    flex-direction: column;
    font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', Roboto, sans-serif;
}

.assistive-menu::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 60%;
    background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.15) 0%,
        rgba(255, 255, 255, 0) 100%
    );
    pointer-events: none;
    border-radius: 28px 28px 0 0;
}

.assistive-menu.open {
    display: flex;
}

/* ====== MENU HEADER ====== */
.menu-header {
    padding: 14px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.menu-title {
    color: #000;
    font-size: 18px;
    font-weight: 800;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    text-shadow: 0 0 10px rgba(255,255,255,0.5);
}

.menu-close {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    box-shadow: 0 2px 6px rgba(0,0,0,0.1);
}

.menu-close:hover {
    background: rgba(255, 255, 255, 0.8);
}

.menu-close svg {
    width: 12px;
    height: 12px;
    fill: #000;
}

.back-btn {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    box-shadow: 0 2px 6px rgba(0,0,0,0.1);
}

.back-btn:hover {
    background: rgba(255, 255, 255, 0.8);
}

.back-btn svg {
    width: 14px;
    height: 14px;
    fill: #000;
}

/* ====== MENU VIEWS ====== */
.menu-view {
    display: none;
    padding: 12px;
}

.menu-view.active {
    display: block;
}

/* ====== MAIN MENU - 2x2 GRID ====== */
.main-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
}

.category-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px 12px;
    background: rgba(255, 255, 255, 0.85);
    border: none;
    border-radius: 18px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #000;
    gap: 8px;
    min-height: 90px;
    position: relative;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.category-btn:hover {
    background: rgba(255, 255, 255, 0.95);
    transform: scale(1.02);
}

.category-btn:active {
    transform: scale(0.98);
}

.category-btn svg {
    width: 32px;
    height: 32px;
    fill: currentColor;
}

.category-btn span {
    font-size: 15px;
    font-weight: 600;
}

.category-btn .pro-tag {
    position: absolute;
    top: 6px;
    right: 6px;
    background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
    color: #000;
    font-size: 8px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
}

/* ====== SUB-MENU CONTENT ====== */
.submenu-content {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

/* Speed buttons row */
.speed-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
}

.speed-btn {
    padding: 16px;
    background: rgba(255, 255, 255, 0.85);
    border: none;
    border-radius: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #000;
    font-size: 18px;
    font-weight: 700;
    text-align: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.speed-btn:hover {
    background: rgba(255, 255, 255, 0.95);
}

.speed-btn.active {
    background: rgba(255, 255, 255, 1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Control buttons grid */
.ctrl-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
}

.ctrl-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 14px 8px;
    background: rgba(255, 255, 255, 0.85);
    border: none;
    border-radius: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #000;
    font-size: 12px;
    font-weight: 600;
    gap: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.ctrl-btn:hover {
    background: rgba(255, 255, 255, 0.95);
}

.ctrl-btn.active {
    background: rgba(255, 255, 255, 1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.ctrl-btn svg {
    width: 22px;
    height: 22px;
    fill: currentColor;
}

/* Pro features grid */
.pro-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
}

.pro-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 18px 8px;
    background: rgba(255, 255, 255, 0.85);
    border: none;
    border-radius: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #000;
    font-size: 16px;
    font-weight: 700;
    gap: 10px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.pro-btn:hover {
    background: rgba(255, 255, 255, 0.95);
}

.pro-btn.active {
    background: rgba(255, 255, 255, 1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.pro-btn svg {
    width: 28px;
    height: 28px;
    fill: currentColor;
}

/* Filter buttons */
.filter-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6px;
    margin-top: 8px;
}

.filter-btn {
    padding: 14px 10px;
    background: rgba(255, 255, 255, 0.85);
    border: none;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #000;
    font-size: 15px;
    font-weight: 600;
    text-align: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.filter-btn:hover {
    background: rgba(255, 255, 255, 0.95);
}

.filter-btn.active {
    background: rgba(255, 255, 255, 1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Slider Row (for Volume, EQ, Brightness) */
.slider-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    background: rgba(255, 255, 255, 0.85);
    border-radius: 14px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.slider-icon {
    font-size: 18px;
    width: 24px;
    text-align: center;
}

.slider-row .slider {
    flex: 1;
    height: 6px;
    -webkit-appearance: none;
    appearance: none;
    background: rgba(0, 0, 0, 0.15);
    border-radius: 3px;
    outline: none;
}

.slider-row .slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px;
    height: 18px;
    background: #000;
    border-radius: 50%;
    cursor: pointer;
}

.slider-row .slider-value {
    min-width: 45px;
    font-size: 14px;
    font-weight: 700;
    color: #000;
    text-align: right;
}

/* Skip controls */
.skip-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
}

.skip-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 16px;
    background: rgba(255, 255, 255, 0.85);
    border: none;
    border-radius: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #000;
    font-size: 16px;
    font-weight: 700;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.skip-btn:hover {
    background: rgba(255, 255, 255, 0.95);
}

.skip-btn svg {
    width: 18px;
    height: 18px;
    fill: currentColor;
}

/* A-B Loop */
.ab-row {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    gap: 8px;
    margin-top: 8px;
}

.ab-btn {
    padding: 16px;
    background: rgba(255, 255, 255, 0.85);
    border: none;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #000;
    font-size: 18px;
    font-weight: 700;
    text-align: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.ab-btn:hover {
    background: rgba(255, 255, 255, 0.95);
}

.ab-btn.set {
    background: rgba(255, 255, 255, 1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.ab-clear {
    padding: 16px 20px;
    background: rgba(255, 200, 200, 0.9);
    border: none;
    border-radius: 12px;
    cursor: pointer;
    color: #600;
    font-size: 18px;
    font-weight: 700;
}

.ab-clear:hover {
    background: rgba(180, 60, 60, 0.35);
}

/* Watchlist */
.watchlist-empty {
    text-align: center;
    padding: 30px 20px;
    color: #000;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.5;
    text-shadow: 0 0 10px rgba(255,255,255,0.5);
}

.watchlist-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    background: rgba(255, 255, 255, 0.5);
    border-radius: 12px;
    margin-bottom: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.watchlist-item:hover {
    background: rgba(255, 255, 255, 0.65);
}

.watchlist-item-title {
    flex: 1;
    font-size: 14px;
    font-weight: 600;
    color: #000;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
}

.watchlist-item-title:hover {
    text-decoration: underline;
}

.watchlist-delete {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    background: rgba(180, 60, 60, 0.2);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
}

.watchlist-delete:hover {
    background: rgba(180, 60, 60, 0.35);
}

.watchlist-delete svg {
    width: 14px;
    height: 14px;
    fill: #600;
}

/* Section labels */
.section-label {
    font-size: 12px;
    font-weight: 700;
    color: #000;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 8px;
    margin-top: 4px;
    text-shadow: 0 0 10px rgba(255,255,255,0.6);
}

/* ====== LIGHTS OFF OVERLAY ====== */
.lights-off-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.85);
    z-index: 2147483640;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s ease;
}

.lights-off-overlay.active {
    opacity: 1;
}

/* ====== TOAST NOTIFICATION ====== */
.assistive-toast {
    position: fixed;
    bottom: 80px;
    left: 50%;
    transform: translateX(-50%) translateY(20px);
    background: rgba(0, 0, 0, 0.75);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    color: #fff;
    padding: 10px 20px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 500;
    z-index: 2147483647;
    opacity: 0;
    pointer-events: none;
    transition: all 0.3s ease;
}

.assistive-toast.show {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
}
`;

// Export for use in content.js
if (typeof window !== 'undefined') {
    window.ASSISTIVE_STYLES = ASSISTIVE_STYLES;
}
