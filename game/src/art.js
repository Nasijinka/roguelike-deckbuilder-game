// art.js — all artwork is drawn here as inline SVG: card icons, map glyphs,
// Wren the lantern-keeper, and the drowned things she faces. No image files.

const ICON_PATHS = {
  flame: '<path d="M12 2c1 4-3 5.5-3 9a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C14.5 6 13.5 3.5 12 2z"/>',
  bell: '<path d="M12 3a6 6 0 0 1 6 6c0 4 1.5 5.5 2.5 6.5h-17C4.5 14.5 6 13 6 9a6 6 0 0 1 6-6zm-2.5 15a2.5 2.5 0 0 0 5 0z"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  drop: '<path d="M12 2.5c3 4.5 6 8 6 11a6 6 0 1 1-12 0c0-3 3-6.5 6-11z"/>',
  wave: '<path d="M2 9c2.5-2.5 5-2.5 7.5 0S14.5 11.5 17 9s3.5-2 5-1v3c-1.5-1-2.5-.5-5 1s-5 2.5-7.5 0S4.5 9.5 2 12zm0 6c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3.5-2 5-1v3c-1.5-1-2.5-.5-5 1s-5 2.5-7.5 0S4.5 15.5 2 18z"/>',
  eye: '<path d="M12 5c5 0 9 4.5 10 7-1 2.5-5 7-10 7S3 14.5 2 12c1-2.5 5-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  lamp: '<path d="M10 2h4v2h-4zM9 5h6l1.5 3v9a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V8zm3 4c1.2 1.6 2 2.7 2 4a2 2 0 1 1-4 0c0-1.3.8-2.4 2-4z"/>',
  beam: '<path d="M3 9h4l14-5v16L7 15H3zM7 15l2 7h3l-2-7z"/>',
  shard: '<path d="M13 2l6 9-7 11L6 13zM13 2L9 12l3 10M6 13h13"/>',
  chain: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 1 0-6-6l-1.5 1.5M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 6 6L12.5 17.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  hook: '<path d="M15 3v9a5 5 0 1 1-10 0V9l3 3M15 3l3 3-3 1z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  wind: '<path d="M3 8h10a3 3 0 1 0-3-3M2 12h14a3 3 0 1 1-3 3M3 16h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  anchor: '<path d="M12 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm0 4v14M5 13H2c0 5 4.5 8 10 8s10-3 10-8h-3M5 13l-1-3m1 3l3-1M19 13l1-3m-1 3l-3-1M8 10h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  hand: '<path d="M8 12V6a1.5 1.5 0 0 1 3 0V5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-.6A7 7 0 0 1 4 13.4V10a1.5 1.5 0 0 1 3-1z"/>',
  heart: '<path d="M12 21C6 16.5 3 13 3 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 3.3C21 13 18 16.5 12 21z"/>',
  sword: '<path d="M5 19l-2 2M14 4l6-2-2 6-9 9-4-4zM13 11l-6 6M4 14l6 6-2 2-6-6z"/>',
  skull: '<path d="M12 2a8 8 0 0 1 8 8c0 3-1.5 4.5-3 5.5V20H7v-4.5C5.5 14.5 4 13 4 10a8 8 0 0 1 8-8zM8.5 11a1.8 1.8 0 1 0 0-3.6A1.8 1.8 0 0 0 8.5 11zm7 0a1.8 1.8 0 1 0 0-3.6A1.8 1.8 0 0 0 15.5 11zM10 17h4v3h-4z"/>',
  camp: '<path d="M12 3l9 17H3zM12 10l4.5 10h-9zM12 14c.8 1.2 1.4 2 1.4 3a1.4 1.4 0 1 1-2.8 0c0-1 .6-1.8 1.4-3z"/>',
  shop: '<path d="M4 9l1.5-5h13L20 9a3 3 0 0 1-6 0 3 3 0 0 1-4 0 3 3 0 0 1-6 0zM5 12v9h14v-9M9 21v-5h6v5"/>',
  question: '<path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.9.4-1.4 1-1.4 2.2V15h-2.5v-1.7c0-2 .9-3 2.2-3.7A2.5 2.5 0 1 0 9.5 9zM12 18a1.6 1.6 0 1 1 0 3.2A1.6 1.6 0 0 1 12 18z"/>',
  chest: '<path d="M3 9a9 5 0 0 1 18 0zM3 10h18v10H3zM10 10h4v5h-4zM12 13a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 6v12M15 8.5c-.7-1-1.8-1.5-3-1.5-1.7 0-3 1-3 2.3 0 3.4 6 1.8 6 4.4 0 1.3-1.3 2.3-3 2.3-1.2 0-2.3-.5-3-1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  key: '<circle cx="8" cy="14" r="5"/><path d="M11.5 10.5L21 1M17 5l3 3M14 8l2.5 2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  deck: '<path d="M7 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7zM4 6v13a2 2 0 0 0 2 2h1M10 8l2 3-2 3-2-3z"/>',
  up: '<path d="M12 3l6 7h-4v11h-4V10H6z"/>',
  swirl: '<path d="M12 3a9 9 0 1 1-9 9 7 7 0 1 0 7-7 5 5 0 1 1-5 5 3 3 0 1 0 3-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
};

