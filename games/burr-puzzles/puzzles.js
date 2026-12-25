// ==============================================================================
// PUZZLE CONFIGURATIONS & CANONICAL SOLUTIONS (10 TOTAL)
// ==============================================================================
const PUZZLE_ORDER = [
  "tutorial",
  "tutorial_2",
  "tricross",
  "square_pyramid",
  "pyramid",
  "cube",
  "classic_burr",
  "altekruse",
  "slothouber",
  "halfhour_cube",
  "star_burr",
  "heart_burr",
  "celestial_sphere",
  "pagoda_burr",
  "twin_arch",
  "mobius_knot"
];

const PUZZLE_METADATA = {
  "tutorial": {
    "id": "tutorial",
    "name": "2×2 Mini Cube",
    "totalUnits": 8,
    "totalPieces": 2,
    "unitLabel": "Cubes",
    "type": "cube",
    "gridSize": [
      2,
      2,
      2
    ],
    "cageSize": [
      2,
      2,
      2
    ],
    "cageCenter": [
      0,
      1.0,
      0
    ],
    "traySize": [
      3.0,
      0.3,
      3.0
    ],
    "pieces": [
      {
        "id": "1",
        "name": "Golden Teak",
        "count": 4,
        "colorHex": "#dfa05d",
        "cubes": [
          [0, 0, 0],
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1]
        ]
      },
      {
        "id": "2",
        "name": "Dark Walnut",
        "count": 4,
        "colorHex": "#7a4f32",
        "cubes": [
          [0, 0, 0],
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1]
        ]
      }
    ],
    "winTitle": "🎓 Tutorial Completed!",
    "winDesc": "Awesome! You mastered picking up pieces, rotating with Turn, Flip & Roll, and locking into the outline. You're ready for the full collection!",
    "objective": "Assemble both <strong>2 wooden pieces (8 cubes)</strong> into the 2×2 Mini Cube tutorial!",
    "tips": [
      "<strong>Tray:</strong> Tap a wooden piece in the bottom tray to pick it up into your hand.",
      "<strong>⟳ Turn, ⤹ Flip, ⤸ Roll:</strong> Rotate the held piece across X, Y, and Z axes to fit the outline.",
      "<strong>✓ Place Piece:</strong> When the piece aligns with the glowing blueprint, tap to snap it into the board.",
      "<strong>💡 Hint:</strong> Tap Hint anytime to highlight the target outline in glowing cyan."
    ]
  },
  "tutorial_2": {
    "id": "tutorial_2",
    "name": "Tutorial 2: 4-Piece Tower",
    "totalUnits": 12,
    "totalPieces": 4,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [
      2,
      3,
      2
    ],
    "traySize": [
      4.8,
      0.3,
      4.8
    ],
    "pieces": [
      {
        "id": "1",
        "name": "Golden Teak",
        "colorHex": "#e5a968",
        "count": 3,
        "cubes": [
          [0, 0, 0],
          [1, 0, 0],
          [0, 1, 0]
        ]
      },
      {
        "id": "2",
        "name": "Warm Cherry",
        "colorHex": "#c85a32",
        "count": 3,
        "cubes": [
          [0, 0, 0],
          [1, 0, 0],
          [1, 1, 0]
        ]
      },
      {
        "id": "3",
        "name": "Honey Maple",
        "colorHex": "#f4c68d",
        "count": 3,
        "cubes": [
          [1, 0, 0],
          [0, 1, 0],
          [1, 1, 0]
        ]
      },
      {
        "id": "4",
        "name": "Dark Walnut",
        "colorHex": "#6b4226",
        "count": 3,
        "cubes": [
          [0, 0, 0],
          [0, 1, 0],
          [1, 1, 0]
        ]
      }
    ],
    "winTitle": "Tutorial 2 Complete! 🛠️",
    "winDesc": "You mastered Hints, Pulling Out Pieces, and Closing the Dock!",
    "objective": "Practice using <strong>💡 Hint</strong>, pulling a placed piece back out, and closing a piece with <strong>×</strong> on this easy 4-piece tower.",
    "tips": [
      "<strong>💡 Hint:</strong> Tap Hint anytime to reveal a glowing cyan blueprint outline for the next piece.",
      "<strong>Pull Out a Piece:</strong> Tap any placed piece directly on the 3D board to lift it back into the tray.",
      "<strong>× Close / Put Back:</strong> Tap × in the bottom-right dock to close the held piece and return it to the tray.",
      "<strong>❓ Help:</strong> Tap ? at the top right anytime to review controls, tips, and objective."
    ]
  },
  "pyramid": {
    "id": "pyramid",
    "name": "20-Sphere Pyramid",
    "totalUnits": 20,
    "totalPieces": 6,
    "unitLabel": "Balls",
    "type": "pyramid",
    "gridSize": [
      3,
      3,
      3
    ],
    "cageSize": [
      3,
      3,
      3
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      3.6,
      0.3,
      3.6
    ],
    "pieces": [
      {
        "id": 1,
        "name": "Golden Maple",
        "count": 4,
        "colorHex": "#dfa05d"
      },
      {
        "id": 2,
        "name": "Honey Oak",
        "count": 4,
        "colorHex": "#f0d5a3"
      },
      {
        "id": 3,
        "name": "American Walnut",
        "count": 3,
        "colorHex": "#7c4a2d"
      },
      {
        "id": 4,
        "name": "Red Mahogany",
        "count": 3,
        "colorHex": "#b85d38"
      },
      {
        "id": 5,
        "name": "Rosewood",
        "count": 3,
        "colorHex": "#8e3a59"
      },
      {
        "id": 6,
        "name": "Burmese Teak",
        "count": 3,
        "colorHex": "#9c6d3d"
      }
    ],
    "winTitle": "20-Sphere Pyramid Complete! \ud83c\udfc6",
    "winDesc": "All 6 pieces placed \u2022 20 balls filled!",
    "objective": "Assemble all <strong>6 wooden pieces (20 balls)</strong> into the 20-Sphere Pyramid!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "tricross": {
    "id": "tricross",
    "name": "3-Piece Cross Burr",
    "totalUnits": 20,
    "totalPieces": 3,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [
      4,
      4,
      4
    ],
    "cageSize": [
      4.0,
      4.0,
      4.0
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      4.8,
      0.35,
      4.8
    ],
    "pieces": [
      {
        "id": 1,
        "name": "X-Crossbeam",
        "count": 7,
        "colorHex": "#dfa05d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            2,
            0,
            0
          ],
          [
            3,
            0,
            0
          ],
          [
            3,
            1,
            0
          ]
        ]
      },
      {
        "id": 2,
        "name": "Y-Upright",
        "count": 7,
        "colorHex": "#b85d38",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            2,
            0
          ],
          [
            0,
            3,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            1,
            3,
            0
          ]
        ]
      },
      {
        "id": 3,
        "name": "Z-Crosslock",
        "count": 6,
        "colorHex": "#7c4a2d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            3
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            1,
            1
          ],
          [
            0,
            1,
            2
          ],
          [
            0,
            1,
            3
          ]
        ]
      }
    ],
    "winTitle": "3-Piece Cross Burr Complete! \ud83c\udfc6",
    "winDesc": "All 3 pieces placed \u2022 20 blocks filled!",
    "objective": "Assemble all <strong>3 wooden pieces (20 blocks)</strong> into the 3-Piece Cross Burr!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "cube": {
    "id": "cube",
    "name": "Classic 3\u00d73\u00d73 Cube",
    "totalUnits": 27,
    "totalPieces": 7,
    "unitLabel": "Cubes",
    "type": "grid",
    "gridSize": [
      3,
      3,
      3
    ],
    "cageSize": [
      3.0,
      3.0,
      3.0
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      3.6,
      0.3,
      3.6
    ],
    "pieces": [
      {
        "id": 1,
        "name": "Corner V",
        "count": 3,
        "colorHex": "#dfa05d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            0,
            1,
            0
          ]
        ]
      },
      {
        "id": 2,
        "name": "L-Hook",
        "count": 4,
        "colorHex": "#f0d5a3",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            2,
            0,
            0
          ],
          [
            0,
            1,
            0
          ]
        ]
      },
      {
        "id": 3,
        "name": "T-Block",
        "count": 4,
        "colorHex": "#7c4a2d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            2,
            0,
            0
          ],
          [
            1,
            1,
            0
          ]
        ]
      },
      {
        "id": 4,
        "name": "Z-Snake",
        "count": 4,
        "colorHex": "#b85d38",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            2,
            1,
            0
          ]
        ]
      },
      {
        "id": 5,
        "name": "3D Tripod",
        "count": 4,
        "colorHex": "#8e3a59",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            0,
            1
          ]
        ]
      },
      {
        "id": 6,
        "name": "Right Screw",
        "count": 4,
        "colorHex": "#9c6d3d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            1,
            1,
            1
          ]
        ]
      },
      {
        "id": 7,
        "name": "Left Screw",
        "count": 4,
        "colorHex": "#4a3b32",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            0,
            0,
            1
          ]
        ]
      }
    ],
    "winTitle": "Classic 3\u00d73\u00d73 Cube Complete! \ud83c\udfc6",
    "winDesc": "All 7 pieces placed \u2022 27 cubes filled!",
    "objective": "Assemble all <strong>7 wooden pieces (27 cubes)</strong> into the Classic 3\u00d73\u00d73 Cube!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "classic_burr": {
    "id": "classic_burr",
    "name": "Classic 6-Piece Burr",
    "totalUnits": 24,
    "totalPieces": 6,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [
      4,
      4,
      4
    ],
    "cageSize": [
      4.0,
      4.0,
      4.0
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      4.8,
      0.35,
      4.8
    ],
    "pieces": [
      {
        "id": 1,
        "name": "Notched Key X1",
        "count": 4,
        "colorHex": "#dfa05d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            2,
            1,
            0
          ]
        ]
      },
      {
        "id": 2,
        "name": "Solid Beam X2",
        "count": 4,
        "colorHex": "#f0d5a3",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            2,
            0,
            0
          ],
          [
            3,
            0,
            0
          ]
        ]
      },
      {
        "id": 3,
        "name": "Slotted Bar Y1",
        "count": 4,
        "colorHex": "#7c4a2d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            1,
            2,
            0
          ]
        ]
      },
      {
        "id": 4,
        "name": "Stepped Hook Y2",
        "count": 4,
        "colorHex": "#b85d38",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            1,
            1
          ],
          [
            0,
            2,
            1
          ]
        ]
      },
      {
        "id": 5,
        "name": "Keyway Pin Z1",
        "count": 4,
        "colorHex": "#8e3a59",
        "cubes": [
          [
            0,
            0,
            2
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            0,
            1
          ],
          [
            1,
            0,
            2
          ]
        ]
      },
      {
        "id": 6,
        "name": "Locking Bar Z2",
        "count": 4,
        "colorHex": "#9c6d3d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            1
          ],
          [
            0,
            1,
            1
          ],
          [
            0,
            1,
            2
          ]
        ]
      }
    ],
    "winTitle": "Classic 6-Piece Burr Complete! \ud83c\udfc6",
    "winDesc": "All 6 pieces placed \u2022 24 blocks filled!",
    "objective": "Assemble all <strong>6 wooden pieces (24 blocks)</strong> into the Classic 6-Piece Burr!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "square_pyramid": {
    "id": "square_pyramid",
    "name": "14-Sphere Pyramid",
    "totalUnits": 14,
    "totalPieces": 5,
    "unitLabel": "Balls",
    "type": "square_pyramid",
    "gridSize": [
      3,
      3,
      3
    ],
    "cageSize": [
      3,
      3,
      3
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      3.6,
      0.3,
      3.6
    ],
    "pieces": [
      {
        "id": 1,
        "name": "Trio Base Rod",
        "count": 3,
        "colorHex": "#dfa05d"
      },
      {
        "id": 2,
        "name": "Base Corner L",
        "count": 3,
        "colorHex": "#f0d5a3"
      },
      {
        "id": 3,
        "name": "Base Angle Trio",
        "count": 3,
        "colorHex": "#7c4a2d"
      },
      {
        "id": 4,
        "name": "Apex Step L",
        "count": 3,
        "colorHex": "#b85d38"
      },
      {
        "id": 5,
        "name": "Upper Ridge Pair",
        "count": 2,
        "colorHex": "#9c6d3d"
      }
    ],
    "winTitle": "14-Sphere Pyramid Complete! \ud83c\udfc6",
    "winDesc": "All 5 pieces placed \u2022 14 balls filled!",
    "objective": "Assemble all <strong>5 wooden pieces (14 balls)</strong> into the 14-Sphere Pyramid!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "slothouber": {
    "id": "slothouber",
    "name": "Slothouber Box",
    "totalUnits": 27,
    "totalPieces": 6,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [
      3,
      3,
      3
    ],
    "cageSize": [
      3.0,
      3.0,
      3.0
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      3.6,
      0.3,
      3.6
    ],
    "pieces": [
      {
        "id": 1,
        "name": "Stepped Slab Alpha",
        "count": 5,
        "colorHex": "#dfa05d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            1
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            1,
            1
          ],
          [
            1,
            1,
            1
          ]
        ]
      },
      {
        "id": 2,
        "name": "Stepped Slab Beta",
        "count": 5,
        "colorHex": "#f0d5a3",
        "cubes": [
          [
            0,
            0,
            1
          ],
          [
            0,
            0,
            2
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            1,
            1
          ],
          [
            0,
            1,
            2
          ]
        ]
      },
      {
        "id": 3,
        "name": "Flat 2\u00d72 Slab A",
        "count": 4,
        "colorHex": "#7c4a2d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            1
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            0,
            1
          ]
        ]
      },
      {
        "id": 4,
        "name": "Stepped Slab Gamma",
        "count": 5,
        "colorHex": "#b85d38",
        "cubes": [
          [
            0,
            0,
            1
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            0,
            1
          ],
          [
            2,
            0,
            0
          ],
          [
            2,
            0,
            1
          ]
        ]
      },
      {
        "id": 5,
        "name": "Flat 2\u00d72 Slab B",
        "count": 4,
        "colorHex": "#8e3a59",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ]
        ]
      },
      {
        "id": 6,
        "name": "Flat 2\u00d72 Slab C",
        "count": 4,
        "colorHex": "#9c6d3d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ]
        ]
      }
    ],
    "winTitle": "Slothouber Box Complete! \ud83c\udfc6",
    "winDesc": "All 6 pieces placed \u2022 27 blocks filled!",
    "objective": "Assemble all <strong>6 wooden pieces (27 blocks)</strong> into the Slothouber Box!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "altekruse": {
    "id": "altekruse",
    "name": "Altekruse Burr",
    "totalUnits": 24,
    "totalPieces": 6,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [
      4,
      4,
      4
    ],
    "cageSize": [
      4.0,
      4.0,
      4.0
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      4.8,
      0.35,
      4.8
    ],
    "pieces": [
      {
        "id": 1,
        "name": "Chiral Arm 1",
        "count": 4,
        "colorHex": "#dfa05d",
        "cubes": [
          [
            0,
            1,
            1
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            1,
            1,
            1
          ]
        ]
      },
      {
        "id": 2,
        "name": "Chiral Arm 2",
        "count": 4,
        "colorHex": "#f0d5a3",
        "cubes": [
          [
            0,
            0,
            1
          ],
          [
            0,
            1,
            1
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            0,
            1
          ]
        ]
      },
      {
        "id": 3,
        "name": "Chiral Arm 3",
        "count": 4,
        "colorHex": "#7c4a2d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            1,
            1
          ],
          [
            1,
            0,
            0
          ]
        ]
      },
      {
        "id": 4,
        "name": "Chiral Arm 4",
        "count": 4,
        "colorHex": "#b85d38",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            1
          ],
          [
            0,
            1,
            0
          ],
          [
            1,
            0,
            1
          ]
        ]
      },
      {
        "id": 5,
        "name": "Chiral Arm 5",
        "count": 4,
        "colorHex": "#8e3a59",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            0,
            1
          ],
          [
            1,
            1,
            1
          ]
        ]
      },
      {
        "id": 6,
        "name": "Chiral Arm 6",
        "count": 4,
        "colorHex": "#9c6d3d",
        "cubes": [
          [
            0,
            0,
            1
          ],
          [
            0,
            1,
            1
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            0,
            1
          ]
        ]
      }
    ],
    "winTitle": "Altekruse Burr Complete! \ud83c\udfc6",
    "winDesc": "All 6 pieces placed \u2022 24 blocks filled!",
    "objective": "Assemble all <strong>6 wooden pieces (24 blocks)</strong> into the Altekruse Burr!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "halfhour_cube": {
    "id": "halfhour_cube",
    "name": "Half-Hour Cube",
    "totalUnits": 27,
    "totalPieces": 6,
    "unitLabel": "Cubes",
    "type": "grid",
    "gridSize": [
      3,
      3,
      3
    ],
    "cageSize": [
      3.0,
      3.0,
      3.0
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      3.6,
      0.3,
      3.6
    ],
    "pieces": [
      {
        "id": 1,
        "name": "V-Tricube",
        "count": 3,
        "colorHex": "#dfa05d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            1,
            0,
            0
          ]
        ]
      },
      {
        "id": 2,
        "name": "L-Tetracube",
        "count": 4,
        "colorHex": "#f0d5a3",
        "cubes": [
          [
            0,
            2,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            1,
            2,
            0
          ]
        ]
      },
      {
        "id": 3,
        "name": "T-Tetracube",
        "count": 4,
        "colorHex": "#7c4a2d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            1
          ],
          [
            0,
            0,
            2
          ],
          [
            1,
            0,
            1
          ]
        ]
      },
      {
        "id": 4,
        "name": "Corner Pentacube",
        "count": 5,
        "colorHex": "#b85d38",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            1
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            0,
            1
          ],
          [
            2,
            0,
            0
          ]
        ]
      },
      {
        "id": 5,
        "name": "Bracket Pentacube",
        "count": 5,
        "colorHex": "#8e3a59",
        "cubes": [
          [
            0,
            0,
            1
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            1,
            1
          ],
          [
            0,
            2,
            0
          ],
          [
            0,
            2,
            1
          ]
        ]
      },
      {
        "id": 6,
        "name": "Core Hexacube",
        "count": 6,
        "colorHex": "#9c6d3d",
        "cubes": [
          [
            0,
            0,
            1
          ],
          [
            0,
            0,
            2
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            0,
            1
          ],
          [
            1,
            0,
            2
          ],
          [
            1,
            1,
            2
          ]
        ]
      }
    ],
    "winTitle": "Half-Hour Cube Complete! \ud83c\udfc6",
    "winDesc": "All 6 pieces placed \u2022 27 cubes filled!",
    "objective": "Assemble all <strong>6 wooden pieces (27 cubes)</strong> into the Half-Hour Cube!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "star_burr": {
    "id": "star_burr",
    "name": "Diamond Star Burr",
    "totalUnits": 24,
    "totalPieces": 6,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [
      4,
      4,
      4
    ],
    "cageSize": [
      4.0,
      4.0,
      4.0
    ],
    "cageCenter": [
      0,
      1.5,
      0
    ],
    "traySize": [
      4.8,
      0.35,
      4.8
    ],
    "pieces": [
      {
        "id": 1,
        "name": "North Diamond Pin",
        "count": 4,
        "colorHex": "#dfa05d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            2,
            1,
            0
          ]
        ]
      },
      {
        "id": 2,
        "name": "Inner Helix Bracket",
        "count": 4,
        "colorHex": "#f0d5a3",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            1
          ],
          [
            0,
            1,
            1
          ],
          [
            0,
            1,
            2
          ]
        ]
      },
      {
        "id": 3,
        "name": "East Diamond Pin",
        "count": 4,
        "colorHex": "#7c4a2d",
        "cubes": [
          [
            0,
            1,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            2,
            0,
            0
          ]
        ]
      },
      {
        "id": 4,
        "name": "West Helix Bracket",
        "count": 4,
        "colorHex": "#b85d38",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            0,
            1
          ],
          [
            1,
            0,
            1
          ],
          [
            1,
            0,
            2
          ]
        ]
      },
      {
        "id": 5,
        "name": "South Diamond Pin",
        "count": 4,
        "colorHex": "#8e3a59",
        "cubes": [
          [
            0,
            1,
            0
          ],
          [
            1,
            0,
            0
          ],
          [
            1,
            1,
            0
          ],
          [
            2,
            0,
            0
          ]
        ]
      },
      {
        "id": 6,
        "name": "Outer Lock Bracket",
        "count": 4,
        "colorHex": "#9c6d3d",
        "cubes": [
          [
            0,
            0,
            0
          ],
          [
            0,
            1,
            0
          ],
          [
            0,
            1,
            1
          ],
          [
            0,
            2,
            1
          ]
        ]
      }
    ],
    "winTitle": "Diamond Star Burr Complete! \ud83c\udfc6",
    "winDesc": "All 6 pieces placed \u2022 24 blocks filled!",
    "objective": "Assemble all <strong>6 wooden pieces (24 blocks)</strong> into the Diamond Star Burr!",
    "tips": [
      "Begin by placing the <strong>Corner V</strong> and <strong>L-Hook</strong> along the bottom base edges.",
      "Fit the 3D chiral pieces (<strong>Tripod</strong>, <strong>Right Screw</strong>, and <strong>Left Screw</strong>) into the core before closing with the flat pieces.",
      "Twist with <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to explore all 24 spatial 3D orientations.",
      "Tap <strong>💡 Hint</strong> anytime to reveal the target placement outline, then manually orient the piece to lock it in!"
    ]
  },
  "heart_burr": {
    "id": "heart_burr",
    "name": "Valentine Heart Burr",
    "totalUnits": 32,
    "totalPieces": 8,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [
      5,
      5,
      2
    ],
    "cageSize": [
      5.0,
      5.0,
      2.0
    ],
    "cageCenter": [
      0,
      2.5,
      0
    ],
    "traySize": [
      6.4,
      0.35,
      4.2
    ],
    "pieces": [
      {
        "id": "1",
        "name": "Left Crown Lobe",
        "count": 4,
        "colorHex": "#b83b3b",
        "cubes": [
          [1, 1, 0],
          [1, 1, 1],
          [0, 0, 0],
          [1, 0, 0]
        ]
      },
      {
        "id": "2",
        "name": "Right Crown Lobe",
        "count": 4,
        "colorHex": "#c74343",
        "cubes": [
          [0, 1, 0],
          [0, 1, 1],
          [0, 0, 1],
          [1, 0, 1]
        ]
      },
      {
        "id": "3",
        "name": "Left Flank Arch",
        "count": 4,
        "colorHex": "#9c2f3d",
        "cubes": [
          [0, 1, 1],
          [0, 0, 1],
          [0, 0, 0],
          [1, 0, 0]
        ]
      },
      {
        "id": "4",
        "name": "Right Flank Arch",
        "count": 4,
        "colorHex": "#852433",
        "cubes": [
          [1, 1, 0],
          [0, 1, 0],
          [1, 0, 0],
          [1, 0, 1]
        ]
      },
      {
        "id": "5",
        "name": "Heart Core Keel",
        "count": 4,
        "colorHex": "#dfa05d",
        "cubes": [
          [1, 1, 0],
          [1, 1, 1],
          [1, 0, 0],
          [0, 1, 1]
        ]
      },
      {
        "id": "6",
        "name": "Heart Core Vault",
        "count": 4,
        "colorHex": "#f0b875",
        "cubes": [
          [2, 0, 0],
          [2, 0, 1],
          [1, 0, 1],
          [0, 0, 1]
        ]
      },
      {
        "id": "7",
        "name": "Left Taper Point",
        "count": 4,
        "colorHex": "#682d47",
        "cubes": [
          [0, 1, 0],
          [1, 1, 0],
          [0, 1, 1],
          [1, 0, 0]
        ]
      },
      {
        "id": "8",
        "name": "Right Taper Point",
        "count": 4,
        "colorHex": "#502035",
        "cubes": [
          [1, 1, 0],
          [1, 1, 1],
          [0, 1, 1],
          [0, 0, 1]
        ]
      }
    ],
    "winTitle": "❤️ Valentine Heart Completed!",
    "winDesc": "Masterful craftsmanship! All 8 pieces interlocked into the sculpted 3D Heart.",
    "objective": "Assemble all <strong>8 wooden pieces (32 blocks)</strong> into the sculpted 3D Valentine Heart!",
    "tips": [
      "Begin by placing the bottom taper points to anchor the heart's lower V-joint.",
      "Slide the two interlocking core pieces into the center to bind the front and back planes.",
      "Cap the left and right arches with the crown lobe pieces to seal the heart's curved top.",
    ]
  },
  "celestial_sphere": {
    "id": "celestial_sphere",
    "name": "Celestial Sphere Burr",
    "totalUnits": 32,
    "totalPieces": 8,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [
      4,
      4,
      4
    ],
    "cageSize": [
      4.0,
      4.0,
      4.0
    ],
    "cageCenter": [
      0,
      2.0,
      0
    ],
    "traySize": [
      5.4,
      0.35,
      5.4
    ],
    "pieces": [
      {
        "id": "1",
        "name": "North Aurora Lobe",
        "count": 4,
        "colorHex": "#3a3366",
        "cubes": [
          [0, 0, 1],
          [1, 0, 1],
          [1, 1, 0],
          [1, 1, 1]
        ]
      },
      {
        "id": "2",
        "name": "South Horizon Keel",
        "count": 4,
        "colorHex": "#2c4068",
        "cubes": [
          [0, 1, 0],
          [1, 1, 0],
          [2, 0, 0],
          [2, 1, 0]
        ]
      },
      {
        "id": "3",
        "name": "Zenith Star Arc",
        "count": 4,
        "colorHex": "#d8d4c8",
        "cubes": [
          [0, 0, 0],
          [0, 0, 1],
          [1, 0, 1],
          [1, 0, 2]
        ]
      },
      {
        "id": "4",
        "name": "Nadir Anchor Vault",
        "count": 4,
        "colorHex": "#222633",
        "cubes": [
          [0, 0, 0],
          [0, 0, 1],
          [1, 0, 0],
          [1, 1, 0]
        ]
      },
      {
        "id": "5",
        "name": "Equatorial Meridian",
        "count": 4,
        "colorHex": "#e6b864",
        "cubes": [
          [0, 0, 0],
          [1, 0, 0],
          [1, 1, 0],
          [1, 1, 1]
        ]
      },
      {
        "id": "6",
        "name": "Cosmic Solstice Wing",
        "count": 4,
        "colorHex": "#b35a38",
        "cubes": [
          [0, 0, 1],
          [1, 0, 1],
          [1, 1, 0],
          [1, 1, 1]
        ]
      },
      {
        "id": "7",
        "name": "Polar Crown Cap",
        "count": 4,
        "colorHex": "#d97c36",
        "cubes": [
          [0, 0, 0],
          [0, 0, 1],
          [1, 0, 0],
          [1, 0, 1]
        ]
      },
      {
        "id": "8",
        "name": "Celestial Core Shell",
        "count": 4,
        "colorHex": "#1e4d58",
        "cubes": [
          [0, 0, 0],
          [0, 0, 1],
          [0, 1, 0],
          [0, 1, 1]
        ]
      }
    ],
    "winTitle": "🌐 Celestial Sphere Completed!",
    "winDesc": "Incredible mastery! All 8 rounded pieces interlocked into the solid Celestial Globe.",
    "objective": "Assemble all <strong>8 rounded wooden pieces (32 blocks)</strong> into the smooth 3D Celestial Sphere!",
    "tips": [
      "Notice how the pieces have pillowed, rounded wooden contours that form a 3D sphere.",
      "Anchor the Nadir Vault and South Horizon Keel into the bottom hemisphere first.",
      "Interlock the Equatorial Meridian through the core before placing the Polar Crown Cap.",
      "Tap <strong>💡 Hint</strong> anytime to view the glowing armillary spherical blueprint!"
    ]
  },
  "pagoda_burr": {
    "id": "pagoda_burr",
    "name": "Pagoda Tier Burr",
    "totalUnits": 16,
    "totalPieces": 4,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [3, 4, 3],
    "cageSize": [3.0, 4.0, 3.0],
    "cageCenter": [0, 2.0, 0],
    "traySize": [4.4, 0.35, 4.4],
    "pieces": [
      { "id": "1", "name": "Teak Saddle", "count": 4, "colorHex": "#dfa05d", "cubes": [[0,0,0],[1,0,0],[0,0,1],[0,1,1]] },
      { "id": "2", "name": "Mahogany Wing", "count": 4, "colorHex": "#b85d38", "cubes": [[0,0,0],[0,0,1],[0,0,2],[0,1,1]] },
      { "id": "3", "name": "Walnut Hook", "count": 4, "colorHex": "#7c4a2d", "cubes": [[0,0,1],[1,0,1],[1,0,0],[1,1,1]] },
      { "id": "4", "name": "Maple Spire", "count": 4, "colorHex": "#e8c488", "cubes": [[0,0,0],[0,0,1],[0,1,1],[0,2,1]] }
    ],
    "winTitle": "🏮 Pagoda Tier Burr Complete!",
    "winDesc": "Balanced craftsmanship! All 4 interlocking tiers support the central spire.",
    "objective": "Assemble <strong>4 wooden pieces (16 blocks)</strong> into a stepped 4-story 3D Pagoda!",
    "tips": [
      "Lock the 3×3 base tier first using the Teak Saddle, Mahogany Wing, and Walnut Hook.",
      "Leave the central vertical chimney open for the Maple Spire."
    ]
  },
  "twin_arch": {
    "id": "twin_arch",
    "name": "Twin Arch Bridge",
    "totalUnits": 20,
    "totalPieces": 5,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [4, 3, 3],
    "cageSize": [4.0, 3.0, 3.0],
    "cageCenter": [0, 1.5, 0],
    "traySize": [5.2, 0.35, 4.4],
    "pieces": [
      { "id": "1", "name": "West Front Pier", "count": 4, "colorHex": "#dfa05d", "cubes": [[0,0,0],[0,1,0],[0,2,0],[0,2,1]] },
      { "id": "2", "name": "West Rear Pier", "count": 4, "colorHex": "#b85d38", "cubes": [[0,0,1],[0,1,1],[0,2,1],[1,2,1]] },
      { "id": "3", "name": "Keystone Z-Deck", "count": 4, "colorHex": "#8e3a59", "cubes": [[0,0,0],[0,0,1],[1,0,1],[1,0,2]] },
      { "id": "4", "name": "East Front Pier", "count": 4, "colorHex": "#7c4a2d", "cubes": [[0,2,0],[1,2,0],[1,1,0],[1,0,0]] },
      { "id": "5", "name": "East Rear Pier", "count": 4, "colorHex": "#e8c488", "cubes": [[0,2,0],[0,2,1],[0,1,1],[0,0,1]] }
    ],
    "winTitle": "🌉 Twin Arch Bridge Complete!",
    "winDesc": "Architectural mastery! Both piers and the keystone deck lock tight.",
    "objective": "Build a <strong>5-piece (20-block)</strong> twin-pier wooden bridge spanning 4 units!",
    "tips": [
      "Stand the four corner piers upright first to support the upper deck.",
      "Drop the Keystone Z-Deck across the center span to lock both sides."
    ]
  },
  "mobius_knot": {
    "id": "mobius_knot",
    "name": "Infinity Knot Burr",
    "totalUnits": 24,
    "totalPieces": 6,
    "unitLabel": "Blocks",
    "type": "grid",
    "gridSize": [3, 3, 3],
    "cageSize": [3.0, 3.0, 3.0],
    "cageCenter": [0, 1.5, 0],
    "traySize": [4.4, 0.35, 4.4],
    "pieces": [
      { "id": "1", "name": "Rosewood Elbow", "count": 4, "colorHex": "#8e3a59", "cubes": [[0,0,0],[1,0,0],[1,0,1],[1,1,1]] },
      { "id": "2", "name": "Teak Corner", "count": 4, "colorHex": "#dfa05d", "cubes": [[0,0,0],[0,0,1],[0,1,1],[0,1,0]] },
      { "id": "3", "name": "Cedar Step", "count": 4, "colorHex": "#c96f44", "cubes": [[0,0,0],[0,0,1],[0,1,1],[1,1,1]] },
      { "id": "4", "name": "Walnut Twist", "count": 4, "colorHex": "#7c4a2d", "cubes": [[1,0,0],[0,0,0],[1,1,0],[1,2,0]] },
      { "id": "5", "name": "Maple Crest", "count": 4, "colorHex": "#e8c488", "cubes": [[0,0,0],[0,1,0],[0,1,1],[1,1,1]] },
      { "id": "6", "name": "Birch Bridge", "count": 4, "colorHex": "#f0d5a3", "cubes": [[0,0,0],[0,1,0],[1,1,0],[1,1,1]] }
    ],
    "winTitle": "♾️ Infinity Knot Complete!",
    "winDesc": "Master joiner! All 6 twisted links form a hollow 3D knot.",
    "objective": "Interlock <strong>6 twisted wooden links (24 blocks)</strong> into a hollow 3×3×3 knot!",
    "tips": [
      "The core center stays partially open while the outer corners wrap around.",
      "Notice how the Birch Bridge and Maple Crest cap the top edges."
    ]
  }
};

