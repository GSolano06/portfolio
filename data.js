/* ==========================================================================
   All site content lives in this file. Edit SITE for your name and links,
   and add an object to PROJECTS for each new project. See README.md.
   ========================================================================== */

const SITE = {
  name: "Gabe Solano",
  tagline: "Electrical engineering student at the University of Pittsburgh, class of 2029. I build digital logic and embedded hardware, and I check every design against measurements.",

  // Leave a value as "" to hide that link.
  links: {
    email: "",      // e.g. "gabe@example.com"
    github: "",     // e.g. "https://github.com/yourname"
    linkedin: "",   // e.g. "https://www.linkedin.com/in/yourname"
    resume: ""      // e.g. "assets/Gabe_Solano_Resume.pdf"
  },

  about: [
    "I'm studying electrical engineering at the University of Pittsburgh's Swanson School of Engineering, with a planned minor in industrial engineering. I'm looking for hardware and electrical engineering internships for Summer 2027.",
    "Before this term's digital logic labs I built an Auto-EQ, which uses a digital potentiometer over SPI and smooths its input with an exponential moving average, and a concussion-sensing device that flags g-force above a threshold calibrated against an accelerometer.",
    "Right now I'm designing a digital tailoring multitool around an AS5600 magnetic encoder and an ESP32-S3 board. The goal is to take a project from idea to requirements to parts selection to PCB without a recipe to follow."
  ],

  footer: "Built by Gabe Solano. Lab figures are from ECE 0201 reports at the University of Pittsburgh."
};

/* --------------------------------------------------------------------------
   PROJECTS: newest or most important first. The order here is the order shown.

   Fields:
     slug      unique, lowercase, hyphens only (used in the URL)
     title     project name
     meta      course or context and term, one line
     summary   one or two sentences, shown on the list and the project page
     tags      short list of topics
     image     { src, alt, position }  thumbnail; position is a CSS object-position
     facts     [{ label, value }]      the numbers a reader should see first
     body      array of blocks, see README.md for every block type
   -------------------------------------------------------------------------- */
