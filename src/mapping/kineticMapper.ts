/**
 * Module de mapping cinétique et réactivité son > typographie
 * Calcule l'onde sinusoïdale spatio-temporelle fluide, distribue l'énergie spectrale
 * sur les axes variables, et génère les effets visuels :
 * - Lettres en Petits Points (dots)
 * - Ondulation (wave)
 * - Glitch RGB (glitch)
 * - Pulsation (pulse)
 * - Hybride (hybrid)
 * - Effet Personnalisé à 5 paramètres (custom)
 */

import { AudioMetrics, CustomEffectSettings, FontAxis, FontItem, TypographySettings } from '../types';

export interface CharacterKineticState {
  char: string;
  index: number;
  fontVariationSettings: string;
  letterSpacingEm: number;
  scale: number;
  translateX: number;
  translateY: number;
  rotationDeg: number;
  skewX: number;
  glitchShift: number;
  opacity: number;
  transform: string;
  textShadow: string;
  dotEffectActive: boolean;
  dotGridSize: number;
  dotRadiusPercent: number;
  color: string;
  dotsColor: string;
  currentAxesValues: Record<string, number>;
}

export const DEFAULT_CUSTOM_EFFECT: CustomEffectSettings = {
  verticalBounce: 70,
  scalePulse: 45,
  rotationAngle: 14,
  horizontalSpread: 30,
  rgbSplit: 25,
  useDots: false,
};

/**
 * Calcule l'état dynamique de chaque lettre pour la frame courante
 */
