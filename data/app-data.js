/* Custom Elden Ring Companion Metadata */
window.APP_DATA = {
  "playstyles": [
    {
      "id": "aggressive",
      "name": "Aggressive / Pressure",
      "shortName": "Aggressive",
      "tagline": "Stay in melee range, chain stance breaks, and punish every recovery frame.",
      "description": "Prioritizes sustained damage output, high Vigor for trading hits, and deep Stamina reserves to maintain pressure and stagger bosses.",
      "weights": {
        "vigor": 0.3,
        "mind": 0.08,
        "endurance": 0.22,
        "primary": 0.34,
        "secondary": 0.06
      },
      "minTargets": {
        "vigor": 40,
        "mind": 14,
        "endurance": 25
      },
      "preferredArchetypes": [
        "Katana",
        "Curved Sword",
        "Twinblade",
        "Greatsword",
        "Axe",
        "Fist",
        "Claw"
      ],
      "recommendedTalismans": [
        "Green Turtle Talisman",
        "Winged Sword Insignia",
        "Shard of Alexander",
        "Dragoncrest Greatshield Talisman"
      ],
      "combatLoop": [
        {
          "phase": "1. Opening",
          "action": "Close distance immediately with a sprint or jump attack before the boss settles into ranged patterns."
        },
        {
          "phase": "2. Neutral Pressure",
          "action": "Roll forward-left into swings to stay glued to the boss's flank, weaving fast light hits or charged heavies between combos."
        },
        {
          "phase": "3. Stagger & Punish",
          "action": "Exploit poise breaks with your signature Ash of War or a critical riposte, then apply immediate wake-up pressure."
        },
        {
          "phase": "4. Reset",
          "action": "Keep 25% stamina in reserve for an emergency roll out; drink Crimson Flasks strictly during boss recovery animations."
        }
      ],
      "tacticalTips": [
        "Dodge toward the attacking limb instead of rolling backward—boss gap-closers punish panic backrolls.",
        "Mix jumping R2s with your Ash of War to keep hidden poise meter from regenerating.",
        "Invest in at least 51 Poise from armor so stray light attacks do not interrupt your trades."
      ]
    },
    {
      "id": "cautious",
      "name": "Cautious / Spacing",
      "shortName": "Cautious",
      "tagline": "Control distance, bait punishable finishers, and strike with surgical precision.",
      "description": "Emphasizes disciplined spacing, high Vigor safety margins, and deliberate single-hit or Ash of War punishes after reading full boss combos.",
      "weights": {
        "vigor": 0.34,
        "mind": 0.14,
        "endurance": 0.18,
        "primary": 0.3,
        "secondary": 0.04
      },
      "minTargets": {
        "vigor": 45,
        "mind": 18,
        "endurance": 22
      },
      "preferredArchetypes": [
        "Halberd",
        "Spear",
        "Heavy Thrusting Sword",
        "Katana",
        "Greatsword",
        "Whip"
      ],
      "recommendedTalismans": [
        "Crimson Amber Medallion",
        "Dragoncrest Greatshield Talisman",
        "Ritual Shield Talisman",
        "Spear Talisman"
      ],
      "combatLoop": [
        {
          "phase": "1. Opening",
          "action": "Establish mid-range spacing where you can walk out of short sweeps and bait predictable lunging attacks."
        },
        {
          "phase": "2. Bait & Read",
          "action": "Stay unlocked or strafe laterally to avoid combo extenders without burning unnecessary stamina on early rolls."
        },
        {
          "phase": "3. Clean Punish",
          "action": "Commit to one high-value poke, running attack, or ranged Ash of War strictly after a confirmed combo finisher."
        },
        {
          "phase": "4. Disengage",
          "action": "Reset back to mid-range immediately after landing your hit—never get greedy for an unverified extra swing."
        }
      ],
      "tacticalTips": [
        "Use thrusting or long-reach attacks to clip recovery windows safely outside the boss's close-range hitbox.",
        "Keep a medium or light equip load so dodge distance cleanly clears AoE shockwaves.",
        "Heal only after baiting a long recovery slam—healing in neutral triggers input-read punish thrusts."
      ]
    },
    {
      "id": "guard-counter",
      "name": "Guard Counter / Tank",
      "shortName": "Guard Counter",
      "tagline": "Absorb blows with high guard boost and retaliate with devastating stance-breaking counters.",
      "description": "Built around heavy Endurance, high Vigor, and sturdy blocking setups that turn aggressive boss flurries into rapid critical ripostes.",
      "weights": {
        "vigor": 0.32,
        "mind": 0.08,
        "endurance": 0.28,
        "primary": 0.28,
        "secondary": 0.04
      },
      "minTargets": {
        "vigor": 45,
        "mind": 12,
        "endurance": 32
      },
      "preferredArchetypes": [
        "Colossal Sword",
        "Colossal Weapon",
        "Great Hammer",
        "Greatsword",
        "Spear",
        "Straight Sword"
      ],
      "recommendedTalismans": [
        "Curved Sword Talisman",
        "Greatshield Talisman",
        "Great-Jar's Arsenal",
        "Green Turtle Talisman"
      ],
      "combatLoop": [
        {
          "phase": "1. Opening",
          "action": "Hold guard at medium range to gauge combo length; drop your shield between swings to accelerate stamina recovery."
        },
        {
          "phase": "2. Absorb Final Hit",
          "action": "Block the final strike of a boss's string rather than the first hit so your counter is not interrupted mid-swing."
        },
        {
          "phase": "3. Guard Counter",
          "action": "Trigger an immediate heavy Guard Counter (R2) for massive stance damage, chaining into a critical hit on stagger."
        },
        {
          "phase": "4. Stamina Reset",
          "action": "Lower your guard immediately after the counter lands and strafe to let stamina regenerate before the next volley."
        }
      ],
      "tacticalTips": [
        "Pair a 100% physical block shield (or high-guard colossal weapon) with Curved Sword Talisman for +20% counter damage.",
        "Watch for grab attacks and heavy elemental AoEs—dodge those instead of trying to block them.",
        "Aim for 30+ Endurance so you stay at Medium Load even with heavy armor and a sturdy shield."
      ]
    },
    {
      "id": "spellblade",
      "name": "Spellblade / Hybrid",
      "shortName": "Spellblade",
      "tagline": "Weave ranged sorceries, incantations, or elemental weapon arts with crisp melee finishers.",
      "description": "Balances high primary casting/elemental scaling with generous Mind for sustained FP output and enough Vigor to survive sudden gap closers.",
      "weights": {
        "vigor": 0.26,
        "mind": 0.22,
        "endurance": 0.13,
        "primary": 0.33,
        "secondary": 0.06
      },
      "minTargets": {
        "vigor": 35,
        "mind": 26,
        "endurance": 18
      },
      "preferredArchetypes": [
        "Katana",
        "Straight Sword",
        "Glintstone Staff",
        "Sacred Seal",
        "Greatsword",
        "Curved Greatsword"
      ],
      "recommendedTalismans": [
        "Radagon Icon",
        "Carian Filigreed Crest",
        "Shard of Alexander",
        "Graven-Mass Talisman"
      ],
      "combatLoop": [
        {
          "phase": "1. Opening",
          "action": "Apply pre-fight buffs (Golden Vow / Terra Magica / Physick) and open with a delayed or high-tracking cast."
        },
        {
          "phase": "2. Mid-Range Zoning",
          "action": "Pressure the boss with fast spells or weapon arts while backpedaling to maintain clear sightlines."
        },
        {
          "phase": "3. Melee Punish",
          "action": "When the boss closes distance, roll cleanly and weave melee strikes or weapon skills to conserve FP and build stance damage."
        },
        {
          "phase": "4. FP Economy",
          "action": "Drink Cerulean Flasks during safe phase transitions; stop Mind investment at 38 where one +12 flask fills your entire bar."
        }
      ],
      "tacticalTips": [
        "Carry at least one fast, low-FP spell (e.g., Carian Slicer or Catch Flame) for agile bosses that dodge slow projectiles.",
        "Radagon Icon adds 30 virtual Dexterity to cast speed, tightening punishable recovery frames.",
        "Always carry a physical or alternate-elemental damage backup for magic- or holy-resistant bosses."
      ]
    },
    {
      "id": "status-bleed",
      "name": "Status / Relentless Proc",
      "shortName": "Status / Bleed",
      "tagline": "Stack Hemorrhage, Frostbite, or Scarlet Rot rapidly to shred massive boss health pools.",
      "description": "Leverages multi-hit weapon movesets and Arcane/Dexterity investment to trigger percentage-based HP bursts against high-health bosses.",
      "weights": {
        "vigor": 0.28,
        "mind": 0.12,
        "endurance": 0.19,
        "primary": 0.31,
        "secondary": 0.1
      },
      "minTargets": {
        "vigor": 40,
        "mind": 16,
        "endurance": 22
      },
      "preferredArchetypes": [
        "Katana",
        "Twinblade",
        "Curved Sword",
        "Claw",
        "Dagger",
        "Polearm"
      ],
      "recommendedTalismans": [
        "Lord of Blood's Exultation",
        "Rotten Winged Sword Insignia",
        "Millicent's Prosthesis",
        "Dragoncrest Greatshield Talisman"
      ],
      "combatLoop": [
        {
          "phase": "1. Opening",
          "action": "Trigger weapon buffs (Seppuku / Bloodflame Blade / Freezing Grease) before stepping into melee range."
        },
        {
          "phase": "2. Rapid Buildup",
          "action": "Chain running attacks, powerstanced jumps, or fast multi-hit weapon arts before the boss's status bar decays."
        },
        {
          "phase": "3. Burst Window",
          "action": "Capitalize on the brief flinch and damage aura buff right after Hemorrhage or Frostbite triggers."
        },
        {
          "phase": "4. Adaptation",
          "action": "Against status-immune enemies (gargoyles, final bosses), pivot to raw physical/Occult AR and poise-breaking heavies."
        }
      ],
      "tacticalTips": [
        "Arcane hits its primary status-buildup soft cap at 45 and secondary cap at 60—reinvest excess points into Vigor or Dexterity.",
        "Throwing knives or Fan Daggers keep pressure on bosses so status buildup does not tick down during disengages.",
        "Pair Frostbite with a brief Fire hit to reset frost cooldowns, or stack Bleed + Frost simultaneously."
      ]
    }
  ],
  "bossMatchups": [
    {
      "name": "Margit, the Fell Omen",
      "aliases": [
        "Margit"
      ],
      "region": "Limgrave",
      "weaknesses": [
        "Slash",
        "Bleed",
        "Frost",
        "Poise"
      ],
      "resistances": [
        "Holy"
      ],
      "pace": "medium",
      "poiseProfile": "low",
      "favorsPlaystyles": [
        "aggressive",
        "guard-counter",
        "status-bleed"
      ],
      "punishesPlaystyles": [
        "cautious"
      ],
      "tacticalNote": "Delayed overhead cane swings punish panic rolls; roll late into his left hip and stagger him quickly with heavies or bleed."
    },
    {
      "name": "Godrick the Grafted",
      "aliases": [
        "Godrick"
      ],
      "region": "Stormveil Castle",
      "weaknesses": [
        "Bleed",
        "Frost",
        "Standard",
        "Fire"
      ],
      "resistances": [
        "Holy"
      ],
      "pace": "slow",
      "poiseProfile": "medium",
      "favorsPlaystyles": [
        "aggressive",
        "spellblade",
        "status-bleed"
      ],
      "punishesPlaystyles": [],
      "tacticalNote": "Wide openings after his whirlwind and dragon-flame sweeps reward aggressive melee punishes and jump attacks over earthshaker waves."
    },
    {
      "name": "Tree Sentinel",
      "aliases": [
        "Tree Sentinel"
      ],
      "region": "Limgrave",
      "weaknesses": [
        "Lightning",
        "Pierce",
        "Poise"
      ],
      "resistances": [
        "Holy"
      ],
      "pace": "medium",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "cautious",
        "guard-counter"
      ],
      "punishesPlaystyles": [
        "spellblade"
      ],
      "tacticalNote": "Stay on his halberd side to avoid shield bashes; watch for his Golden Retaliation shield reflecting slow magic projectiles."
    },
    {
      "name": "Rennala, Queen of the Full Moon",
      "aliases": [
        "Rennala"
      ],
      "region": "Liurnia of the Lakes",
      "weaknesses": [
        "Physical",
        "Slash",
        "Bleed",
        "Poise"
      ],
      "resistances": [
        "Magic"
      ],
      "pace": "slow",
      "poiseProfile": "low",
      "favorsPlaystyles": [
        "aggressive",
        "status-bleed"
      ],
      "punishesPlaystyles": [
        "spellblade"
      ],
      "tacticalNote": "80% Magic negation cripples pure sorcery; sprint straight past her Comet Azur opener and stunlock her low-poise frame with physical swings."
    },
    {
      "name": "Starscourge Radahn",
      "aliases": [
        "Radahn",
        "Starscourge Radahn"
      ],
      "region": "Caelid",
      "weaknesses": [
        "Scarlet Rot",
        "Bleed",
        "Pierce",
        "Frost"
      ],
      "resistances": [
        "Holy"
      ],
      "pace": "fast",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "status-bleed",
        "cautious"
      ],
      "punishesPlaystyles": [
        "guard-counter"
      ],
      "tacticalNote": "Hug his flank under the greatswords to evade wide arcs; heavy gravity combos shred shields if you try to block everything."
    },
    {
      "name": "Ancestor Spirit",
      "aliases": [
        "Regal Ancestor Spirit",
        "Ancestor Spirit"
      ],
      "region": "Siofra River",
      "weaknesses": [
        "Fire",
        "Slash",
        "Standard"
      ],
      "resistances": [
        "Magic",
        "Lightning"
      ],
      "pace": "medium",
      "poiseProfile": "medium",
      "favorsPlaystyles": [
        "aggressive",
        "cautious",
        "guard-counter"
      ],
      "punishesPlaystyles": [],
      "tacticalNote": "Telegraphed leaping and trampling attacks leave generous recovery windows; fire damage shreds its spirit hide."
    },
    {
      "name": "Magma Wyrm Makar",
      "aliases": [
        "Magma Wyrm Makar",
        "Magma Wyrm"
      ],
      "region": "Liurnia of the Lakes",
      "weaknesses": [
        "Magic",
        "Frost",
        "Slash",
        "Pierce"
      ],
      "resistances": [
        "Fire"
      ],
      "pace": "slow",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "spellblade",
        "cautious"
      ],
      "punishesPlaystyles": [
        "aggressive"
      ],
      "tacticalNote": "Lava pools punish careless close-range trading; bait the upright guillotine slam and punish its head for bonus stance damage."
    },
    {
      "name": "Rykard, Lord of Blasphemy",
      "aliases": [
        "Rykard",
        "God-Devouring Serpent"
      ],
      "region": "Mt. Gelmir",
      "weaknesses": [
        "Frost",
        "Pierce",
        "Serpent-Hunter"
      ],
      "resistances": [
        "Fire"
      ],
      "pace": "slow",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "cautious",
        "spellblade"
      ],
      "punishesPlaystyles": [
        "aggressive",
        "status-bleed"
      ],
      "tacticalNote": "The lava ring around his body punishes short-range melee; use the arena's Serpent-Hunter spear or ranged frost setups to interrupt Rancor."
    },
    {
      "name": "Morgott, the Omen King",
      "aliases": [
        "Morgott"
      ],
      "region": "Leyndell, Royal Capital",
      "weaknesses": [
        "Slash",
        "Bleed",
        "Frost",
        "Poise"
      ],
      "resistances": [
        "Holy"
      ],
      "pace": "fast",
      "poiseProfile": "low",
      "favorsPlaystyles": [
        "aggressive",
        "status-bleed",
        "guard-counter"
      ],
      "punishesPlaystyles": [
        "spellblade"
      ],
      "tacticalNote": "Relentless holy-weapon chains pressure slow casters, but his modest HP and low poise fold rapidly to bleed and stance breaks."
    },
    {
      "name": "Astel, Naturalborn of the Void",
      "aliases": [
        "Astel"
      ],
      "region": "Lake of Rot",
      "weaknesses": [
        "Physical",
        "Strike",
        "Pierce",
        "Bleed"
      ],
      "resistances": [
        "Magic",
        "Fire",
        "Lightning",
        "Holy"
      ],
      "pace": "medium",
      "poiseProfile": "medium",
      "favorsPlaystyles": [
        "cautious",
        "aggressive"
      ],
      "punishesPlaystyles": [
        "spellblade"
      ],
      "tacticalNote": "High elemental resistance slows pure casters; stay directly in front of its skull to strike the weakpoint and track teleports immediately."
    },
    {
      "name": "Fire Giant",
      "aliases": [
        "Fire Giant"
      ],
      "region": "Mountaintops of the Giants",
      "weaknesses": [
        "Slash",
        "Bleed",
        "Frost",
        "Scarlet Rot"
      ],
      "resistances": [
        "Fire"
      ],
      "pace": "slow",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "status-bleed",
        "cautious"
      ],
      "punishesPlaystyles": [
        "guard-counter"
      ],
      "tacticalNote": "Massive HP pool melts under percentage-based Bleed/Frost procs; break the left ankle splint in phase 1 and watch for rolling crushes."
    },
    {
      "name": "Commander Niall",
      "aliases": [
        "Commander Niall"
      ],
      "region": "Mountaintops of the Giants",
      "weaknesses": [
        "Pierce",
        "Bleed",
        "Frost",
        "Parry"
      ],
      "resistances": [
        "Lightning"
      ],
      "pace": "medium",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "cautious",
        "spellblade"
      ],
      "punishesPlaystyles": [
        "aggressive"
      ],
      "tacticalNote": "Eliminate the dual-sword Banished Knight summon first; once solo, bait his leaping lightning kick for safe single punishes."
    },
    {
      "name": "Godskin Duo",
      "aliases": [
        "Godskin Duo",
        "Godskin Apostle",
        "Godskin Noble"
      ],
      "region": "Crumbling Farum Azula",
      "weaknesses": [
        "Sleep",
        "Bleed",
        "Slash",
        "Frost"
      ],
      "resistances": [
        "Fire",
        "Holy"
      ],
      "pace": "fast",
      "poiseProfile": "medium",
      "favorsPlaystyles": [
        "status-bleed",
        "cautious"
      ],
      "punishesPlaystyles": [
        "guard-counter"
      ],
      "tacticalNote": "Use arena pillars to isolate one Godskin at a time; Sleep Pots and fast Bleed weapons drastically simplify the 2v1 pressure."
    },
    {
      "name": "Maliketh, the Black Blade",
      "aliases": [
        "Maliketh",
        "Beast Clergyman"
      ],
      "region": "Crumbling Farum Azula",
      "weaknesses": [
        "Physical",
        "Bleed",
        "Frost",
        "Poise"
      ],
      "resistances": [
        "Holy"
      ],
      "pace": "fast",
      "poiseProfile": "low",
      "favorsPlaystyles": [
        "aggressive",
        "status-bleed"
      ],
      "punishesPlaystyles": [
        "guard-counter",
        "spellblade"
      ],
      "tacticalNote": "Destined Death drains max HP through shields; stay close under his torso in phase 2 and break his brittle poise during grounded slams."
    },
    {
      "name": "Dragonlord Placidusax",
      "aliases": [
        "Placidusax",
        "Dragonlord Placidusax"
      ],
      "region": "Crumbling Farum Azula",
      "weaknesses": [
        "Pierce",
        "Bleed",
        "Scarlet Rot"
      ],
      "resistances": [
        "Lightning",
        "Fire",
        "Magic",
        "Holy"
      ],
      "pace": "slow",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "cautious",
        "status-bleed"
      ],
      "punishesPlaystyles": [
        "guard-counter"
      ],
      "tacticalNote": "Position near his tail to dodge lightning strikes and fire breath; sprint away when he rises for teleport claw swoops."
    },
    {
      "name": "Mohg, Lord of Blood",
      "aliases": [
        "Mohg, Lord of Blood",
        "Mohg"
      ],
      "region": "Mohgwyn Palace",
      "weaknesses": [
        "Physical",
        "Bleed",
        "Frost",
        "Poise"
      ],
      "resistances": [
        "Fire"
      ],
      "pace": "medium",
      "poiseProfile": "medium",
      "favorsPlaystyles": [
        "aggressive",
        "status-bleed",
        "spellblade"
      ],
      "punishesPlaystyles": [
        "guard-counter"
      ],
      "tacticalNote": "Surprisingly vulnerable to Bleed despite his title, with 80% Fire resistance; pack Purifying Crystal Tear to neutralize Nihil."
    },
    {
      "name": "Malenia, Blade of Miquella",
      "aliases": [
        "Malenia"
      ],
      "region": "Miquella's Haligtree",
      "weaknesses": [
        "Fire",
        "Bleed",
        "Frost",
        "Poise"
      ],
      "resistances": [
        "Holy",
        "Scarlet Rot"
      ],
      "pace": "fast",
      "poiseProfile": "low",
      "favorsPlaystyles": [
        "status-bleed",
        "cautious"
      ],
      "punishesPlaystyles": [
        "guard-counter"
      ],
      "tacticalNote": "Blocking heals her even on 100% physical shields; abuse her low poise with frost/bleed procs and sprint/roll Waterfowl Dance."
    },
    {
      "name": "Godfrey, First Elden Lord",
      "aliases": [
        "Godfrey",
        "Hoarah Loux"
      ],
      "region": "Leyndell, Royal Capital",
      "weaknesses": [
        "Lightning",
        "Pierce",
        "Bleed",
        "Slash"
      ],
      "resistances": [
        "Holy"
      ],
      "pace": "fast",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "cautious",
        "aggressive"
      ],
      "punishesPlaystyles": [
        "guard-counter",
        "spellblade"
      ],
      "tacticalNote": "Jump over his stomps for free jump-attack counters; in phase 2, Hoarah Loux's grab attacks punish turtling behind shields."
    },
    {
      "name": "Radagon of the Golden Order",
      "aliases": [
        "Radagon",
        "Elden Beast"
      ],
      "region": "Leyndell, Royal Capital",
      "weaknesses": [
        "Fire",
        "Strike",
        "Physical"
      ],
      "resistances": [
        "Holy",
        "Bleed"
      ],
      "pace": "fast",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "aggressive",
        "cautious"
      ],
      "punishesPlaystyles": [
        "status-bleed"
      ],
      "tacticalNote": "Immune to Bleed and resists Holy heavily; Fire and heavy Strike weapons shine against Radagon, while raw Physical melts Elden Beast."
    },
    {
      "name": "Crucible Knight",
      "aliases": [
        "Crucible Knight"
      ],
      "region": "Limgrave",
      "weaknesses": [
        "Lightning",
        "Fire",
        "Parry"
      ],
      "resistances": [
        "Holy",
        "Bleed"
      ],
      "pace": "medium",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "cautious",
        "guard-counter"
      ],
      "punishesPlaystyles": [
        "status-bleed",
        "aggressive"
      ],
      "tacticalNote": "Cannot be bled and rarely flinches; respect his shield bash and tail sweep follow-ups, punishing only after confirmed combo ends."
    },
    {
      "name": "Lichdragon Fortissax",
      "aliases": [
        "Fortissax",
        "Lichdragon Fortissax"
      ],
      "region": "Deeproot Depths",
      "weaknesses": [
        "Pierce",
        "Physical",
        "Frost"
      ],
      "resistances": [
        "Lightning",
        "Holy"
      ],
      "pace": "medium",
      "poiseProfile": "high",
      "favorsPlaystyles": [
        "spellblade",
        "cautious"
      ],
      "punishesPlaystyles": [
        "aggressive"
      ],
      "tacticalNote": "Deathblight clouds and body-centered lightning punishes camping beneath his legs; target the head with ranged or thrusting attacks."
    },
    {
      "name": "Loretta, Knight of the Haligtree",
      "aliases": [
        "Loretta",
        "Royal Knight Loretta"
      ],
      "region": "Miquella's Haligtree",
      "weaknesses": [
        "Lightning",
        "Pierce",
        "Bleed"
      ],
      "resistances": [
        "Magic"
      ],
      "pace": "medium",
      "poiseProfile": "medium",
      "favorsPlaystyles": [
        "aggressive",
        "guard-counter"
      ],
      "punishesPlaystyles": [
        "spellblade"
      ],
      "tacticalNote": "High magic resistance and relentless Glintblade phalanxes reward closing distance aggressively on her right flank."
    }
  ],
  "mapCoordinates": {
    "mapImage": "./maps/lands-between-map.svg",
    "aspectRatio": "4 / 3",
    "regions": {
      "Weeping Peninsula": {
        "x": 34,
        "y": 87
      },
      "Limgrave": {
        "x": 35,
        "y": 74
      },
      "Stormveil Castle": {
        "x": 29,
        "y": 66
      },
      "Liurnia of the Lakes": {
        "x": 24,
        "y": 50
      },
      "Raya Lucaria": {
        "x": 24,
        "y": 50
      },
      "Caelid": {
        "x": 56,
        "y": 72
      },
      "Dragonbarrow": {
        "x": 58,
        "y": 63
      },
      "Mt. Gelmir": {
        "x": 27,
        "y": 23
      },
      "Volcano Manor": {
        "x": 26,
        "y": 22
      },
      "Altus Plateau": {
        "x": 41,
        "y": 30
      },
      "Leyndell, Royal Capital": {
        "x": 50,
        "y": 37
      },
      "Mountaintops of the Giants": {
        "x": 68,
        "y": 24
      },
      "Consecrated Snowfield": {
        "x": 56,
        "y": 14
      },
      "Miquella's Haligtree": {
        "x": 59,
        "y": 8
      },
      "Crumbling Farum Azula": {
        "x": 87,
        "y": 45
      },
      "Siofra River": {
        "x": 77,
        "y": 79
      },
      "Nokron, Eternal City": {
        "x": 81,
        "y": 74
      },
      "Deeproot Depths": {
        "x": 84,
        "y": 86
      },
      "Lake of Rot": {
        "x": 76,
        "y": 88
      },
      "Mohgwyn Palace": {
        "x": 90,
        "y": 82
      }
    },
    "bossPins": {
      "Margit, the Fell Omen": {
        "x": 31,
        "y": 69,
        "region": "Stormveil Castle"
      },
      "Godrick the Grafted": {
        "x": 28,
        "y": 65,
        "region": "Stormveil Castle"
      },
      "Tree Sentinel": {
        "x": 33,
        "y": 75,
        "region": "Limgrave"
      },
      "Crucible Knight": {
        "x": 31,
        "y": 72,
        "region": "Limgrave"
      },
      "Rennala, Queen of the Full Moon": {
        "x": 24,
        "y": 50,
        "region": "Liurnia of the Lakes"
      },
      "Magma Wyrm Makar": {
        "x": 30,
        "y": 36,
        "region": "Liurnia of the Lakes"
      },
      "Starscourge Radahn": {
        "x": 63,
        "y": 76,
        "region": "Caelid"
      },
      "Rykard, Lord of Blasphemy": {
        "x": 26,
        "y": 22,
        "region": "Mt. Gelmir"
      },
      "Morgott, the Omen King": {
        "x": 50,
        "y": 36,
        "region": "Leyndell, Royal Capital"
      },
      "Godfrey, First Elden Lord": {
        "x": 52,
        "y": 38,
        "region": "Leyndell, Royal Capital"
      },
      "Radagon of the Golden Order": {
        "x": 51,
        "y": 34,
        "region": "Leyndell, Royal Capital"
      },
      "Fire Giant": {
        "x": 73,
        "y": 30,
        "region": "Mountaintops of the Giants"
      },
      "Commander Niall": {
        "x": 64,
        "y": 15,
        "region": "Mountaintops of the Giants"
      },
      "Malenia, Blade of Miquella": {
        "x": 59,
        "y": 7,
        "region": "Miquella's Haligtree"
      },
      "Loretta, Knight of the Haligtree": {
        "x": 61,
        "y": 10,
        "region": "Miquella's Haligtree"
      },
      "Godskin Duo": {
        "x": 85,
        "y": 44,
        "region": "Crumbling Farum Azula"
      },
      "Maliketh, the Black Blade": {
        "x": 88,
        "y": 41,
        "region": "Crumbling Farum Azula"
      },
      "Dragonlord Placidusax": {
        "x": 89,
        "y": 49,
        "region": "Crumbling Farum Azula"
      },
      "Ancestor Spirit": {
        "x": 77,
        "y": 79,
        "region": "Siofra River"
      },
      "Astel, Naturalborn of the Void": {
        "x": 76,
        "y": 88,
        "region": "Lake of Rot"
      },
      "Lichdragon Fortissax": {
        "x": 84,
        "y": 86,
        "region": "Deeproot Depths"
      },
      "Mohg, Lord of Blood": {
        "x": 90,
        "y": 82,
        "region": "Mohgwyn Palace"
      }
    },
    "weaponDropPins": {
      "Uchigatana": {
        "x": 37,
        "y": 69,
        "region": "Limgrave",
        "detail": "Found on a corpse in Deathtouched Catacombs (or Samurai starting gear)."
      },
      "Bloodhound's Fang": {
        "x": 36,
        "y": 80,
        "region": "Limgrave",
        "detail": "Dropped by Bloodhound Knight Darriwil in Forlorn Hound Evergaol."
      },
      "Moonveil": {
        "x": 47,
        "y": 70,
        "region": "Caelid",
        "detail": "Dropped by the Magma Wyrm inside Gael Tunnel on the Limgrave–Caelid border."
      },
      "Greatsword": {
        "x": 51,
        "y": 66,
        "region": "Caelid",
        "detail": "Looted from the carriage chest along the Caelid Highway north of Caelem Ruins."
      },
      "Claymore": {
        "x": 35,
        "y": 90,
        "region": "Weeping Peninsula",
        "detail": "Found inside a chest in the courtyard of Castle Morne."
      },
      "Rivers of Blood": {
        "x": 70,
        "y": 33,
        "region": "Mountaintops of the Giants",
        "detail": "Dropped by Bloody Finger Okina outside the Church of Repose."
      },
      "Blasphemous Blade": {
        "x": 26,
        "y": 22,
        "region": "Mt. Gelmir",
        "detail": "Exchanged from the Remembrance of the Blasphemous (Rykard) at Roundtable Hold."
      },
      "Dark Moon Greatsword": {
        "x": 19,
        "y": 58,
        "region": "Liurnia of the Lakes",
        "detail": "Rewarded at the end of Ranni's questline beneath the Cathedral of Manus Celes."
      },
      "Nagakiba": {
        "x": 38,
        "y": 73,
        "region": "Limgrave",
        "detail": "Obtained via Bloody Finger Hunter Yura's questline (starting in Limgrave)."
      },
      "Eleonora's Poleblade": {
        "x": 38,
        "y": 31,
        "region": "Altus Plateau",
        "detail": "Dropped by Eleonora, Violet Bloody Finger at the Second Church of Marika."
      },
      "Sword of Night and Flame": {
        "x": 21,
        "y": 37,
        "region": "Liurnia of the Lakes",
        "detail": "Found in a locked chest along the lower ramparts of Caria Manor."
      },
      "Reduvia": {
        "x": 38,
        "y": 74,
        "region": "Limgrave",
        "detail": "Dropped by Bloody Finger Nerijus near Murkwater Cave."
      },
      "Bolt of Gransax": {
        "x": 49,
        "y": 38,
        "region": "Leyndell, Royal Capital",
        "detail": "Found atop the giant stone spear before turning Leyndell to ash."
      },
      "Hand of Malenia": {
        "x": 59,
        "y": 7,
        "region": "Miquella's Haligtree",
        "detail": "Exchanged from the Remembrance of the Rot Goddess (Malenia)."
      },
      "Starscourge Greatsword": {
        "x": 63,
        "y": 76,
        "region": "Caelid",
        "detail": "Exchanged from the Remembrance of the Starscourge (Radahn)."
      },
      "Winged Scythe": {
        "x": 32,
        "y": 86,
        "region": "Weeping Peninsula",
        "detail": "Found in a basement chest inside Tombsward Ruins."
      },
      "Golden Halberd": {
        "x": 33,
        "y": 75,
        "region": "Limgrave",
        "detail": "Dropped by the Tree Sentinel patrolling just outside The First Step."
      },
      "Giant-Crusher": {
        "x": 46,
        "y": 35,
        "region": "Altus Plateau",
        "detail": "Looted from the carriage chest south of the Outer Wall Phantom Tree."
      },
      "Mohgwyn's Sacred Spear": {
        "x": 90,
        "y": 82,
        "region": "Mohgwyn Palace",
        "detail": "Exchanged from the Remembrance of the Blood Lord (Mohg)."
      },
      "Maliketh's Black Blade": {
        "x": 88,
        "y": 41,
        "region": "Crumbling Farum Azula",
        "detail": "Exchanged from the Remembrance of the Black Blade (Maliketh)."
      }
    }
  }
};
