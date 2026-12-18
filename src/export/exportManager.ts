/**
 * Module d'exportation pour TypoWave Studio
 * Supporte :
 * 1. Export SVG vectoriel pur (avec @import Google Fonts & font-variation-settings par tspan, compatible Figma)
 * 2. Export PNG haute définition (Retina 2x/3x)
 * 3. Export Vidéo (MediaRecorder WebM / MP4 avec piste audio optionnelle)
 * 4. Export JSON des réglages et mentions légales OFL
 */

import { CharacterKineticState } from '../mapping/kineticMapper';
import { FontItem, TypographySettings } from '../types';

export type VideoExportFormat = 'mp4' | 'webm';
export type VideoBackgroundMode = 'studio' | 'transparent' | 'chroma-green' | 'black';

export interface VideoExportOptions {
  format: VideoExportFormat;
  backgroundMode: VideoBackgroundMode;
}

/**
 * Génère un fichier SVG vectoriel avec chaque glyphe stylisé
 */
export function generateSvgExport(
  states: CharacterKineticState[],
  font: FontItem,
  settings: TypographySettings,
  isDarkMode = false,
  transparentBackground = false
): string {
  // Calcul dimensions approximatives pour le viewBox
  const fontSize = settings.fontSize;
  const approxWidth = Math.max(800, states.length * fontSize * 0.65 + 160);
  const approxHeight = Math.max(400, fontSize * settings.lineHeight * 2 + 160);

  const bgColor = '#0F0404';
  const textColor = settings.textColor || '#ffffff';

  // Construction des tspans pour chaque lettre avec son font-variation-settings
  const tspans = states
    .map((s) => {
      const charStr = s.char === '\u00A0' ? ' ' : s.char;
      const safeChar = charStr.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `<tspan style="font-variation-settings: ${s.fontVariationSettings};">${safeChar}</tspan>`;
    })
    .join('');

  // Lien Google Fonts CSS2 pour l'import dans les navigateurs et Figma
  const fontImport = font.googleFontFamily
    ? `@import url('https://fonts.googleapis.com/css2?family=${font.googleFontFamily}&amp;display=swap');`
    : '';

  const textAnchor = settings.alignment === 'center' ? 'middle' : settings.alignment === 'right' ? 'end' : 'start';
  const startX = settings.alignment === 'center' ? approxWidth / 2 : settings.alignment === 'right' ? approxWidth - 80 : 80;
  const startY = approxHeight / 2 + fontSize * 0.35;

  const isDotEffect =
    settings.effect === 'dots' ||
    settings.effect === 'hybrid' ||
    (settings.effect === 'custom' && Boolean(settings.customEffect?.useDots));
  const dotSpacing = settings.dotSize || 8;
  const dotRadius = (dotSpacing * 0.35).toFixed(1);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${approxWidth} ${approxHeight}" width="${approxWidth}" height="${approxHeight}">
  <defs>
    ${isDotEffect ? `<pattern id="dotGrid" width="${dotSpacing}" height="${dotSpacing}" patternUnits="userSpaceOnUse">
      <circle cx="${dotSpacing / 2}" cy="${dotSpacing / 2}" r="${dotRadius}" fill="${settings.dotsColor || textColor}" />
    </pattern>` : ''}
    <style>
      ${fontImport}
      .kinetic-text {
        font-family: "${font.name}", sans-serif;
        font-size: ${fontSize}px;
        fill: ${isDotEffect ? 'url(#dotGrid)' : textColor};
        letter-spacing: ${settings.letterSpacing / 100}em;
        text-anchor: ${textAnchor};
      }
      .meta-credit {
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 11px;
        fill: #8c6f6f;
      }
    </style>
  </defs>
  ${transparentBackground ? '' : `<rect width="100%" height="100%" fill="${bgColor}" />`}
  <text x="${startX}" y="${startY}" class="kinetic-text">
    ${tspans}
  </text>
  ${transparentBackground ? '' : `<text x="30" y="${approxHeight - 25}" class="meta-credit">
    TypoWave Studio — Police : ${font.name} (${font.license}) par ${font.author}
  </text>`}
</svg>`;
}

/**
 * Télécharge un fichier Blob sous un nom donné
 */
export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exporte l'image au format PNG haute résolution
 */
export async function exportAsPng(
  svgString: string,
  scale = 2,
  filename = 'typowave-render.png'
): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Impossible de créer le contexte canvas 2D."));
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);

      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        if (blob) {
          triggerDownload(blob, filename);
          resolve();
        } else {
          reject(new Error("Échec de la génération du PNG."));
        }
      }, 'image/png');
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Erreur de chargement du rendu vectoriel."));
    };

    img.src = url;
  });
}

/**
 * Vérifie si le navigateur supporte l'enregistrement vidéo Canvas + MediaRecorder
 */
export function isVideoRecordingSupported(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof MediaRecorder === 'undefined') return false;
  if (typeof HTMLCanvasElement === 'undefined') return false;
  return typeof HTMLCanvasElement.prototype.captureStream === 'function';
}

export function isMp4RecordingSupported(): boolean {
  if (!isVideoRecordingSupported()) return false;
  return [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1',
    'video/mp4',
  ].some((type) => MediaRecorder.isTypeSupported(type));
}

export function isFirefoxBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /firefox/i.test(navigator.userAgent);
}

export function isSafariBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /safari/i.test(ua) && !/chrome|crios|android|fxios|edg/i.test(ua);
}

/**
 * Enregistrement de l'animation en vidéo MP4 / WebM via MediaRecorder
 */
export async function recordAnimationVideo(
  renderFrameToCanvas: (
    canvas: HTMLCanvasElement,
    timestamp: number,
    backgroundMode: VideoBackgroundMode
  ) => void,
  durationSeconds = 6,
  includeAudio = false,
  audioDestination?: MediaStreamAudioDestinationNode | null,
  onProgress?: (progress0to1: number) => void,
  options?: Partial<VideoExportOptions>,
  isAudioActivelyPlaying = false,
  targetCanvas?: HTMLCanvasElement | null
): Promise<Blob> {
  if (!isVideoRecordingSupported()) {
    throw new Error("L'enregistrement vidéo n'est pas supporté sur ce navigateur mobile. Utilisez l'export PNG ou SVG.");
  }

  const format: VideoExportFormat = options?.format ?? 'mp4';
  const backgroundMode: VideoBackgroundMode = options?.backgroundMode ?? 'studio';
  const firefox = isFirefoxBrowser();
  const safari = isSafariBrowser();

  const canvasWidth = safari ? 1280 : 1920;
  const canvasHeight = safari ? 720 : 1080;

  let ownsCanvas = false;
  let canvas: HTMLCanvasElement;
  if (targetCanvas) {
    canvas = targetCanvas;
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
  } else {
    ownsCanvas = true;
    canvas = document.createElement('canvas');
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    canvas.style.position = 'fixed';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.width = '320px';
    canvas.style.height = '180px';
    canvas.style.opacity = '0.02';
    canvas.style.zIndex = '0';
    canvas.style.pointerEvents = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
  }

  const cleanupCanvas = () => {
    if (ownsCanvas && canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  };

  try {
    // Création du flux canvas avec push explicite requestFrame() si supporté (zéro image figée)
    let canvasStream: MediaStream;
    let useManualFrameRequest = false;
    if (!safari) {
      try {
        canvasStream = canvas.captureStream(0);
        const vTrack = canvasStream.getVideoTracks()[0] as MediaStreamTrack & {
          requestFrame?: () => void;
        };
        if (vTrack && typeof vTrack.requestFrame === 'function') {
          useManualFrameRequest = true;
        } else {
          canvasStream.getTracks().forEach((tr) => tr.stop());
          canvasStream = canvas.captureStream(60);
        }
      } catch {
        canvasStream = canvas.captureStream(60);
      }
    } else {
      try {
        canvasStream = canvas.captureStream(30);
      } catch {
        canvasStream = canvas.captureStream();
      }
    }

    const videoTrack = canvasStream.getVideoTracks()[0] as MediaStreamTrack & {
      requestFrame?: () => void;
    };

    // Ajout de la piste audio si demandée et active
    const audioTracks =
      includeAudio &&
      isAudioActivelyPlaying &&
      audioDestination &&
      audioDestination.stream.getAudioTracks().length > 0
        ? audioDestination.stream.getAudioTracks().filter((tr) => tr.readyState === 'live')
        : [];
    const hasAudio = audioTracks.length > 0;

    const combinedStream = hasAudio
      ? new MediaStream([...canvasStream.getVideoTracks(), audioTracks[0]])
      : canvasStream;

    // Choix STRICT du codec : si l'audio est demandé, ne JAMAIS choisir un codec vidéo-seul (ex: avc1 sans mp4a)
    const mp4WithAudio = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4;codecs=h264,aac',
      'video/mp4',
    ];
    const mp4VideoOnly = [
      'video/mp4;codecs=avc1.42E01E',
      'video/mp4;codecs=avc1',
      'video/mp4',
    ];
    const webmWithAudio = firefox
      ? ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm']
      : ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const webmVideoOnly = firefox
      ? ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm']
      : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];

    const mp4Candidates = hasAudio ? mp4WithAudio : mp4VideoOnly;
    const webmCandidates = hasAudio ? webmWithAudio : webmVideoOnly;

    const candidateTypes =
      format === 'webm' || firefox
        ? [...webmCandidates, ...mp4Candidates]
        : [...mp4Candidates, ...webmCandidates];

    const supportedTypes = candidateTypes.filter((type) => {
      try {
        return MediaRecorder.isTypeSupported(type);
      } catch {
        return false;
      }
    });

    // Instanciation robuste avec débit élevé (14 Mbps vidéo + 192 kbps audio)
    let recorder: MediaRecorder | null = null;
    for (const candidate of supportedTypes) {
      const recOptions: MediaRecorderOptions = safari
        ? { mimeType: candidate }
        : {
            mimeType: candidate,
            videoBitsPerSecond: 14000000,
            ...(hasAudio ? { audioBitsPerSecond: 192000 } : {}),
          };
      try {
        recorder = new MediaRecorder(combinedStream, recOptions);
        break;
      } catch {
        try {
          recorder = new MediaRecorder(combinedStream, { mimeType: candidate });
          break;
        } catch {
          // Essayer le codec suivant
        }
      }
    }
    if (!recorder) {
      try {
        recorder = new MediaRecorder(combinedStream);
      } catch {
        recorder = new MediaRecorder(canvasStream);
      }
    }

    const resolvedMimeType =
      recorder.mimeType || supportedTypes[0] || (format === 'mp4' && !firefox ? 'video/mp4' : 'video/webm');

    // CRITIQUE : MP4/H.264 ne supporte pas le canal alpha. Envoyer des pixels transparents rgba(0,0,0,0)
    // à l'encodeur H.264 détruit l'anticrénelage (bords en dents de scie). On compose donc sur fond noir pur
    // lisse pour MP4 (prêt pour le mode Fusion « Écran / Addition / Luma »), et on garde le vrai canal alpha en WebM.
    const effectiveBackgroundMode: VideoBackgroundMode =
      backgroundMode === 'transparent' && !resolvedMimeType.toLowerCase().includes('webm')
        ? 'black'
        : backgroundMode;

    // Dessiner la première frame avec le mode de fond final avant de démarrer l'enregistrement
    renderFrameToCanvas(canvas, 0, effectiveBackgroundMode);

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    return await new Promise<Blob>((resolve, reject) => {
      const startTime = performance.now();
      let animationFrameId = 0;
      let finished = false;

      recorder!.onstop = () => {
        cleanupCanvas();
        const finalBlob = new Blob(chunks, { type: resolvedMimeType });
        if (finalBlob.size === 0) {
          reject(
            new Error(
              "Aucune donnée vidéo n'a été générée par ce navigateur. Essayez Chrome/Edge ou vérifiez que l'onglet reste actif pendant la capture."
            )
          );
          return;
        }
        resolve(finalBlob);
      };

      recorder!.onerror = (err) => {
        finished = true;
        cancelAnimationFrame(animationFrameId);
        cleanupCanvas();
        reject(err);
      };

      if (safari) {
        try {
          recorder!.start(1000);
        } catch {
          recorder!.start();
        }
      } else {
        recorder!.start(100);
      }

      if (useManualFrameRequest && videoTrack?.requestFrame) {
        videoTrack.requestFrame();
      }

      const renderLoop = (now: number) => {
        if (finished) return;
        const elapsed = Math.max(0, (now - startTime) / 1000);
        const progress = Math.min(1, elapsed / durationSeconds);

        if (onProgress) {
          onProgress(progress);
        }

        renderFrameToCanvas(canvas, elapsed, effectiveBackgroundMode);
        if (useManualFrameRequest && videoTrack?.requestFrame) {
          videoTrack.requestFrame();
        }

        if (elapsed < durationSeconds) {
          animationFrameId = requestAnimationFrame(renderLoop);
        } else {
          finished = true;
          cancelAnimationFrame(animationFrameId);
          try {
            if (recorder!.state === 'recording') {
              recorder!.requestData();
              recorder!.stop();
            }
          } catch (stopErr) {
            cleanupCanvas();
            reject(stopErr);
          }
        }
      };

      animationFrameId = requestAnimationFrame(renderLoop);
    });
  } catch (err) {
    cleanupCanvas();
    throw err;
  }
}
