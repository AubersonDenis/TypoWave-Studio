/**
 * Modal d'Exportation Complète
 * Direction artistique : Fond #0F0404, Verre Liquide (Liquid Glass) et boutons rubis/grenat
 */

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CharacterKineticState } from '../mapping/kineticMapper';
import { FontItem, Language, TypographySettings } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import {
  generateSvgExport,
  exportAsPng,
  triggerDownload,
  recordAnimationVideo,
  isVideoRecordingSupported,
  isMp4RecordingSupported,
  isFirefoxBrowser,
  VideoExportFormat,
  VideoBackgroundMode,
} from '../export/exportManager';
import { 
  X, 
  FileCode, 
  Image as ImageIcon, 
  Video, 
  FileJson, 
  ShieldCheck, 
  Download, 
  Loader2,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface ExportModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'still' | 'video' | 'json';
  kineticStates: CharacterKineticState[];
  selectedFont: FontItem;
  settings: TypographySettings;
  renderFrameToCanvas: (
    canvas: HTMLCanvasElement,
    timestamp: number,
    backgroundMode: VideoBackgroundMode
  ) => void;
  audioDestination?: MediaStreamAudioDestinationNode | null;
  isAudioActiveForVideo?: boolean;
  onEnsureAudioForExport?: () => Promise<{
    destination: MediaStreamAudioDestinationNode | null;
    isPlaying: boolean;
  }>;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  language,
  isOpen,
  onClose,
  initialTab = 'still',
  kineticStates,
  selectedFont,
  settings,
  renderFrameToCanvas,
  audioDestination,
  isAudioActiveForVideo = false,
  onEnsureAudioForExport,
}) => {
  const recordingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<'still' | 'video' | 'json'>(initialTab);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState<number>(6);
  const [videoFormat, setVideoFormat] = useState<VideoExportFormat>(() =>
    isFirefoxBrowser() ? 'webm' : 'mp4'
  );
  const [videoBackgroundMode, setVideoBackgroundMode] = useState<VideoBackgroundMode>('studio');
  const [transparentStill, setTransparentStill] = useState(false);
  const [includeAudioInVideo, setIncludeAudioInVideo] = useState(true);
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);
  const [exportErrorMessage, setExportErrorMessage] = useState<string | null>(null);
  const videoSupported = isVideoRecordingSupported();
  const mp4Supported = isMp4RecordingSupported();
  const isFirefox = isFirefoxBrowser();
  const t = TRANSLATIONS[language].exportModal;

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setExportErrorMessage(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const showSuccess = (msg: string) => {
    setExportErrorMessage(null);
    setExportSuccessMessage(msg);
    setTimeout(() => setExportSuccessMessage(null), 4000);
  };

  const showError = (msg: string) => {
    setExportSuccessMessage(null);
    setExportErrorMessage(msg);
  };

  const handleExportSvg = () => {
    const svg = generateSvgExport(kineticStates, selectedFont, settings, true, transparentStill);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const filename = `typowave-${selectedFont.name.toLowerCase().replace(/\s+/g, '-')}.svg`;
    triggerDownload(blob, filename);
    showSuccess(t.svgSuccess);
  };

  const handleExportPng = async (scale = 2) => {
    try {
      const svg = generateSvgExport(kineticStates, selectedFont, settings, true, transparentStill);
      const filename = `typowave-${selectedFont.name.toLowerCase().replace(/\s+/g, '-')}-${scale}x.png`;
      await exportAsPng(svg, scale, filename);
      showSuccess(t.pngSuccess(scale));
    } catch {
      showError(t.pngError);
    }
  };

  const handleExportVideo = async () => {
    if (!videoSupported) {
      showError(t.videoUnsupportedError);
      return;
    }
    setIsRecording(true);
    setRecordProgress(0);
    setExportErrorMessage(null);
    try {
      let resolvedAudioDest = audioDestination ?? null;
      let resolvedAudioPlaying = isAudioActiveForVideo;

      if (includeAudioInVideo && onEnsureAudioForExport) {
        const audioInfo = await onEnsureAudioForExport();
        resolvedAudioDest = audioInfo.destination;
        resolvedAudioPlaying = audioInfo.isPlaying;
      }

      // Laisser React monter le <canvas> visible avant de démarrer captureStream()
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      const blob = await recordAnimationVideo(
        renderFrameToCanvas,
        videoDuration,
        includeAudioInVideo,
        resolvedAudioDest,
        (progress) => setRecordProgress(progress),
        {
          format: videoFormat,
          backgroundMode: videoBackgroundMode,
        },
        resolvedAudioPlaying,
        recordingCanvasRef.current
      );

      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      const filename = `typowave-animation-${Date.now()}.${ext}`;
      triggerDownload(blob, filename);
      showSuccess(t.videoSuccess(ext));
    } catch (err: unknown) {
      console.error(err);
      showError((err as Error)?.message || t.videoError);
    } finally {
      setIsRecording(false);
      setRecordProgress(0);
    }
  };

  const handleExportJson = () => {
    const data = {
      app: 'TypoWave Studio',
      font: {
        name: selectedFont.name,
        category: selectedFont.category,
        author: selectedFont.author,
        license: selectedFont.license,
        sourceUrl: selectedFont.sourceUrl,
      },
      typography: settings,
      currentKineticValues: kineticStates.map((k) => ({
        char: k.char,
        settings: k.fontVariationSettings,
      })),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `typowave-preset-${Date.now()}.json`);
    showSuccess(t.jsonSuccess);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-md flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#140505]/95 backdrop-blur-2xl border border-red-500/30 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-red-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-600 to-rose-900 border border-red-400/40 flex items-center justify-center text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white">{t.title}</h2>
              <p className="text-[11px] text-[#8c6f6f]">{t.subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl btn-liquid-secondary text-[#c9adad]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message de succès ou d'erreur */}
        {exportSuccessMessage && (
          <div className="mx-5 sm:mx-6 mt-4 p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{exportSuccessMessage}</span>
          </div>
        )}
        {exportErrorMessage && (
          <div className="mx-5 sm:mx-6 mt-4 p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-center gap-2 shadow-lg">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{exportErrorMessage}</span>
          </div>
        )}

        {/* Onglets */}
        <div className="flex border-b border-red-500/20 px-4 sm:px-6 gap-1.5 sm:gap-2 pt-3 overflow-x-auto">
          <button
            onClick={() => setActiveTab('still')}
            className={`py-2 px-3 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'still'
                ? 'btn-liquid-primary shadow-sm'
                : 'text-[#8c6f6f] hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>{t.tabStill}</span>
          </button>

          <button
            onClick={() => setActiveTab('video')}
            className={`py-2 px-3 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'video'
                ? 'btn-liquid-primary shadow-sm'
                : 'text-[#8c6f6f] hover:text-white'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>{t.tabVideo}</span>
          </button>

          <button
            onClick={() => setActiveTab('json')}
            className={`py-2 px-3 text-xs font-semibold rounded-t-xl transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === 'json'
                ? 'btn-liquid-primary shadow-sm'
                : 'text-[#8c6f6f] hover:text-white'
            }`}
          >
            <FileJson className="w-4 h-4" />
            <span>{t.tabJson}</span>
          </button>
        </div>

        {/* Contenu */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-[#c9adad] flex-1">
          
          {activeTab === 'still' && (
            <div className="space-y-4">
              <p className="text-[#a88d8d]">{t.stillIntro}</p>

              <label className="flex items-center gap-2.5 p-3 rounded-2xl liquid-glass-subtle border border-red-500/20 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={transparentStill}
                  onChange={(e) => setTransparentStill(e.target.checked)}
                  className="rounded border-red-500/40 text-red-600 focus:ring-red-500 accent-red-500"
                />
                <span className="text-white font-semibold">{t.transparentStillLabel}</span>
              </label>

              {/* SVG Vectoriel */}
              <div className="p-4 rounded-2xl liquid-glass-subtle border border-red-500/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                      <FileCode className="w-4 h-4 text-red-400" />
                      {t.svgTitle}
                    </h3>
                    <p className="text-[11px] text-[#8c6f6f] mt-0.5">{t.svgDesc}</p>
                  </div>
                </div>
                <button
                  onClick={handleExportSvg}
                  className="w-full mt-2 py-2.5 px-4 rounded-xl btn-liquid-primary font-bold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.svgBtn}</span>
                </button>
              </div>

              {/* PNG Haute Résolution */}
              <div className="p-4 rounded-2xl liquid-glass-subtle border border-red-500/20 space-y-2.5">
                <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-rose-400" />
                  {t.pngTitle}
                </h3>
                <p className="text-[11px] text-[#8c6f6f]">{t.pngDesc}</p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => handleExportPng(2)}
                    className="py-2.5 px-3 rounded-xl btn-liquid-secondary font-semibold"
                  >
                    {t.png2x}
                  </button>
                  <button
                    onClick={() => handleExportPng(4)}
                    className="py-2.5 px-3 rounded-xl btn-liquid-secondary font-semibold"
                  >
                    {t.png4x}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'video' && (
            <div className="space-y-4">
              <p className="text-[#a88d8d]">{t.videoIntro}</p>

              {!videoSupported && (
                <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-500/40 text-amber-200 text-xs flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">{t.videoUnsupportedTitle}</p>
                    <p className="text-[11px] text-amber-200/80 mt-0.5">{t.videoUnsupportedDesc}</p>
                  </div>
                </div>
              )}

              <div className="space-y-3 p-4 rounded-2xl liquid-glass-subtle border border-red-500/20">
                {/* Format vidéo */}
                <div className="space-y-1.5">
                  <span className="text-xs text-[#c9adad] block">{t.videoFormatLabel}</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setVideoFormat('mp4')}
                      disabled={isRecording}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                        videoFormat === 'mp4'
                          ? 'btn-liquid-primary font-bold'
                          : 'btn-liquid-secondary text-[#c9adad]'
                      }`}
                    >
                      {t.formatMp4}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoFormat('webm')}
                      disabled={isRecording}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                        videoFormat === 'webm'
                          ? 'btn-liquid-primary font-bold'
                          : 'btn-liquid-secondary text-[#c9adad]'
                      }`}
                    >
                      {t.formatWebm}
                    </button>
                  </div>
                </div>

                {/* Arrière-plan */}
                <div className="space-y-1.5">
                  <span className="text-xs text-[#c9adad] block">{t.videoBgLabel}</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'studio', label: t.bgStudio },
                        { id: 'transparent', label: t.bgTransparent },
                        { id: 'chroma-green', label: t.bgChromaGreen },
                        { id: 'black', label: t.bgBlack },
                      ] as { id: VideoBackgroundMode; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setVideoBackgroundMode(opt.id)}
                        disabled={isRecording}
                        className={`py-1.5 px-2.5 rounded-xl text-xs font-semibold transition-all ${
                          videoBackgroundMode === opt.id
                            ? 'btn-liquid-primary font-bold'
                            : 'btn-liquid-secondary text-[#c9adad]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {videoBackgroundMode === 'studio' && (
                    <p className="text-[11px] text-[#b89797] leading-snug pt-0.5">{t.bgStudioDesc}</p>
                  )}
                  {videoBackgroundMode === 'black' && (
                    <p className="text-[11px] text-[#b89797] leading-snug pt-0.5">{t.bgBlackDesc}</p>
                  )}
                  {videoBackgroundMode === 'chroma-green' && (
                    <p className="text-[11px] text-[#b89797] leading-snug pt-0.5">{t.bgChromaGreenDesc}</p>
                  )}
                  {videoBackgroundMode === 'transparent' && videoFormat === 'mp4' && (
                    <p className="text-[11px] text-[#e8c8c8] leading-snug pt-0.5">{t.mp4TransparentNote}</p>
                  )}
                  {videoBackgroundMode === 'transparent' && videoFormat === 'webm' && (
                    <p className="text-[11px] text-[#b89797] leading-snug pt-0.5">{t.bgTransparentDesc}</p>
                  )}
                  {isFirefox && videoFormat === 'mp4' && (
                    <p className="text-[11px] text-amber-300/90 leading-snug pt-0.5">{t.firefoxMp4Note}</p>
                  )}
                  {!isFirefox && videoFormat === 'mp4' && !mp4Supported && videoSupported && (
                    <p className="text-[11px] text-amber-300/90 leading-snug pt-0.5">{t.mp4FallbackNote}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[#c9adad]">
                    <span>{t.videoDuration}</span>
                    <span className="font-mono font-bold text-white">{videoDuration} {t.seconds}</span>
                  </div>
                  <div className="flex gap-2">
                    {[4, 6, 10, 15].map((dur) => (
                      <button
                        key={dur}
                        onClick={() => setVideoDuration(dur)}
                        disabled={isRecording}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-mono transition-all ${
                          videoDuration === dur
                            ? 'btn-liquid-primary font-bold'
                            : 'btn-liquid-secondary text-[#8c6f6f]'
                        }`}
                      >
                        {dur}s
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeAudioInVideo}
                    onChange={(e) => setIncludeAudioInVideo(e.target.checked)}
                    disabled={isRecording}
                    className="rounded border-red-500/40 text-red-600 focus:ring-red-500 accent-red-500"
                  />
                  <span>{t.includeAudio}</span>
                </label>

                {isRecording && (
                  <div className="space-y-2 pt-2">
                    <div
                      className="w-full aspect-video rounded-xl overflow-hidden border border-red-500/40 bg-black/80 shadow-inner"
                      style={
                        videoBackgroundMode === 'transparent'
                          ? {
                              backgroundImage:
                                'linear-gradient(45deg, #2a1212 25%, transparent 25%), linear-gradient(-45deg, #2a1212 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #2a1212 75%), linear-gradient(-45deg, transparent 75%, #2a1212 75%)',
                              backgroundSize: '16px 16px',
                              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                            }
                          : undefined
                      }
                    >
                      <canvas
                        ref={recordingCanvasRef}
                        className="w-full h-full object-contain block"
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-mono text-red-300">
                      <span>{t.recordingProgress}</span>
                      <span>{Math.round(recordProgress * 100)}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-black/60 overflow-hidden border border-red-500/30">
                      <div
                        className="h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-100 shadow-[0_0_10px_rgba(239,68,68,0.8)]"
                        style={{ width: `${recordProgress * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={handleExportVideo}
                  disabled={isRecording}
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all ${
                    isRecording
                      ? 'btn-liquid-secondary opacity-60 cursor-not-allowed'
                      : 'btn-liquid-primary shadow-lg'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.recordingInProgress}</span>
                    </>
                  ) : (
                    <>
                      <Video className="w-4 h-4" />
                      <span>{t.startRecording(videoDuration)}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'json' && (
            <div className="space-y-3">
              <p className="text-[#a88d8d]">{t.jsonIntro}</p>
              <button
                onClick={handleExportJson}
                className="w-full py-2.5 px-3 rounded-xl btn-liquid-primary font-bold transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <FileJson className="w-4 h-4" />
                <span>{t.jsonBtn}</span>
              </button>
            </div>
          )}

          {/* Rappel licence OFL */}
          <div className="p-3.5 rounded-2xl liquid-glass-subtle border border-red-500/20 text-[#d9c4c4] space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-xs text-red-300">
              <ShieldCheck className="w-4 h-4 text-red-400" />
              <span>{t.oflTitle}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#a88d8d]">
              {t.oflBody(selectedFont.name, selectedFont.author, selectedFont.license)}
            </p>
          </div>

        </div>

      </div>
    </div>,
    document.body
  );
};
