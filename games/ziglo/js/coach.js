// Contextual Pop-Up Coach Bubbles & Permanent "?" Help Quick-Guides for all 7 Classes

export const CLASS_HELP = {
  alchemist: {
    introTip: '🔥 Drop Fire onto ❄ Ice to melt it into 💧 Water that flows into buried holes!',
    sections: [
      { icon: '🔥+❄', title: 'Melt Reaction', text: 'Fire touching Ice melts it into Water.' },
      { icon: '💧', title: 'Flowing Water', text: 'Water automatically trickles down & sideways to plug gaps.' },
      { icon: '💣', title: 'Bomb Shard', text: 'Blasts a 3×3 crater on landing to clear mistakes.' },
      { icon: '🧲', title: 'Magnet Shard', text: 'Pulls loose tiles in its row inward to close spaces.' }
    ]
  },
  sandweaver: {
    introTip: '⏳ Shards crumble into flowing sand! Bridge 1 color from the LEFT wall to the RIGHT wall to clear.',
    sections: [
      { icon: '🏖️', title: 'Real Sand Physics', text: 'Landed shards shatter into grains that slide down slopes.' },
      { icon: '⚡', title: 'Wall-to-Wall Veins', text: 'Connect any single mineral color across both glowing walls to vaporize it.' },
      { icon: '🌊', title: 'Chain Cascades', text: 'Clearing a lower vein drops upper dunes into automatic bonus clears!' }
    ]
  },
  gravimancer: {
    introTip: '🌀 Press Q / E (or tap Flip) to rotate the entire 12×12 board 90° and cascade blocks!',
    sections: [
      { icon: '↻', title: '90° Arena Flip', text: 'Spend 1 ⚡ Charge to rotate all blocks 90° left or right.' },
      { icon: '⬇️', title: 'Gravity Cascade', text: 'Loose blocks tumble to the new floor—completing rows for 2× points!' },
      { icon: '⚡', title: 'Recharging', text: 'Place 3 shards or land a row clear to refill Gravity Charges.' }
    ]
  },
  delver: {
    introTip: '⚔️ Clear 2 rows to beat a Round and pick a Super Power! Watch out for red Lava rows!',
    sections: [
      { icon: '⭐', title: 'Pick Super Powers', text: 'Every 2 rows you clear finishes a Round and lets you choose 1 of 3 awesome powers.' },
      { icon: '🌋', title: 'Red Lava Rows', text: 'Starting in Round 2, red Lava rows push up from the bottom—clear them before you hit the top!' },
      { icon: '⚡', title: 'Super Drill & Ghost Drop', text: 'Gold Drills dig straight through blocks, and Ghost Drop [F] lets you fall through blocks into empty holes!' }
    ]
  },
  prismancer: {
    introTip: '💎 No full rows needed! Connect 5+ touching shards of the SAME color to shatter them!',
    sections: [
      { icon: '💎', title: 'Color Clusters', text: 'Any group of 5+ touching same-color gems shatters instantly.' },
      { icon: '🔗', title: 'Chain Combos', text: 'Gravity drops remaining gems—triggering ×2, ×3, ×4 chain multipliers!' },
      { icon: '🌈', title: 'Wild Prism', text: 'Rainbow shards match EVERY adjacent color at once.' }
    ]
  },
  chronomancer: {
    introTip: '⏱️ Fast drops! Use Freeze [Q] to stop time for 4s, or Rewind [E] to undo your last drop!',
    sections: [
      { icon: '❄️', title: 'Time Freeze [Q]', text: 'Pauses gravity for 4 seconds so you can line up perfect drops.' },
      { icon: '⏪', title: 'Rewind [E]', text: 'Turns back time and undoes your previous placed shard!' },
      { icon: '⚡', title: 'Chrono Energy', text: 'Clearing rows refills your Time Charges.' }
    ]
  },
  twinborn: {
    introTip: '🪞 You control TWO mirrored shards at once! Clearing a row on one side fires a laser into the other!',
    sections: [
      { icon: '🪞', title: 'Mirrored Control', text: 'Moving Left moves the Left shard left and the Right shard right (mirrored!).' },
      { icon: '⚡', title: 'Cross-Well Laser', text: 'Completing a row in one well blasts a matching row in the opposite well!' },
      { icon: '🔄', title: 'Sync Flip [Q]', text: 'Toggle between Mirrored movement and Parallel movement anytime.' }
    ]
  }
};