const ALL_CANONICAL_SOLUTIONS = {
  "tutorial_2": {
    "1": [[0, 0, 0], [1, 0, 0], [0, 1, 0]],
    "2": [[0, 0, 1], [1, 0, 1], [1, 1, 1]],
    "3": [[1, 1, 0], [0, 2, 0], [1, 2, 0]],
    "4": [[0, 1, 1], [0, 2, 1], [1, 2, 1]]
  },
  "tutorial": {
    "1": [
      [
        0,
        0,
        0
      ],
      [
        1,
        0,
        0
      ],
      [
        0,
        1,
        0
      ],
      [
        0,
        0,
        1
      ]
    ],
    "2": [
      [
        1,
        1,
        1
      ],
      [
        0,
        1,
        1
      ],
      [
        1,
        0,
        1
      ],
      [
        1,
        1,
        0
      ]
    ]
  },
  "pyramid": {
    "1": [
      [
        0,
        0,
        0
      ],
      [
        0,
        1,
        0
      ],
      [
        0,
        2,
        0
      ],
      [
        0,
        3,
        0
      ]
    ],
    "2": [
      [
        0,
        0,
        3
      ],
      [
        1,
        0,
        2
      ],
      [
        2,
        0,
        1
      ],
      [
        3,
        0,
        0
      ]
    ],
    "3": [
      [
        0,
        0,
        1
      ],
      [
        0,
        1,
        1
      ],
      [
        0,
        2,
        1
      ]
    ],
    "4": [
      [
        0,
        0,
        2
      ],
      [
        1,
        0,
        1
      ],
      [
        2,
        0,
        0
      ]
    ],
    "5": [
      [
        0,
        1,
        2
      ],
      [
        1,
        1,
        1
      ],
      [
        2,
        1,
        0
      ]
    ],
    "6": [
      [
        1,
        0,
        0
      ],
      [
        1,
        1,
        0
      ],
      [
        1,
        2,
        0
      ]
    ]
  },
  "tricross": {
    "1": [
      [
        0,
        1,
        1
      ],
      [
        1,
        1,
        1
      ],
      [
        2,
        1,
        1
      ],
      [
        3,
        1,
        1
      ],
      [
        0,
        2,
        1
      ],
      [
        3,
        2,
        1
      ],
      [
        1,
        2,
        1
      ]
    ],
    "2": [
      [
        1,
        0,
        2
      ],
      [
        1,
        1,
        2
      ],
      [
        1,
        2,
        2
      ],
      [
        1,
        3,
        2
      ],
      [
        2,
        0,
        2
      ],
      [
        2,
        3,
        2
      ],
      [
        2,
        1,
        2
      ]
    ],
    "3": [
      [
        2,
        2,
        0
      ],
      [
        2,
        2,
        1
      ],
      [
        2,
        2,
        2
      ],
      [
        2,
        2,
        3
      ],
      [
        2,
        1,
        0
      ],
      [
        2,
        1,
        3
      ]
    ]
  },
  "cube": {
    "1": [
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        1
      ],
      [
        0,
        1,
        1
      ]
    ],
    "2": [
      [
        2,
        0,
        0
      ],
      [
        2,
        0,
        1
      ],
      [
        2,
        0,
        2
      ],
      [
        2,
        1,
        0
      ]
    ],
    "3": [
      [
        2,
        1,
        1
      ],
      [
        2,
        2,
        0
      ],
      [
        2,
        2,
        1
      ],
      [
        2,
        2,
        2
      ]
    ],
    "4": [
      [
        0,
        0,
        2
      ],
      [
        1,
        0,
        2
      ],
      [
        1,
        1,
        2
      ],
      [
        2,
        1,
        2
      ]
    ],
    "5": [
      [
        0,
        1,
        2
      ],
      [
        0,
        2,
        1
      ],
      [
        0,
        2,
        2
      ],
      [
        1,
        2,
        2
      ]
    ],
    "6": [
      [
        0,
        2,
        0
      ],
      [
        1,
        1,
        1
      ],
      [
        1,
        2,
        0
      ],
      [
        1,
        2,
        1
      ]
    ],
    "7": [
      [
        0,
        1,
        0
      ],
      [
        1,
        0,
        0
      ],
      [
        1,
        0,
        1
      ],
      [
        1,
        1,
        0
      ]
    ]
  },
  "classic_burr": {
    "1": [
      [
        1,
        0,
        1
      ],
      [
        2,
        0,
        1
      ],
      [
        2,
        1,
        1
      ],
      [
        3,
        1,
        1
      ]
    ],
    "2": [
      [
        0,
        2,
        2
      ],
      [
        1,
        2,
        2
      ],
      [
        2,
        2,
        2
      ],
      [
        3,
        2,
        2
      ]
    ],
    "3": [
      [
        0,
        1,
        1
      ],
      [
        0,
        2,
        1
      ],
      [
        1,
        2,
        1
      ],
      [
        1,
        3,
        1
      ]
    ],
    "4": [
      [
        2,
        0,
        2
      ],
      [
        2,
        1,
        2
      ],
      [
        2,
        1,
        3
      ],
      [
        2,
        2,
        3
      ]
    ],
    "5": [
      [
        0,
        1,
        2
      ],
      [
        1,
        1,
        0
      ],
      [
        1,
        1,
        1
      ],
      [
        1,
        1,
        2
      ]
    ],
    "6": [
      [
        2,
        2,
        0
      ],
      [
        2,
        2,
        1
      ],
      [
        2,
        3,
        1
      ],
      [
        2,
        3,
        2
      ]
    ]
  },
  "square_pyramid": {
    "1": [
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        1
      ],
      [
        0,
        0,
        2
      ]
    ],
    "2": [
      [
        0,
        1,
        0
      ],
      [
        0,
        2,
        0
      ],
      [
        0,
        2,
        1
      ]
    ],
    "3": [
      [
        0,
        1,
        1
      ],
      [
        0,
        1,
        2
      ],
      [
        0,
        2,
        2
      ]
    ],
    "4": [
      [
        1,
        0,
        0
      ],
      [
        1,
        0,
        1
      ],
      [
        2,
        0,
        0
      ]
    ],
    "5": [
      [
        1,
        1,
        0
      ],
      [
        1,
        1,
        1
      ]
    ]
  },
  "slothouber": {
    "1": [
      [
        0,
        0,
        0
      ],
      [
        0,
        0,
        1
      ],
      [
        0,
        1,
        0
      ],
      [
        0,
        1,
        1
      ],
      [
        1,
        1,
        1
      ]
    ],
    "2": [
      [
        2,
        1,
        1
      ],
      [
        2,
        1,
        2
      ],
      [
        2,
        2,
        1
      ],
      [
        2,
        2,
        2
      ],
      [
        2,
        2,
        0
      ]
    ],
    "3": [
      [
        0,
        2,
        0
      ],
      [
        0,
        2,
        1
      ],
      [
        1,
        2,
        0
      ],
      [
        1,
        2,
        1
      ]
    ],
    "4": [
      [
        1,
        0,
        1
      ],
      [
        1,
        0,
        2
      ],
      [
        2,
        0,
        1
      ],
      [
        2,
        0,
        2
      ],
      [
        0,
        0,
        2
      ]
    ],
    "5": [
      [
        0,
        1,
        2
      ],
      [
        0,
        2,
        2
      ],
      [
        1,
        1,
        2
      ],
      [
        1,
        2,
        2
      ]
    ],
    "6": [
      [
        1,
        0,
        0
      ],
      [
        1,
        1,
        0
      ],
      [
        2,
        0,
        0
      ],
      [
        2,
        1,
        0
      ]
    ]
  },
  "altekruse": {
    "1": [
      [
        1,
        3,
        2
      ],
      [
        2,
        2,
        1
      ],
      [
        2,
        3,
        1
      ],
      [
        2,
        3,
        2
      ]
    ],
    "2": [
      [
        1,
        1,
        3
      ],
      [
        1,
        2,
        3
      ],
      [
        2,
        1,
        2
      ],
      [
        2,
        1,
        3
      ]
    ],
    "3": [
      [
        0,
        1,
        1
      ],
      [
        0,
        2,
        1
      ],
      [
        0,
        2,
        2
      ],
      [
        1,
        1,
        1
      ]
    ],
    "4": [
      [
        1,
        2,
        1
      ],
      [
        1,
        2,
        2
      ],
      [
        1,
        3,
        1
      ],
      [
        2,
        2,
        2
      ]
    ],
    "5": [
      [
        2,
        1,
        1
      ],
      [
        3,
        1,
        1
      ],
      [
        3,
        1,
        2
      ],
      [
        3,
        2,
        2
      ]
    ],
    "6": [
      [
        1,
        0,
        2
      ],
      [
        1,
        1,
        2
      ],
      [
        2,
        0,
        1
      ],
      [
        2,
        0,
        2
      ]
    ]
  },
  "halfhour_cube": {
    "1": [
      [
        0,
        0,
        0
      ],
      [
        1,
        0,
        0
      ],
      [
        0,
        1,
        0
      ]
    ],
    "2": [
      [
        2,
        0,
        0
      ],
      [
        2,
        1,
        0
      ],
      [
        2,
        2,
        0
      ],
      [
        1,
        2,
        0
      ]
    ],
    "3": [
      [
        0,
        2,
        0
      ],
      [
        0,
        2,
        1
      ],
      [
        0,
        2,
        2
      ],
      [
        1,
        2,
        1
      ]
    ],
    "4": [
      [
        0,
        0,
        1
      ],
      [
        0,
        0,
        2
      ],
      [
        1,
        0,
        1
      ],
      [
        1,
        0,
        2
      ],
      [
        2,
        0,
        1
      ]
    ],
    "5": [
      [
        2,
        0,
        2
      ],
      [
        2,
        1,
        1
      ],
      [
        2,
        1,
        2
      ],
      [
        2,
        2,
        1
      ],
      [
        2,
        2,
        2
      ]
    ],
    "6": [
      [
        1,
        1,
        0
      ],
      [
        1,
        1,
        2
      ],
      [
        1,
        2,
        2
      ],
      [
        0,
        1,
        2
      ],
      [
        1,
        1,
        1
      ],
      [
        0,
        1,
        1
      ]
    ]
  },
  "star_burr": {
    "1": [
      [
        1,
        0,
        1
      ],
      [
        2,
        0,
        1
      ],
      [
        2,
        1,
        1
      ],
      [
        3,
        1,
        1
      ]
    ],
    "2": [
      [
        1,
        1,
        0
      ],
      [
        1,
        1,
        1
      ],
      [
        1,
        2,
        1
      ],
      [
        1,
        2,
        2
      ]
    ],
    "3": [
      [
        1,
        3,
        1
      ],
      [
        2,
        2,
        1
      ],
      [
        2,
        3,
        1
      ],
      [
        3,
        2,
        1
      ]
    ],
    "4": [
      [
        0,
        1,
        1
      ],
      [
        0,
        1,
        2
      ],
      [
        1,
        1,
        2
      ],
      [
        1,
        1,
        3
      ]
    ],
    "5": [
      [
        1,
        3,
        2
      ],
      [
        2,
        2,
        2
      ],
      [
        2,
        3,
        2
      ],
      [
        3,
        2,
        2
      ]
    ],
    "6": [
      [
        2,
        0,
        2
      ],
      [
        2,
        1,
        2
      ],
      [
        2,
        1,
        3
      ],
      [
        2,
        2,
        3
      ]
    ]
  },
  "heart_burr": {
    "1": [
      [1, 4, 0],
      [1, 4, 1],
      [0, 3, 0],
      [1, 3, 0]
    ],
    "2": [
      [3, 4, 0],
      [3, 4, 1],
      [3, 3, 1],
      [4, 3, 1]
    ],
    "3": [
      [0, 3, 1],
      [0, 2, 1],
      [0, 2, 0],
      [1, 2, 0]
    ],
    "4": [
      [4, 3, 0],
      [3, 3, 0],
      [4, 2, 0],
      [4, 2, 1]
    ],
    "5": [
      [2, 3, 0],
      [2, 3, 1],
      [2, 2, 0],
      [1, 3, 1]
    ],
    "6": [
      [3, 2, 0],
      [3, 2, 1],
      [2, 2, 1],
      [1, 2, 1]
    ],
    "7": [
      [1, 1, 0],
      [2, 1, 0],
      [1, 1, 1],
      [2, 0, 0]
    ],
    "8": [
      [3, 1, 0],
      [3, 1, 1],
      [2, 1, 1],
      [2, 0, 1]
    ]
  },
  "celestial_sphere": {
    "1": [
      [0, 1, 1],
      [1, 1, 1],
      [1, 2, 0],
      [1, 2, 1]
    ],
    "2": [
      [0, 1, 2],
      [1, 1, 2],
      [2, 0, 2],
      [2, 1, 2]
    ],
    "3": [
      [0, 2, 1],
      [0, 2, 2],
      [1, 2, 2],
      [1, 2, 3]
    ],
    "4": [
      [1, 0, 1],
      [1, 0, 2],
      [2, 0, 1],
      [2, 1, 1]
    ],
    "5": [
      [1, 1, 0],
      [2, 1, 0],
      [2, 2, 0],
      [2, 2, 1]
    ],
    "6": [
      [1, 1, 3],
      [2, 1, 3],
      [2, 2, 2],
      [2, 2, 3]
    ],
    "7": [
      [1, 3, 1],
      [1, 3, 2],
      [2, 3, 1],
      [2, 3, 2]
    ],
    "8": [
      [3, 1, 1],
      [3, 1, 2],
      [3, 2, 1],
      [3, 2, 2]
    ]
  },
  "pagoda_burr": {
    "1": [[0,0,0],[1,0,0],[0,0,1],[0,1,1]],
    "2": [[2,0,0],[2,0,1],[2,0,2],[2,1,1]],
    "3": [[0,0,2],[1,0,2],[1,0,1],[1,1,2]],
    "4": [[1,1,0],[1,1,1],[1,2,1],[1,3,1]]
  },
  "twin_arch": {
    "1": [[0,0,0],[0,1,0],[0,2,0],[0,2,1]],
    "2": [[0,0,2],[0,1,2],[0,2,2],[1,2,2]],
    "3": [[1,2,0],[1,2,1],[2,2,1],[2,2,2]],
    "4": [[2,2,0],[3,2,0],[3,1,0],[3,0,0]],
    "5": [[3,2,1],[3,2,2],[3,1,2],[3,0,2]]
  },
  "mobius_knot": {
    "1": [[0,0,0],[1,0,0],[1,0,1],[1,1,1]],
    "2": [[2,0,0],[2,0,1],[2,1,1],[2,1,0]],
    "3": [[0,0,1],[0,0,2],[0,1,2],[1,1,2]],
    "4": [[2,0,2],[1,0,2],[2,1,2],[2,2,2]],
    "5": [[0,1,0],[0,2,0],[0,2,1],[1,2,1]],
    "6": [[1,1,0],[1,2,0],[2,2,0],[2,2,1]]
  }
};

