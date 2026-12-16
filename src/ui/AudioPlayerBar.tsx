/**
 * Barre de contrôle du lecteur audio en bas de page (toujours visible)
 * Direction artistique : Fond #0F0404, Verre Liquide (Liquid Glass) et boutons rubis/grenat
 * Inclut l'accès rapide aux musiques importées sauvegardées localement.
 */

import React, { useRef, useState, useEffect } from 'react';
import { AudioSourceType, Language, SavedAudioTrackMeta } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { Play, Pause, Upload, Sparkles, Music, Mic, ListMusic, Trash2, X } from 'lucide-react';

interface AudioPlayerBarProps {
  language: Language;
  sourceType: AudioSourceType;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  fileName: string | null;
  savedTracks: SavedAudioTrackMeta[];
  activeSavedTrackId: string | null;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onUploadFile: (file: File) => void;
  onSelectSavedTrack: (id: string) => void;
  onDeleteSavedTrack: (id: string) => void;
  onLoadDemoBeat: () => void;
  onSwitchToFile: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  language,
  sourceType,
  isPlaying,
  currentTime,
  duration,
  fileName,
  savedTracks,
  activeSavedTrackId,
  onTogglePlay,
  onSeek,
  onUploadFile,
  onSelectSavedTrack,
  onDeleteSavedTrack,
  onLoadDemoBeat,
  onSwitchToFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLDivElement>(null);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const t = TRANSLATIONS[language].player;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (libraryRef.current && !libraryRef.current.contains(e.target as Node)) {
        setIsLibraryOpen(false);
      }
    };
    if (isLibraryOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isLibraryOpen]);

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const formatSize = (bytes: number) => {
    const kb = language === 'en' ? 'KB' : 'Ko';
    const mb = language === 'en' ? 'MB' : 'Mo';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} ${kb}`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} ${mb}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadFile(e.target.files[0]);
      e.target.value = '';
    }
  };

  return (
    <div className="h-14 flex-shrink-0 border-t border-[rgba(255,100,100,0.14)] liquid-glass px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-4 z-30 relative shadow-2xl">
      {sourceType === 'mic' ? (
        <>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-red-950/80 border border-red-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.35)] shrink-0">
              <Mic className="w-4 h-4 text-red-400 animate-pulse" />
            </div>
            <div className="text-xs min-w-0">
              <div className="font-bold text-white truncate">{t.micActive}</div>
              <div className="text-[10px] text-[#8c6f6f] truncate hidden sm:block">{t.realtimeAnalysis}</div>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center min-w-0">
            <button
              onClick={onSwitchToFile}
              className="btn-liquid-secondary px-3 sm:px-3.5 py-2 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 flex items-center gap-1.5 min-h-[38px]"
            >
              <Music className="w-3.5 h-3.5 text-red-400" />
              <span className="sm:hidden">{t.returnToPlayerShort}</span>
              <span className="hidden sm:inline">{t.returnToPlayerFull}</span>
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Contrôles de lecture & Info fichier */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <button
              onClick={onTogglePlay}
              className="w-10 h-10 rounded-full btn-liquid-primary flex items-center justify-center transition-all shadow-[0_0_15px_rgba(239,68,68,0.4)] shrink-0"
              title={isPlaying ? t.pauseTitle : t.playTitle}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-white text-white" />
              ) : (
                <Play className="w-4 h-4 ml-0.5 fill-white text-white" />
              )}
            </button>

            <div className="hidden sm:block text-xs">
              <div className="font-bold text-white truncate max-w-[200px] flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span className="truncate">{fileName || t.demoSynthName}</span>
              </div>
              <div className="text-[10px] text-[#8c6f6f] font-mono tabular-nums">
                {formatTime(currentTime)} / {formatTime(duration || 12)}
              </div>
            </div>
          </div>

          {/* Barre de progression temporelle (Timeline) */}
          <div className="flex-1 min-w-0 max-w-xl flex items-center gap-2 sm:gap-2.5">
            <span className="text-[10px] font-mono tabular-nums text-[#8c6f6f] w-8 text-right shrink-0">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="w-full min-w-0 cursor-pointer h-1.5 rounded-lg appearance-none"
            />
            <span className="text-[10px] font-mono tabular-nums text-[#8c6f6f] w-8 shrink-0">
              {formatTime(duration || 12)}
            </span>
          </div>
        </>
      )}

      {/* Import de fichier, bibliothèque des musiques sauvegardées et raccourci Démo */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={libraryRef}>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-liquid-secondary flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[38px] text-xs font-semibold rounded-xl whitespace-nowrap shrink-0"
          title={t.importMusicTooltip}
        >
          <Upload className="w-3.5 h-3.5 text-red-400" />
          <span className="hidden md:inline">{t.importMusic}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Bibliothèque des musiques importées sauvegardées */}
        <div className="relative">
          <button
            onClick={() => setIsLibraryOpen((prev) => !prev)}
            className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[38px] text-xs font-semibold rounded-xl whitespace-nowrap shrink-0 transition-all ${
              isLibraryOpen ? 'btn-liquid-primary shadow-md' : 'btn-liquid-secondary'
            }`}
            title={t.savedTracksTitle}
          >
            <ListMusic className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden lg:inline">{t.savedTracksBtn}</span>
            {savedTracks.length > 0 && (
              <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.2 rounded-full bg-black/40 border border-red-400/30 text-red-200">
                {savedTracks.length}
              </span>
            )}
          </button>

          {isLibraryOpen && (
            <div className="absolute right-0 bottom-full mb-2 w-80 max-w-[calc(100vw-1.5rem)] max-h-[60dvh] flex flex-col rounded-2xl bg-[#140505]/95 backdrop-blur-2xl border border-red-500/35 shadow-2xl overflow-hidden z-50">
              <div className="px-3.5 py-2.5 border-b border-red-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <ListMusic className="w-4 h-4 text-red-400 shrink-0" />
                  <span className="text-xs font-bold text-white truncate">{t.savedTracksTitle}</span>
                </div>
                <button
                  onClick={() => setIsLibraryOpen(false)}
                  className="p-1 rounded-lg text-[#8c6f6f] hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="overflow-y-auto p-2.5 space-y-1.5 flex-1">
                {savedTracks.length === 0 ? (
                  <div className="py-5 px-2 text-center space-y-1.5">
                    <p className="text-xs text-[#c9adad]">{t.savedTracksEmpty}</p>
                    <p className="text-[10px] text-[#8c6f6f]">{t.savedTracksHint}</p>
                  </div>
                ) : (
                  savedTracks.map((track) => {
                    const isActive = activeSavedTrackId === track.id;
                    return (
                      <div
                        key={track.id}
                        className={`flex items-center justify-between gap-2 p-2 rounded-xl border transition-all ${
                          isActive
                            ? 'bg-red-950/70 border-red-500/50 text-white'
                            : 'bg-white/[0.03] hover:bg-red-950/35 border-white/[0.06] text-[#f3e8e8]'
                        }`}
                      >
                        <button
                          onClick={() => {
                            onSelectSavedTrack(track.id);
                            setIsLibraryOpen(false);
                          }}
                          className="flex-1 min-w-0 text-left flex items-center gap-2"
                        >
                          <Music className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-red-400' : 'text-[#8c6f6f]'}`} />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium truncate">{track.name}</div>
                            <div className="text-[10px] text-[#8c6f6f] font-mono tabular-nums flex items-center gap-1.5">
                              <span>{formatSize(track.size)}</span>
                              {isActive && (
                                <span className="text-red-300 font-semibold">• {t.activeBadge}</span>
                              )}
                            </div>
                          </div>
                        </button>
                        <button
                          onClick={() => onDeleteSavedTrack(track.id)}
                          title={t.deleteTrack}
                          className="p-1.5 rounded-lg text-[#8c6f6f] hover:text-red-400 hover:bg-red-950/60 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onLoadDemoBeat}
          className="p-2 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl btn-liquid-secondary text-red-300 shrink-0"
          title={t.loadDemoTooltip}
        >
          <Sparkles className="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  );
};
