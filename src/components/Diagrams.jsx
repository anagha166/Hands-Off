export function KitchenDiagram() {
  return (
    <svg viewBox="0 0 880 540" role="img" aria-label="Tiramisu plating cross-section" className="h-auto w-full">
      <rect width="880" height="540" fill="#f7f4ec" />
      <text x="36" y="42" fill="#14181c" fontSize="28" fontFamily="IBM Plex Mono, monospace">PLATING / CROSS SECTION</text>
      <text x="36" y="70" fill="#5c564c" fontSize="16" fontFamily="Atkinson Hyperlegible, sans-serif">Dish seen from the side. Zoom to read the dip note.</text>
      <g transform="translate(70,110)">
        <path d="M40 340 h640 l-28 36 h-584 z" fill="#d7c4a3" stroke="#14181c" strokeWidth="4" />
        <rect x="78" y="292" width="560" height="48" fill="#6b3a22" stroke="#14181c" strokeWidth="3" />
        <rect x="78" y="228" width="560" height="64" fill="#f3ead7" stroke="#14181c" strokeWidth="3" />
        <rect x="78" y="176" width="560" height="52" fill="#6b3a22" stroke="#14181c" strokeWidth="3" />
        <rect x="78" y="112" width="560" height="64" fill="#f3ead7" stroke="#14181c" strokeWidth="3" />
        <rect x="78" y="92" width="560" height="20" fill="#3a2418" />
        <g fill="#2a1a12">
          {Array.from({ length: 18 }, (_, index) => (
            <circle key={index} cx={100 + index * 30} cy={100} r="3" />
          ))}
        </g>
        <text x="96" y="150" fill="#14181c" fontSize="20" fontFamily="Atkinson Hyperlegible, sans-serif">Mascarpone cream</text>
        <text x="96" y="208" fill="#f6f3ea" fontSize="20" fontFamily="Atkinson Hyperlegible, sans-serif">Espresso ladyfingers</text>
        <text x="96" y="268" fill="#14181c" fontSize="20" fontFamily="Atkinson Hyperlegible, sans-serif">Mascarpone cream</text>
        <text x="96" y="322" fill="#f6f3ea" fontSize="20" fontFamily="Atkinson Hyperlegible, sans-serif">Espresso ladyfingers</text>
      </g>
      <g fontFamily="Atkinson Hyperlegible, sans-serif" fill="#14181c">
        <line x1="690" y1="200" x2="760" y2="150" stroke="#14181c" strokeWidth="2" />
        <text x="768" y="146" fontSize="22">Cocoa + chocolate</text>
        <line x1="120" y1="430" x2="120" y2="470" stroke="#14181c" strokeWidth="2" />
        <text x="132" y="490" fontSize="22">Clean the rim before chilling</text>
      </g>
      <g transform="translate(36,500)">
        <rect width="280" height="28" fill="#ffe14a" />
        <text x="10" y="20" fontSize="16" fontFamily="IBM Plex Mono, monospace">DIP 1 SECOND PER SIDE</text>
      </g>
    </svg>
  )
}

export function WorkshopDiagram() {
  return (
    <svg viewBox="0 0 960 640" role="img" aria-label="Limit switch wiring schematic" className="h-auto w-full">
      <rect width="960" height="640" fill="#f4f7f8" />
      <text x="28" y="36" fill="#14181c" fontSize="26" fontFamily="IBM Plex Mono, monospace">LIMIT HARNESS · REV A</text>
      <text x="28" y="62" fill="#3d4a55" fontSize="16" fontFamily="Atkinson Hyperlegible, sans-serif">5 V logic on the left. 24 V interlock stays on its own rail.</text>

      <g stroke="#14181c" fill="none" strokeWidth="3">
        <rect x="40" y="100" width="200" height="250" />
        <rect x="300" y="120" width="70" height="28" />
        <rect x="470" y="150" width="150" height="90" />
        <rect x="700" y="110" width="210" height="150" />
        <path d="M240 160 H300" />
        <path d="M370 134 H470" />
        <path d="M620 190 H700" />
        <path d="M240 250 H470" />
        <path d="M545 240 V330 H805 V260" />
      </g>

      <g fill="#14181c" fontFamily="IBM Plex Mono, monospace">
        <text x="58" y="132" fontSize="20">J1 CONTROLLER</text>
        <text x="58" y="170" fontSize="18">+5 V</text>
        <text x="58" y="210" fontSize="18">SIG</text>
        <text x="58" y="250" fontSize="18">GND</text>
        <text x="58" y="300" fontSize="18">SHIELD</text>
        <text x="308" y="112" fontSize="16">R1 10k</text>
        <text x="488" y="180" fontSize="18">S1 LIMIT</text>
        <text x="488" y="206" fontSize="16">NO — YEL</text>
        <text x="488" y="228" fontSize="16">COM — BLK</text>
        <text x="718" y="142" fontSize="18">K1 INTERLOCK</text>
        <text x="718" y="170" fontSize="16">COIL 24 V</text>
        <text x="718" y="196" fontSize="16">SPINDLE EN</text>
        <text x="718" y="230" fontSize="16">NC PARKED · WHT</text>
      </g>

      <g fill="#14181c" fontFamily="Atkinson Hyperlegible, sans-serif" fontSize="18">
        <text x="300" y="280">Pull-up holds SIG high</text>
        <text x="300" y="304">while the switch is open.</text>
        <text x="700" y="300">Do not land 24 V</text>
        <text x="700" y="324">on the J1 header.</text>
      </g>

      <g transform="translate(28,430)">
        <rect width="904" height="180" fill="none" stroke="#14181c" strokeWidth="2" />
        <text x="16" y="32" fontFamily="IBM Plex Mono, monospace" fontSize="18" fill="#14181c">TITLE BLOCK</text>
        <text x="16" y="68" fontFamily="Atkinson Hyperlegible, sans-serif" fontSize="22" fill="#14181c">Primary torque · spindle clamp 4.0 N·m</text>
        <text x="16" y="100" fontFamily="Atkinson Hyperlegible, sans-serif" fontSize="22" fill="#14181c">M3 brackets 1.1 N·m · M4 rail 2.5 N·m</text>
        <text x="16" y="132" fontFamily="Atkinson Hyperlegible, sans-serif" fontSize="22" fill="#14181c">Iron 350 °C · 0.6 mm 63/37 · 22 AWG</text>
        <text x="16" y="164" fontFamily="Atkinson Hyperlegible, sans-serif" fontSize="22" fill="#14181c">Wire colors: yellow NO, black common, white NC parked</text>
      </g>
    </svg>
  )
}