const PROJECTS = [
  {
    slug: "two-bit-multiplier",
    title: "Two-bit multiplier",
    meta: "ECE 0201 Digital Circuits and Systems, Lab 4, Fall 2026",
    summary: "A combinational circuit that multiplies two 2-bit numbers and shows the 4-bit product on LEDs, built from 7400-series chips on a breadboard.",
    tags: ["Combinational logic", "K-maps", "7400-series ICs", "Breadboard prototyping"],
    image: {
      src: "assets/img/mult-full-build.jpg",
      alt: "Breadboard with three logic chips, a DIP switch bank on the lower right, and a column of red indicator LEDs on the left, one lit.",
      position: "50% 45%"
    },
    facts: [
      { label: "Inputs", value: "A1 A0 and B1 B0 from a DIP switch" },
      { label: "Outputs", value: "P3 P2 P1 P0 on four LEDs" },
      { label: "Chips", value: "4 (7404, 7486, two 7408)" },
      { label: "Gates", value: "8 (6 AND, 1 NOT, 1 XOR)" }
    ],
    body: [
      { type: "heading", text: "Problem" },
      { type: "text", text: "Multiply two unsigned 2-bit numbers. The largest product is 3 × 3 = 9, which is 1001 in binary, so the circuit has four inputs and four outputs. Each output is its own Boolean function of A1, A0, B1, and B0." },

      { type: "demo", id: "multiplier" },

      { type: "heading", text: "Logic sources" },
      { type: "text", text: "Each input is a DIP switch with a pull-down resistor, so an open switch reads 0 V and a closed switch drives the node high. A resistor and LED in series on each node show its state. On all four sources I measured 0 V with the switch open and 2.75 V with it closed." },
      { type: "figure", src: "assets/img/mult-logic-sources.jpg", alt: "Breadboard with a blue DIP switch in the middle and four red LEDs with resistors along the left edge.", caption: "The four logic sources with their indicator LEDs.", size: "narrow" },

      { type: "heading", text: "Deriving the outputs" },
      { type: "text", text: "I wrote the truth table for all 16 input combinations and reduced each output with a K-map." },
      { type: "equations", items: [
        { label: "P0", expr: "A0·B0" },
        { label: "P1", expr: "A1·B0 ⊕ A0·B1" },
        { label: "P2", expr: "A1·B1·(A0·B0)'" },
        { label: "P3", expr: "A1·A0·B1·B0" }
      ]},
      { type: "text", text: "The outputs share terms. A1·B1 feeds both P2 and P3, and P0 = A0·B0 is reused as an input to P2 (inverted) and P3. Every gate has two inputs, which matches the fan-in of 7400-series gates, and sharing keeps the whole design to 8 gates." },
      { type: "figures", items: [
        { src: "assets/img/mult-p1-kmap.jpg", alt: "Hand-drawn K-map for P1 with four grouped pairs of ones and the simplified result A1B0 XOR A0B1.", caption: "K-map for P1. The groupings reduce to an XOR of two product terms." },
        { src: "assets/img/mult-p2-kmap.jpg", alt: "Hand-drawn K-map for P2 with two groups and the factored result A1 B1 (A0 B0)'.", caption: "K-map for P2, factored to reuse P0." }
      ]},
      { type: "figure", src: "assets/img/mult-schematic.jpg", alt: "Hand-drawn gate schematic of the complete multiplier with outputs P0 through P3.", caption: "Schematic of the complete multiplier with shared terms.", size: "narrow" },

      { type: "heading", text: "Build and testing" },
      { type: "text", text: "I built the circuit in stages and checked each stage against the truth table before adding the next: P0 alone, then P0 and P3, then P0, P2, and P3, then all four outputs. The LED states for the full circuit match the truth table on all 16 input combinations." },
      { type: "figure", src: "assets/img/mult-full-build.jpg", alt: "Completed multiplier on a breadboard with three logic chips, a DIP switch bank at the lower right, and four red LEDs along the left edge.", caption: "The completed multiplier. The four LEDs along the left edge show P0 through P3.", size: "narrow" }
    ]
  },

  {
    slug: "rock-paper-scissors-judge",
    title: "Rock-paper-scissors judge",
    meta: "ECE 0201 Digital Circuits and Systems, Lab 5, Fall 2026",
    summary: "A circuit that judges a round of rock-paper-scissors from two 2-bit choices. It lights the winner's LED, lights both for a tie, and lights an error LED for an invalid input.",
    tags: ["Logic optimization", "K-maps with don't-cares", "Design decisions", "Chip count"],
    image: {
      src: "assets/img/rps-build.jpg",
      alt: "Breadboard with four logic chips in the center, four push buttons at the corners, and red LEDs for each output.",
      position: "50% 50%"
    },
    facts: [
      { label: "Inputs", value: "Four push buttons: A1 A0 and B1 B0" },
      { label: "Outputs", value: "WA, WB (winner LEDs) and E (invalid input)" },
      { label: "Chips", value: "4 (7404, 7408, 7432, 7486)" },
      { label: "Gates", value: "17 (6 NOT, 4 AND, 3 OR, 4 XOR)" }
    ],
    body: [
      { type: "heading", text: "Design decisions" },
      { type: "text", text: "Each player's choice is a 2-bit code: rock is 01, paper is 10, and scissors is 11. That leaves 00 as the invalid selection, so a player who presses nothing is flagged rather than counted as a choice." },
      { type: "text", text: "For a tie I light both winner LEDs, since neither player lost and neither won. When either input is invalid, the E output turns on, and WA and WB are don't-cares. Treating those rows as don't-cares lets the K-map groups grow, which shrinks the logic." },

      { type: "demo", id: "rps" },

      { type: "heading", text: "Logic" },
      { type: "text", text: "I reduced each output with a K-map. The 00 rows for WA and WB are marked as don't-cares in the maps." },
      { type: "equations", items: [
        { label: "WA", expr: "A1 ⊕ B0 + B0·(A0 ⊕ B1)'" },
        { label: "WB", expr: "A0 ⊕ B1 + B1·(A1 ⊕ B0)'" },
        { label: "E", expr: "A1'·A0' + B1'·B0'" }
      ]},
      { type: "text", text: "The two winner equations have the same shape with the roles of the bit pairs swapped, which makes the circuit easy to check by inspection." },
      { type: "figures", items: [
        { src: "assets/img/rps-truth-table.jpg", alt: "Truth table with columns A1A0, B1B0, WA, WB, and E for all 16 input combinations; rows containing 00 show x for WA and WB and 1 for E.", caption: "Truth table for all 16 input combinations." },
        { src: "assets/img/rps-kmaps.jpg", alt: "Three hand-drawn K-maps for WA, WB, and E with grouped ones and don't-cares, and the simplified equations underneath.", caption: "K-maps for WA, WB, and E." }
      ]},

      { type: "heading", text: "Circuit" },
      { type: "text", text: "The design uses 17 gates on four chips: a 7404 for the inverters, a 7408 for the ANDs, a 7432 for the ORs, and a 7486 for the XORs." },
      { type: "figure", src: "assets/img/rps-schematic.jpg", alt: "Color-coded hand-drawn schematic with inputs A1, A0, B1, B0 on the left, XOR, AND, and OR gates in the middle, and outputs WA, WB, and E on the right.", caption: "Gate-level schematic. Each color traces one signal path.", size: "wide" },
      { type: "figure", src: "assets/img/rps-build.jpg", alt: "Breadboard build with four logic chips stacked in the center, two input buttons at each lower corner, and red LEDs at the edges.", caption: "The built circuit: four chips in the center, input buttons at the lower corners, and output LEDs at the edges.", size: "narrow" }
    ]
  },

  {
    slug: "ic-logic-gates",
    title: "Logic gates from transistors and chips",
    meta: "ECE 0201 Digital Circuits and Systems, Lab 3, Fall 2026",
    summary: "Three builds that connect a truth table to real voltages: a 3-input NAND wired from CMOS transistors, a NOR chip used to implement a function, and an XOR built from NAND gates.",
    tags: ["CMOS", "CD4007", "7400-series ICs", "Truth tables", "Logic abstraction"],
    image: {
      src: "assets/img/xor-nand-build.jpg",
      alt: "Breadboard with one 7400 chip in the center between two red push buttons, with a hand-drawn NAND schematic beside it.",
      position: "50% 50%"
    },
    facts: [
      { label: "Chips", value: "CD4007, 7402, 7400" },
      { label: "Supply", value: "5 V, measured at 5.08 V" },
      { label: "Builds", value: "3-input NAND, NOR-only function, XOR" }
    ],
    body: [
      { type: "heading", text: "3-input NAND from a CD4007" },
      { type: "text", text: "The CD4007 is an array of complementary MOS transistors that you wire into gates yourself. A 3-input NAND needs three PMOS transistors in parallel between the supply and the output, and three NMOS transistors in series between the output and ground. The output is low only when all three inputs are high." },
      { type: "text", text: "Measured output: 5.08 V for every input combination except all three switches closed, where it dropped to 0 V and the LED turned off." },
      { type: "table", caption: "Logic values: 1 = switch closed (input high), LED 1 = on.", head: ["A", "B", "C", "Vout", "LED"], rows: [
        ["0", "0", "0", "5.08 V", "1"],
        ["0", "0", "1", "5.08 V", "1"],
        ["0", "1", "0", "5.08 V", "1"],
        ["0", "1", "1", "5.08 V", "1"],
        ["1", "0", "0", "5.08 V", "1"],
        ["1", "0", "1", "5.08 V", "1"],
        ["1", "1", "0", "5.08 V", "1"],
        ["1", "1", "1", "0 V", "0"]
      ]},
      { type: "figure", src: "assets/img/cd4007-nand-build.jpg", alt: "Breadboard with a CD4007 chip in the center, three push buttons, and an LED.", caption: "The CD4007 NAND build.", size: "narrow" },

      { type: "heading", text: "A NOR-only implementation of A' + B" },
      { type: "text", text: "A 7402 chip contains four 2-input NOR gates, which is 16 transistors across the chip. I first tested one gate on its own, then used NOR gates alone to build f = A' + B. NOR is a universal gate: inverting A takes one NOR with its inputs tied together, and inverting the NOR of two signals gives their OR." },
      { type: "text", text: "For the build I chose the abstraction closed switch = 1, open switch = 0, output high = 1. Open switches read 5 V and closed switches read 0 V because the buttons pull the input low. The measured outputs match f for every combination." },
      { type: "table", caption: "Measured voltages for the NOR-only circuit. f = 1 means the LED is on.", head: ["A", "B", "VA", "VB", "Vout", "LED", "f"], rows: [
        ["open", "open", "5 V", "5 V", "4.82 V", "on", "1"],
        ["open", "closed", "5 V", "0 V", "4.82 V", "on", "1"],
        ["closed", "open", "0 V", "5 V", "0 V", "off", "0"],
        ["closed", "closed", "0 V", "0 V", "4.82 V", "on", "1"]
      ]},
      { type: "figures", items: [
        { src: "assets/img/nor-only-schematic.jpg", alt: "Hand derivation of f = x' + y using NOR gates, a chain of three NOR gates, and the 7402 pin connections.", caption: "Derivation, NOR-only schematic, and 7402 pin connections." },
        { src: "assets/img/nor-only-build.jpg", alt: "Breadboard with a 7402 chip, two push buttons, and a red LED.", caption: "The NOR-only build." }
      ]},

      { type: "heading", text: "XOR from NAND gates" },
      { type: "text", text: "I wrote the exclusive-OR function in both canonical forms. Sum of products is A'B + AB', and product of sums is (A' + B')(A + B). I drew both with AND, OR, and NOT gates, then picked the product-of-sums form and rebuilt it from NAND gates on a single 7400, which uses fewer chips than the AND, OR, and NOT version." },
      { type: "table", caption: "Measured behavior of the XOR build.", head: ["A", "B", "VA", "VB", "Vout", "LED"], rows: [
        ["open", "open", "0 V", "0 V", "0 V", "off"],
        ["open", "closed", "0 V", "5 V", "5 V", "on"],
        ["closed", "open", "5 V", "0 V", "5 V", "on"],
        ["closed", "closed", "5 V", "5 V", "0 V", "off"]
      ]},
      { type: "figures", items: [
        { src: "assets/img/xor-schematics.jpg", alt: "Hand-drawn schematics of XOR as sum of products and as product of sums, each with inputs A and B and output f.", caption: "XOR as sum of products (left) and product of sums (right)." },
        { src: "assets/img/xor-nand-build.jpg", alt: "Breadboard with a 7400 chip between two push buttons and a red LED.", caption: "The XOR build on a single 7400, with a button for each input and an LED for the output." }
      ]}
    ]
  }

  /* Add new projects above this line. Copy the template in README.md. */
];