// Sphere Constants
const D_SPHERE = 1.2;
const R_SPHERE = D_SPHERE / 2;
const H_SPHERE = D_SPHERE * Math.sqrt(2 / 3);
const TRI_H = D_SPHERE * (Math.sqrt(3) / 2);
const H_SQ_PYRAMID = D_SPHERE / Math.SQRT2;

// Cube Constants
const CUBE_SIZE = 0.96;
const CUBE_SPACING = 1.0;

// ==============================================================================
// PROCEDURAL 3D BURR GENERATOR (FREE-PICK ENDLESS MODE)
// ==============================================================================
const generateEndlessBurr = (function () {
  const TIER_CONFIG = {
    small: { grid: 3, minPieces: 4, maxPieces: 5, minBlocks: 16, maxBlocks: 22, label: "Small" },
    medium: { grid: 4, minPieces: 6, maxPieces: 7, minBlocks: 24, maxBlocks: 32, label: "Medium" },
    large: { grid: 5, minPieces: 8, maxPieces: 10, minBlocks: 34, maxBlocks: 48, label: "Large" }
  };

  const SILHOUETTES = [
    { key: "cross", name: "Cross Burr" },
    { key: "stepped_tower", name: "Stepped Tower" },
    { key: "arch", name: "Vaulted Arch" },
    { key: "hollow_frame", name: "Hollow Frame" },
    { key: "asymmetric_cluster", name: "Sculpted Cluster" }
  ];

  const PIECE_PALETTE = [
    { name: "Golden Teak", colorHex: "#dfa05d" },
    { name: "Red Mahogany", colorHex: "#b85d38" },
    { name: "American Walnut", colorHex: "#7c4a2d" },
    { name: "Honey Maple", colorHex: "#e8c488" },
    { name: "Burmese Rosewood", colorHex: "#8e3a59" },
    { name: "Smoked Oak", colorHex: "#9c6d3d" },
    { name: "Copper Cedar", colorHex: "#c96f44" },
    { name: "Nordic Birch", colorHex: "#f0d5a3" },
    { name: "Ebony Ash", colorHex: "#5c4033" },
    { name: "Amber Cherry", colorHex: "#a84a2f" }
  ];

  const DIRS = [
    [1, 0, 0], [-1, 0, 0],
    [0, 1, 0], [0, -1, 0],
    [0, 0, 1], [0, 0, -1]
  ];

  // Generate all 24 proper 3D rotation matrices (det = +1)
  const ROTATIONS_24 = (function buildRotations() {
    const rotX = ([x, y, z]) => [x, -z, y];
    const rotY = ([x, y, z]) => [z, y, -x];
    const applyM = (m, v) => [
      m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
      m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
      m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]
    ];
    const id = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const seen = new Set();
    const mats = [];
    const queue = [id];
    while (queue.length > 0) {
      const m = queue.shift();
      const key = m.map(r => r.join(",")).join(";");
      if (seen.has(key)) continue;
      seen.add(key);
      mats.push(m);
      const bases = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      const mx = bases.map(b => rotX(applyM(m, b)));
      const my = bases.map(b => rotY(applyM(m, b)));
      // Transpose column-vectors back into row-matrix
      const toRowMat = (cols) => [
        [cols[0][0], cols[1][0], cols[2][0]],
        [cols[0][1], cols[1][1], cols[2][1]],
        [cols[0][2], cols[1][2], cols[2][2]]
      ];
      queue.push(toRowMat(mx), toRowMat(my));
    }
    return mats;
  })();

  let activeRng = Math.random;

  function createSeededRng(seedStr) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function() {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(min, max) {
    return Math.floor(activeRng() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(activeRng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function keyOf(c) {
    return `${c[0]},${c[1]},${c[2]}`;
  }

  function parseKey(k) {
    return k.split(",").map(Number);
  }

  function normalizeCoords(coords) {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    for (const [x, y, z] of coords) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
    }
    return coords.map(([x, y, z]) => [x - minX, y - minY, z - minZ]);
  }

  function canonicalShapeKey(coords) {
    let best = null;
    for (const m of ROTATIONS_24) {
      const rot = coords.map(([x, y, z]) => [
        m[0][0] * x + m[0][1] * y + m[0][2] * z,
        m[1][0] * x + m[1][1] * y + m[1][2] * z,
        m[2][0] * x + m[2][1] * y + m[2][2] * z
      ]);
      const norm = normalizeCoords(rot);
      norm.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]));
      const str = norm.map(c => `${c[0]},${c[1]},${c[2]}`).join(";");
      if (best === null || str < best) best = str;
    }
    return best;
  }

  function getComponents(cellKeysSet) {
    const visited = new Set();
    const comps = [];
    for (const start of cellKeysSet) {
      if (visited.has(start)) continue;
      const comp = [];
      const q = [start];
      visited.add(start);
      while (q.length > 0) {
        const cur = q.shift();
        comp.push(cur);
        const [x, y, z] = parseKey(cur);
        for (const [dx, dy, dz] of DIRS) {
          const nk = `${x + dx},${y + dy},${z + dz}`;
          if (cellKeysSet.has(nk) && !visited.has(nk)) {
            visited.add(nk);
            q.push(nk);
          }
        }
      }
      comps.push(comp);
    }
    return comps;
  }

  function neighborCount(key, cellKeysSet) {
    const [x, y, z] = parseKey(key);
    let cnt = 0;
    for (const [dx, dy, dz] of DIRS) {
      if (cellKeysSet.has(`${x + dx},${y + dy},${z + dz}`)) cnt++;
    }
    return cnt;
  }

  function buildSilhouette(g, styleKey, targetN) {
    const cells = new Set();
    const add = (x, y, z) => {
      if (x >= 0 && x < g && y >= 0 && y < g && z >= 0 && z < g) {
        cells.add(`${x},${y},${z}`);
      }
    };
    const mid = Math.floor(g / 2);

    if (styleKey === "cross") {
      for (let i = 0; i < g; i++) {
        add(i, 0, mid);
        add(mid, 0, i);
        add(mid, i, mid);
        if (g >= 4) {
          add(i, 1, mid);
          add(mid, 1, i);
        }
      }
      if (g >= 4) {
        add(mid - 1, 0, mid - 1);
        add(mid - 1, 0, mid);
      }
    } else if (styleKey === "stepped_tower") {
      for (let x = 0; x < g; x++) {
        for (let z = 0; z < g; z++) {
          const dist = Math.max(Math.abs(x - (g - 1) / 2), Math.abs(z - (g - 1) / 2));
          const maxH = Math.max(1, Math.round(g - dist * 1.4));
          for (let y = 0; y < maxH; y++) {
            add(x, y, z);
          }
        }
      }
    } else if (styleKey === "arch") {
      for (let y = 0; y < g; y++) {
        add(0, y, mid);
        add(g - 1, y, mid);
        if (g >= 4) {
          add(0, y, Math.max(0, mid - 1));
          add(g - 1, y, Math.max(0, mid - 1));
        }
      }
      for (let x = 0; x < g; x++) {
        add(x, g - 1, mid);
        if (g >= 4) add(x, g - 1, Math.max(0, mid - 1));
      }
      // Base feet for stability
      add(1, 0, mid);
      add(g - 2, 0, mid);
    } else if (styleKey === "hollow_frame") {
      for (let x = 0; x < g; x++) {
        for (let z = 0; z < g; z++) {
          if (x === 0 || x === g - 1 || z === 0 || z === g - 1) {
            add(x, 0, z);
            if (x === 0 || x === g - 1) {
              if (z === 0 || z === g - 1) {
                for (let y = 1; y < g; y++) add(x, y, z);
              }
            }
            add(x, g - 1, z);
          }
        }
      }
    } else {
      // asymmetric_cluster: organic growth from base center
      add(mid, 0, mid);
      const frontier = [];
      const pushNeighbors = (k) => {
        const [x, y, z] = parseKey(k);
        for (const [dx, dy, dz] of DIRS) {
          const nx = x + dx, ny = y + dy, nz = z + dz;
          if (nx >= 0 && nx < g && ny >= 0 && ny < g && nz >= 0 && nz < g) {
            const nk = `${nx},${ny},${nz}`;
            if (!cells.has(nk)) frontier.push(nk);
          }
        }
      };
      pushNeighbors(`${mid},0,${mid}`);
      while (cells.size < targetN && frontier.length > 0) {
        const idx = randInt(0, frontier.length - 1);
        const pick = frontier.splice(idx, 1)[0];
        if (!cells.has(pick)) {
          cells.add(pick);
          pushNeighbors(pick);
        }
      }
    }

    // Ensure connected and grounded
    if (cells.size === 0) add(mid, 0, mid);
    let comps = getComponents(cells);
    if (comps.length > 1) {
      comps.sort((a, b) => b.length - a.length);
      cells.clear();
      for (const k of comps[0]) cells.add(k);
    }

    // Grow to targetN if needed
    let guard = 0;
    while (cells.size < targetN && guard < 200) {
      guard++;
      const candidates = [];
      for (const k of cells) {
        const [x, y, z] = parseKey(k);
        for (const [dx, dy, dz] of DIRS) {
          const nx = x + dx, ny = y + dy, nz = z + dz;
          if (nx >= 0 && nx < g && ny >= 0 && ny < g && nz >= 0 && nz < g) {
            const nk = `${nx},${ny},${nz}`;
            if (!cells.has(nk)) candidates.push(nk);
          }
        }
      }
      if (candidates.length === 0) break;
      // Prefer candidates with more neighbors to keep silhouette cohesive
      candidates.sort((a, b) => neighborCount(b, cells) - neighborCount(a, cells));
      const pool = candidates.slice(0, Math.max(1, Math.ceil(candidates.length / 2)));
      cells.add(pool[randInt(0, pool.length - 1)]);
    }

    // Trim to targetN if needed while keeping connected and grounded (y=0)
    guard = 0;
    while (cells.size > targetN && guard < 300) {
      guard++;
      const allKeys = shuffle(Array.from(cells));
      let removed = false;
      const baseCount = allKeys.filter(k => parseKey(k)[1] === 0).length;
      // Prefer removing higher-y boundary cells
      allKeys.sort((a, b) => (parseKey(b)[1] - parseKey(a)[1]) || (neighborCount(a, cells) - neighborCount(b, cells)));
      for (const k of allKeys) {
        const [, y] = parseKey(k);
        if (y === 0 && baseCount <= 1) continue;
        cells.delete(k);
        if (getComponents(cells).length === 1) {
          removed = true;
          break;
        }
        cells.add(k);
      }
      if (!removed) break;
    }

    return cells;
  }

  function partitionSilhouette(silhouetteSet, numPieces) {
    const N = silhouetteSet.size;
    if (N < 3 * numPieces || N > 6 * numPieces) return null;

    for (let attempt = 0; attempt < 80; attempt++) {
      const remaining = new Set(silhouetteSet);
      const usedShapes = new Set();
      const pieces = [];
      let failed = false;

      for (let pIdx = 0; pIdx < numPieces; pIdx++) {
        const remPieces = numPieces - pIdx;
        const remBlocks = remaining.size;

        if (remPieces === 1) {
          if (remBlocks < 3 || remBlocks > 6) {
            failed = true;
            break;
          }
          const comps = getComponents(remaining);
          if (comps.length !== 1) {
            failed = true;
            break;
          }
          const coords = comps[0].map(parseKey);
          const shapeKey = canonicalShapeKey(coords);
          if (usedShapes.has(shapeKey)) {
            failed = true;
            break;
          }
          usedShapes.add(shapeKey);
          pieces.push(coords);
          remaining.clear();
          break;
        }

        const minK = Math.max(3, remBlocks - 6 * (remPieces - 1));
        const maxK = Math.min(6, remBlocks - 3 * (remPieces - 1));
        if (minK > maxK) {
          failed = true;
          break;
        }

        // Pick a seed with low degree in remaining to avoid trapping pockets
        const remArr = Array.from(remaining);
        remArr.sort((a, b) => neighborCount(a, remaining) - neighborCount(b, remaining));
        const seedPool = remArr.slice(0, Math.min(4, remArr.length));
        const seed = seedPool[randInt(0, seedPool.length - 1)];

        let foundPiece = null;
        for (let tryGrow = 0; tryGrow < 14; tryGrow++) {
          const targetK = randInt(minK, maxK);
          const curKeys = [seed];
          const curSet = new Set([seed]);

          while (curKeys.length < targetK) {
            const frontier = [];
            for (const ck of curKeys) {
              const [x, y, z] = parseKey(ck);
              for (const [dx, dy, dz] of DIRS) {
                const nk = `${x + dx},${y + dy},${z + dz}`;
                if (remaining.has(nk) && !curSet.has(nk)) {
                  frontier.push(nk);
                }
              }
            }
            if (frontier.length === 0) break;
            // Bias toward low-degree neighbors to peel cleanly
            shuffle(frontier);
            frontier.sort((a, b) => neighborCount(a, remaining) - neighborCount(b, remaining));
            const pick = frontier[randInt(0, Math.min(2, frontier.length - 1))];
            curKeys.push(pick);
            curSet.add(pick);
          }

          if (curKeys.length !== targetK) continue;

          const coords = curKeys.map(parseKey);
          const shapeKey = canonicalShapeKey(coords);
          if (usedShapes.has(shapeKey)) continue;

          // Check remaining components are all >= 3
          const afterSet = new Set(remaining);
          for (const ck of curKeys) afterSet.delete(ck);
          const afterComps = getComponents(afterSet);
          if (afterComps.some(c => c.length < 3)) continue;
          if (remPieces - 1 === 1 && afterComps.length !== 1) continue;

          foundPiece = { curKeys, coords, shapeKey };
          break;
        }

        if (!foundPiece) {
          failed = true;
          break;
        }

        for (const ck of foundPiece.curKeys) remaining.delete(ck);
        usedShapes.add(foundPiece.shapeKey);
        pieces.push(foundPiece.coords);
      }

      if (!failed && pieces.length === numPieces) {
        return pieces;
      }
    }
    return null;
  }

  function generateTieredBurr(tier = "random") {
    const validTiers = ["small", "medium", "large"];
    const resolvedTier = validTiers.includes(tier)
      ? tier
      : validTiers[randInt(0, validTiers.length - 1)];
    const cfg = TIER_CONFIG[resolvedTier];
    const g = cfg.grid;

    let style = SILHOUETTES[randInt(0, SILHOUETTES.length - 1)];
    let targetN = randInt(cfg.minBlocks, cfg.maxBlocks);
    let numPieces = randInt(cfg.minPieces, cfg.maxPieces);
    // Ensure 3*numPieces <= targetN <= 6*numPieces
    targetN = Math.max(targetN, 3 * numPieces);
    targetN = Math.min(targetN, 6 * numPieces);

    let partitioned = null;
    for (let sTry = 0; sTry < 15; sTry++) {
      const sil = buildSilhouette(g, style.key, targetN);
      if (sil.size >= cfg.minBlocks && sil.size <= cfg.maxBlocks) {
        // Pick a compatible piece count for sil.size
        const validPs = [];
        for (let p = cfg.minPieces; p <= cfg.maxPieces; p++) {
          if (3 * p <= sil.size && sil.size <= 6 * p) validPs.push(p);
        }
        if (validPs.length > 0) {
          const chosenP = validPs[randInt(0, validPs.length - 1)];
          const res = partitionSilhouette(sil, chosenP);
          if (res) {
            partitioned = res;
            numPieces = chosenP;
            break;
          }
        }
      }
      style = SILHOUETTES[randInt(0, SILHOUETTES.length - 1)];
    }

    // Deterministic fallback if random attempts somehow missed
    if (!partitioned) {
      const sil = buildSilhouette(g, "asymmetric_cluster", Math.max(cfg.minBlocks, 3 * cfg.minPieces));
      const validPs = [];
      for (let p = cfg.minPieces; p <= cfg.maxPieces; p++) {
        if (3 * p <= sil.size && sil.size <= 6 * p) validPs.push(p);
      }
      numPieces = validPs[0] || cfg.minPieces;
      partitioned = partitionSilhouette(sil, numPieces);
    }

    let id = "endless_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    while (PUZZLE_METADATA[id]) {
      id = "endless_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    }

    const canon = {};
    const pieces = [];
    let totalUnits = 0;

    partitioned.forEach((coords, idx) => {
      const pid = String(idx + 1);
      const pal = PIECE_PALETTE[idx % PIECE_PALETTE.length];
      canon[pid] = coords.map(c => [c[0], c[1], c[2]]);
      totalUnits += coords.length;
      pieces.push({
        id: pid,
        name: pal.name,
        colorHex: pal.colorHex,
        count: coords.length,
        cubes: normalizeCoords(coords)
      });
    });

    const meta = {
      id,
      name: `Endless ${cfg.label} ${style.name}`,
      totalUnits,
      totalPieces: pieces.length,
      unitLabel: "Blocks",
      type: "grid",
      gridSize: [g, g, g],
      cageSize: [g, g, g],
      cageCenter: [0, g / 2.0, 0],
      traySize: [g + 1.2, 0.35, g + 1.2],
      pieces,
      winTitle: `Endless ${cfg.label} Burr Complete! 🏆`,
      winDesc: `All ${pieces.length} pieces placed • ${totalUnits} blocks interlocked!`,
      objective: `Assemble all <strong>${pieces.length} wooden pieces (${totalUnits} blocks)</strong> into this procedural ${cfg.label.toLowerCase()} 3D ${style.name}!`,
      tips: [
        "Inspect the glowing 3D blueprint silhouette to identify corner and base anchor pieces.",
        "Use <strong>Turn</strong>, <strong>Flip</strong>, and <strong>Roll</strong> to align each polycube into its matching 3D orientation.",
        "Tap <strong>💡 Hint</strong> anytime to highlight a valid placement for the selected piece."
      ]
    };

    PUZZLE_METADATA[id] = meta;
    ALL_CANONICAL_SOLUTIONS[id] = canon;

    return {
      id,
      meta: PUZZLE_METADATA[id],
      canon: ALL_CANONICAL_SOLUTIONS[id]
    };
  }

  function getTodayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function generateDailyBurr() {
    const dateKey = getTodayDateKey();
    const dailyId = `daily_${dateKey}`;
    if (PUZZLE_METADATA[dailyId] && ALL_CANONICAL_SOLUTIONS[dailyId]) {
      return { id: dailyId, meta: PUZZLE_METADATA[dailyId], canon: ALL_CANONICAL_SOLUTIONS[dailyId] };
    }
    const dayOfWeek = new Date().getDay();
    const tiers = ["medium", "small", "medium", "large", "medium", "small", "large"];
    const tier = tiers[dayOfWeek] || "medium";

    activeRng = createSeededRng("burr_daily_" + dateKey);
    let generated;
    try {
      generated = generateTieredBurr(tier);
    } finally {
      activeRng = Math.random;
    }

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const label = `${months[now.getMonth()]} ${now.getDate()}`;

    const clonedMeta = JSON.parse(JSON.stringify(generated.meta));
    clonedMeta.id = dailyId;
    clonedMeta.name = `Daily Burr (${label})`;
    clonedMeta.winTitle = `Daily Burr (${label}) Complete! 🔥`;
    clonedMeta.objective = `Today's shared Daily Challenge (${clonedMeta.totalPieces} pieces • ${clonedMeta.totalUnits} blocks)!`;

    PUZZLE_METADATA[dailyId] = clonedMeta;
    ALL_CANONICAL_SOLUTIONS[dailyId] = generated.canon;
    delete PUZZLE_METADATA[generated.id];
    delete ALL_CANONICAL_SOLUTIONS[generated.id];

    return { id: dailyId, meta: clonedMeta, canon: generated.canon };
  }

  if (typeof window !== "undefined") {
    window.getTodayDateKey = getTodayDateKey;
    window.generateDailyBurr = generateDailyBurr;
  }

  return generateTieredBurr;
})();

if (typeof window !== "undefined") {
  window.generateEndlessBurr = generateEndlessBurr;
}

