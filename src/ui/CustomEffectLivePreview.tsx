/**
 * Aperçu temps réel intégré au menu dépliant Custom Effet
 * Permet de visualiser immédiatement l'impact des 5 paramètres cinétiques,
 * synchronisé sur la musique active ou sur une pulsation rythmique de démonstration si l'audio est en pause.
 */

import React, { useEffect, useRef, useState } from 'react';
import { AudioMetrics, FontItem, Language, TypographySettings } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { CharacterKineticState, computeLettersKineticState } from '../mapping/kineticMapper';

interface CustomEffectLivePreviewProps {
  language: Language;
  selectedFont: FontItem;
  settings: TypographySettings;
  audioMetrics: AudioMetrics;
}

export const CustomEffectLivePreview: React.FC<CustomEffectLivePreviewProps> = ({
  language,
  selectedFont,
  settings,
  audioMetrics,
}) => {
  const tCustom = TRANSLATIONS[language].customEffectModal;
  const [previewStates, setPreviewStates] = useState<CharacterKineticState[]>([]);
  const [isRealAudio, setIsRealAudio] = useState(false);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const fontRef = useRef(selectedFont);
  fontRef.current = selectedFont;
  const audioRef = useRef(audioMetrics);
  audioRef.current = audioMetrics;

  const phaseRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  useEffect(() => {
    let frameId: number;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;
      const tSec = now / 1000;

      const curSettings = settingsRef.current;
      const curFont = fontRef.current;
      const curAudio = audioRef.current;

      const hasLiveSignal = curAudio.rms > 0.025 || curAudio.beat > 0.04;
      setIsRealAudio(hasLiveSignal);

      // Si aucune musique n'est jouée, simuler une pulsation musicale fluide pour voir les réglages en direct
      let effectiveMetrics: AudioMetrics = curAudio;
      if (!hasLiveSignal) {
        const beatPhase = (tSec * 2) % 1; // 120 BPM
        const beatImpulse = Math.pow(Math.max(0, 1 - beatPhase * 3.2), 2);
        const bass = 0.25 + beatImpulse * 0.65;
        const mid = 0.32 + 0.28 * Math.sin(tSec * 3.1) * Math.sin(tSec * 1.4);
        const treble = 0.22 + 0.35 * Math.pow(Math.max(0, Math.sin(tSec * 6.2)), 2);
        const rms = Math.min(1, 0.3 + beatImpulse * 0.45);
        effectiveMetrics = {
          bass,
          mid: Math.max(0.1, mid),
          treble,
          rms,
          beat: beatImpulse,
          peakL: rms,
          peakR: rms,
          timeDomain: curAudio.timeDomain,
        };
      }

      const energyBoost = 1 + effectiveMetrics.rms * 2.0 + effectiveMetrics.beat * 1.6;
      phaseRef.current += dt * Math.max(0.4, curSettings.speed) * 1.8 * energyBoost;

      const firstLine = (curSettings.text || '')
        .split('\n')
        .map((line) => line.trim())
        .find((line) => line.length > 0);
      const rawSample = firstLine || 'Custom Effet';
      const sampleChars = Array.from(rawSample).slice(0, 10).join('');

      const states = computeLettersKineticState(
        sampleChars,
        curFont,
        {
          ...curSettings,
          effect: 'custom',
        },
        effectiveMetrics,
        tSec,
        phaseRef.current
      );
      setPreviewStates(states);

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div className="rounded-xl bg-[#0F0404] border border-red-500/25 overflow-hidden relative shadow-inner">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 55%, rgba(160, 24, 24, 0.24), transparent 72%)',
        }}
      />

      {/* Bandeau d'état de l'aperçu */}
      <div className="px-2.5 pt-1.5 flex items-center justify-between gap-2 relative z-10">
        <span className="text-[9px] font-bold uppercase tracking-wider text-[#b89797]">
          {tCustom.livePreviewLabel}
        </span>
        <span
          className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border ${
            isRealAudio
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
              : 'bg-red-950/60 border-red-500/30 text-red-300'
          }`}
        >
          {isRealAudio ? tCustom.liveAudioBadge : tCustom.demoPulseBadge}
        </span>
      </div>

      {/* Rendu miniature 60 FPS */}
      <div className="h-20 px-3 flex items-center justify-center overflow-hidden relative z-10">
        <div
          className="flex items-center justify-center select-none whitespace-nowrap"
          style={{
            fontFamily: `"${selectedFont.name}", sans-serif`,
            fontSize: '26px',
            lineHeight: 1.1,
            transform: 'scale(0.85)',
          }}
        >
          {previewStates.map((state, idx) => {
            if (state.char === '\u00A0') {
              return (
                <span key={idx} className="inline-block w-2">
                  &nbsp;
                </span>
              );
            }

            const miniDepth = Math.round((settings.depth3D ?? 0) * 0.25);
            const miniThickness = (settings.thickness3D ?? 0) * 0.25;
            const miniExtrusion =
              miniDepth > 0
                ? `${miniDepth}px ${miniDepth}px 0 rgba(0,0,0,0.85)`
                : '';

            if (state.dotEffectActive) {
              const miniDotGrid = Math.max(2, Math.round(state.dotGridSize * 0.45 * 10) / 10);
              const filterParts: string[] = [];
              if (miniDepth > 0) filterParts.push(`drop-shadow(${miniDepth}px ${miniDepth}px 0 rgba(0,0,0,0.85))`);
              if (state.textShadow !== 'none') filterParts.push(`drop-shadow(0 0 6px ${state.dotsColor}88)`);
              return (
                <span
                  key={idx}
                  className="inline-block will-change-transform relative"
                  style={{
                    fontVariationSettings: state.fontVariationSettings,
                    marginRight: `${state.letterSpacingEm}em`,
                    transform: state.transform,
                    transformOrigin: 'center bottom',
                    filter: filterParts.length > 0 ? filterParts.join(' ') : 'none',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      backgroundImage: `radial-gradient(circle at center, ${state.dotsColor} ${state.dotRadiusPercent}%, transparent ${state.dotRadiusPercent + 2}%)`,
                      backgroundSize: `${miniDotGrid}px ${miniDotGrid}px`,
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      color: 'transparent',
                      WebkitTextStroke: miniThickness > 0 ? `${miniThickness.toFixed(1)}px ${state.dotsColor}` : undefined,
                    }}
                  >
                    {state.char}
                  </span>
                </span>
              );
            }

            const combinedShadow = [
              miniExtrusion,
              state.textShadow !== 'none' ? state.textShadow : '',
            ]
              .filter(Boolean)
              .join(', ');

            return (
              <span
                key={idx}
                className="inline-block will-change-transform relative"
                style={{
                  fontVariationSettings: state.fontVariationSettings,
                  marginRight: `${state.letterSpacingEm}em`,
                  transform: state.transform,
                  transformOrigin: 'center bottom',
                  color: state.color,
                  WebkitTextStroke: miniThickness > 0 ? `${miniThickness.toFixed(1)}px ${state.color}` : undefined,
                  textShadow: combinedShadow || 'none',
                }}
              >
                {state.char}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
