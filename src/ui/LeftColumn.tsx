/**
 * Colonne gauche : Texte, Typographie, Couleur et Effets Cinétiques
 * Direction artistique : Fond #0F0404, Verre Liquide (Liquid Glass) et boutons rubis/grenat
 */

import React, { useState, useRef } from 'react';
import { AudioMetrics, FontItem, Language, TextAlignment, TextKineticEffect, TypographySettings, CustomEffectSettings } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { DEFAULT_CUSTOM_EFFECT } from '../mapping/kineticMapper';
import { FontPickerModal } from './FontPickerModal';
import { CustomEffectLivePreview } from './CustomEffectLivePreview';
import { 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  AlignJustify, 
  ChevronDown, 
  Upload, 
  Minus, 
  Plus, 
  ExternalLink,
  Sliders, 
  Type, 
  Waves, 
  Pipette, 
  Zap, 
  CircleDot, 
  Activity, 
  Sparkles,
  RotateCcw,
  X
} from 'lucide-react';

interface LeftColumnProps {
  language: Language;
  fonts: FontItem[];
  selectedFont: FontItem;
  onSelectFont: (font: FontItem) => void;
  onImportCustomFont: (file: File) => void;
  settings: TypographySettings;
  audioMetrics: AudioMetrics;
  onUpdateSettings: (partial: Partial<TypographySettings>) => void;
  onOpenTextColorPicker: () => void;
  onOpenDotsColorPicker: () => void;
  onClose?: () => void;
}

const QUICK_COLORS = ['#FFFFFF', '#FF3366', '#FF5E57', '#FFAA00', '#FFE600', '#00FF88', '#00F0FF', '#B026FF'];
const QUICK_DOTS_COLORS = ['#FF3366', '#FFFFFF', '#00F0FF', '#00FF88', '#FFE600', '#FF5E57', '#B026FF', '#FF0055'];

const EFFECT_ICONS: { id: Exclude<TextKineticEffect, 'custom'>; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dots', icon: CircleDot },
  { id: 'wave', icon: Waves },
  { id: 'glitch', icon: Zap },
  { id: 'pulse', icon: Activity },
  { id: 'hybrid', icon: Sparkles },
];