export function iconSvg(name, cls = 'icon') {
  const body = ICON_PATHS[name] || ICON_PATHS.flame;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${body}</svg>`;
}

// Wren, the lantern-keeper: hooded coat, brass lantern held high.
export function playerSvg() {
  return `<svg viewBox="0 0 200 260" class="figure-svg" aria-label="Wren the lantern-keeper">
    <ellipse cx="100" cy="246" rx="58" ry="10" fill="#000" opacity="0.35"/>
    <path d="M100 30 C70 30 58 62 60 96 L52 238 Q100 252 148 238 L140 96 C142 62 130 30 100 30Z" fill="#274b5c"/>
    <path d="M100 30 C70 30 58 62 60 96 L56 180 Q100 194 144 180 L140 96 C142 62 130 30 100 30Z" fill="#2f5a6e"/>
    <path d="M100 34 C78 34 68 56 69 84 Q100 98 131 84 C132 56 122 34 100 34Z" fill="#17303d"/>
    <circle cx="100" cy="72" r="21" fill="#e8c39a"/>
    <path d="M79 68 Q100 50 121 68 Q118 52 100 50 Q82 52 79 68Z" fill="#4a3226"/>
    <circle cx="92" cy="72" r="2.6" fill="#22303a"/><circle cx="108" cy="72" r="2.6" fill="#22303a"/>
    <path d="M94 83 Q100 87 106 83" stroke="#9c6b4a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M72 108 Q100 122 128 108 L124 128 Q100 140 76 128Z" fill="#c8552e"/>
    <rect x="94" y="128" width="12" height="70" rx="5" fill="#1d3d4d"/>
    <circle cx="100" cy="146" r="4" fill="#d9a441"/><circle cx="100" cy="168" r="4" fill="#d9a441"/>
    <path d="M62 120 Q30 140 34 176 L52 182 Q54 150 70 136Z" fill="#274b5c"/>
    <path d="M138 116 Q168 104 176 82 L160 72 Q150 94 130 102Z" fill="#2f5a6e"/>
    <circle cx="168" cy="78" r="9" fill="#e8c39a"/>
    <g class="lantern-glow"><circle cx="172" cy="52" r="34" fill="#ffca6a" opacity="0.28"/></g>
    <path d="M160 66 L172 34 L184 66" stroke="#8a6420" stroke-width="4" fill="none"/>
    <rect x="156" y="64" width="32" height="42" rx="5" fill="#3a2c14"/>
    <rect x="161" y="69" width="22" height="32" rx="3" fill="#ffd98a"/>
    <path d="M172 76c3.5 5 5 8 5 11a5 5 0 1 1-10 0c0-3 1.5-6 5-11z" fill="#e2703a"/>
    <rect x="154" y="104" width="36" height="6" rx="3" fill="#8a6420"/>
  </svg>`;
}

const ENEMY_ART = {
  eel: `<path d="M20 170 Q60 90 110 120 Q160 150 150 80 Q145 40 180 30 L172 62 Q196 50 200 34 Q214 66 190 92 Q160 122 128 96 Q96 72 66 118 Q40 158 52 196 L30 200 Q14 190 20 170Z" fill="#3f7d6b"/>
    <path d="M20 170 Q60 90 110 120" stroke="#69b393" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="182" cy="52" r="6" fill="#ffe9a8"/><circle cx="184" cy="52" r="3" fill="#14232b"/>
    <path d="M196 66 l10 6 -12 4zM188 76 l8 8 -12 1z" fill="#e8e3d0"/>
    <circle cx="90" cy="112" r="5" fill="#2c5a4c"/><circle cx="118" cy="128" r="4" fill="#2c5a4c"/><circle cx="62" cy="140" r="4" fill="#2c5a4c"/>`,
  chorister: `<path d="M110 34 C84 34 72 58 74 88 L64 206 Q110 220 156 206 L146 88 C148 58 136 34 110 34Z" fill="#4a4460"/>
    <path d="M110 34 C84 34 72 58 74 88 L70 150 Q110 164 150 150 L146 88 C148 58 136 34 110 34Z" fill="#5a5474"/>
    <circle cx="110" cy="76" r="22" fill="#c9d4d6"/>
    <ellipse cx="110" cy="88" rx="7" ry="10" fill="#2a2438"/>
    <circle cx="101" cy="70" r="3" fill="#2a2438"/><circle cx="119" cy="70" r="3" fill="#2a2438"/>
    <path d="M86 52 Q110 38 134 52 L130 40 Q110 30 90 40Z" fill="#8a7f4d"/>
    <rect x="88" y="128" width="44" height="34" rx="3" fill="#d8cdb2" transform="rotate(-4 110 145)"/>
    <path d="M94 138h32M94 146h32M94 154h22" stroke="#7a6f52" stroke-width="3"/>
    <path d="M40 70 q6-12 14-14 M34 96 q8-10 16-10 M186 64 q-6-12-14-14" stroke="#9fd8e8" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  crab: `<path d="M110 60 C64 60 38 92 40 128 Q110 150 180 128 C182 92 156 60 110 60Z" fill="#8a5a33"/>
    <path d="M110 60 C64 60 38 92 40 128 Q110 146 180 128 C182 92 156 60 110 60Z" fill="#a06a3a"/>
    <path d="M66 78 Q110 64 154 78M56 104 Q110 88 164 104" stroke="#6e4525" stroke-width="6" fill="none"/>
    <circle cx="88" cy="52" r="9" fill="#e8e3d0"/><circle cx="132" cy="52" r="9" fill="#e8e3d0"/>
    <circle cx="88" cy="52" r="4" fill="#22303a"/><circle cx="132" cy="52" r="4" fill="#22303a"/>
    <path d="M84 60 L80 78M136 60 L140 78" stroke="#6e4525" stroke-width="7"/>
    <path d="M40 118 Q8 108 6 76 Q30 66 44 88 Q58 74 62 96 Q50 122 40 118Z" fill="#b57a42"/>
    <path d="M180 118 Q212 108 214 76 Q190 66 176 88 Q162 74 158 96 Q170 122 180 118Z" fill="#b57a42"/>
    <path d="M58 140 l-22 34M84 148 l-12 36M136 148 l12 36M162 140 l22 34" stroke="#6e4525" stroke-width="9" stroke-linecap="round"/>`,
  leech: `<path d="M110 30 C76 30 58 76 62 124 C65 168 84 202 110 202 C136 202 155 168 158 124 C162 76 144 30 110 30Z" fill="#6e3a52"/>
    <path d="M66 84 Q110 98 154 84M64 116 Q110 130 156 116M72 150 Q110 162 148 150" stroke="#532a3e" stroke-width="7" fill="none"/>
    <ellipse cx="110" cy="58" rx="17" ry="13" fill="#3d1f2e"/>
    <path d="M98 52 l5 9 5-9 5 9 5-9" stroke="#e8e3d0" stroke-width="3.4" fill="none"/>
    <circle cx="86" cy="104" r="5" fill="#8a4d68"/><circle cx="134" cy="104" r="5" fill="#8a4d68"/>
    <path d="M78 196 q6 12 16 12M142 196 q-6 12-16 12" stroke="#532a3e" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  wraith: `<path d="M110 22 C76 22 58 52 58 92 L50 150 Q110 168 170 150 L162 92 C162 52 144 22 110 22Z" fill="#7d8aa0"/>
    <path d="M110 22 C76 22 58 52 58 92 L54 128 Q110 144 166 128 L162 92 C162 52 144 22 110 22Z" fill="#97a6bc"/>
    <rect x="98" y="8" width="24" height="18" rx="6" fill="#5d6a80"/>
    <circle cx="88" cy="88" r="8" fill="#16222e"/><circle cx="132" cy="88" r="8" fill="#16222e"/>
    <circle cx="88" cy="88" r="3" fill="#ffd98a"/><circle cx="132" cy="88" r="3" fill="#ffd98a"/>
    <ellipse cx="110" cy="122" rx="10" ry="15" fill="#16222e"/>
    <path d="M58 150 q10 26 4 44 M86 158 q4 24-2 40 M134 158 q-4 24 2 40 M162 150 q-10 26-4 44" stroke="#7d8aa0" stroke-width="11" fill="none" stroke-linecap="round" opacity="0.75"/>
    <circle cx="110" cy="160" r="13" fill="#5d6a80"/>`,
  acolyte: `<path d="M110 30 C80 30 66 58 68 92 L58 208 Q110 222 162 208 L152 92 C154 58 140 30 110 30Z" fill="#2e5e63"/>
    <path d="M110 30 C80 30 66 58 68 92 L64 152 Q110 166 156 152 L152 92 C154 58 140 30 110 30Z" fill="#38727a"/>
    <circle cx="110" cy="74" r="21" fill="#b9d2d0"/>
    <path d="M89 70 Q110 52 131 70 L127 54 Q110 44 93 54Z" fill="#1f444a"/>
    <circle cx="102" cy="74" r="2.8" fill="#17303d"/><circle cx="118" cy="74" r="2.8" fill="#17303d"/>
    <path d="M102 88 Q110 84 118 88" stroke="#5d8a8c" stroke-width="2.6" fill="none"/>
    <path d="M70 120 Q44 132 40 158 M150 120 Q176 132 180 158" stroke="#2e5e63" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M28 168 q12-10 24 0 q12 10 24 0 M144 168 q12-10 24 0 q12 10 24 0" stroke="#6fc3d9" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="128" r="9" fill="#9fd8e8"/>`,
  cantor: `<path d="M110 26 C74 26 58 56 60 96 L48 214 Q110 230 172 214 L160 96 C162 56 146 26 110 26Z" fill="#3c3554"/>
    <path d="M110 26 C74 26 58 56 60 96 L54 160 Q110 176 166 160 L160 96 C162 56 146 26 110 26Z" fill="#4d4470"/>
    <circle cx="110" cy="72" r="24" fill="#d3dde2"/>
    <ellipse cx="110" cy="86" rx="8" ry="12" fill="#241e38"/>
    <circle cx="100" cy="66" r="3.4" fill="#241e38"/><circle cx="120" cy="66" r="3.4" fill="#241e38"/>
    <path d="M80 46 L92 24 L104 42 L110 18 L116 42 L128 24 L140 46 Q110 34 80 46Z" fill="#c9a227"/>
    <path d="M62 118 Q28 104 22 70 M158 118 Q192 104 198 70" stroke="#3c3554" stroke-width="19" fill="none" stroke-linecap="round"/>
    <path d="M22 70 l-6-22M198 70 l6-22" stroke="#d8cdb2" stroke-width="5" stroke-linecap="round"/>
    <circle cx="110" cy="140" r="13" fill="#c9a227"/><circle cx="110" cy="140" r="7" fill="#7a5c14"/>
    <path d="M84 178h52M90 194h40" stroke="#c9a227" stroke-width="5"/>`,
  leviathan: `<path d="M16 130 C16 76 66 44 122 48 C172 52 204 84 204 122 C204 158 168 188 116 190 C62 192 16 172 16 130Z" fill="#5d6a72"/>
    <path d="M16 130 C16 76 66 44 122 48 C172 52 204 84 204 122 L16 130Z" fill="#71828c"/>
    <path d="M30 148 Q110 172 196 140" stroke="#46545c" stroke-width="7" fill="none"/>
    <circle cx="164" cy="96" r="11" fill="#e8e3d0"/><circle cx="166" cy="96" r="5" fill="#16222e"/>
    <path d="M150 140 q28 14 50 2 l-8 16 q-24 6-42-6z" fill="#e8e3d0"/>
    <circle cx="88" cy="104" r="26" fill="none" stroke="#c9a227" stroke-width="8"/>
    <path d="M88 84v40M68 104h40M74 90l28 28M102 90l-28 28" stroke="#c9a227" stroke-width="6"/>
    <path d="M40 66 q-16-22-34-24 q8 22 24 32zM58 196 q-4 18-18 26 q18 2 30-10z" fill="#46545c"/>
    <path d="M120 52 q4-20 18-28 q4 18-6 30z" fill="#46545c"/>`,
  mother: `<path d="M110 14 C62 14 36 58 36 112 L26 186 Q110 208 194 186 L184 112 C184 58 158 14 110 14Z" fill="#8a6420"/>
    <path d="M110 14 C62 14 36 58 36 112 L32 152 Q110 172 188 152 L184 112 C184 58 158 14 110 14Z" fill="#b8862e"/>
    <path d="M48 78 Q110 58 172 78M42 122 Q110 102 178 122" stroke="#7a5516" stroke-width="7" fill="none"/>
    <rect x="92" y="0" width="36" height="24" rx="9" fill="#6e4f16"/>
    <circle cx="82" cy="104" r="10" fill="#241a08"/><circle cx="138" cy="104" r="10" fill="#241a08"/>
    <circle cx="82" cy="104" r="4" fill="#ffca6a"/><circle cx="138" cy="104" r="4" fill="#ffca6a"/>
    <path d="M74 142 Q110 162 146 142 Q138 168 110 170 Q82 168 74 142Z" fill="#241a08"/>
    <path d="M88 150 l6 12 6-10 6 12 6-12 6 10 6-12" stroke="#e8e3d0" stroke-width="4" fill="none"/>
    <circle cx="110" cy="196" r="17" fill="#6e4f16"/>
    <path d="M30 168 q-16 22-8 42 M190 168 q16 22 8 42" stroke="#8a6420" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M58 44 q10-14 26-16M162 44 q-10-14-26-16" stroke="#d9a441" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};

export function enemySvg(art) {
  const body = ENEMY_ART[art] || ENEMY_ART.eel;
  return `<svg viewBox="0 0 220 230" class="figure-svg" aria-hidden="true">
    <ellipse cx="110" cy="216" rx="66" ry="10" fill="#000" opacity="0.35"/>${body}</svg>`;
}

// Status chips shown under a combatant: [key, label, icon, color]
export const STATUS_INFO = {
  burn: ['Burn', 'flame', '#e2703a'],
  silt: ['Silt', 'drop', '#7fae5a'],
  dim: ['Dim', 'eye', '#9a8fc7'],
  exposed: ['Exposed', 'shard', '#d95f6a'],
  might: ['Might', 'sword', '#e8b93e'],
  flame: ['Flame', 'flame', '#ff9a3e'],
  dex: ['Dexterity', 'hand', '#6fc3d9'],
  waterlogged: ['Waterlogged', 'wave', '#5a8fc7'],
  block: ['Block', 'shield', '#8fb8d9'],
};
