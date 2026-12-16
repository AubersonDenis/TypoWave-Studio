/**
 * Dictionnaire bilingue (Français / Anglais) pour TypoWave Studio
 */

import { Language, TextKineticEffect } from '../types';

export interface Translations {
  header: {
    typoAndEffects: string;
    typoToggleTitle: string;
    svgTooltip: string;
    pngTooltip: string;
    videoTooltip: string;
    videoLabel: string;
    jsonTooltip: string;
    exportButton: string;
    axesAndAudio: string;
    axesToggleTitle: string;
    menuLabel: string;
    menuTooltip: string;
    launchDemoBeat: string;
    soundAnalysis: string;
    switchToMic: string;
    switchToFile: string;
    saveProject: string;
    loadProject: string;
    languageLabel: string;
    guideAndMapping: string;
  };
  left: {
    drawerTitle: string;
    closeTitle: string;
    textToCompose: string;
    charsSuffix: string;
    textPlaceholder: string;
    variableFont: string;
    importFontShort: string;
    importFontTooltip: string;
    axisSingular: string;
    axisPlural: string;
    specimen: string;
    specimenTooltip: string;
    author: string;
    license: string;
    textColor: string;
    colorWheel: string;
    textColorTooltip: string;
    fontSize: string;
    decrease8px: string;
    increase8px: string;
    alignment: string;
    alignLeft: string;
    alignCenter: string;
    alignRight: string;
    alignJustify: string;
    typoDetail: string;
    lineHeight: string;
    letterSpacing: string;
    effect3DTitle: string;
    depth3D: string;
    thickness3D: string;
    visualEffect: string;
    configureCustomEffect: string;
    effects: Record<TextKineticEffect, { label: string; desc: string }>;
    dotsColor: string;
    dotsColorTooltip: string;
    dotGridSize: string;
    dotFine: string;
    dotMedium: string;
    dotLarge: string;
    effectIntensity: string;
    luminousGlow: string;
    motionWave: string;
    spatialFrequency: string;
    speed: string;
  };
  right: {
    drawerTitle: string;
    closeTitle: string;
    variableAxes: string;
    liveReactive: string;
    soundEnvironment: string;
    infoLabel: string;
    activeSource: string;
    music: string;
    microphone: string;
    savedMusicHeading: string;
    deleteTrackTooltip: string;
    volumeLabel: string;
    equalizerTitle: string;
    simpleMode: string;
    threeBandMode: string;
    spectralBalance: string;
    moreTreble: string;
    neutral: string;
    moreBass: string;
    bassFreq: string;
    midFreq: string;
    trebleFreq: string;
    realtimeWave: string;
    oscilloscopeBadge: string;
    exportBtn: string;
    saveProjectBtn: string;
    loadBtn: string;
    badges: {
      bass: string;
      mid: string;
      treble: string;
      midRms: string;
      mix: string;
    };
  };
  preview: {
    effectPrefix: string;
    dotsEffectLabel: string;
    gridTooltip: string;
    fullscreenEnter: string;
    fullscreenExit: string;
  };
  player: {
    micActive: string;
    realtimeAnalysis: string;
    returnToPlayerShort: string;
    returnToPlayerFull: string;
    demoSynthName: string;
    playTitle: string;
    pauseTitle: string;
    importMusic: string;
    importMusicTooltip: string;
    savedTracksBtn: string;
    savedTracksTitle: string;
    savedTracksEmpty: string;
    savedTracksHint: string;
    deleteTrack: string;
    activeBadge: string;
    loadDemoTooltip: string;
  };
  fontPicker: {
    dialogLabel: string;
    title: string;
    subtitle: string;
    importFont: string;
    importFontTooltip: string;
    closeTitle: string;
    searchPlaceholder: string;
    clearSearch: string;
    categories: {
      all: string;
      sans: string;
      serif: string;
      display: string;
      mono: string;
      script: string;
    };
    noMatch: string;
    resetFilters: string;
  };
  colorPicker: {
    textModalTitle: string;
    textModalSubtitle: string;
    dotsModalTitle: string;
    dotsModalSubtitle: string;
    defaultTitle: string;
    defaultSubtitle: string;
    brightness: string;
    hexCode: string;
    recommendedSwatches: string;
    applyColor: string;
  };
  exportModal: {
    title: string;
    subtitle: string;
    tabStill: string;
    tabVideo: string;
    tabJson: string;
    stillIntro: string;
    svgTitle: string;
    svgDesc: string;
    svgBtn: string;
    svgSuccess: string;
    pngTitle: string;
    pngDesc: string;
    png2x: string;
    png4x: string;
    pngError: string;
    pngSuccess: (scale: number) => string;
    videoIntro: string;
    videoUnsupportedTitle: string;
    videoUnsupportedDesc: string;
    videoUnsupportedError: string;
    videoDuration: string;
    seconds: string;
    videoFormatLabel: string;
    formatMp4: string;
    formatWebm: string;
    videoBgLabel: string;
    bgStudio: string;
    bgTransparent: string;
    bgChromaGreen: string;
    bgBlack: string;
    bgStudioDesc: string;
    bgBlackDesc: string;
    bgChromaGreenDesc: string;
    bgTransparentDesc: string;
    transparentStillLabel: string;
    alphaNote: string;
    mp4TransparentNote: string;
    mp4FallbackNote: string;
    firefoxMp4Note: string;
    includeAudio: string;
    recordingProgress: string;
    recordingInProgress: string;
    startRecording: (sec: number) => string;
    videoSuccess: (ext: string) => string;
    videoError: string;
    jsonIntro: string;
    jsonBtn: string;
    jsonSuccess: string;
    oflTitle: string;
    oflBody: (fontName: string, author: string, license: string) => string;
  };
  about: {
    title: string;
    subtitle: string;
    s1Title: string;
    s1BodyBefore: string;
    s1BodyStrong: string;
    s1BodyMid: string;
    s1BodyEm: string;
    s1BodyAfter: string;
    s2Title: string;
    s2Source: string;
    s2Gain: string;
    s2Eq: string;
    s2BodyBefore: string;
    s2Bass: string;
    s2Mid: string;
    s2Treble: string;
    s2Rms: string;
    s2BodyAfter: string;
    s3Title: string;
    s3BassTitle: string;
    s3BassBody: string;
    s3MidTitle: string;
    s3MidBody: string;
    s3TrebleTitle: string;
    s3TrebleBody: string;
    s3RmsTitle: string;
    s3RmsBody: string;
    s3RedistStrong: string;
    s3RedistBody: string;
    s4Title: string;
    s4Body: string;
    confirmBtn: string;
  };
  customEffectModal: {
    title: string;
    subtitle: string;
    verticalBounce: string;
    verticalBounceDesc: string;
    scalePulse: string;
    scalePulseDesc: string;
    rotationAngle: string;
    rotationAngleDesc: string;
    horizontalSpread: string;
    horizontalSpreadDesc: string;
    rgbSplit: string;
    rgbSplitDesc: string;
    useDotsLabel: string;
    useDotsDesc: string;
    livePreviewLabel: string;
    liveAudioBadge: string;
    demoPulseBadge: string;
    resetBtn: string;
    applyBtn: string;
  };
  toasts: {
    fontImported: (name: string) => string;
    fontImportError: string;
    projectSaved: string;
    projectLoaded: string;
    projectLoadError: string;
    svgExported: string;
    pngExported: string;
    pngExportError: string;
    musicSaved: (name: string) => string;
    musicDeleted: (name: string) => string;
    musicLoadError: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    header: {
      typoAndEffects: 'Typo & Effets',
      typoToggleTitle: 'Ouvrir / fermer le menu Typographie & Effets',
      svgTooltip: 'Télécharger immédiatement en SVG vectoriel',
      pngTooltip: 'Télécharger immédiatement en PNG 2x',
      videoTooltip: 'Exporter une animation vidéo 60 fps',
      videoLabel: 'Vidéo',
      jsonTooltip: 'Exporter les paramètres JSON',
      exportButton: 'Exporter',
      axesAndAudio: 'Axes & Audio',
      axesToggleTitle: 'Ouvrir / fermer le menu Axes Variables & Audio',
      menuLabel: 'Menu',
      menuTooltip: 'Menu Studio (Audio, Projet, Langue, Aide)',
      launchDemoBeat: 'Lancer le Beat Démo',
      soundAnalysis: 'Analyse sonore',
      switchToMic: 'Passer au Microphone',
      switchToFile: 'Passer au Fichier Audio',
      saveProject: 'Sauvegarder le projet (.json)',
      loadProject: 'Charger un projet (.json)',
      languageLabel: 'Langue',
      guideAndMapping: 'Guide & Mapping Audio',
    },
    left: {
      drawerTitle: 'Typographie & Effets',
      closeTitle: 'Fermer le menu typographie',
      textToCompose: 'Texte à composer',
      charsSuffix: 'car.',
      textPlaceholder: 'Saisissez votre texte...',
      variableFont: 'Police Variable',
      importFontShort: 'Import .ttf/.woff2',
      importFontTooltip: 'Importer un fichier de police variable (.ttf ou .woff2)',
      axisSingular: 'axe',
      axisPlural: 'axes',
      specimen: 'Spécimen',
      specimenTooltip: 'Consulter le spécimen',
      author: 'Auteur :',
      license: 'Licence :',
      textColor: 'Couleur du Texte',
      colorWheel: 'Roue Chromatique',
      textColorTooltip: 'Ouvrir la roue chromatique du texte',
      fontSize: 'Taille de police (px)',
      decrease8px: 'Réduire de 8px',
      increase8px: 'Augmenter de 8px',
      alignment: 'Alignement',
      alignLeft: 'Gauche',
      alignCenter: 'Centre',
      alignRight: 'Droite',
      alignJustify: 'Justifié',
      typoDetail: 'Détail Typo',
      lineHeight: 'Hauteur de ligne (Line height)',
      letterSpacing: 'Interlettrage (Letter spacing)',
      effect3DTitle: 'Profondeur & Épaisseur 3D',
      depth3D: 'Profondeur 3D',
      thickness3D: 'Épaisseur du trait 3D',
      visualEffect: 'Effet Visuel du Texte',
      configureCustomEffect: 'Paramètres perso',
      effects: {
        dots: { label: 'Lettres en Points', desc: 'Composé exclusivement de points réactifs' },
        wave: { label: 'Ondulation', desc: 'Onde sinusoïdale spatio-temporelle fluide' },
        glitch: { label: 'Glitch RGB', desc: 'Aberration chromatique sur aigus' },
        pulse: { label: 'Pulsation', desc: 'Impact et punch sur les kicks' },
        hybrid: { label: 'Hybride', desc: 'Points + Ondulation + Lueur' },
        custom: { label: 'Custom Effet', desc: 'Créer et ajuster vos 5 paramètres' },
      },
      dotsColor: 'Couleur des Points',
      dotsColorTooltip: 'Ouvrir la roue chromatique des points',
      dotGridSize: 'Taille de la trame de points',
      dotFine: 'Très fin (3px)',
      dotMedium: 'Moyen (8px)',
      dotLarge: 'Gros points (20px)',
      effectIntensity: "Intensité de l'effet",
      luminousGlow: 'Halo Lumineux (Glow)',
      motionWave: 'Onde de Mouvement',
      spatialFrequency: 'Fréquence spatiale',
      speed: 'Vitesse (Speed)',
    },
    right: {
      drawerTitle: 'Axes & Environnement Audio',
      closeTitle: 'Fermer le menu audio et axes',
      variableAxes: 'Variable Axes',
      liveReactive: 'Réactif en direct',
      soundEnvironment: 'Environnement Sonore',
      infoLabel: 'Information :',
      activeSource: 'Source active',
      music: 'Musique',
      microphone: 'Microphone',
      savedMusicHeading: 'Musiques sauvegardées',
      deleteTrackTooltip: 'Supprimer cette musique sauvegardée',
      volumeLabel: "Volume (Gain d'entrée)",
      equalizerTitle: 'Égaliseur (EQ)',
      simpleMode: 'Simple',
      threeBandMode: '3 bandes',
      spectralBalance: 'Balance Spectrale',
      moreTreble: "Plus d'aigus",
      neutral: 'Neutre',
      moreBass: 'Plus de graves',
      bassFreq: 'Graves (250Hz)',
      midFreq: 'Médiums (1kHz)',
      trebleFreq: 'Aigus (4kHz)',
      realtimeWave: 'Onde Sonore (Temps Réel)',
      oscilloscopeBadge: 'OSCILLOSCOPE RUBIS',
      exportBtn: 'Exporter (SVG, PNG, Vidéo)',
      saveProjectBtn: 'Save Projet',
      loadBtn: 'Charger',
      badges: {
        bass: 'Graves (Bass)',
        mid: 'Médiums',
        treble: 'Aigus (Treble)',
        midRms: 'Médiums + RMS',
        mix: 'Mix Énergie',
      },
    },
    preview: {
      effectPrefix: 'EFFET',
      dotsEffectLabel: 'LETTRES EN POINTS',
      gridTooltip: 'Afficher/masquer les repères typographiques',
      fullscreenEnter: 'Plein écran',
      fullscreenExit: 'Quitter le plein écran',
    },
    player: {
      micActive: 'Micro Actif',
      realtimeAnalysis: 'Analyse sonore en temps réel',
      returnToPlayerShort: 'Lecteur',
      returnToPlayerFull: 'Revenir au lecteur audio',
      demoSynthName: 'Beat Démo Synthétisé',
      playTitle: 'Lecture',
      pauseTitle: 'Pause',
      importMusic: 'Importer Musique',
      importMusicTooltip: 'Importer et sauvegarder un fichier audio local (MP3, WAV, AAC, M4A)',
      savedTracksBtn: 'Mes musiques',
      savedTracksTitle: 'Musiques sauvegardées',
      savedTracksEmpty: 'Aucune musique importée sauvegardée',
      savedTracksHint: 'Les fichiers importés sont conservés localement dans votre navigateur.',
      deleteTrack: 'Supprimer',
      activeBadge: 'Active',
      loadDemoTooltip: 'Charger le Beat Démo de test',
    },
    fontPicker: {
      dialogLabel: 'Sélectionner une police variable',
      title: 'Choisir une Police Variable',
      subtitle: 'polices libres · Aperçu direct dans chaque typographie',
      importFont: 'Importer .ttf/.woff2',
      importFontTooltip: 'Importer un fichier de police variable (.ttf, .woff2, .otf)',
      closeTitle: 'Fermer (Échap)',
      searchPlaceholder: 'Rechercher par nom, auteur ou axe (ex: wght, wdth, slnt)...',
      clearSearch: 'Effacer la recherche',
      categories: {
        all: 'Toutes',
        sans: 'Sans',
        serif: 'Serif',
        display: 'Display',
        mono: 'Mono',
        script: 'Script',
      },
      noMatch: 'Aucune police ne correspond à',
      resetFilters: 'Réinitialiser les filtres',
    },
    colorPicker: {
      textModalTitle: 'Roue Chromatique • Couleur du Texte',
      textModalSubtitle: 'Sélectionnez la teinte du texte ou entrez un code hexadécimal',
      dotsModalTitle: 'Roue Chromatique • Couleur des Points',
      dotsModalSubtitle: 'Sélectionnez la teinte des points composant chaque lettre',
      defaultTitle: 'Roue Chromatique Typo',
      defaultSubtitle: 'Sélection de couleur précise & code hexadécimal',
      brightness: 'Luminosité',
      hexCode: 'Code Hexadécimal',
      recommendedSwatches: 'Nuances Recommandées',
      applyColor: 'Appliquer cette couleur',
    },
    exportModal: {
      title: "Centre d'Exportation",
      subtitle: 'Formats vectoriels, matriciels & vidéo 60 fps',
      tabStill: 'SVG / PNG',
      tabVideo: 'Animation Vidéo',
      tabJson: 'JSON',
      stillIntro: "Capture les réglages d'axes actuels et l'ondulation pour l'insérer dans vos maquettes Figma ou Illustrator.",
      svgTitle: 'Export SVG Vectoriel Pur',
      svgDesc: 'Compatible Figma. Conserve les balises <text> avec font-variation-settings par glyphe.',
      svgBtn: 'Télécharger le SVG vectoriel',
      svgSuccess: 'Fichier SVG vectoriel exporté avec succès !',
      pngTitle: 'Export Image PNG Haute Définition',
      pngDesc: 'Rendu matriciel net pour présentations et réseaux sociaux.',
      png2x: 'PNG 2x (Standard)',
      png4x: 'PNG 4x (Ultra HD)',
      pngError: 'Erreur lors de la génération PNG.',
      pngSuccess: (scale: number) => `Image PNG (${scale}x Retina) téléchargée !`,
      videoIntro: "Enregistre l'animation cinétique à 60 images par seconde avec le flux sonore actif.",
      videoUnsupportedTitle: 'Capture vidéo limitée sur ce navigateur mobile',
      videoUnsupportedDesc: "Votre navigateur (ex. iOS Safari) ne supporte pas encore l'enregistrement Canvas via MediaRecorder. Utilisez l'export SVG / PNG ou lancez la capture depuis un navigateur ordinateur.",
      videoUnsupportedError: "La capture vidéo n'est pas disponible sur ce navigateur mobile. Privilégiez SVG ou PNG.",
      videoDuration: "Durée de l'animation",
      seconds: 'secondes',
      videoFormatLabel: 'Format de fichier',
      formatMp4: 'MP4 (Montage)',
      formatWebm: 'WebM (Alpha)',
      videoBgLabel: 'Arrière-plan',
      bgStudio: 'Studio',
      bgTransparent: 'Sans fond',
      bgChromaGreen: 'Fond vert',
      bgBlack: 'Noir pur',
      bgStudioDesc: "Fond obsidian-grenat #0F0404 avec halo radial identique à l'aperçu et attribution de la police.",
      bgBlackDesc: 'Fond noir uni (#000000) sans filigrane : pratique pour les modes de fusion « Écran / Additif » dans votre logiciel de montage.',
      bgChromaGreenDesc: 'Fond vert vif (#00FF00) sans filigrane : idéal pour incruster votre animation en MP4 avec un effet Chroma Key.',
      bgTransparentDesc: 'Aucun fond ni filigrane : le texte animé est isolé. WebM conserve la vraie transparence (canal alpha).',
      transparentStillLabel: 'Supprimer le fond (texte seul, transparent)',
      alphaNote: 'Le format WebM conserve une vraie transparence (canal alpha) pour Premiere, DaVinci, CapCut ou After Effects. Pour un fichier MP4 sans fond, utilisez « Fond vert ».',
      mp4TransparentNote: 'Export .MP4 sans fond ni filigrane activé. Remarque technique : le codec MP4 (H.264) ne gère pas la transparence native dans le navigateur (fond affiché noir dans certains logiciels — utilisez le mode de fusion « Écran / Superposition » ou choisissez WebM pour un canal alpha natif).',
      mp4FallbackNote: "Votre navigateur ne permet pas l'encodage MP4 natif : la vidéo sera exportée en WebM.",
      firefoxMp4Note: "Firefox ne supporte pas l'encodage vidéo MP4 natif dans le navigateur : l'export génère une vraie vidéo .WEBM (pas une image WebP), lisible dans VLC, CapCut, Premiere ou DaVinci.",
      includeAudio: 'Inclure la piste audio dans la vidéo',
      recordingProgress: 'Capture 60 fps en cours...',
      recordingInProgress: 'Capture vidéo en cours...',
      startRecording: (sec: number) => `Lancer l'enregistrement vidéo (${sec}s)`,
      videoSuccess: (ext: string) => `Animation vidéo (${ext.toUpperCase()}) enregistrée avec succès !`,
      videoError: "Erreur lors de l'enregistrement de la vidéo.",
      jsonIntro: 'Exporte la configuration typographique complète au format JSON.',
      jsonBtn: 'Télécharger le preset JSON',
      jsonSuccess: 'Configuration JSON exportée !',
      oflTitle: 'Attribution Légale (SIL Open Font License)',
      oflBody: (fontName: string, author: string, license: string) =>
        `La police ${fontName} a été conçue par ${author} sous licence libre ${license}. Vous pouvez l'utiliser librement pour vos créations personnelles ou commerciales en conservant les crédits.`,
    },
    about: {
      title: 'Guide du Designer',
      subtitle: 'Typographie Variable & Réactivité Sonore',
      s1Title: "1. Qu'est-ce qu'une police variable ?",
      s1BodyBefore: 'Une ',
      s1BodyStrong: 'police variable (OpenType Font Variations)',
      s1BodyMid: ' regroupe toutes les graisses, chasses et inclinaisons dans un seul fichier grâce à des ',
      s1BodyEm: "axes d'interpolation continue",
      s1BodyAfter: ', pilotés en direct via ',
      s2Title: "2. La chaîne d'analyse sonore (Web Audio API)",
      s2Source: 'Source (Mic / MP3)',
      s2Gain: 'Gain (Volume)',
      s2Eq: 'Égaliseur 3 Bandes',
      s2BodyBefore: "L'analyse FFT extrait en continu l'énergie des ",
      s2Bass: 'Basses (20–250 Hz)',
      s2Mid: 'Médiums (250–4000 Hz)',
      s2Treble: 'Aigus (4–16 kHz)',
      s2Rms: 'Volume global (RMS)',
      s2BodyAfter: '. Un filtre de lissage adaptatif (attaque rapide, relâchement doux) assure une cadence fluide à 60 fps sans saccade.',
      s3Title: '3. Comment le son transforme la lettre (Mapping)',
      s3BassTitle: '🔈 Basses fréquences',
      s3BassBody: 'Modulent la Graisse (wght). Les kicks et basses percutantes font gonfler les caractères.',
      s3MidTitle: '🔉 Médiums',
      s3MidBody: 'Modulent la Chasse (wdth) et la Taille optique (opsz). Les voix et synthétiseurs étirent le mot.',
      s3TrebleTitle: '🔊 Aigus',
      s3TrebleBody: "Modulent l'Inclinaison (slnt/ital) et l'Interlettrage. Les cymbales et hi-hats créent de la vitesse.",
      s3RmsTitle: '⚡ Volume RMS',
      s3RmsBody: "Contrôle l'Amplitude générale et imprime un punch d'impact sur chaque temps fort.",
      s3RedistStrong: 'Redistribution intelligente :',
      s3RedistBody: "Si la police sélectionnée ne possède qu'un seul axe (comme Syne ou Oswald), l'intégralité de l'énergie sonore est automatiquement redistribuée sur cet axe pour garantir une réactivité maximale.",
      s4Title: '4. Ondulation cinétique (Fréquence & Vitesse)',
      s4Body: "Chaque lettre a sa propre phase sinusoïdale calculée selon son index dans la phrase. La Fréquence détermine le nombre d'ondulations le long du texte, tandis que la Vitesse fait glisser l'onde dans le temps.",
      confirmBtn: "Compris, retour à l'atelier",
    },
    customEffectModal: {
      title: "Créateur d'Effet Cinétique",
      subtitle: 'Combinez 5 paramètres en direct sur la musique',
      verticalBounce: '1. Rebond Vertical (Amplitude Y)',
      verticalBounceDesc: 'Fait sauter et onduler les lettres au rythme des basses',
      scalePulse: '2. Pulsation & Zoom (Échelle)',
      scalePulseDesc: 'Dilatation dynamique sur chaque kick et volume RMS',
      rotationAngle: '3. Rotation & Balancement',
      rotationAngleDesc: "Incline chaque caractère selon l'onde et les médiums",
      horizontalSpread: '4. Dispersion Horizontale (X)',
      horizontalSpreadDesc: 'Écarte et décale les lettres sur les aigus',
      rgbSplit: '5. Séparation Chromatique (Glitch RGB)',
      rgbSplitDesc: 'Décalage néon cyan/magenta synchronisé aux temps forts',
      useDotsLabel: 'Rendu en Lettres de Points',
      useDotsDesc: 'Remplacer le texte plein par une trame de points réactive',
      livePreviewLabel: 'Aperçu temps réel',
      liveAudioBadge: 'Audio en direct',
      demoPulseBadge: 'Pulse démo',
      resetBtn: 'Réinitialiser',
      applyBtn: 'Appliquer & Fermer',
    },
    toasts: {
      fontImported: (name: string) => `Police "${name}" importée.`,
      fontImportError: "Erreur lors de l'import du fichier de police (TTF ou WOFF2 requis).",
      projectSaved: 'Projet sauvegardé en JSON.',
      projectLoaded: 'Projet chargé avec succès !',
      projectLoadError: 'Impossible de charger ce projet.',
      svgExported: 'SVG vectoriel exporté !',
      pngExported: 'Image PNG 2x téléchargée !',
      pngExportError: 'Erreur lors de la génération PNG.',
      musicSaved: (name: string) => `Musique "${name}" sauvegardée.`,
      musicDeleted: (name: string) => `Musique "${name}" supprimée.`,
      musicLoadError: 'Impossible de charger cette piste audio.',
    },
  },
  en: {
    header: {
      typoAndEffects: 'Type & Effects',
      typoToggleTitle: 'Open / close Typography & Effects drawer',
      svgTooltip: 'Download vector SVG immediately',
      pngTooltip: 'Download 2x PNG immediately',
      videoTooltip: 'Export 60 fps video animation',
      videoLabel: 'Video',
      jsonTooltip: 'Export JSON parameters',
      exportButton: 'Export',
      axesAndAudio: 'Axes & Audio',
      axesToggleTitle: 'Open / close Variable Axes & Audio drawer',
      menuLabel: 'Menu',
      menuTooltip: 'Studio Menu (Audio, Project, Language, Help)',
      launchDemoBeat: 'Play Demo Beat',
      soundAnalysis: 'Sound Analysis',
      switchToMic: 'Switch to Microphone',
      switchToFile: 'Switch to Audio File',
      saveProject: 'Save Project (.json)',
      loadProject: 'Load Project (.json)',
      languageLabel: 'Language',
      guideAndMapping: 'Guide & Audio Mapping',
    },
    left: {
      drawerTitle: 'Typography & Effects',
      closeTitle: 'Close typography drawer',
      textToCompose: 'Text to Compose',
      charsSuffix: 'chars',
      textPlaceholder: 'Type your text...',
      variableFont: 'Variable Font',
      importFontShort: 'Import .ttf/.woff2',
      importFontTooltip: 'Import a variable font file (.ttf or .woff2)',
      axisSingular: 'axis',
      axisPlural: 'axes',
      specimen: 'Specimen',
      specimenTooltip: 'View font specimen',
      author: 'Author:',
      license: 'License:',
      textColor: 'Text Color',
      colorWheel: 'Color Wheel',
      textColorTooltip: 'Open text color wheel',
      fontSize: 'Font Size (px)',
      decrease8px: 'Decrease by 8px',
      increase8px: 'Increase by 8px',
      alignment: 'Alignment',
      alignLeft: 'Left',
      alignCenter: 'Center',
      alignRight: 'Right',
      alignJustify: 'Justify',
      typoDetail: 'Type Details',
      lineHeight: 'Line height',
      letterSpacing: 'Letter spacing',
      effect3DTitle: '3D Depth & Thickness',
      depth3D: '3D Depth',
      thickness3D: '3D Stroke Thickness',
      visualEffect: 'Visual Text Effect',
      configureCustomEffect: 'Custom Settings',
      effects: {
        dots: { label: 'Dot Matrix Letters', desc: 'Composed exclusively of reactive dots' },
        wave: { label: 'Wave', desc: 'Smooth spatio-temporal sine wave' },
        glitch: { label: 'RGB Glitch', desc: 'Chromatic aberration on highs' },
        pulse: { label: 'Pulse', desc: 'Punchy impact on kicks' },
        hybrid: { label: 'Hybrid', desc: 'Dots + Wave + Glow' },
        custom: { label: 'Custom Effet', desc: 'Build & tweak your 5 parameters' },
      },
      dotsColor: 'Dots Color',
      dotsColorTooltip: 'Open dots color wheel',
      dotGridSize: 'Dot Matrix Grid Size',
      dotFine: 'Very fine (3px)',
      dotMedium: 'Medium (8px)',
      dotLarge: 'Large dots (20px)',
      effectIntensity: 'Effect Intensity',
      luminousGlow: 'Luminous Glow',
      motionWave: 'Motion Wave',
      spatialFrequency: 'Spatial Frequency',
      speed: 'Speed',
    },
    right: {
      drawerTitle: 'Axes & Audio Environment',
      closeTitle: 'Close audio & axes drawer',
      variableAxes: 'Variable Axes',
      liveReactive: 'Live reactive',
      soundEnvironment: 'Sound Environment',
      infoLabel: 'Notice:',
      activeSource: 'Active Source',
      music: 'Music',
      microphone: 'Microphone',
      savedMusicHeading: 'Saved Tracks',
      deleteTrackTooltip: 'Delete this saved track',
      volumeLabel: 'Volume (Input Gain)',
      equalizerTitle: 'Equalizer (EQ)',
      simpleMode: 'Simple',
      threeBandMode: '3-Band',
      spectralBalance: 'Spectral Balance',
      moreTreble: 'More treble',
      neutral: 'Neutral',
      moreBass: 'More bass',
      bassFreq: 'Bass (250Hz)',
      midFreq: 'Mids (1kHz)',
      trebleFreq: 'Treble (4kHz)',
      realtimeWave: 'Sound Wave (Real-Time)',
      oscilloscopeBadge: 'RUBY OSCILLOSCOPE',
      exportBtn: 'Export (SVG, PNG, Video)',
      saveProjectBtn: 'Save Project',
      loadBtn: 'Load',
      badges: {
        bass: 'Bass',
        mid: 'Mids',
        treble: 'Treble',
        midRms: 'Mids + RMS',
        mix: 'Energy Mix',
      },
    },
    preview: {
      effectPrefix: 'EFFECT',
      dotsEffectLabel: 'DOT MATRIX LETTERS',
      gridTooltip: 'Show/hide typographic guides',
      fullscreenEnter: 'Fullscreen',
      fullscreenExit: 'Exit Fullscreen',
    },
    player: {
      micActive: 'Mic Active',
      realtimeAnalysis: 'Real-time audio analysis',
      returnToPlayerShort: 'Player',
      returnToPlayerFull: 'Return to Audio Player',
      demoSynthName: 'Synthesized Demo Beat',
      playTitle: 'Play',
      pauseTitle: 'Pause',
      importMusic: 'Import Music',
      importMusicTooltip: 'Import and save a local audio file (MP3, WAV, AAC, M4A)',
      savedTracksBtn: 'My Music',
      savedTracksTitle: 'Saved Music Library',
      savedTracksEmpty: 'No saved imported music yet',
      savedTracksHint: 'Imported tracks are saved locally in your browser.',
      deleteTrack: 'Delete',
      activeBadge: 'Active',
      loadDemoTooltip: 'Load Test Demo Beat',
    },
    fontPicker: {
      dialogLabel: 'Select a variable font',
      title: 'Choose a Variable Font',
      subtitle: 'free fonts · Live preview in each typeface',
      importFont: 'Import .ttf/.woff2',
      importFontTooltip: 'Import a variable font file (.ttf, .woff2, .otf)',
      closeTitle: 'Close (Esc)',
      searchPlaceholder: 'Search by name, author or axis (e.g. wght, wdth, slnt)...',
      clearSearch: 'Clear search',
      categories: {
        all: 'All',
        sans: 'Sans',
        serif: 'Serif',
        display: 'Display',
        mono: 'Mono',
        script: 'Script',
      },
      noMatch: 'No font matches',
      resetFilters: 'Reset filters',
    },
    colorPicker: {
      textModalTitle: 'Color Wheel • Text Color',
      textModalSubtitle: 'Pick the text hue or enter a hexadecimal code',
      dotsModalTitle: 'Color Wheel • Dots Color',
      dotsModalSubtitle: 'Pick the hue of the dots composing each letter',
      defaultTitle: 'Type Color Wheel',
      defaultSubtitle: 'Precise color picker & hexadecimal code',
      brightness: 'Brightness',
      hexCode: 'Hex Code',
      recommendedSwatches: 'Recommended Swatches',
      applyColor: 'Apply this color',
    },
    exportModal: {
      title: 'Export Center',
      subtitle: 'Vector, raster & 60 fps video formats',
      tabStill: 'SVG / PNG',
      tabVideo: 'Video Animation',
      tabJson: 'JSON',
      stillIntro: 'Captures current variable axis settings and wave deformation for Figma or Illustrator.',
      svgTitle: 'Pure Vector SVG Export',
      svgDesc: 'Figma compatible. Preserves <text> tags with per-glyph font-variation-settings.',
      svgBtn: 'Download Vector SVG',
      svgSuccess: 'Vector SVG exported successfully!',
      pngTitle: 'High-Resolution PNG Export',
      pngDesc: 'Crisp raster render for presentations and social media.',
      png2x: 'PNG 2x (Standard)',
      png4x: 'PNG 4x (Ultra HD)',
      pngError: 'Error while generating PNG.',
      pngSuccess: (scale: number) => `PNG image (${scale}x Retina) downloaded!`,
      videoIntro: 'Records the kinetic animation at 60 frames per second with the active audio stream.',
      videoUnsupportedTitle: 'Video capture limited on this mobile browser',
      videoUnsupportedDesc: 'Your browser (e.g. iOS Safari) does not yet support Canvas MediaRecorder recording. Use SVG / PNG export or record from a desktop browser.',
      videoUnsupportedError: 'Video capture is unavailable on this mobile browser. Use SVG or PNG instead.',
      videoDuration: 'Animation duration',
      seconds: 'seconds',
      videoFormatLabel: 'File format',
      formatMp4: 'MP4 (Editing)',
      formatWebm: 'WebM (Alpha)',
      videoBgLabel: 'Background',
      bgStudio: 'Studio',
      bgTransparent: 'Transparent',
      bgChromaGreen: 'Green Screen',
      bgBlack: 'Pure Black',
      bgStudioDesc: 'Obsidian-garnet #0F0404 background with radial studio glow matching the preview and font attribution.',
      bgBlackDesc: 'Solid pure black (#000000) without watermark: ideal for Screen / Add blending modes in video editors.',
      bgChromaGreenDesc: 'Solid bright green (#00FF00) without watermark: ideal for MP4 Chroma Key compositing.',
      bgTransparentDesc: 'No background or watermark: isolated animated text. WebM keeps true alpha transparency.',
      transparentStillLabel: 'Remove background (text only, transparent)',
      alphaNote: 'WebM preserves true alpha transparency for Premiere, DaVinci, CapCut, or After Effects. For an MP4 workflow without background, choose "Green Screen".',
      mp4TransparentNote: 'Background-free, watermark-free .MP4 export enabled. Technical note: standard browser MP4 (H.264) does not store an alpha channel (some editors display transparent areas as black — use Screen/Add blending mode, or switch to WebM for native alpha).',
      mp4FallbackNote: 'Your browser does not support native MP4 encoding: the video will be exported as WebM.',
      firefoxMp4Note: 'Firefox does not support native MP4 encoding in the browser: the export produces a true .WEBM video file (not WebP), compatible with VLC, CapCut, Premiere, or DaVinci.',
      includeAudio: 'Include audio track in video',
      recordingProgress: 'Recording 60 fps...',
      recordingInProgress: 'Recording video...',
      startRecording: (sec: number) => `Start Video Recording (${sec}s)`,
      videoSuccess: (ext: string) => `Video animation (${ext.toUpperCase()}) saved successfully!`,
      videoError: 'Error while recording the video.',
      jsonIntro: 'Exports the complete typographic configuration as JSON.',
      jsonBtn: 'Download JSON Preset',
      jsonSuccess: 'JSON configuration exported!',
      oflTitle: 'Legal Attribution (SIL Open Font License)',
      oflBody: (fontName: string, author: string, license: string) =>
        `The font ${fontName} was designed by ${author} under the free ${license} license. You may use it freely for personal or commercial projects while preserving credits.`,
    },
    about: {
      title: "Designer's Guide",
      subtitle: 'Variable Typography & Audio Reactivity',
      s1Title: '1. What is a variable font?',
      s1BodyBefore: 'A ',
      s1BodyStrong: 'variable font (OpenType Font Variations)',
      s1BodyMid: ' bundles all weights, widths, and slants inside a single file through ',
      s1BodyEm: 'continuous interpolation axes',
      s1BodyAfter: ', driven live via ',
      s2Title: '2. The audio analysis chain (Web Audio API)',
      s2Source: 'Source (Mic / MP3)',
      s2Gain: 'Gain (Volume)',
      s2Eq: '3-Band Equalizer',
      s2BodyBefore: 'FFT analysis continuously extracts energy from ',
      s2Bass: 'Bass (20–250 Hz)',
      s2Mid: 'Mids (250–4000 Hz)',
      s2Treble: 'Treble (4–16 kHz)',
      s2Rms: 'Overall Volume (RMS)',
      s2BodyAfter: '. An adaptive smoothing filter (fast attack, smooth release) keeps a silky 60 fps cadence without jitter.',
      s3Title: '3. How sound shapes each letter (Mapping)',
      s3BassTitle: '🔈 Low Frequencies (Bass)',
      s3BassBody: 'Modulate Weight (wght). Punchy kicks and basslines make glyphs swell.',
      s3MidTitle: '🔉 Mid Frequencies',
      s3MidBody: 'Modulate Width (wdth) and Optical Size (opsz). Vocals and synths stretch the word.',
      s3TrebleTitle: '🔊 High Frequencies (Treble)',
      s3TrebleBody: 'Modulate Slant (slnt/ital) and Letter Spacing. Cymbals and hi-hats create speed.',
      s3RmsTitle: '⚡ RMS Volume',
      s3RmsBody: 'Controls overall Amplitude and adds an impact punch on every downbeat.',
      s3RedistStrong: 'Smart redistribution:',
      s3RedistBody: 'If the selected font only has a single axis (like Syne or Oswald), all sound energy is automatically redistributed onto that axis for maximum reactivity.',
      s4Title: '4. Kinetic wave (Frequency & Speed)',
      s4Body: 'Each letter has its own sine phase computed from its position in the phrase. Frequency controls the number of waves across the text, while Speed drives wave propagation over time.',
      confirmBtn: 'Got it, back to studio',
    },
    customEffectModal: {
      title: 'Custom Kinetic Effect Builder',
      subtitle: 'Mix 5 live parameters synced to your audio',
      verticalBounce: '1. Vertical Bounce (Y Amplitude)',
      verticalBounceDesc: 'Makes letters jump and wave to the bass groove',
      scalePulse: '2. Scale Pulse (Zoom)',
      scalePulseDesc: 'Dynamic expansion on kicks and RMS loudness',
      rotationAngle: '3. Kinetic Rotation (Tilt)',
      rotationAngleDesc: 'Swings each character with the wave and mids',
      horizontalSpread: '4. Horizontal Spread (X Shift)',
      horizontalSpreadDesc: 'Pushes and shifts letters on high frequencies',
      rgbSplit: '5. Chromatic Split (RGB Glitch)',
      rgbSplitDesc: 'Neon cyan/magenta offset triggered on strong beats',
      useDotsLabel: 'Dot Matrix Letter Style',
      useDotsDesc: 'Render glyphs with reactive circular dots',
      livePreviewLabel: 'Live Preview',
      liveAudioBadge: 'Live Audio',
      demoPulseBadge: 'Demo Pulse',
      resetBtn: 'Reset',
      applyBtn: 'Apply & Close',
    },
    toasts: {
      fontImported: (name: string) => `Font "${name}" imported.`,
      fontImportError: 'Error importing font file (TTF or WOFF2 required).',
      projectSaved: 'Project saved as JSON.',
      projectLoaded: 'Project loaded successfully!',
      projectLoadError: 'Unable to load this project.',
      svgExported: 'Vector SVG exported!',
      pngExported: 'PNG 2x image downloaded!',
      pngExportError: 'Error while generating PNG.',
      musicSaved: (name: string) => `Track "${name}" saved.`,
      musicDeleted: (name: string) => `Track "${name}" removed.`,
      musicLoadError: 'Unable to load this audio track.',
    },
  },
};