export const LeftColumn: React.FC<LeftColumnProps> = ({
  language,
  fonts,
  selectedFont,
  onSelectFont,
  onImportCustomFont,
  settings,
  audioMetrics,
  onUpdateSettings,
  onOpenTextColorPicker,
  onOpenDotsColorPicker,
  onClose,
}) => {
  const [isFontPickerOpen, setIsFontPickerOpen] = useState(false);
  const [isCustomAccordionOpen, setIsCustomAccordionOpen] = useState(settings.effect === 'custom');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[language].left;
  const tCustom = TRANSLATIONS[language].customEffectModal;
  const customEffect: CustomEffectSettings = {
    ...DEFAULT_CUSTOM_EFFECT,
    ...(settings.customEffect || {}),
  };

  const updateCustomField = <K extends keyof CustomEffectSettings>(
    key: K,
    value: CustomEffectSettings[K]
  ) => {
    onUpdateSettings({
      effect: 'custom',
      customEffect: {
        ...customEffect,
        [key]: value,
      },
    });
  };

  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImportCustomFont(e.target.files[0]);
    }
  };

  const adjustFontSize = (delta: number) => {
    const next = Math.max(16, Math.min(320, settings.fontSize + delta));
    onUpdateSettings({ fontSize: next });
  };

  const activeEffectId: TextKineticEffect = settings.effect || 'wave';
  const isDotMode =
    activeEffectId === 'dots' ||
    activeEffectId === 'hybrid' ||
    (activeEffectId === 'custom' && Boolean(settings.customEffect?.useDots));

  return (
    <div className="w-full h-full rounded-t-3xl md:rounded-none border-t md:border-t-0 md:border-r border-[rgba(255,100,100,0.2)] liquid-glass-drawer flex flex-col">
      <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mt-2 md:hidden flex-shrink-0" />
      {onClose && (
        <div className="px-4 py-2.5 md:py-3 border-b border-[rgba(255,100,100,0.12)] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4 text-red-400" />
            <span className="text-xs font-bold tracking-wide text-white uppercase">{t.drawerTitle}</span>
          </div>
          <button
            onClick={onClose}
            title={t.closeTitle}
            className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl btn-liquid-secondary text-[#c9adad] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* 1. TEXTE À COMPOSER */}
        <section className="liquid-glass-card p-3.5 rounded-2xl space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-[#e8c8c8] uppercase tracking-wider flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-red-400" />
              {t.textToCompose}
            </label>
            <span className="text-[10px] text-[#8c6f6f] font-mono">
              {settings.text.length} {t.charsSuffix}
            </span>
          </div>
          <textarea
            value={settings.text}
            onChange={(e) => onUpdateSettings({ text: e.target.value })}
            rows={2}
            placeholder={t.textPlaceholder}
            className="w-full px-3 py-2 text-sm bg-black/20 border border-red-500/20 rounded-xl focus:outline-none focus:ring-1 focus:ring-red-500/60 text-white resize-none shadow-inner"
          />
          <div className="flex gap-1.5 flex-wrap">
            {['Projet_1 / Phase_2', 'KINETIC GLITCH', 'WAVE PARTICLE', 'VARIABLE 60FPS'].map((preset) => (
              <button
                key={preset}
                onClick={() => onUpdateSettings({ text: preset })}
                className="text-[10px] px-2 py-0.5 rounded-lg btn-liquid-secondary text-[#d9c4c4]"
              >
                {preset}
              </button>
            ))}
          </div>
        </section>

        {/* 2. POLICE VARIABLE */}
        <section className="liquid-glass-card p-3.5 rounded-2xl space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-[#e8c8c8] uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-red-400" />
              {t.variableFont} ({fonts.length})
            </label>
            <button
              onClick={() => fileInputRef.current?.click()}
              title={t.importFontTooltip}
              className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
            >
              <Upload className="w-3 h-3" />
              <span>{t.importFontShort}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".ttf,.woff2,.otf"
              onChange={handleCustomFileUpload}
              className="hidden"
            />
          </div>

          <button
            onClick={() => setIsFontPickerOpen(true)}
            className="w-full px-3 py-2.5 text-left text-sm bg-black/20 border border-red-500/20 rounded-xl flex items-center justify-between gap-2 text-white hover:border-red-400/50 transition-all shadow-inner"
          >
            <span
              className="font-semibold text-base truncate"
              style={{ fontFamily: `"${selectedFont.name}", sans-serif` }}
            >
              {selectedFont.name}
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-950/60 text-red-300 border border-red-500/30">
                {selectedFont.axes.length} {selectedFont.axes.length > 1 ? t.axisPlural : t.axisSingular}
              </span>
              <ChevronDown className="w-4 h-4 text-red-400" />
            </span>
          </button>

          <FontPickerModal
            language={language}
            isOpen={isFontPickerOpen}
            onClose={() => setIsFontPickerOpen(false)}
            fonts={fonts}
            selectedFont={selectedFont}
            onSelectFont={onSelectFont}
            onImportCustomFont={onImportCustomFont}
          />

          <div className="p-3 rounded-xl liquid-glass-subtle border border-red-500/15 text-xs space-y-1.5 text-[#c9adad]">
            <div className="flex items-center justify-between">
              <span className="text-white font-semibold">{selectedFont.name}</span>
              <a
                href={selectedFont.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-red-400 hover:text-red-300 flex items-center gap-1 text-[11px] transition-colors"
                title={t.specimenTooltip}
              >
                <span>{t.specimen}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="text-[11px] text-[#8c6f6f]">
              {t.author} <span className="text-[#c9adad]">{selectedFont.author}</span>
            </div>
            <div className="text-[11px] text-[#8c6f6f] flex items-center gap-1.5">
              <span>{t.license}</span>
              <span className="text-red-300 font-mono text-[10px]">
                {selectedFont.license}
              </span>
            </div>
            <div className="pt-1 flex flex-wrap gap-1">
              {selectedFont.axes.map((ax) => (
                <span
                  key={ax.tag}
                  className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/20 border border-red-500/20 text-[#f3e8e8]"
                >
                  {ax.tag} ({ax.min}—{ax.max})
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 3. COULEUR DU TEXTE */}
        <section className="liquid-glass-card p-3.5 rounded-2xl space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-[#e8c8c8] uppercase tracking-wider flex items-center gap-1.5">
              <Pipette className="w-3.5 h-3.5 text-red-400" />
              {t.textColor}
            </label>
            <button
              onClick={onOpenTextColorPicker}
              className="text-[11px] text-red-400 hover:text-red-300 flex items-center gap-1 font-semibold transition-colors"
            >
              <span>{t.colorWheel}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenTextColorPicker}
              title={t.textColorTooltip}
              className="w-10 h-10 rounded-xl border border-white/30 shadow-[0_0_12px_rgba(0,0,0,0.6)] flex items-center justify-center flex-shrink-0 transition-transform hover:scale-105"
              style={{ backgroundColor: settings.textColor || '#FFFFFF' }}
            >
              <Pipette className="w-3.5 h-3.5 text-black drop-shadow-sm opacity-60" />
            </button>

            <div className="flex-1 flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl border border-red-500/20 shadow-inner">
              <span className="text-red-400 font-mono font-bold text-xs">#</span>
              <input
                type="text"
                value={(settings.textColor || '#FFFFFF').replace('#', '')}
                onChange={(e) => {
                  const val = '#' + e.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
                  onUpdateSettings(isDotMode ? { textColor: val, dotsColor: val } : { textColor: val });
                }}
                maxLength={6}
                placeholder="FFFFFF"
                className="w-full text-xs font-mono font-bold uppercase bg-transparent text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-1.5 pt-1">
            {QUICK_COLORS.map((hex) => (
              <button
                key={hex}
                onClick={() => onUpdateSettings(isDotMode ? { textColor: hex, dotsColor: hex } : { textColor: hex })}
                title={hex}
                className={`w-6 h-6 rounded-lg border transition-all ${
                  (settings.textColor || '#FFFFFF').toUpperCase() === hex.toUpperCase()
                    ? 'border-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.7)]'
                    : 'border-white/20 hover:scale-105'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </section>

        {/* 4. TAILLE DE POLICE */}
        <section className="liquid-glass-card p-3.5 rounded-2xl space-y-2.5">
          <label className="text-[11px] font-bold text-[#e8c8c8] uppercase tracking-wider">
            {t.fontSize}
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => adjustFontSize(-8)}
              className="p-2 rounded-xl btn-liquid-secondary"
              title={t.decrease8px}
            >
              <Minus className="w-3.5 h-3.5 text-white" />
            </button>
            <input
              type="number"
              min={16}
              max={320}
              value={settings.fontSize}
              onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) || 120 })}
              className="w-full text-center px-3 py-1.5 text-sm font-mono bg-black/20 border border-red-500/20 rounded-xl focus:outline-none focus:ring-1 focus:ring-red-500 text-white shadow-inner"
            />
            <button
              onClick={() => adjustFontSize(8)}
              className="p-2 rounded-xl btn-liquid-secondary"
              title={t.increase8px}
            >
              <Plus className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
          <input
            type="range"
            min={24}
            max={260}
            step={2}
            value={settings.fontSize}
            onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
            className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
          />
        </section>

        {/* 5. ALIGNEMENT */}
        <section className="liquid-glass-card p-3.5 rounded-2xl space-y-2">
          <label className="text-[11px] font-bold text-[#e8c8c8] uppercase tracking-wider">
            {t.alignment}
          </label>
          <div className="grid grid-cols-4 gap-1 p-1 bg-black/20 rounded-xl border border-red-500/20">
            {[
              { id: 'left', icon: AlignLeft, label: t.alignLeft },
              { id: 'center', icon: AlignCenter, label: t.alignCenter },
              { id: 'right', icon: AlignRight, label: t.alignRight },
              { id: 'justify', icon: AlignJustify, label: t.alignJustify },
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => onUpdateSettings({ alignment: id as TextAlignment })}
                title={label}
                className={`py-1.5 flex items-center justify-center rounded-lg transition-all ${
                  settings.alignment === id
                    ? 'btn-liquid-primary shadow-sm'
                    : 'text-[#8c6f6f] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </section>

        {/* 6. DÉTAIL TYPO */}
        <section className="liquid-glass-card p-3.5 rounded-2xl space-y-3">
          <label className="text-[11px] font-bold text-[#e8c8c8] uppercase tracking-wider">
            {t.typoDetail}
          </label>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#c9adad]">
              <span>{t.lineHeight}</span>
              <span className="font-mono text-white">{settings.lineHeight.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.8}
              max={2.2}
              step={0.05}
              value={settings.lineHeight}
              onChange={(e) => onUpdateSettings({ lineHeight: Number(e.target.value) })}
              className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#c9adad]">
              <span>{t.letterSpacing}</span>
              <span className="font-mono text-white">{settings.letterSpacing}</span>
            </div>
            <input
              type="range"
              min={-20}
              max={50}
              step={1}
              value={settings.letterSpacing}
              onChange={(e) => onUpdateSettings({ letterSpacing: Number(e.target.value) })}
              className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
            />
          </div>
        </section>

        {/* 7. EFFET VISUEL DU TEXTE */}
        <section className="liquid-glass-card p-3.5 rounded-2xl space-y-3.5 border-red-500/25">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-[#e8c8c8] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-red-400" />
              {t.visualEffect}
            </label>
            <span className="text-[10px] font-mono text-red-300">
              {t.effects[activeEffectId].label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {EFFECT_ICONS.map(({ id, icon: Icon }) => {
              const isSelected = activeEffectId === id;
              const effectMeta = t.effects[id];
              return (
                <button
                  key={id}
                  onClick={() => {
                    onUpdateSettings({ effect: id });
                    setIsCustomAccordionOpen(false);
                  }}
                  title={effectMeta.desc}
                  className={`p-2 rounded-xl text-left transition-all border ${
                    isSelected
                      ? 'btn-liquid-primary shadow-sm border-white/30'
                      : 'btn-liquid-secondary text-[#c9adad] border-red-500/15'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-[11px] font-bold truncate">{effectMeta.label}</span>
                  </div>
                  <p className="text-[9px] text-[#8c6f6f] truncate mt-0.5">{effectMeta.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Bouton unique + menu dépliant intégré pour l'effet personnalisé à 5 paramètres */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                if (activeEffectId !== 'custom') {
                  onUpdateSettings({ effect: 'custom' });
                  setIsCustomAccordionOpen(true);
                } else {
                  setIsCustomAccordionOpen((prev) => !prev);
                }
              }}
              aria-expanded={isCustomAccordionOpen}
              className={`w-full py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition-all ${
                activeEffectId === 'custom'
                  ? 'btn-liquid-primary shadow-sm border-white/30 text-white'
                  : 'btn-liquid-secondary border-red-400/25 text-[#e8c8c8] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <Sliders className="w-3.5 h-3.5 text-red-300 flex-shrink-0" />
                <span className="truncate">{t.effects.custom.label}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
                  isCustomAccordionOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isCustomAccordionOpen && (
              <div className="space-y-3 p-3 rounded-2xl bg-black/25 border border-red-500/30 shadow-inner">
                {/* Aperçu en temps réel des 5 paramètres personnalisés */}
                <CustomEffectLivePreview
                  language={language}
                  selectedFont={selectedFont}
                  settings={settings}
                  audioMetrics={audioMetrics}
                />

                <div className="flex items-center justify-between gap-2 pb-1 border-b border-red-500/15">
                  <span className="text-[10px] text-[#a88d8d] truncate">{tCustom.subtitle}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        effect: 'custom',
                        customEffect: { ...DEFAULT_CUSTOM_EFFECT },
                      })
                    }
                    className="text-[10px] text-red-300 hover:text-white flex items-center gap-1 font-semibold flex-shrink-0"
                    title={tCustom.resetBtn}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{tCustom.resetBtn}</span>
                  </button>
                </div>

                {/* 1. Rebond Vertical */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#c9adad]">
                    <span className="font-semibold text-white">{tCustom.verticalBounce}</span>
                    <span className="font-mono tabular-nums text-red-300 font-bold">
                      {customEffect.verticalBounce}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={customEffect.verticalBounce}
                    onChange={(e) => updateCustomField('verticalBounce', Number(e.target.value))}
                    className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
                  />
                </div>

                {/* 2. Pulsation & Zoom */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#c9adad]">
                    <span className="font-semibold text-white">{tCustom.scalePulse}</span>
                    <span className="font-mono tabular-nums text-red-300 font-bold">
                      {customEffect.scalePulse}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={customEffect.scalePulse}
                    onChange={(e) => updateCustomField('scalePulse', Number(e.target.value))}
                    className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
                  />
                </div>

                {/* 3. Rotation Cinétique */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#c9adad]">
                    <span className="font-semibold text-white">{tCustom.rotationAngle}</span>
                    <span className="font-mono tabular-nums text-red-300 font-bold">
                      {customEffect.rotationAngle}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={45}
                    step={1}
                    value={customEffect.rotationAngle}
                    onChange={(e) => updateCustomField('rotationAngle', Number(e.target.value))}
                    className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
                  />
                </div>

                {/* 4. Dispersion Horizontale */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#c9adad]">
                    <span className="font-semibold text-white">{tCustom.horizontalSpread}</span>
                    <span className="font-mono tabular-nums text-red-300 font-bold">
                      {customEffect.horizontalSpread}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={customEffect.horizontalSpread}
                    onChange={(e) => updateCustomField('horizontalSpread', Number(e.target.value))}
                    className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
                  />
                </div>

                {/* 5. Séparation Chromatique RGB */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-[#c9adad]">
                    <span className="font-semibold text-white">{tCustom.rgbSplit}</span>
                    <span className="font-mono tabular-nums text-red-300 font-bold">
                      {customEffect.rgbSplit}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={customEffect.rgbSplit}
                    onChange={(e) => updateCustomField('rgbSplit', Number(e.target.value))}
                    className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
                  />
                </div>

                {/* Option Lettres en points */}
                <label className="pt-1.5 border-t border-red-500/15 flex items-center justify-between gap-2 cursor-pointer">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                    <CircleDot className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                    <span>{tCustom.useDotsLabel}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={customEffect.useDots}
                    onChange={(e) => updateCustomField('useDots', e.target.checked)}
                    className="w-4 h-4 accent-red-500 rounded cursor-pointer flex-shrink-0"
                  />
                </label>
              </div>
            )}
          </div>

          {isDotMode && (
            <div className="space-y-3 p-3 rounded-2xl bg-black/25 border border-red-500/30 shadow-inner">
              
              {/* Couleur des points */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
                    <CircleDot className="w-3 h-3 text-red-400" />
                    {t.dotsColor}
                  </span>
                  <button
                    onClick={onOpenDotsColorPicker}
                    className="text-[10px] text-red-400 hover:text-red-300 font-semibold flex items-center gap-1"
                  >
                    <span>{t.colorWheel}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={onOpenDotsColorPicker}
                    title={t.dotsColorTooltip}
                    className="w-8 h-8 rounded-lg border border-white/30 shadow-sm flex items-center justify-center flex-shrink-0 hover:scale-105 transition-transform"
                    style={{ backgroundColor: settings.dotsColor || '#FF3366' }}
                  >
                    <CircleDot className="w-3 h-3 text-white drop-shadow-sm opacity-80" />
                  </button>

                  <div className="flex-1 flex items-center gap-1.5 bg-black/30 px-2.5 py-1 rounded-lg border border-red-500/20 shadow-inner">
                    <span className="text-red-400 font-mono font-bold text-xs">#</span>
                    <input
                      type="text"
                      value={(settings.dotsColor || '#FF3366').replace('#', '')}
                      onChange={(e) => {
                        const val = '#' + e.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
                        onUpdateSettings({ dotsColor: val });
                      }}
                      maxLength={6}
                      placeholder="FF3366"
                      className="w-full text-xs font-mono font-bold uppercase bg-transparent text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1 pt-0.5">
                  {QUICK_DOTS_COLORS.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => onUpdateSettings({ dotsColor: hex })}
                      title={hex}
                      className={`w-5 h-5 rounded-md border transition-all ${
                        (settings.dotsColor || '#FF3366').toUpperCase() === hex.toUpperCase()
                          ? 'border-white scale-110 shadow-[0_0_8px_rgba(255,255,255,0.8)]'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Slider Taille de la trame de points */}
              <div className="space-y-1.5 pt-1 border-t border-red-500/15">
                <div className="flex justify-between text-xs text-[#c9adad]">
                  <span className="font-semibold text-white">{t.dotGridSize}</span>
                  <span className="font-mono text-red-300 font-bold">{settings.dotSize ?? 8} px</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={20}
                  step={1}
                  value={settings.dotSize ?? 8}
                  onChange={(e) => onUpdateSettings({ dotSize: Number(e.target.value) })}
                  className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[9px] text-[#8c6f6f]">
                  <span>{t.dotFine}</span>
                  <span>{t.dotMedium}</span>
                  <span>{t.dotLarge}</span>
                </div>
              </div>

            </div>
          )}

          {/* Slider Intensité de l'effet */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#c9adad]">
              <span>{t.effectIntensity}</span>
              <span className="font-mono text-white">{settings.effectIntensity ?? 70}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.effectIntensity ?? 70}
              onChange={(e) => onUpdateSettings({ effectIntensity: Number(e.target.value) })}
              className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
            />
          </div>

          {/* Slider Halo Néon (Glow) */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#c9adad]">
              <span>{t.luminousGlow}</span>
              <span className="font-mono text-white">{settings.glowIntensity ?? 40}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.glowIntensity ?? 40}
              onChange={(e) => onUpdateSettings({ glowIntensity: Number(e.target.value) })}
              className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
            />
          </div>
        </section>

        {/* 8. ONDE DE MOUVEMENT */}
        <section className="liquid-glass-card p-3.5 rounded-2xl space-y-3 border-red-500/30">
          <div className="flex items-center gap-1.5">
            <Waves className="w-3.5 h-3.5 text-red-400" />
            <label className="text-[11px] font-bold text-red-300 uppercase tracking-wider">
              {t.motionWave}
            </label>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#c9adad]">
              <span>{t.spatialFrequency}</span>
              <span className="font-mono text-white">{settings.frequency.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={4.0}
              step={0.1}
              value={settings.frequency}
              onChange={(e) => onUpdateSettings({ frequency: Number(e.target.value) })}
              className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
            />
          </div>

          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-xs text-[#c9adad]">
              <span>{t.speed}</span>
              <span className="font-mono text-white">{settings.speed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={0}
              max={3.0}
              step={0.1}
              value={settings.speed}
              onChange={(e) => onUpdateSettings({ speed: Number(e.target.value) })}
              className="w-full cursor-pointer h-1.5 rounded-lg appearance-none"
            />
          </div>
        </section>

      </div>
    </div>
  );
};
