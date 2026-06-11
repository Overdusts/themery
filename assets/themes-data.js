/* ============================================================
   THEMERY — theme manifest
   ------------------------------------------------------------
   To add your own theme:
     1. Create  themes/<your-slug>/index.html  (a self-contained
        demo page — any HTML/CSS/JS, no build step needed).
     2. Add one entry to the array below (or use the "+ Add theme"
        button in the gallery to generate both for you).
   That's it. The gallery picks it up on refresh.
   ============================================================ */
window.UIUX_THEMES = [
  {
    slug: "liquid-glass",
    name: "Liquid Glass",
    vibe: "Apple-grade frosted panels floating over a neon nebula — functional depth you can almost touch.",
    category: "futuristic",
    base: "dark",
    colors: ["#0B1024", "#6A00FF", "#00E5FF", "#FF2BD6", "#FFFFFF"],
    font: "Plus Jakarta Sans",
    tags: ["glassmorphism", "blur", "frosted", "apple", "gradient", "depth", "music"],
    dateAdded: "2026-06-08",
    featured: 1
  },
  {
    slug: "bento",
    name: "Bento Box",
    vibe: "Apple-keynote modular grid — calm rounded compartments that come alive on hover and scroll.",
    category: "minimal",
    base: "light",
    colors: ["#FAFAFA", "#FFFFFF", "#18181B", "#8B5CF6", "#E4E4E7"],
    font: "Inter",
    tags: ["bento", "grid", "modular", "saas", "dashboard", "clean"],
    dateAdded: "2026-03-02",
    featured: null
  },
  {
    slug: "neo-brutal",
    name: "Neo Brutal",
    vibe: "Gumroad-grade raw pop: thick black outlines, hard offset shadows, clashing fills, zero apologies.",
    category: "bold",
    base: "light",
    colors: ["#FFF8F0", "#000000", "#FFE600", "#FF90E8", "#C4B5FD"],
    font: "Space Grotesk",
    tags: ["neobrutalism", "brutalist", "outline", "hard-shadow", "loud", "indie"],
    dateAdded: "2026-03-02",
    featured: 2
  },
  {
    slug: "dopamine",
    name: "Dopamine Pop",
    vibe: "Y2K-fueled neon joy — saturated gradients and playful type doing the selling.",
    category: "playful",
    base: "light",
    colors: ["#FFFFFF", "#FF2BD6", "#7C00FF", "#00E5FF", "#FFE600"],
    font: "Unbounded",
    tags: ["dopamine", "neon", "gradient", "y2k", "vibrant", "social"],
    dateAdded: "2026-04-10",
    featured: null
  },
  {
    slug: "kinetic-type",
    name: "Kinetic Ink",
    vibe: "Type IS the layout — viewport-filling variable-font headlines that stretch, shift, and react.",
    category: "bold",
    base: "dark",
    colors: ["#0E0E0E", "#FAFAF5", "#FF3B00"],
    font: "Anybody",
    tags: ["typography", "kinetic", "variable-font", "editorial", "studio", "experimental"],
    dateAdded: "2026-06-05",
    featured: null
  },
  {
    slug: "neon-dusk",
    name: "Neon Dusk",
    vibe: "Cinematic sci-fi low light: near-black depths lit by electric violet-cyan glow pools.",
    category: "dark",
    base: "dark",
    colors: ["#0A0A12", "#101018", "#7C3AED", "#06B6D4", "#E6E6F0"],
    font: "Sora",
    tags: ["dark-mode", "glow", "neon", "ai", "sci-fi", "gradient-border"],
    dateAdded: "2026-04-02",
    featured: null
  },
  {
    slug: "paper-grain",
    name: "Paper Grain",
    vibe: "Imperfect by design — film grain, hand-drawn squiggles, and wonky rotation as proof a human made it.",
    category: "playful",
    base: "light",
    colors: ["#F5F0E8", "#2A2520", "#CC5959", "#7A8450", "#E0D5C5"],
    font: "Bricolage Grotesque",
    tags: ["grain", "texture", "hand-drawn", "organic", "warm", "journal"],
    dateAdded: "2026-04-18",
    featured: null
  },
  {
    slug: "y2k-chrome",
    name: "Chrome Y2K",
    vibe: "Pixel-perfect retrofuturism: chrome headline text, CRT scanlines, and an arcade grid horizon.",
    category: "retro",
    base: "dark",
    colors: ["#1A1033", "#C0C8D8", "#FF71CE", "#01CDFE", "#05FFA1"],
    font: "Press Start 2P",
    tags: ["y2k", "retro", "pixel", "chrome", "crt", "arcade", "vaporwave"],
    dateAdded: "2026-04-25",
    featured: null
  },
  {
    slug: "off-grid",
    name: "Off-Grid",
    vibe: "Anti-grid editorial collage — overlapping, rotated, diagonal; nothing aligns and everything works.",
    category: "experimental",
    base: "light",
    colors: ["#F4F1EC", "#1B1B1B", "#E63E21", "#274BDB"],
    font: "Archivo",
    tags: ["anti-design", "collage", "editorial", "overlap", "magazine", "asymmetric"],
    dateAdded: "2026-05-02",
    featured: null
  },
  {
    slug: "soft-editorial",
    name: "Quiet Editorial",
    vibe: "Print-magazine calm: warm whites, high-contrast serifs, hairline rules, room to breathe.",
    category: "elegant",
    base: "light",
    colors: ["#FAF7F2", "#1C1B19", "#B4654A", "#E5DED4", "#44403C"],
    font: "Fraunces",
    tags: ["editorial", "serif", "magazine", "minimal", "literary", "calm"],
    dateAdded: "2026-03-15",
    featured: null
  },
  {
    slug: "soft-ui",
    name: "Soft Touch",
    vibe: "Neumorphism grown up — sculpted, genuinely pressable surfaces without the contrast crimes.",
    category: "minimal",
    base: "light",
    colors: ["#E8ECF2", "#F4F7FB", "#5B7CFA", "#3A4255"],
    font: "Nunito",
    tags: ["neumorphism", "soft", "tactile", "3d", "smart-home", "controls"],
    dateAdded: "2026-05-09",
    featured: null
  },
  {
    slug: "blueprint",
    name: "Blueprint Mono",
    vibe: "The schematic shipped as the product — monospace everything, visible grid, FIG 01 labels, one signal color.",
    category: "minimal",
    base: "light",
    colors: ["#FAFAF7", "#111111", "#FF5C00", "#D8D8D2"],
    font: "JetBrains Mono",
    tags: ["monospace", "technical", "grid", "developer", "terminal", "docs"],
    dateAdded: "2026-05-16",
    featured: null
  },
  {
    slug: "sticker-bomb",
    name: "Sticker Bomb",
    vibe: "Scrapbook maximalism — die-cut stickers, washi tape, torn edges; loud, dense, art-directed chaos.",
    category: "playful",
    base: "light",
    colors: ["#FFFDF5", "#FF4D6D", "#FFD60A", "#06D6A0", "#118AB2"],
    font: "Archivo Black",
    tags: ["maximalism", "stickers", "scrapbook", "collage", "community", "loud"],
    dateAdded: "2026-05-22",
    featured: null
  },
  {
    slug: "terra",
    name: "Terra Firma",
    vibe: "Nature distilled: sand, clay, and moss with arches and slow curves — a place to breathe.",
    category: "elegant",
    base: "light",
    colors: ["#E8DCC8", "#FAF6EE", "#B4654A", "#7A8450", "#33302B"],
    font: "Lora",
    tags: ["organic", "earth-tones", "arches", "wellness", "nature", "calm"],
    dateAdded: "2026-05-27",
    featured: 4
  },
  {
    slug: "cloud-teal",
    name: "Transformative Teal",
    vibe: "2026's official palette in one theme: Cloud Dancer warmth grounded by deep teal.",
    category: "minimal",
    base: "light",
    colors: ["#F0EEE9", "#00585B", "#14B8A6", "#AADBC8", "#CC5959"],
    font: "Instrument Serif",
    tags: ["2026-palette", "teal", "pantone", "fintech", "serif", "fresh"],
    dateAdded: "2026-06-01",
    featured: null
  },
  {
    slug: "dark-matter",
    name: "Dark Matter",
    vibe: "Linear/Vercel-coded product dark: zinc-black elevation ladder, violet micro-glow, zero visual noise.",
    category: "dark",
    base: "dark",
    colors: ["#09090B", "#18181B", "#27272A", "#FAFAFA", "#8B5CF6"],
    font: "Geist",
    tags: ["dark-mode", "linear", "vercel", "product", "developer", "violet"],
    dateAdded: "2026-03-20",
    featured: 3
  }
];