export function computeLettersKineticState(
  text: string,
  font: FontItem,
  settings: TypographySettings,
  audioMetrics: AudioMetrics,
  timeSeconds: number,
  accumulatedPhase?: number
): CharacterKineticState[] {
  const chars = Array.from(text);
  const totalChars = chars.length || 1;

  // Analyse des axes disponibles dans la police
  const axesMap = new Map<string, FontAxis>();
  font.axes.forEach((axis) => axesMap.set(axis.tag, axis));

  const hasWdth = axesMap.has('wdth');
  const hasSlnt = axesMap.has('slnt');
  const hasItal = axesMap.has('ital');
  const hasOpsz = axesMap.has('opsz');

  // Redistribution intelligente d'énergie spectrale + impulsion rythmique (beat)
  const beat = audioMetrics.beat || 0;
  const effectiveBass = Math.min(
    1,
    audioMetrics.bass * 0.85 +
      beat * 0.4 +
      (!hasWdth ? audioMetrics.mid * 0.25 : 0) +
      (!hasSlnt && !hasItal ? audioMetrics.treble * 0.2 : 0)
  );
  const effectiveMid = Math.min(1, audioMetrics.mid + (!hasOpsz ? audioMetrics.rms * 0.15 : 0));
  const effectiveTreble = Math.min(1, audioMetrics.treble);
  const rms = Math.min(1, audioMetrics.rms);

  // Niveau d'activité sonore réel (zéro dans le silence pour que les lettres suivent vraiment la musique)
  const liveEnergy = Math.min(1, rms * 0.6 + effectiveBass * 0.25 + beat * 0.35);

  const effectMode = settings.effect || 'dots';
  const intensity = (settings.effectIntensity !== undefined ? settings.effectIntensity : 70) / 100;
  const glowAmount = (settings.glowIntensity !== undefined ? settings.glowIntensity : 40) / 100;
  const textColor = settings.textColor || '#FFFFFF';
  const dotsColor = settings.dotsColor || '#FF3366';
  const baseDotSize = settings.dotSize || 8;
  const customCfg: CustomEffectSettings = {
    ...DEFAULT_CUSTOM_EFFECT,
    ...(settings.customEffect || {}),
  };

  const temporalPhase =
    accumulatedPhase !== undefined ? accumulatedPhase : timeSeconds * settings.speed * 2.4;

  return chars.map((char, index) => {
    if (char === ' ') {
      return {
        char: '\u00A0',
        index,
        fontVariationSettings: 'normal',
        letterSpacingEm: settings.letterSpacing / 100,
        scale: 1,
        translateX: 0,
        translateY: 0,
        rotationDeg: 0,
        skewX: 0,
        glitchShift: 0,
        opacity: 1,
        transform: 'none',
        textShadow: 'none',
        dotEffectActive: false,
        dotGridSize: baseDotSize,
        dotRadiusPercent: 35,
        color: textColor,
        dotsColor,
        currentAxesValues: {},
      };
    }

    // 1. Onde spatio-temporelle fluide (pilotée par la phase accumulée sans à-coups)
    const spatialPhase = (index / totalChars) * settings.frequency * Math.PI * 2;
    const wave = Math.sin(spatialPhase - temporalPhase);
    const cosWave = Math.cos(spatialPhase - temporalPhase);
    const normalizedWave = (wave + 1) / 2;

    // 2. Calcul fluide des axes variables (sans palier saccadé, calé sur la musique)
    const computedAxesValues: Record<string, number> = {};
    const variationParts: string[] = [];

    font.axes.forEach((axis) => {
      const baseValue =
        settings.baseAxes[axis.tag] !== undefined
          ? settings.baseAxes[axis.tag]
          : axis.defaultVal;

      const axisSpan = axis.max - axis.min;
      let axisModulation = 0;

      if (axis.tag === 'wght') {
        const bassImpact = effectiveBass * 0.72 + beat * 0.28;
        axisModulation = bassImpact * (0.55 + normalizedWave * 0.45);
      } else if (axis.tag === 'wdth') {
        axisModulation = effectiveMid * (0.5 + ((cosWave + 1) * 0.25)) + beat * 0.15;
      } else if (axis.tag === 'slnt') {
        axisModulation = effectiveTreble * (0.6 + wave * 0.4);
      } else if (axis.tag === 'ital') {
        axisModulation = effectiveTreble * 1.1;
      } else if (axis.tag === 'opsz') {
        axisModulation = effectiveMid * 0.75 + wave * liveEnergy * 0.25;
      } else {
        const mixEnergy = effectiveBass * 0.35 + effectiveMid * 0.35 + effectiveTreble * 0.3;
        axisModulation = mixEnergy * (0.6 + normalizedWave * 0.4);
      }

      if (effectMode === 'glitch' && effectiveTreble > 0.35) {
        const glitchTick = Math.sin(Math.floor(timeSeconds * 24) * 12.9898 + index * 78.233);
        if (glitchTick > 0.35) {
          axisModulation += glitchTick * 0.25 * intensity;
        }
      }

      const soundScale = liveEnergy * (0.45 + intensity * 0.85);
      const targetDelta = axisModulation * soundScale * (axisSpan * 0.75);
      let finalVal = baseValue + targetDelta;
      finalVal = Math.max(axis.min, Math.min(axis.max, finalVal));

      // Conserver une haute précision pour une interpolation CSS fluide à 60 FPS
      if (axisSpan > 200) {
        finalVal = Math.round(finalVal);
      } else {
        finalVal = Math.round(finalVal * 100) / 100;
      }

      computedAxesValues[axis.tag] = finalVal;
      variationParts.push(`"${axis.tag}" ${finalVal}`);
    });

    const fontVariationSettings = variationParts.length > 0 ? variationParts.join(', ') : 'normal';

    // 3. Transformations cinétiques GPU et effets visuels synchronisés à la musique
    let translateY = 0;
    let translateX = 0;
    let scale = 1;
    let rotationDeg = 0;
    let skewX = 0;
    let glitchShift = 0;
    let textShadow = 'none';
    let dotActive = false;
    let dotGridSize = baseDotSize;
    let dotRadiusPercent = 35;

    // A) Mode LETTRES EN PETITS POINTS (Dot Matrix)
    if (effectMode === 'dots') {
      dotActive = true;
      dotGridSize = Math.max(3, Math.round((baseDotSize * (0.94 + effectiveMid * 0.16)) * 10) / 10);
      dotRadiusPercent = Math.min(48, Math.round((27 + (effectiveBass * 15 + beat * 12) * intensity) * 10) / 10);
      translateY = wave * (effectiveBass * 16 + beat * 10) * intensity;
      scale = 1 + (beat * 0.12 + rms * 0.06) * intensity;

      if (glowAmount > 0) {
        const glowBlur = Math.round(glowAmount * (8 + effectiveBass * 14));
        textShadow = `0 0 ${glowBlur}px ${dotsColor}88`;
      }
    }

    // B) Mode GLITCH : Décalage Chromatique RGB & Jitter déclenché sur aigus / kicks
    else if (effectMode === 'glitch') {
      const glitchEnergy = Math.min(1, effectiveTreble * 0.65 + beat * 0.55) * intensity;
      const tick = Math.floor(timeSeconds * 24);
      const pseudoRandA = Math.sin(tick * 12.9898 + index * 78.233);
      const pseudoRandB = Math.cos(tick * 4.1414 + index * 19.17);
      const shouldGlitch = glitchEnergy > 0.2 && pseudoRandA > 0.1;

      translateY = wave * (rms * 10) * intensity;
      if (shouldGlitch) {
        const shift = Math.round((Math.abs(pseudoRandA) * 8 + 2) * glitchEnergy);
        glitchShift = shift;
        translateX = pseudoRandB * 7 * glitchEnergy;
        skewX = pseudoRandA * 9 * glitchEnergy;
        textShadow = `${shift}px 0 rgba(255, 0, 85, 0.92), -${shift}px 0 rgba(0, 240, 255, 0.92)`;
      } else if (glowAmount > 0) {
        const glowBlur = Math.round(glowAmount * (8 + rms * 14));
        textShadow = `0 0 ${glowBlur}px ${textColor}88`;
      }
    }

    // C) Mode PULSE (Impact & Strobe Néon sur les kicks)
    else if (effectMode === 'pulse') {
      const kickPunch = Math.min(1, beat * 0.72 + effectiveBass * 0.52) * intensity;
      scale = 1 + kickPunch * 0.24;
      translateY = -kickPunch * 14 + wave * rms * 6 * intensity;

      const blurRadius1 = Math.round(kickPunch * 28 + glowAmount * 12);
      const blurRadius2 = Math.round(kickPunch * 46 + glowAmount * 22);
      textShadow = `0 0 ${blurRadius1}px ${textColor}, 0 0 ${blurRadius2}px rgba(239, 68, 68, 0.65)`;
    }

    // D) Mode HYBRIDE (Points + Ondulation + Pulsation)
    else if (effectMode === 'hybrid') {
      dotActive = true;
      dotGridSize = Math.max(3, Math.round((baseDotSize * (0.95 + effectiveMid * 0.14)) * 10) / 10);
      dotRadiusPercent = Math.min(48, Math.round((28 + (effectiveBass * 15 + beat * 10) * intensity) * 10) / 10);
      translateY = wave * (effectiveBass * 18 + rms * 10) * intensity;
      scale = 1 + (beat * 0.15 + effectiveBass * 0.08) * intensity;
      rotationDeg = cosWave * (effectiveTreble * 4) * intensity;

      if (glowAmount > 0) {
        const blurRadius = Math.round(glowAmount * (10 + effectiveBass * 18));
        textShadow = `0 0 ${blurRadius}px ${dotsColor}bb`;
      }
    }

    // E) Mode EFFET PERSONNALISÉ (5 paramètres ajustables par l'utilisateur)
    else if (effectMode === 'custom') {
      const bounceFactor = customCfg.verticalBounce / 100;
      const scaleFactor = customCfg.scalePulse / 100;
      const rotMax = customCfg.rotationAngle;
      const spreadFactor = customCfg.horizontalSpread / 100;
      const rgbFactor = customCfg.rgbSplit / 100;

      dotActive = customCfg.useDots;
      if (dotActive) {
        dotGridSize = Math.max(3, Math.round((baseDotSize * (0.95 + effectiveMid * 0.15)) * 10) / 10);
        dotRadiusPercent = Math.min(48, Math.round((28 + (effectiveBass * 15 + beat * 10) * intensity) * 10) / 10);
      }

      translateY = wave * (28 * bounceFactor) * (0.25 * rms + effectiveBass * 0.75 + beat * 0.45) * intensity;
      scale = 1 + (beat * 0.22 + rms * 0.12) * scaleFactor * intensity;
      rotationDeg = wave * rotMax * (effectiveMid * 0.65 + effectiveTreble * 0.35 + beat * 0.25) * intensity;
      const centerOffset = (index - (totalChars - 1) / 2) / Math.max(1, totalChars / 2);
      translateX =
        (centerOffset * 22 * (rms * 0.6 + effectiveTreble * 0.6) + cosWave * 10 * effectiveMid) *
        spreadFactor *
        intensity;

      if (rgbFactor > 0.02 && (beat > 0.12 || effectiveTreble > 0.18 || rms > 0.15)) {
        const shift = Math.round((2 + (beat * 8 + effectiveTreble * 6)) * rgbFactor * intensity * 10) / 10;
        glitchShift = shift;
        const glowColor = dotActive ? dotsColor : textColor;
        const glowPart = glowAmount > 0 ? `, 0 0 ${Math.round(glowAmount * 14)}px ${glowColor}88` : '';
        textShadow = `${shift}px 0 rgba(255, 0, 85, 0.88), -${shift}px 0 rgba(0, 240, 255, 0.88)${glowPart}`;
      } else if (glowAmount > 0) {
        const activeColor = dotActive ? dotsColor : textColor;
        const glowBlur = Math.round(glowAmount * (8 + rms * 16));
        textShadow = `0 0 ${glowBlur}px ${activeColor}99`;
      }
    }

    // F) Mode ONDULATION (Wave) standard fluide
    else {
      translateY = wave * (effectiveBass * 20 + rms * 14 + beat * 10) * intensity;
      scale = 1 + (beat * 0.12 + rms * 0.1 * Math.max(0, wave)) * intensity;
      rotationDeg = cosWave * (effectiveTreble * 5) * intensity;
      if (glowAmount > 0) {
        const glowBlur = Math.round(glowAmount * (8 + rms * 16));
        textShadow = `0 0 ${glowBlur}px ${textColor}99`;
      }
    }

    const spacingMod =
      settings.letterSpacing / 100 +
      effectiveTreble * 0.05 * normalizedWave * intensity;
    const transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(3)}) rotate(${rotationDeg.toFixed(2)}deg) skewX(${skewX.toFixed(2)}deg)`;

    return {
      char,
      index,
      fontVariationSettings,
      letterSpacingEm: spacingMod,
      scale,
      translateX,
      translateY,
      rotationDeg,
      skewX,
      glitchShift,
      opacity: 1,
      transform,
      textShadow,
      dotEffectActive: dotActive,
      dotGridSize,
      dotRadiusPercent,
      color: textColor,
      dotsColor,
      currentAxesValues: computedAxesValues,
    };
  });
}
