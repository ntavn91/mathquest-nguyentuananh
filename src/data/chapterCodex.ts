/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BOSS_PORTRAITS_URI, CHAPTER_BG_URI } from '../assets/svgArt';

export interface CodexChronicleSection {
  heading: string;
  era: string;
  body: string;
}

export interface CodexLandmark {
  name: string;
  aspect: string;
  description: string;
}

export interface CodexVanguardEntry {
  name: string;
  role: string;
  lore: string;
}

export interface CodexGuardianDossier {
  name: string;
  title: string;
  portrait: string;
  epithet: string;
  quote: string;
  originStory: string;
  signatureTrial: string;
  tacticalInsight: string;
  secretReflection: string;
  vanguard: CodexVanguardEntry[];
}

export interface ChapterCodexEntry {
  chapterId: number;
  roman: string;
  eraTag: string;
  realmName: string;
  shortName: string;
  arcaneDiscipline: string;
  climate: string;
  sacredRelic: string;
  bgImage: string;
  epigraph: string;
  history: CodexChronicleSection[];
  landmarks: CodexLandmark[];
  guardian: CodexGuardianDossier;
}

export const CHAPTER_CODEX_ENTRIES: ChapterCodexEntry[] = [
  {
    chapterId: 1,
    roman: 'I',
    eraTag: 'First Age · Crystalline Genesis',
    realmName: 'Valley of Crystal Numbers',
    shortName: 'Crystal Valley',
    arcaneDiscipline: 'Foundations of Arithmetic, Sets, Primes & Probability',
    climate: 'Crystalline Snowfall & Luminous Frost',
    sacredRelic: 'The Prism Lexicon of First Primes',
    bgImage: CHAPTER_BG_URI[1],
    epigraph:
      'Before empires raised stone, the first scholars carved numbers into glacial quartz so truth could never melt.',
    history: [
      {
        heading: 'The Freezing of the First Axiom',
        era: 'Dawn of the First Age',
        body: 'Centuries ago, when the northern rivers sang with unmeasured chaos, the Founder-Mathematicians gathered at the headwaters of the Glacier Basin. They inscribed the earliest laws of counting, sets, and prime factorization onto towering spires of clear quartz. As each theorem settled into harmony, the valley crystallized into an eternal amphitheater of blue light where every snowflake falls in sixfold symmetry.',
      },
      {
        heading: 'The Forty-Two Sanctuaries of Lexicon',
        era: 'Era of the Frost Archivists',
        body: 'Scholars from across the world pilgrimed to the Valley to learn the exact language of mathematics. Forty-two crystal shrines were erected along the canyon trail—each preserving a pillar of foundational vocabulary, from integers and fractions to early geometry and chance. When the Great Dissonance scattered travelers across the continent, the sanctuaries sealed themselves behind riddles that open only to minds able to name mathematical truth with precision.',
      },
      {
        heading: 'The Trial of the Awakening',
        era: 'Present Odyssey',
        body: 'Today, a gentle snowfall drifts over silent waterfalls while runes pulse beneath translucent ice. Every adventurer who steps onto the canyon path awakens dormant crystal resonance. Restoring all forty-two shrines rekindles the Prism Lexicon and summons the ancient warden who weighs certainty against chance at the canyon summit.',
      },
    ],
    landmarks: [
      {
        name: 'Spire of Indivisible Primes',
        aspect: 'Northern Overlook',
        description:
          'A cluster of sapphire obelisks etched with the infinite staircase of prime numbers; each column hums softly when a traveler speaks a true factor.',
      },
      {
        name: 'Mirrorfalls of Symmetry',
        aspect: 'Frozen Cataract',
        description:
          'Twin waterfalls frozen mid-descent whose reflective ice sheets illustrate congruence, perpendicular lines, and mirror geometry in living crystal.',
      },
      {
        name: 'Sanctum of the Twelve-Sided Die',
        aspect: 'Summit Shrine',
        description:
          'A vaulted glacial rotunda suspended above the valley floor where glowing polyhedra orbit in slow ellipses, testing probability and fair outcomes.',
      },
    ],
    guardian: {
      name: 'Guardian of Probability',
      title: 'Lord of Crystal Numbers',
      portrait: BOSS_PORTRAITS_URI[1],
      epithet: 'Warden of Certainty and Chance',
      quote:
        'Fortune favors the reckless only for a breath; reason masters every outcome before the die ever leaves the hand.',
      originStory:
        'Forged from the heart of the valley’s oldest glacial prism, the Guardian of Probability was awakened to ensure that no apprentice leaves the Crystal Valley relying on blind luck. Cloak woven from starlight frost and eyes cut like icosahedral gems, the Guardian observes every step along the forty-two sanctuaries, measuring patience as closely as speed.',
      signatureTrial:
        'Summons shifting crystalline illusions where outcomes appear deceptive at first glance, demanding clear recall of mathematical definitions and sample spaces under pressure.',
      tacticalInsight:
        'Read each vocabulary cue calmly and eliminate impossible options first—precision outlasts haste against the Lord of Crystal Numbers.',
      secretReflection:
        'When defeated, the Guardian bows and fractures its frost crown into forty-two beams of aurora light, acknowledging that your mastery rests not on chance, but on unshakable foundations.',
      vanguard: [
        {
          name: 'Crystal Golem',
          role: 'Construct',
          lore: 'Animated pillars of quartz that guard the lower bridges and respond only to exact arithmetic definitions.',
        },
        {
          name: 'Frost Sentinel',
          role: 'Elemental',
          lore: 'Silent ice knights patrolling the mid-canyon shrines, testing fractions, decimals, and integer signs.',
        },
        {
          name: 'Prism Wisp',
          role: 'Arcane Spirit',
          lore: 'Playful refractions of mountain light that weave riddles out of sets and early geometric shapes.',
        },
        {
          name: 'Shard Warden',
          role: 'Guardian',
          lore: 'Armored keepers of the upper ridge who clear the path to the Summit Sanctum.',
        },
      ],
    },
  },
  {
    chapterId: 2,
    roman: 'II',
    eraTag: 'Second Age · Skyward Geometry',
    realmName: 'The Abandoned City',
    shortName: 'Abandoned City',
    arcaneDiscipline: 'Parallel Lines, Sacred Angles, Triangles & Rational Logic',
    climate: 'High-Altitude Clouds & Golden Sunbeams',
    sacredRelic: 'The Celestial Sextant of 180 Degrees',
    bgImage: CHAPTER_BG_URI[2],
    epigraph:
      'Though its builders ascended beyond the clouds, every marble arch still remembers the exact angle that holds the sky.',
    history: [
      {
        heading: 'The Metropolis Above the Mist',
        era: 'Height of the Second Age',
        body: 'Built atop floating limestone plateaus anchored by geometric ley-lines, the Sky City was once the grandest observatory of the known world. Its architects refused mortar and iron; instead, they balanced colonnades, aqueducts, and domed libraries solely through parallel symmetry, supplementary arcs, and the immutable law that every triangle sums to one hundred and eighty degrees.',
      },
      {
        heading: 'The Silence of the Architects',
        era: 'The Great Ascent',
        body: 'In a single solstice night, the city’s master geometers vanished into the upper firmament, leaving behind open blueprints carved in brass and marble sundials still aligned to forgotten constellations. Without living voices to recite their proofs, the avenues fell quiet and drifting clouds crept through the grand plazas, earning the sky-citadel its solemn name: The Abandoned City.',
      },
      {
        heading: 'Reawakening the Brass Astrolabes',
        era: 'Present Odyssey',
        body: 'Each time an explorer deciphers a geometric principle along the ruined skyways, sunbeams pierce the cloudbank and illuminate dormant marble reliefs. Only a strategist who restores the harmony of angles, triangles, and rational equations can unlock the High Observatory where the stone sentinel still keeps its vigil.',
      },
    ],
    landmarks: [
      {
        name: 'Avenue of Eternal Parallels',
        aspect: 'Central Promenade',
        description:
          'Two mile-long rows of ivory columns cut by a golden transversal bridge; standing at the intersection reveals alternating interior beams of sunlight.',
      },
      {
        name: 'Amphitheater of the Triangle',
        aspect: 'Eastern Terrace',
        description:
          'A three-cornered marble forum where whispers from any vertex travel cleanly to the exact midpoint of the opposite wall.',
      },
      {
        name: 'Observatory of the Broken Sundial',
        aspect: 'Crown Citadel',
        description:
          'The highest ruined dome above the clouds, housing giant interlocking brass protractors watched over by the Sentinel of Angles.',
      },
    ],
    guardian: {
      name: 'Sentinel of Angles',
      title: 'Guardian of Lost Ruins',
      portrait: BOSS_PORTRAITS_URI[2],
      epithet: 'Architect of the Unbroken Line',
      quote:
        'A tower tilts by a single degree and falls to dust. Measure truly, traveler, or step back into the clouds.',
      originStory:
        'Carved from star-veined marble and bound with celestial bronze, the Sentinel of Angles was the final creation left behind by the vanished architects. For ages it has stood motionless above the Observatory Plaza, waking only when footsteps echo up the skyward stairs to ensure the sacred blueprints of geometry are never claimed by careless hands.',
      signatureTrial:
        'Casts radiant golden transversals across the arena, demanding swift recognition of angle relationships, polygon theorems, and rational deductions.',
      tacticalInsight:
        'Visualize the figure before answering—vertical, supplementary, and triangle-sum symmetries reveal the truth in seconds.',
      secretReflection:
        'Upon yielding to your logic, the Sentinel lowers its bronze compass-blade and ignites every beacon across the cloud-city, welcoming you as an Honorary Architect of the Sky.',
      vanguard: [
        {
          name: 'Marble Automaton',
          role: 'Ancient Construct',
          lore: 'Clockwork stone guardians that march in crisp geometric formations across the lower courtyards.',
        },
        {
          name: 'Skyline Gargoyle',
          role: 'Stone Sentinel',
          lore: 'Perched upon weathered pediments, testing travelers on parallel rays and angle bisectors.',
        },
        {
          name: 'Chrono Phantom',
          role: 'Astral Shade',
          lore: 'Luminous echoes of former astronomers who whisper riddles of rational numbers and exponents.',
        },
        {
          name: 'Angle Archon',
          role: 'Geometric Guardian',
          lore: 'Winged brass constructs guarding the final bridge to the Observatory Dome.',
        },
      ],
    },
  },
  {
    chapterId: 3,
    roman: 'III',
    eraTag: 'Third Age · Twilight Equilibrium',
    realmName: 'Swamp of Whispering Mists',
    shortName: 'Whispering Swamp',
    arcaneDiscipline: 'Ratios, Proportions, Algebraic Identities & Equilibrium',
    climate: 'Mist Rain & Bioluminescent Spores',
    sacredRelic: 'The Twin Scales of Constant Harmony',
    bgImage: CHAPTER_BG_URI[3],
    epigraph:
      'In the violet marsh, nothing rises without another weight descending; know the ratio, and even deep water bears your step.',
    history: [
      {
        heading: 'The Sinking of the Alchemists’ Causeway',
        era: 'Early Third Age',
        body: 'Long before mist draped the southern basin, natural philosophers built grand waterwheels and counterweight bridges across the twilight wetlands. Every sluice gate and lantern-barge operated through exact proportionality—when one wheel doubled its turn, its partner halved its load. When impatient raiders broke the master counterweights, half the causeway sank beneath glowing reeds.',
      },
      {
        heading: 'The Whispering Spores of Balance',
        era: 'Age of the Twilight Marsh',
        body: 'Out of the submerged arcane reservoirs bloomed bioluminescent lotuses and drifting violet spores that preserve the voices of ancient debates. Travelers report hearing faint murmurs of ratios, polynomials, and geometric similarities rising from the mist. The stepping stones remain buoyant only for minds that keep both sides of an equation in perfect balance.',
      },
      {
        heading: 'Crossing to the Lotus Sanctuary',
        era: 'Present Odyssey',
        body: 'Lantern-lit bridges wind through emerald waters toward the sunken rotunda at the heart of the marsh. With each solved trial, glowing lilies surface along the trail, restoring equilibrium to the wetlands and opening the sanctum of the ancient master who weighs every deed on bronze scales.',
      },
    ],
    landmarks: [
      {
        name: 'Waterwheels of Inverse Flow',
        aspect: 'Western Sluice',
        description:
          'Moss-covered wooden turbines turning in opposing rhythms, demonstrating how speed and time trade places across constant work.',
      },
      {
        name: 'Causeway of Luminous Lotuses',
        aspect: 'Misty Crossing',
        description:
          'Floating stepping stones encircled by glowing teal blossoms that rise higher whenever an explorer balances algebraic factors cleanly.',
      },
      {
        name: 'Hall of the Hanging Scales',
        aspect: 'Sunken Rotunda',
        description:
          'A twilight temple of obsidian pillars where giant suspended bronze pans measure truth against illusion beneath a canopy of spores.',
      },
    ],
    guardian: {
      name: 'Keeper of Scales',
      title: 'Ancient Master of Balance',
      portrait: BOSS_PORTRAITS_URI[3],
      epithet: 'Arbiter of Proportion and Poise',
      quote:
        'Tip a single grain without accounting for its twin, and the marsh claims the bridge. Show me true equilibrium.',
      originStory:
        'Once the chief arbiter of the Alchemists’ Guild, the Keeper of Scales fused spirit and lantern-flame with the marshland itself to protect the Twin Scales after the Great Fracture. Draped in twilight silk and wreathed in emerald spores, the Keeper speaks softly, testing whether an adventurer understands how changing one quantity transforms the whole system.',
      signatureTrial:
        'Weaves mirrored illusions of direct and inverse variation alongside algebraic transformations, penalizing careless sign flips or unbalanced ratios.',
      tacticalInsight:
        'Check how both sides scale together—identifying the invariant constant or common factor breaks the mist instantly.',
      secretReflection:
        'When equilibrium is achieved, the Keeper releases a tide of silver fireflies across the swamp, clearing the fog to reveal a gleaming roadway toward the Golden Labyrinth.',
      vanguard: [
        {
          name: 'Spore Stalker',
          role: 'Venom Fiend',
          lore: 'Bioluminescent marsh prowlers that guard the outer docks and test foundational ratio reasoning.',
        },
        {
          name: 'Mist Wraith',
          role: 'Shadow Spirit',
          lore: 'Shifting silhouettes woven from twilight fog that challenge algebraic factoring and identities.',
        },
        {
          name: 'Bog Hydra',
          role: 'Swamp Beast',
          lore: 'A multi-headed guardian of the floodgates whose heads multiply unless cut by clean simplification.',
        },
        {
          name: 'Runic Hexmage',
          role: 'Hex Caster',
          lore: 'Twilight enchanters guarding the final stepping stones before the Hall of Hanging Scales.',
        },
      ],
    },
  },
  {
    chapterId: 4,
    roman: 'IV',
    eraTag: 'Fourth Age · Sovereign Synthesis',
    realmName: 'Labyrinth of Golden Wisdom',
    shortName: 'Golden Labyrinth',
    arcaneDiscipline: 'Polynomials, Quadratics, Systems, Trigonometry & Synthesis',
    climate: 'Golden Wisdom Embers & Arcane Runes',
    sacredRelic: 'The Eternal Crown of the Unknown Variable x',
    bgImage: CHAPTER_BG_URI[4],
    epigraph:
      'Every corridor bends back upon itself until you name the hidden x; once solved, the labyrinth turns into a straight road of gold.',
    history: [
      {
        heading: 'The Vault of Infinite Libraries',
        era: 'Zenith of the Fourth Age',
        body: 'At the convergence of all mathematical ley-lines stands the Labyrinth of Golden Wisdom—a luminous citadel of terraced libraries, rotating astrolabe vaults, and amber-lit corridors. Generations of grand scholars sealed their deepest discoveries here: quadratic curves, systems of equations, trigonometric harmonies, and single-variable polynomials capable of describing the motion of stars.',
      },
      {
        heading: 'The Shifting Halls of x',
        era: 'The Sovereign Decree',
        body: 'To keep the citadel’s wisdom from becoming mere rote memorization, the Grand Archsage enchanted the labyrinth walls to rearrange themselves according to algebraic degree and roots. Only challengers who synthesize everything learned across the Crystal Valley, Abandoned City, and Whispering Swamp can thread the golden vaults without losing their bearings.',
      },
      {
        heading: 'The Summit of the Odyssey',
        era: 'Present Odyssey',
        body: 'Warm golden embers drift through towering arched shelves as the final doors swing open. Every trial conquered illuminates a constellation on the Vault ceiling, leading straight to the Astrolabe Throne where the Grand Archsage awaits the next champion worthy of the Eternal Crown.',
      },
    ],
    landmarks: [
      {
        name: 'Gallery of Parabolic Arches',
        aspect: 'First Vault Ring',
        description:
          'Soaring gilded arches shaped as exact quadratic curves whose glowing foci reveal the roots and vertices etched into the marble floor.',
      },
      {
        name: 'Chamber of Intersecting Lines',
        aspect: 'Heart of the Maze',
        description:
          'A circular mirror-hall where beams of amber light cross at unique coordinate solutions, illustrating systems of equations in radiant motion.',
      },
      {
        name: 'The Astrolabe Throne',
        aspect: 'Inner Sanctum',
        description:
          'A colossal rotating sphere of filigree gold suspended in starlight, where the Grand Archsage conducts the culminating trial of the Odyssey.',
      },
    ],
    guardian: {
      name: 'Grand Archsage',
      title: 'Sovereign of Algebra',
      portrait: BOSS_PORTRAITS_URI[4],
      epithet: 'Keeper of the Eternal Crown',
      quote:
        'You have named the crystals, measured the sky, and balanced the mist. Now unite them all—and claim the crown of reason.',
      originStory:
        'The timeless founder of the Hall of Champions, the Grand Archsage has guided generations of scholars across the four realms. Neither tyrant nor monster, the Archsage serves as the ultimate mentor-adversary, wielding the full symphony of polynomials, roots, and geometric synthesis to forge true mathematical champions.',
      signatureTrial:
        'Unleashes radiant multi-step algebraic and geometric challenges inside the rotating Astrolabe Sanctum, testing mastery across the entire curriculum.',
      tacticalInsight:
        'Break complex expressions into structured steps—spot standard forms, discriminant cues, and exact identities to strike decisively.',
      secretReflection:
        'With a proud smile, the Grand Archsage places the Eternal Crown of Golden Wisdom upon your brow and opens the Star-Archive, inscribing your hero’s name among the legends of the Odyssey.',
      vanguard: [
        {
          name: 'Gilded Minotaur',
          role: 'Vault Guardian',
          lore: 'Armored brass sentinels patrolling the outer library intersections and guarding quadratic scrolls.',
        },
        {
          name: 'Astrolabe Sphinx',
          role: 'Riddle Warden',
          lore: 'Crowned marble sphinxes that pose trigonometric and circle-theorem riddles at vaulted doors.',
        },
        {
          name: 'Solar Knight',
          role: 'Radiant Construct',
          lore: 'Luminous paladins forged from golden runes who test precision with roots and radicals.',
        },
        {
          name: 'Polynomial Drake',
          role: 'Elder Wyrm',
          lore: 'A majestic winged guardian of the inner treasury whose scales gleam with high-degree equations.',
        },
      ],
    },
  },
];
