// Curated 100-Level generator for all 7 Ziglo Classes
// Every level requires real skill & engagement from Level 1 onward, with Boss Stages every 10 levels!

export function getLevelConfig(classId, levelNum) {
  const lv = Math.max(1, Math.min(100, levelNum));
  const isBoss = lv % 10 === 0;
  const tier = Math.floor((lv - 1) / 10); // 0..9
  const speedMult = Math.max(0.42, 0.96 - tier * 0.055 - (isBoss ? 0.08 : 0));

  switch (classId) {
    case 'alchemist': {
      const patterns = [
        { type: 'reactions', target: Math.min(18, 4 + tier + (isBoss ? 4 : 0)), label: (t) => `Trigger ${t} Elemental Reactions` },
        { type: 'clears',    target: Math.min(20, 4 + tier + (isBoss ? 4 : 0)), label: (t) => `Clear ${t} Rows` },
        { type: 'melts',     target: Math.min(14, 4 + Math.floor(tier * 0.9) + (isBoss ? 3 : 0)), label: (t) => `Melt ${t} Ice Blocks into Water` }
      ];
      const p = isBoss ? patterns[0] : patterns[(lv - 1) % patterns.length];
      return {
        level: lv,
        isBoss,
        speedMult,
        goalType: p.type,
        goalTarget: p.target,
        title: isBoss ? `BOSS LV.${lv}: Grand Crucible` : `Level ${lv}`,
        goalText: p.label(p.target),
        iceRows: Math.min(4, 2 + Math.floor(tier / 3) + (isBoss ? 1 : 0))
      };
    }

    case 'sandweaver': {
      const veins = Math.min(15, 3 + Math.floor((lv - 1) / 6) + (isBoss ? 3 : 0));
      const grains = 480 + lv * 45 + (isBoss ? 320 : 0);
      const useGrains = lv % 3 === 0 && !isBoss;
      return {
        level: lv,
        isBoss,
        speedMult,
        goalType: useGrains ? 'grains' : 'veins',
        goalTarget: useGrains ? grains : veins,
        title: isBoss ? `BOSS LV.${lv}: Sandstorm` : `Level ${lv}`,
        goalText: useGrains ? `Vaporize ${grains} Sand Grains` : `Clear ${veins} Wall-to-Wall Veins`
      };
    }

    case 'gravimancer': {
      const flipClears = Math.min(10, 2 + Math.floor((lv - 1) / 10) + (isBoss ? 2 : 0));
      const totalClears = Math.min(18, 4 + tier + (isBoss ? 4 : 0));
      const useFlip = lv % 2 === 1 || isBoss;
      return {
        level: lv,
        isBoss,
        speedMult,
        goalType: useFlip ? 'flipClears' : 'clears',
        goalTarget: useFlip ? flipClears : totalClears,
        title: isBoss ? `BOSS LV.${lv}: Zero-G Vortex` : `Level ${lv}`,
        goalText: useFlip
          ? `Clear ${flipClears} Rows via 90° Gravity Flips`
          : `Clear ${totalClears} Total Rows`,
        startCharges: isBoss ? 4 : 3
      };
    }

    case 'delver': {
      const targetWave = Math.min(9, 3 + Math.floor(tier * 0.6) + (isBoss ? 1 : 0));
      return {
        level: lv,
        isBoss,
        speedMult,
        goalType: 'wave',
        goalTarget: targetWave,
        title: isBoss ? `BOSS LV.${lv}: Lava King` : `Level ${lv}`,
        goalText: `Reach Round ${targetWave}`,
        slagInterval: Math.max(2, 4 - Math.floor(tier / 3) - (isBoss ? 1 : 0))
      };
    }

    case 'prismancer': {
      const shatters = Math.min(18, 4 + tier + (isBoss ? 4 : 0));
      const chainTarget = Math.min(4, 2 + (tier >= 3 ? 1 : 0) + (isBoss ? 1 : 0));
      const useChain = lv % 3 === 0 || isBoss;
      return {
        level: lv,
        isBoss,
        speedMult,
        goalType: useChain ? 'maxChain' : 'shatters',
        goalTarget: useChain ? chainTarget : shatters,
        title: isBoss ? `BOSS LV.${lv}: Prism Supernova` : `Level ${lv}`,
        goalText: useChain
          ? `Trigger a ${chainTarget}× Color Chain Combo`
          : `Shatter ${shatters} Gem Clusters (5+ matching)`
      };
    }

    case 'chronomancer': {
      const clears = Math.min(18, 4 + tier + (isBoss ? 4 : 0));
      const freezeClears = Math.min(8, 2 + Math.floor(tier / 2) + (isBoss ? 2 : 0));
      const useFreeze = lv % 2 === 0 || isBoss;
      return {
        level: lv,
        isBoss,
        speedMult: speedMult * 0.85,
        goalType: useFreeze ? 'freezeClears' : 'clears',
        goalTarget: useFreeze ? freezeClears : clears,
        title: isBoss ? `BOSS LV.${lv}: Temporal Rift` : `Level ${lv}`,
        goalText: useFreeze
          ? `Clear ${freezeClears} Rows While Time is Frozen`
          : `Clear ${clears} Rows at Warp Speed`
      };
    }

    case 'twinborn': {
      const beams = Math.min(12, 2 + Math.floor((lv - 1) / 8) + (isBoss ? 2 : 0));
      const clears = Math.min(18, 4 + tier + (isBoss ? 4 : 0));
      const useBeams = lv % 2 === 1 || isBoss;
      return {
        level: lv,
        isBoss,
        speedMult,
        goalType: useBeams ? 'beams' : 'clears',
        goalTarget: useBeams ? beams : clears,
        title: isBoss ? `BOSS LV.${lv}: Mirror Eclipse` : `Level ${lv}`,
        goalText: useBeams
          ? `Fire ${beams} Cross-Well Laser Beams`
          : `Clear ${clears} Combined Twin Rows`
      };
    }

    default:
      return { level: lv, isBoss, speedMult: 1, goalType: 'clears', goalTarget: 4, title: `Level ${lv}`, goalText: 'Clear 4 Rows' };
  }
}
