/**
 * Modal d'Aide & Guide Pédagogique
 * Direction artistique : Fond #0F0404, Verre Liquide (Liquid Glass) et boutons rubis/grenat
 */

import React from 'react';
import { createPortal } from 'react-dom';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { X, BookOpen, Music, Sliders, Waves, Sparkles } from 'lucide-react';

interface AboutModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ language, isOpen, onClose }) => {
  if (!isOpen) return null;
  const t = TRANSLATIONS[language].about;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass border border-red-500/30 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-red-500/20 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-red-600 to-rose-900 border border-red-400/40 flex items-center justify-center text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]">
              <BookOpen className="w-4 h-4" />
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

        {/* Contenu */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs text-[#c9adad] leading-relaxed flex-1">
          
          <section className="space-y-2">
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-red-400" />
              {t.s1Title}
            </h3>
            <p className="text-[#a88d8d]">
              {t.s1BodyBefore}
              <strong>{t.s1BodyStrong}</strong>
              {t.s1BodyMid}
              <em>{t.s1BodyEm}</em>
              {t.s1BodyAfter}
              <code className="font-mono bg-black/50 px-1.5 py-0.5 rounded text-white border border-red-500/20">
                font-variation-settings: &apos;wght&apos; 700, &apos;wdth&apos; 120;
              </code>.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
              <Music className="w-4 h-4 text-rose-400" />
              {t.s2Title}
            </h3>
            <div className="p-3.5 rounded-2xl liquid-glass-subtle border border-red-500/20 font-mono text-[11px] text-white flex items-center justify-between flex-wrap gap-2 shadow-inner">
              <span>{t.s2Source}</span>
              <span className="text-red-400">→</span>
              <span>{t.s2Gain}</span>
              <span className="text-red-400">→</span>
              <span>{t.s2Eq}</span>
              <span className="text-red-400">→</span>
              <span>AnalyserNode (FFT)</span>
            </div>
            <p className="text-[#a88d8d]">
              {t.s2BodyBefore}
              <strong>{t.s2Bass}</strong>, <strong>{t.s2Mid}</strong>, <strong>{t.s2Treble}</strong> &amp; <strong>{t.s2Rms}</strong>
              {t.s2BodyAfter}
            </p>
          </section>

          <section className="space-y-2.5">
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-red-400" />
              {t.s3Title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-2xl liquid-glass-subtle border border-amber-500/30">
                <span className="font-bold text-amber-400 block mb-1">{t.s3BassTitle}</span>
                <span className="text-[#a88d8d]">{t.s3BassBody}</span>
              </div>
              <div className="p-3 rounded-2xl liquid-glass-subtle border border-rose-500/30">
                <span className="font-bold text-rose-400 block mb-1">{t.s3MidTitle}</span>
                <span className="text-[#a88d8d]">{t.s3MidBody}</span>
              </div>
              <div className="p-3 rounded-2xl liquid-glass-subtle border border-purple-500/30">
                <span className="font-bold text-purple-400 block mb-1">{t.s3TrebleTitle}</span>
                <span className="text-[#a88d8d]">{t.s3TrebleBody}</span>
              </div>
              <div className="p-3 rounded-2xl liquid-glass-subtle border border-red-500/30">
                <span className="font-bold text-red-400 block mb-1">{t.s3RmsTitle}</span>
                <span className="text-[#a88d8d]">{t.s3RmsBody}</span>
              </div>
            </div>
            <p className="text-[11px] text-[#8c6f6f] pt-1">
              <strong>{t.s3RedistStrong}</strong> {t.s3RedistBody}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
              <Waves className="w-4 h-4 text-red-300" />
              {t.s4Title}
            </h3>
            <p className="text-[#a88d8d]">{t.s4Body}</p>
          </section>

        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-red-500/20 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="btn-liquid-primary px-5 py-2 font-bold text-xs rounded-xl min-h-[38px]"
          >
            {t.confirmBtn}
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
};
