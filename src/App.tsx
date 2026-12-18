/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  AudioMetrics, 
  AudioSettings, 
  AudioSourceType, 
  FontItem, 
  Language,
  SavedAudioTrackMeta,
  TypographySettings 
} from './types';
import { TRANSLATIONS } from './i18n/translations';
import { getInitialFonts, loadGoogleFont, loadCustomFontFile } from './fonts/fontLoader';
import { AudioEngine } from './audio/audioEngine';
import {
  listSavedTracks,
  saveTrackToStorage,
  getSavedTrack,
  deleteSavedTrack,
  getLastActiveTrackId,
  setLastActiveTrackId,
} from './audio/musicStorage';
import { computeLettersKineticState, CharacterKineticState, DEFAULT_CUSTOM_EFFECT } from './mapping/kineticMapper';
import { saveProjectToFile, loadProjectFromFile } from './project/projectManager';
import { generateSvgExport, exportAsPng, triggerDownload, VideoBackgroundMode } from './export/exportManager';

import { Header } from './ui/Header';
import { LeftColumn } from './ui/LeftColumn';
import { CenterPreview } from './ui/CenterPreview';
import { RightColumn } from './ui/RightColumn';
import { AudioPlayerBar } from './ui/AudioPlayerBar';
import { ExportModal } from './ui/ExportModal';
import { AboutModal } from './ui/AboutModal';
import { ColorPickerModal } from './ui/ColorPickerModal';

const LANGUAGE_STORAGE_KEY = 'typowave_lang';

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'en' || saved === 'fr') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'fr';
}

export default function App() {
  // 1. Initialisation des polices
  const [fontsList, setFontsList] = useState<FontItem[]>(() => getInitialFonts());
  const [selectedFont, setSelectedFont] = useState<FontItem>(() => fontsList[0]); // Roboto Flex par défaut

  // 2. Réglages typographiques
  const [typography, setTypography] = useState<TypographySettings>(() => ({
    text: 'Projet_1 / Phase_2',
    fontFamily: fontsList[0].name,
    fontSize: 120,
    alignment: 'center',
    lineHeight: 1.1,
    letterSpacing: 0,
    frequency: 1.2,
    speed: 1.0,
    baseAxes: {
      wght: 400,
      wdth: 100,
      slnt: 0,
      opsz: 14,
    },
    textColor: '#FFFFFF',
    dotsColor: '#FF3366',
    effect: 'dots',
    effectIntensity: 75,
    glowIntensity: 40,
    dotSize: 8,
    depth3D: 0,
    thickness3D: 0,
    customEffect: { ...DEFAULT_CUSTOM_EFFECT },
  }));

  // 3. Réglages audio et moteur Web Audio
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    sourceType: 'file',
    isEnabled: true,
    volume: 85,
    equalizer: { bass: 0, mid: 0, treble: 0 },
  });

  const audioEngineRef = useRef<AudioEngine | null>(null);
  if (!audioEngineRef.current) {
    audioEngineRef.current = new AudioEngine();
  }
  const audioEngine = audioEngineRef.current;

  // États réactifs dérivés du moteur audio
  const [audioFilePlaying, setAudioFilePlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioErrorMessage, setAudioErrorMessage] = useState<string | null>(null);

  // 4. Métriques temps réel & cinétique
  const [audioMetrics, setAudioMetrics] = useState<AudioMetrics>({
    bass: 0,
    mid: 0,
    treble: 0,
    rms: 0,
    beat: 0,
    peakL: 0,
    peakR: 0,
    timeDomain: new Float32Array(512),
  });

  const [kineticStates, setKineticStates] = useState<CharacterKineticState[]>([]);
  const [fps, setFps] = useState(60);

  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const t = TRANSLATIONS[language];

  // 5. Menus hamburger (tiroirs fermés par défaut) & Modales
  const [isLeftDrawerOpen, setIsLeftDrawerOpen] = useState(false);
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportModalTab, setExportModalTab] = useState<'still' | 'video' | 'json'>('still');
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [colorPickerTarget, setColorPickerTarget] = useState<'text' | 'dots' | 'background'>('text');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [savedTracks, setSavedTracks] = useState<SavedAudioTrackMeta[]>([]);
  const [activeSavedTrackId, setActiveSavedTrackId] = useState<string | null>(null);

  // Refs pour une boucle d'animation continue à 60 FPS sans redémarrage au toucher des curseurs
  const typographyRef = useRef(typography);
  typographyRef.current = typography;
  const selectedFontRef = useRef(selectedFont);
  selectedFontRef.current = selectedFont;
  const wavePhaseRef = useRef(0);
  const lastFrameTimeRef = useRef(performance.now());
  const latestMetricsRef = useRef<AudioMetrics>(audioMetrics);
  const exportPhaseRef = useRef(0);
  const exportLastElapsedRef = useRef(0);
  const dotPatternCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleToggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const next: Language = prev === 'fr' ? 'en' : 'fr';
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    audioEngine.setLanguage(language);
  }, [audioEngine, language]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Raccourcis clavier globaux : Échap (fermer) & Espace (lecture/pause musique)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isColorPickerOpen) setIsColorPickerOpen(false);
        else if (isExportOpen) setIsExportOpen(false);
        else if (isAboutOpen) setIsAboutOpen(false);
        else {
          setIsLeftDrawerOpen(false);
          setIsRightDrawerOpen(false);
        }
        return;
      }

      if (e.code === 'Space' || e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
        ) {
          return;
        }
        e.preventDefault();
        audioEngine.togglePlayPause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isColorPickerOpen, isExportOpen, isAboutOpen, audioEngine]);

  // Chargement de la police active via Google Fonts
  useEffect(() => {
    loadGoogleFont(selectedFont);
  }, [selectedFont]);

  // Synchronisation des événements du moteur audio
  useEffect(() => {
    audioEngine.setOnStateChange(() => {
      setAudioFilePlaying(audioEngine.isFilePlaying);
      setAudioCurrentTime(audioEngine.audioCurrentTime);
      setAudioDuration(audioEngine.audioDuration);
      setAudioErrorMessage(audioEngine.errorMessage);
    });
  }, [audioEngine]);

  // Restauration de la bibliothèque musicale locale (IndexedDB) au démarrage
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const tracks = await listSavedTracks();
      if (cancelled) return;
      setSavedTracks(tracks);

      if (tracks.length > 0) {
        const lastId = getLastActiveTrackId();
        const targetId = lastId && tracks.some((tr) => tr.id === lastId) ? lastId : tracks[0].id;
        const stored = await getSavedTrack(targetId);
        if (!cancelled && stored) {
          const loaded = await audioEngine.loadAudioBlob(stored.blob, stored.name, false);
          if (loaded && !cancelled) {
            setActiveSavedTrackId(stored.id);
          }
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [audioEngine]);

  // Boucle d'animation principale à 60 FPS (Web Audio + Kinetic Mapping fluide par phase accumulée)
  useEffect(() => {
    let animationFrameId: number;
    let frameCount = 0;
    let lastFpsUpdate = performance.now();
    lastFrameTimeRef.current = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      frameCount++;
      if (now - lastFpsUpdate >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastFpsUpdate)));
        frameCount = 0;
        lastFpsUpdate = now;
      }

      // Extraction des métriques sonores
      const metrics = audioEngine.getMetrics();
      latestMetricsRef.current = metrics;
      setAudioMetrics(metrics);

      const currentTypo = typographyRef.current;
      const currentFont = selectedFontRef.current;

      // Phase continue indexée sur le tempo et l'énergie sonore réelle
      const energyBoost = 1 + metrics.rms * 2.2 + metrics.beat * 1.8;
      wavePhaseRef.current += dt * currentTypo.speed * 1.8 * energyBoost;

      // Calcul de la cinétique pour chaque caractère
      const timeSeconds = now / 1000;
      const states = computeLettersKineticState(
        currentTypo.text,
        currentFont,
        currentTypo,
        metrics,
        timeSeconds,
        wavePhaseRef.current
      );
      setKineticStates(states);

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [audioEngine]);

  // Gestion du changement de police
  const handleSelectFont = useCallback((font: FontItem) => {
    setSelectedFont(font);
    loadGoogleFont(font);

    const newBaseAxes: Record<string, number> = {};
    font.axes.forEach((axis) => {
      newBaseAxes[axis.tag] = axis.defaultVal;
    });

    setTypography((prev) => ({
      ...prev,
      fontFamily: font.name,
      baseAxes: newBaseAxes,
    }));
  }, []);

  // Importation d'une police variable locale (.woff2 / .ttf)
  const handleImportCustomFont = async (file: File) => {
    try {
      const customFont = await loadCustomFontFile(file);
      setFontsList((prev) => [customFont, ...prev]);
      handleSelectFont(customFont);
      showToast(t.toasts.fontImported(customFont.name));
    } catch {
      showToast(t.toasts.fontImportError);
    }
  };

  // Mise à jour de la valeur de base d'un axe
  const handleUpdateBaseAxis = (tag: string, value: number) => {
    setTypography((prev) => ({
      ...prev,
      baseAxes: {
        ...prev.baseAxes,
        [tag]: value,
      },
    }));
  };

  // Bascule Audio ON/OFF
  const handleToggleAudioEnabled = () => {
    const nextState = !audioSettings.isEnabled;
    setAudioSettings((prev) => ({ ...prev, isEnabled: nextState }));
    audioEngine.setEnabled(nextState);
  };

  // Bascule Source Audio (Microphone vs Fichier)
  const handleSwitchAudioSource = async (source: AudioSourceType) => {
    setAudioSettings((prev) => ({ ...prev, sourceType: source }));
    await audioEngine.setSourceType(source);
    setAudioErrorMessage(audioEngine.errorMessage);
  };

  // Mise à jour du volume et égaliseur
  const handleUpdateAudioSettings = (partial: Partial<AudioSettings>) => {
    setAudioSettings((prev) => {
      const updated = { ...prev, ...partial };
      if (partial.volume !== undefined) {
        audioEngine.setVolume(partial.volume);
      }
      if (partial.equalizer !== undefined) {
        audioEngine.setEqualizer(
          partial.equalizer.bass,
          partial.equalizer.mid,
          partial.equalizer.treble
        );
      }
      return updated;
    });
  };

  // Importation + sauvegarde persistante d'un fichier audio dans IndexedDB
  const handleUploadAudioFile = async (file: File) => {
    const success = await audioEngine.loadAudioFile(file);
    if (success) {
      await audioEngine.setSourceType('file');
      setAudioSettings((prev) => ({ ...prev, sourceType: 'file', isEnabled: true }));
      await audioEngine.playFile();

      const savedMeta = await saveTrackToStorage(file);
      if (savedMeta) {
        const updated = await listSavedTracks();
        setSavedTracks(updated);
        setActiveSavedTrackId(savedMeta.id);
        showToast(t.toasts.musicSaved(file.name));
      }
    }
  };

  // Lecture d'une musique déjà sauvegardée
  const handleSelectSavedTrack = async (id: string) => {
    const stored = await getSavedTrack(id);
    if (!stored) {
      showToast(t.toasts.musicLoadError);
      return;
    }
    const success = await audioEngine.loadAudioBlob(stored.blob, stored.name, true);
    if (success) {
      await audioEngine.setSourceType('file');
      setAudioSettings((prev) => ({ ...prev, sourceType: 'file', isEnabled: true }));
      setLastActiveTrackId(stored.id);
      setActiveSavedTrackId(stored.id);
      await audioEngine.playFile();
    } else {
      showToast(t.toasts.musicLoadError);
    }
  };

  // Suppression d'une musique sauvegardée
  const handleDeleteSavedTrack = async (id: string) => {
    const target = savedTracks.find((tr) => tr.id === id);
    await deleteSavedTrack(id);
    const updated = await listSavedTracks();
    setSavedTracks(updated);
    if (activeSavedTrackId === id) {
      setActiveSavedTrackId(null);
    }
    if (target) {
      showToast(t.toasts.musicDeleted(target.name));
    }
  };

  // Chargement du beat synthétisé de démonstration
  const handleLoadDemoBeat = async () => {
    setActiveSavedTrackId(null);
    setLastActiveTrackId(null);
    await audioEngine.loadDemoAudio();
    await audioEngine.setSourceType('file');
    setAudioSettings((prev) => ({ ...prev, sourceType: 'file', isEnabled: true }));
    audioEngine.playFile();
  };

  // Sauvegarde du projet .json
  const handleSaveProject = () => {
    saveProjectToFile('Projet_TypoWave', typography, audioSettings, 'dark');
    showToast(t.toasts.projectSaved);
  };

  // Chargement d'un projet .json
  const handleLoadProject = async (file: File) => {
    try {
      const project = await loadProjectFromFile(file);
      setTypography(project.typography);
      setAudioSettings(project.audio);

      const matching = fontsList.find(
        (f) => f.name.toLowerCase() === project.typography.fontFamily.toLowerCase()
      );
      if (matching) {
        handleSelectFont(matching);
      }

      showToast(t.toasts.projectLoaded);
    } catch (err: unknown) {
      showToast((err as Error).message || t.toasts.projectLoadError);
    }
  };

  // Exports directs depuis la barre d'export permanente
  const handleQuickExportSvg = () => {
    const svg = generateSvgExport(kineticStates, selectedFont, typography, true);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const filename = `typowave-${selectedFont.name.toLowerCase().replace(/\s+/g, '-')}.svg`;
    triggerDownload(blob, filename);
    showToast(t.toasts.svgExported);
  };

  const handleQuickExportPng = async () => {
    try {
      const svg = generateSvgExport(kineticStates, selectedFont, typography, true);
      const filename = `typowave-${selectedFont.name.toLowerCase().replace(/\s+/g, '-')}-2x.png`;
      await exportAsPng(svg, 2, filename);
      showToast(t.toasts.pngExported);
    } catch {
      showToast(t.toasts.pngExportError);
    }
  };

  const handleOpenExportModal = (tab: 'still' | 'video' | 'json' = 'still') => {
    setExportModalTab(tab);
    setIsExportOpen(true);
  };

  // Fonction de rendu offscreen sur Canvas pour l'exportation vidéo MediaRecorder (fidèle à l'aperçu 60 FPS)
  const renderFrameToCanvas = useCallback(
    (
      canvas: HTMLCanvasElement,
      elapsedSeconds: number,
      backgroundMode: VideoBackgroundMode = 'studio'
    ) => {
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const resScale = w / 1280;
      const currentTypo = typographyRef.current;
      const currentFont = selectedFontRef.current;

      // 1. Nettoyage complet indispensable pour la transparence alpha
      ctx.clearRect(0, 0, w, h);

      if (backgroundMode === 'studio') {
        const previewBg = currentTypo.backgroundColor || '#0F0404';
        const isDefaultStudioBg = previewBg.toUpperCase() === '#0F0404';
        ctx.fillStyle = previewBg;
        ctx.fillRect(0, 0, w, h);

        if (isDefaultStudioBg) {
          const grad = ctx.createRadialGradient(
            w / 2,
            h * 0.4,
            40 * resScale,
            w / 2,
            h * 0.4,
            w * 0.72
          );
          grad.addColorStop(0, 'rgba(65, 12, 12, 0.48)');
          grad.addColorStop(1, 'rgba(15, 4, 4, 1)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        } else {
          const grad = ctx.createRadialGradient(
            w / 2,
            h * 0.4,
            40 * resScale,
            w / 2,
            h * 0.4,
            w * 0.75
          );
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0.18)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }
      } else if (backgroundMode === 'black') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);
      } else if (backgroundMode === 'chroma-green') {
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(0, 0, w, h);
      }

      // 2. Utiliser le signal audio en direct ET la même phase d'onde que l'aperçu si la musique joue
      const liveMetrics = latestMetricsRef.current;
      const hasLiveAudio = liveMetrics.rms > 0.015 || liveMetrics.beat > 0.025;
      let metrics: AudioMetrics = liveMetrics;
      let renderTimeSeconds = performance.now() / 1000;
      let renderPhase = wavePhaseRef.current;

      if (!hasLiveAudio) {
        const beatPhase = (elapsedSeconds * 2) % 1;
        const beatImpulse = Math.pow(Math.max(0, 1 - beatPhase * 3.0), 2);
        const bass = 0.28 + beatImpulse * 0.65;
        const mid = 0.35 + 0.3 * Math.sin(elapsedSeconds * 3.1) * Math.sin(elapsedSeconds * 1.4);
        const treble = 0.24 + 0.36 * Math.pow(Math.max(0, Math.sin(elapsedSeconds * 6.2)), 2);
        const rms = Math.min(1, 0.32 + beatImpulse * 0.48);
        metrics = {
          bass,
          mid: Math.max(0.12, mid),
          treble,
          rms,
          beat: beatImpulse,
          peakL: rms,
          peakR: rms,
          timeDomain: liveMetrics.timeDomain,
        };

        if (elapsedSeconds === 0 || elapsedSeconds < exportLastElapsedRef.current) {
          exportPhaseRef.current = 0;
          exportLastElapsedRef.current = 0;
        }
        const dt = Math.min(0.05, Math.max(0.001, elapsedSeconds - exportLastElapsedRef.current));
        exportLastElapsedRef.current = elapsedSeconds;
        const energyBoost = 1 + metrics.rms * 2.2 + metrics.beat * 1.8;
        exportPhaseRef.current += dt * Math.max(0.35, currentTypo.speed) * 1.8 * energyBoost;
        renderTimeSeconds = elapsedSeconds;
        renderPhase = exportPhaseRef.current;
      }

      // 3. Découpage multiligne et calcul cinétique par lettre (identique à la preview)
      const lines = (currentTypo.text || 'TypoWave').split('\n');
      const allStates = computeLettersKineticState(
        currentTypo.text || 'TypoWave',
        currentFont,
        currentTypo,
        metrics,
        renderTimeSeconds,
        renderPhase
      );

      const baseFontSize = Math.max(24, Math.min(currentTypo.fontSize, 200));
      const fontSize = baseFontSize * resScale;
      const lineHeightPx = fontSize * currentTypo.lineHeight;
      const totalBlockHeight = lines.length * lineHeightPx;
      const startBlockY = (h - totalBlockHeight) / 2 + lineHeightPx / 2;

      const buildCanvasFont = (axesValues: Record<string, number>) => {
        const weight = Math.round(
          Math.max(100, Math.min(900, axesValues.wght ?? currentTypo.baseAxes.wght ?? 400))
        );
        const isItalic =
          (axesValues.ital !== undefined && axesValues.ital > 0.5) ||
          (axesValues.slnt !== undefined && axesValues.slnt < -4);
        const style = isItalic ? 'italic' : 'normal';
        return `${style} ${weight} ${fontSize}px "${currentFont.name}", sans-serif`;
      };

      const getDotPattern = (dotGridSize: number, dotRadiusPercent: number, color: string) => {
        // Correspondance exacte avec CSS radial-gradient(circle at center, color P%, transparent P+2%)
        // En CSS (farthest-corner), 100% = tileSize * 0.7071 -> diamètre net sans fusionner les points
        const tileSize = Math.max(6, Math.round(dotGridSize));
        if (!dotPatternCanvasRef.current) {
          dotPatternCanvasRef.current = document.createElement('canvas');
        }
        const pCanvas = dotPatternCanvasRef.current;
        if (pCanvas.width !== tileSize || pCanvas.height !== tileSize) {
          pCanvas.width = tileSize;
          pCanvas.height = tileSize;
        }
        const pCtx = pCanvas.getContext('2d');
        if (!pCtx) return color;
        pCtx.clearRect(0, 0, tileSize, tileSize);
        const radius = Math.max(0.9, Math.min(tileSize * 0.42, tileSize * 0.65 * (dotRadiusPercent / 100)));
        const feather = Math.max(0.6, tileSize * 0.03);
        const grad = pCtx.createRadialGradient(
          tileSize / 2,
          tileSize / 2,
          Math.max(0, radius - feather * 0.5),
          tileSize / 2,
          tileSize / 2,
          radius + feather
        );
        grad.addColorStop(0, color);
        grad.addColorStop(0.7, color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        pCtx.fillStyle = grad;
        pCtx.beginPath();
        pCtx.arc(tileSize / 2, tileSize / 2, radius + feather, 0, Math.PI * 2);
        pCtx.fill();
        return ctx.createPattern(pCanvas, 'repeat') || color;
      };

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.miterLimit = 2;

      // 4. Pré-calcul de la géométrie de chaque caractère pour un rendu en 3 passes globales (Z-order propre)
      interface RenderGlyph {
        char: string;
        state: CharacterKineticState;
        x: number;
        y: number;
        fitScale: number;
        fontStr: string;
        wdthScaleX: number;
        extraSkewDeg: number;
      }

      const glyphs: RenderGlyph[] = [];
      const baseWdth = currentTypo.baseAxes.wdth ?? 100;
      let cursor = 0;

      lines.forEach((lineText, lineIndex) => {
        const charCount = Array.from(lineText).length;
        const lineStates = allStates.slice(cursor, cursor + charCount);
        cursor += charCount + 1;

        const charWdthScales = lineStates.map((s) => {
          const currentWdth = s.currentAxesValues.wdth;
          return currentWdth !== undefined && baseWdth > 0
            ? Math.max(0.85, Math.min(1.22, currentWdth / baseWdth))
            : 1;
        });

        const charWidths = lineStates.map((s, idx) => {
          ctx.font = buildCanvasFont(s.currentAxesValues);
          const char = s.char === '\u00A0' ? ' ' : s.char;
          const measured = ctx.measureText(char).width * charWdthScales[idx];
          const extraSpacing = s.letterSpacingEm * fontSize;
          return Math.max(char === ' ' ? fontSize * 0.28 : 4 * resScale, measured) + extraSpacing;
        });
        const lineWidth = charWidths.reduce((acc, cw) => acc + cw, 0);

        const padX = 80 * resScale;
        let cursorX = (w - lineWidth) / 2;
        if (currentTypo.alignment === 'left') {
          cursorX = padX;
        } else if (currentTypo.alignment === 'right') {
          cursorX = w - padX - lineWidth;
        }
        const lineY = startBlockY + lineIndex * lineHeightPx;
        const fitScale = lineWidth > w - padX * 1.5 ? (w - padX * 1.5) / lineWidth : 1;

        lineStates.forEach((s, idx) => {
          const cw = charWidths[idx];
          const centerCharX = w / 2 + (cursorX + cw / 2 - w / 2) * fitScale;
          const char = s.char === '\u00A0' ? ' ' : s.char;
          if (char !== ' ') {
            const wdthScaleX = charWdthScales[idx];
            const currentSlnt = s.currentAxesValues.slnt;
            const extraSkewDeg =
              currentSlnt !== undefined ? Math.max(-16, Math.min(16, -currentSlnt * 0.75)) : 0;

            glyphs.push({
              char,
              state: s,
              x: centerCharX + s.translateX * resScale * fitScale,
              y: lineY + s.translateY * resScale * fitScale,
              fitScale,
              fontStr: buildCanvasFont(s.currentAxesValues),
              wdthScaleX,
              extraSkewDeg,
            });
          }
          cursorX += cw;
        });
      });

      const applyGlyphTransform = (g: RenderGlyph) => {
        ctx.font = g.fontStr;
        ctx.translate(g.x, g.y);
        if (g.state.rotationDeg !== 0) {
          ctx.rotate((g.state.rotationDeg * Math.PI) / 180);
        }
        const totalSkew = g.state.skewX + g.extraSkewDeg;
        if (totalSkew !== 0) {
          ctx.transform(1, 0, Math.tan((totalSkew * Math.PI) / 180), 1, 0, 0);
        }
        ctx.scale(g.state.scale * g.fitScale * g.wdthScaleX, g.state.scale * g.fitScale);
      };

      const depth3D = Math.max(0, Math.round((currentTypo.depth3D ?? 0) * resScale));
      const thickness3D = Math.max(0, (currentTypo.thickness3D ?? 0) * resScale);

      // PASSE 1 : Glitch chromatique RGB (toujours derrière toutes les lettres)
      ctx.shadowBlur = 0;
      for (const g of glyphs) {
        if (g.state.glitchShift > 0.2) {
          const shift = g.state.glitchShift * resScale;
          ctx.save();
          applyGlyphTransform(g);
          ctx.fillStyle = 'rgba(255, 0, 85, 0.88)';
          ctx.fillText(g.char, shift, 0);
          ctx.fillStyle = 'rgba(0, 240, 255, 0.88)';
          ctx.fillText(g.char, -shift, 0);
          ctx.restore();
        }
      }

      // PASSE 2 : Extrusion 3D globale d'arrière en avant (aucune ombre ne recouvre la face d'une lettre voisine)
      if (depth3D > 0) {
        ctx.shadowBlur = 0;
        const hasDotGlyphs = glyphs.some((g) => g.state.dotEffectActive);
        if (hasDotGlyphs) {
          const offset = Math.round(depth3D * 0.6);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
          for (const g of glyphs) {
            ctx.save();
            applyGlyphTransform(g);
            ctx.fillText(g.char, offset * Math.min(1, g.fitScale), offset * Math.min(1, g.fitScale));
            ctx.restore();
          }
        } else {
          const step = Math.max(1, Math.ceil(depth3D / 40));
          for (let i = depth3D; i >= 1; i -= step) {
            const shadeAlpha = Math.min(0.92, 0.35 + (i / depth3D) * 0.5).toFixed(2);
            ctx.fillStyle = `rgba(0, 0, 0, ${shadeAlpha})`;
            ctx.strokeStyle = `rgba(0, 0, 0, ${shadeAlpha})`;
            for (const g of glyphs) {
              ctx.save();
              applyGlyphTransform(g);
              const scaledDepth = i * Math.min(1, g.fitScale);
              if (thickness3D > 0) {
                ctx.lineWidth = thickness3D * 2;
                ctx.strokeText(g.char, scaledDepth, scaledDepth);
              }
              ctx.fillText(g.char, scaledDepth, scaledDepth);
              ctx.restore();
            }
          }
        }
      }

      // PASSE 3 : Face principale + Halo lumineux + Épaisseur du trait 3D / Trame de points
      const glowBlurBase =
        currentTypo.glowIntensity > 0
          ? Math.round((currentTypo.glowIntensity / 100) * (10 + metrics.bass * 18) * resScale)
          : 0;

      for (const g of glyphs) {
        const s = g.state;
        const activeColor = s.dotEffectActive ? s.dotsColor : s.color;
        ctx.save();
        applyGlyphTransform(g);

        if (glowBlurBase > 0) {
          ctx.shadowColor = activeColor;
          ctx.shadowBlur = s.dotEffectActive ? Math.round(glowBlurBase * 0.5) : glowBlurBase;
        } else {
          ctx.shadowBlur = 0;
        }

        if (thickness3D > 0 && !s.dotEffectActive) {
          ctx.lineWidth = thickness3D * 2;
          ctx.strokeStyle = activeColor;
          ctx.strokeText(g.char, 0, 0);
        }

        ctx.fillStyle = s.dotEffectActive
          ? getDotPattern(s.dotGridSize * resScale * g.fitScale, s.dotRadiusPercent, s.dotsColor)
          : s.color;
        ctx.fillText(g.char, 0, 0);
        ctx.restore();
      }
    },
    []
  );

  const handleToggleLeftDrawer = useCallback(() => {
    setIsLeftDrawerOpen((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && window.innerWidth < 768) {
        setIsRightDrawerOpen(false);
      }
      return next;
    });
  }, []);

  const handleToggleRightDrawer = useCallback(() => {
    setIsRightDrawerOpen((prev) => {
      const next = !prev;
      if (next && typeof window !== 'undefined' && window.innerWidth < 768) {
        setIsLeftDrawerOpen(false);
      }
      return next;
    });
  }, []);

  return (
    <div className="h-screen-dynamic bg-[#0F0404] text-white flex flex-col overflow-hidden font-sans select-none">
      {/* 1. Barre d'en-tête avec menus hamburger + menu d'export toujours visible */}
      <Header
        language={language}
        onToggleLanguage={handleToggleLanguage}
        currentFont={selectedFont}
        audioSourceType={audioSettings.sourceType}
        isAudioEnabled={audioSettings.isEnabled}
        isLeftDrawerOpen={isLeftDrawerOpen}
        isRightDrawerOpen={isRightDrawerOpen}
        onToggleLeftDrawer={handleToggleLeftDrawer}
        onToggleRightDrawer={handleToggleRightDrawer}
        onToggleAudioEnabled={handleToggleAudioEnabled}
        onSwitchAudioSource={handleSwitchAudioSource}
        onPlayDemoBeat={handleLoadDemoBeat}
        onOpenHelp={() => setIsAboutOpen(true)}
        onOpenExport={(tab) => handleOpenExportModal(tab || 'still')}
        onQuickExportSvg={handleQuickExportSvg}
        onQuickExportPng={handleQuickExportPng}
        onSaveProject={handleSaveProject}
        onLoadProject={handleLoadProject}
      />

      {/* 2. Corps principal : Bottom-sheet sur mobile/tablette (< md) et réduction dynamique de l'aperçu sur desktop */}
      <main className="flex-1 flex flex-row overflow-hidden relative">
        {/* Tiroir Hamburger Gauche : Bottom-sheet sur mobile, tiroir latéral sur desktop */}
        <aside
          aria-hidden={!isLeftDrawerOpen}
          className={`fixed md:relative left-0 right-0 md:right-auto bottom-14 md:bottom-auto md:top-0 z-30 h-[58dvh] md:h-full flex-shrink-0 overflow-hidden transition-[width,transform,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isLeftDrawerOpen
              ? 'w-full md:w-80 lg:w-88 translate-y-0 md:translate-x-0 opacity-100 pointer-events-auto'
              : 'w-full md:w-0 translate-y-full md:translate-y-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="w-full md:w-80 lg:w-88 h-full">
            <LeftColumn
              language={language}
              fonts={fontsList}
              selectedFont={selectedFont}
              onSelectFont={handleSelectFont}
              onImportCustomFont={handleImportCustomFont}
              settings={typography}
              audioMetrics={audioMetrics}
              onUpdateSettings={(partial) => setTypography((prev) => ({ ...prev, ...partial }))}
              onOpenTextColorPicker={() => {
                setColorPickerTarget('text');
                setIsColorPickerOpen(true);
              }}
              onClose={() => setIsLeftDrawerOpen(false)}
            />
          </div>
        </aside>

        {/* Aperçu Live Central (se réduit automatiquement quand un menu hamburger s'ouvre sur desktop, et se recentre au-dessus du tiroir sur mobile) */}
        <div
          className={`flex-1 min-w-0 h-full flex flex-col relative transition-[padding] duration-200 ${
            isLeftDrawerOpen || isRightDrawerOpen ? 'pb-[58dvh] md:pb-0' : 'pb-0'
          }`}
        >
          <CenterPreview
            language={language}
            kineticStates={kineticStates}
            selectedFont={selectedFont}
            settings={typography}
            fps={fps}
            isAudioActive={audioSettings.isEnabled}
            rmsLevel={audioMetrics.rms}
            onOpenBgColorPicker={() => {
              setColorPickerTarget('background');
              setIsColorPickerOpen(true);
            }}
          />
        </div>

        {/* Tiroir Hamburger Droit : Bottom-sheet sur mobile, tiroir latéral sur desktop */}
        <aside
          aria-hidden={!isRightDrawerOpen}
          className={`fixed md:relative left-0 right-0 md:left-auto bottom-14 md:bottom-auto md:top-0 z-30 h-[58dvh] md:h-full flex-shrink-0 overflow-hidden transition-[width,transform,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isRightDrawerOpen
              ? 'w-full md:w-80 lg:w-88 translate-y-0 md:translate-x-0 opacity-100 pointer-events-auto'
              : 'w-full md:w-0 translate-y-full md:translate-y-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="w-full md:w-80 lg:w-88 h-full">
            <RightColumn
              language={language}
              currentFont={selectedFont}
              settings={typography}
              onUpdateBaseAxis={handleUpdateBaseAxis}
              audioSettings={audioSettings}
              onUpdateAudioSettings={handleUpdateAudioSettings}
              onToggleAudioEnabled={handleToggleAudioEnabled}
              onSwitchAudioSource={handleSwitchAudioSource}
              audioMetrics={audioMetrics}
              audioErrorMessage={audioErrorMessage}
              savedTracks={savedTracks}
              activeSavedTrackId={activeSavedTrackId}
              onSelectSavedTrack={handleSelectSavedTrack}
              onDeleteSavedTrack={handleDeleteSavedTrack}
              onClose={() => setIsRightDrawerOpen(false)}
            />
          </div>
        </aside>

        {/* Notification toast discrète */}
        {toastMessage && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl liquid-glass border border-red-500/40 text-xs font-medium text-white shadow-2xl pointer-events-none max-w-[90vw] text-center">
            {toastMessage}
          </div>
        )}
      </main>

      {/* 3. Barre inférieure de lecture audio (toujours visible en bas de la page) */}
      <AudioPlayerBar
        language={language}
        sourceType={audioSettings.sourceType}
        isPlaying={audioFilePlaying}
        currentTime={audioCurrentTime}
        duration={audioDuration}
        fileName={audioEngine.currentFileName || (audioEngine.isMicActive ? 'Microphone' : t.player.demoSynthName)}
        savedTracks={savedTracks}
        activeSavedTrackId={activeSavedTrackId}
        onTogglePlay={() => audioEngine.togglePlayPause()}
        onSeek={(sec) => audioEngine.seekFile(sec)}
        onUploadFile={handleUploadAudioFile}
        onSelectSavedTrack={handleSelectSavedTrack}
        onDeleteSavedTrack={handleDeleteSavedTrack}
        onLoadDemoBeat={handleLoadDemoBeat}
        onSwitchToFile={() => handleSwitchAudioSource('file')}
      />

      {/* 4. Modale d'exportation complète */}
      <ExportModal
        language={language}
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        initialTab={exportModalTab}
        kineticStates={kineticStates}
        selectedFont={selectedFont}
        settings={typography}
        renderFrameToCanvas={renderFrameToCanvas}
        audioDestination={isExportOpen ? audioEngine.getAudioStreamDestination() : null}
        isAudioActiveForVideo={audioFilePlaying || audioEngine.isMicActive}
        onEnsureAudioForExport={() => audioEngine.ensureReadyForVideoExport()}
      />

      {/* 5. Modale pédagogique d'aide */}
      <AboutModal
        language={language}
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      {/* 6. Modale Roue Chromatique Typographique */}
      <ColorPickerModal
        language={language}
        isOpen={isColorPickerOpen}
        onClose={() => setIsColorPickerOpen(false)}
        title={
          colorPickerTarget === 'background'
            ? language === 'en'
              ? 'Preview background color'
              : "Couleur du fond de l'aperçu"
            : colorPickerTarget === 'text'
              ? t.colorPicker.textModalTitle
              : t.colorPicker.dotsModalTitle
        }
        subtitle={
          colorPickerTarget === 'background'
            ? language === 'en'
              ? 'Applied to the live preview and Studio video export'
              : "Appliquée à l'aperçu en direct et à l'export vidéo Studio"
            : colorPickerTarget === 'text'
              ? t.colorPicker.textModalSubtitle
              : t.colorPicker.dotsModalSubtitle
        }
        currentColor={
          colorPickerTarget === 'background'
            ? typography.backgroundColor || '#0F0404'
            : colorPickerTarget === 'text'
              ? (typography.effect === 'dots' ||
                typography.effect === 'hybrid' ||
                (typography.effect === 'custom' && Boolean(typography.customEffect?.useDots))
                  ? typography.dotsColor || typography.textColor || '#FF3366'
                  : typography.textColor || '#FFFFFF')
              : typography.dotsColor || '#FF3366'
        }
        onSelectColor={(hex) => {
          if (colorPickerTarget === 'background') {
            setTypography((prev) => ({ ...prev, backgroundColor: hex }));
          } else if (colorPickerTarget === 'text') {
            setTypography((prev) => {
              const isDotEffect =
                prev.effect === 'dots' ||
                prev.effect === 'hybrid' ||
                (prev.effect === 'custom' && Boolean(prev.customEffect?.useDots));
              return isDotEffect
                ? { ...prev, textColor: hex, dotsColor: hex }
                : { ...prev, textColor: hex };
            });
          } else {
            setTypography((prev) => ({ ...prev, dotsColor: hex }));
          }
        }}
      />
    </div>
  );
}
