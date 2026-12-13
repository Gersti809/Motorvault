import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Car,
  Search,
  SlidersHorizontal,
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
  ArrowUp,
  ChevronRight,
  ChevronDown,
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Gauge,
  Zap,
  Scale,
  Calendar,
  Award,
  Sparkles,
  Lock,
  GitBranch,
  Check,
  RotateCcw,
  Trophy,
  Layers,
  Flame,
  Clock,
  DollarSign,
  User,
  Hash,
  Cog,
  CheckCircle2,
  Plus,
  Wind,
  Fuel,
  MapPin,
  Flag,
  Lightbulb,
  Target,
  Cpu,
  Info,
  BookOpen,
} from 'lucide-react';

// ============================================================================
// KONSTANTEN FÜR PERFORMANCE, PAGINATION & GPU-BESCHLEUNIGTE UI-ANIMATIONEN
// ============================================================================

const PAGE_SIZE = 24;
const WIKIMEDIA_BATCH_SIZE = 40;
const CARD_THUMB_WIDTH = 900;

// Snappy Left-to-Right Underline Hover-Animation in Hellblau (Sky-400) mit GPU-Hint
const UNDERLINE_HOVER_CLASS =
  "relative inline-flex items-center gap-1 after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[2px] after:w-full after:bg-sky-400 after:scale-x-0 after:origin-left after:will-change-transform after:transition-transform after:duration-200 after:ease-out group-hover:after:scale-x-100 hover:after:scale-x-100";

// ============================================================================
// MARKEN-NAMENSGEBUNG & MODELL-SYSTEMATIK (DYNAMISCH ERWEITERBAR)
// ============================================================================

const BRAND_NAMING_GUIDES = {
  BMW: {
    title: 'BMW Modell- & Baureihen-Systematik',
    summary:
      'Die erste Ziffer bezeichnet traditionell die Fahrzeugklasse (ungerade für Limousinen/Touring, gerade für Coupés/Gran Coupés), während die beiden Ziffern dahinter historisch den Hubraum und heute die Leistungsstufe markieren. Buchstaben davor oder dahinter verraten Antriebsart, Elektrifizierung und Motorsport-Status – ergänzt durch interne Entwicklungscodes wie E, F, G und U.',
    breakdown: [
      {
        code: '1er – 8er / X / Z / i',
        meaning:
          'Baureihe und Karosserie-Konzept: Ungerade Ziffern stehen klassisch für Limousinen und Kombis, gerade für Coupés, X für SUVs (SAV/SAC), Z für Roadster und i für vollelektrische Modelle.',
        example: '3er Limousine, 4er Coupé, X5, Z4, i4',
      },
      {
        code: '30i / 40i / M50',
        meaning:
          'Früher der direkte Hubraum in Dezilitern (z. B. 325i = 2,5 Liter), heute eine reine Leistungsstufe – je höher die Zahl, desto kräftiger der Antrieb. Bei neuen Benzinern ab 2024 entfällt das „i“ schrittweise.',
        example: '340i, M340i, X3 M50',
      },
      {
        code: 'E / F / G / U / I',
        meaning:
          'Interne Entwicklungscodes („E“ für Entwicklung, später alphabetisch fortgeführt zu F, G und U für kompakte Plattformen). Sie trennen jede Fahrzeuggeneration eindeutig voneinander.',
        example: 'E30 → E36 → E46 → E92 → F80 → G80',
      },
      {
        code: 'M / CS / CSL',
        meaning:
          'Die Performance-Pyramide der BMW M GmbH: M Performance (M340i), Vollblut-M (M3), geschärfter Competition, limitierter CS (Competition Sport) und radikaler CSL (Coupé Sport Leichtbau).',
        example: 'M3 CSL (E46), M5 CS (F90), M4 CSL (G82)',
      },
      {
        code: 'xDrive / sDrive / e',
        meaning:
          'Antriebs- und Elektrifizierungskürzel: xDrive bezeichnet den variablen Allradantrieb, sDrive den Zweiradantrieb (Heck oder Front) und ein angehängtes „e“ Plug-in-Hybride.',
        example: 'M340i xDrive, Z4 sDrive35is, 230e xDrive',
      },
    ],
    quirks: [
      'Hubraum-Illusion: Ein heutiger „330i“ trägt keinen 3,0-Liter-Sechszylinder mehr unter der Haube, sondern einen 2,0-Liter-Vierzylinder-Turbo – die Zahl ordnet nur noch die Leistungsklasse ein.',
      'Warum „1er M Coupé“ statt „M1“? Aus Respekt vor dem legendären Mittelmotor-Supersportwagen M1 (E26) von 1978 vermied BMW 2011 bewusst das Kürzel M1 und wählte den längeren Namen.',
    ],
  },
  Porsche: {
    title: 'Porsche Typnummern- & Kürzel-Systematik',
    summary:
      'Porsche benennt seine Baureihen nach historischen Konstruktions- und Projektnummern aus Zuffenhausen, während jede neue Generation des legendären 911 einen eigenen internen Dreiziffer-Code trägt. Traditionsreiche Zusätze wie Carrera, Turbo, GT3 oder RS definieren exakt die Ausrichtung zwischen Alltag, Langstrecke und Rennstrecke.',
    breakdown: [
      {
        code: '911 (F / 964 / 996 / 992)',
        meaning:
          'Außen steht seit 1964 immer „911“ am Heck – intern trennt Porsche jede Generation über eigene Typcodes, etwa 996 als erster wassergekühlter Elfer oder 992 als aktuelle Generation.',
        example: '911 Carrera RS 2.7 (F-Modell), 911 GT3 (996), 911 GT3 RS (992)',
      },
      {
        code: 'Carrera / S / GTS / T',
        meaning:
          'Die Kernpalette des 911: „Carrera“ (nach der Carrera Panamericana) bildet die Basis, „S“ bringt mehr Leistung, „T“ (Touring) fokussiert puristischen Leichtbau und „GTS“ bündelt Sport-Optionen.',
        example: '911 Carrera S, 911 Carrera GTS',
      },
      {
        code: 'GT3 / GT2',
        meaning:
          'Die Motorsport-Speerspitzen aus Weissach: GT3 steht traditionell für frei saugende Hochdrehzahl-Boxermotoren, GT2 für die radikalsten Biturbo-Hecktriebler.',
        example: '911 GT3 (996), 911 GT2 RS',
      },
      {
        code: 'RS (RennSport)',
        meaning:
          'Das prestigeträchtigste Porsche-Kürzel seit dem Carrera RS 2.7 von 1972: kompromissloser Leichtbau, maximale Aerodynamik (bis hin zum Formel-1-DRS) und kompromissloser Track-Fokus.',
        example: '911 Carrera RS 2.7, 911 GT3 RS (992)',
      },
      {
        code: 'Turbo / 4 / Targa',
        meaning:
          '„Turbo“ markiert das leistungsstärkste Alltags-Topmodell, „4“ den Allradantrieb und „Targa“ das offene Konzept mit charakteristischem Überrollbügel.',
        example: '911 Turbo S, 911 Targa 4 GTS',
      },
    ],
    quirks: [
      'Warum der 911 eigentlich „901“ hieß: Peugeot besaß in Frankreich die Rechte an allen dreistelligen Autonamen mit einer Null in der Mitte – nach nur 82 gebauten 901 machte Porsche daraus den 911.',
      'Turbo ohne Turbolader: Heute nutzen fast alle Carrera-Modelle Turbolader, und selbst der vollelektrische Taycan trägt „Turbo“ und „Turbo S“ schlicht als Bezeichnung für die Spitzenmodelle.',
    ],
  },
  Ferrari: {
    title: 'Ferrari Hubraum-, Zylinder- & Jubiläums-Systematik',
    summary:
      'Statt einer starren Einheitsformel kombiniert Ferrari technische Zahlen-Symbolik aus Hubraum und Zylinderzahl mit klangvollen italienischen Bezeichnungen und Motorsport-Referenzen. Besonders die streng limitierten Flaggschiff-Hypercars tragen traditionsreiche Homologationskürzel, Jubiläumszahlen oder den Namen des Firmengründers.',
    breakdown: [
      {
        code: '288 / 458 / 296',
        meaning:
          'Viele Modellzahlen codieren Gesamthubraum und Zylinderzahl: „288“ steht für 2,8 Liter und 8 Zylinder (analog 458 = 4,5 l V8 oder 296 = 2,9 l V6); historische V12-Modelle nutzten den Einzelzylinder-Hubraum (z. B. 250 = 250 cm³ × 12).',
        example: '288 GTO (2,9 l V8), 458 Italia (4,5 l V8)',
      },
      {
        code: 'F40 / F50 / SF90',
        meaning:
          'Meilenstein- und Jubiläumsnamen aus Maranello: F40 und F50 feierten 40 bzw. 50 Jahre Ferrari, während SF90 das 90-jährige Bestehen der Scuderia Ferrari würdigt.',
        example: 'F40 (1987), F50 (1995), SF90 Stradale (2019)',
      },
      {
        code: 'GTO / GTB / GTS / Stradale',
        meaning:
          'Klassische italienische Kürzel: GTO („Gran Turismo Omologato“), GTB („Berlinetta“ = geschlossenes Coupé), GTS („Spider“ = offen) und „Stradale“ für straßenzugelassene Rennwagen-Ableger.',
        example: '288 GTO, SF90 Stradale, 296 GTB',
      },
      {
        code: 'Enzo / LaFerrari',
        meaning:
          'Ausnahme-Flaggschiffe brechen bewusst mit Zahlen-Codes und tragen den Namen des Gründers oder den selbstbewussten Superlativ „LaFerrari“ („Der Ferrari“).',
        example: 'Enzo Ferrari (2002), LaFerrari (2013)',
      },
      {
        code: 'Tipo F114 – F173',
        meaning:
          'Intern dokumentiert Ferrari jede Modell- und Motorenarchitektur mit fortlaufenden „Tipo“-Projektcodes – von Tipo F114 (288 GTO) über F140 (Enzo/LaFerrari-V12) bis F173 (SF90).',
        example: 'Tipo F120A (F40), Tipo F130B (F50), Tipo F173 (SF90)',
      },
    ],
    quirks: [
      'Die 349-Stück-Regel: Gemäß Enzo Ferraris Philosophie, immer exakt ein Fahrzeug weniger zu bauen als nachgefragt, limitierte Ferrari den F50 bewusst auf genau 349 Exemplare statt 350.',
      'Offiziell ohne „Ferrari“ davor: Die strengen Modellnamen lauten schlicht „Enzo Ferrari“ und „LaFerrari“ – das Wort „Ferrari“ wird im Alltag dennoch fast immer vorangestellt.',
    ],
  },
};

// Dynamischer Fallback für zukünftig ergänzte Marken ohne eigenen Guide-Eintrag
const getBrandNamingGuide = (brand) => {
  if (BRAND_NAMING_GUIDES[brand]) return BRAND_NAMING_GUIDES[brand];
  return {
    title: `${brand} Modell- & Baureihen-Systematik`,
    summary: `Für ${brand} werden die wichtigsten Modellreihen, Generationen und Leistungsstufen im MotorVault-Archiv laufend redaktionell ergänzt. Bis dahin findest du alle technischen Generationen-Codes und Stammbäume direkt in den Fahrzeug-Detailkarten.`,
    breakdown: [
      {
        code: 'Baureihe & Generation',
        meaning: `Jedes ${brand}-Fahrzeug im Archiv wird eindeutig über Modellname, internen Generationscode und Bauzeitraum kategorisiert.`,
        example: `${brand} Modell-Stammbaum im Lexikon`,
      },
    ],
    quirks: [
      `Neue Marken-Guides lassen sich direkt in BRAND_NAMING_GUIDES hinterlegen und erscheinen automatisch in diesem Modal.`,
    ],
  };
};

// ============================================================================
// DATENBANK: IKONISCHE FAHRZEUGE MIT KURATIERTEN FRONT-/SCHRÄG-VORNE-HAUPTBILDERN
// ============================================================================

const VEHICLES = [
  {
    id: 'bmw-m3-e30',
    brand: 'BMW',
    model: 'M3',
    generation: 'E30',
    fullName: 'BMW M3 (E30)',
    subtitle: 'Die Homologations-Legende der Tourenwagen-Ära',
    years: '1986–1991',
    startYear: 1986,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M3',
    familyOrder: 1,
    predecessorId: 'bmw-323i-e21',
    successorId: 'bmw-m3-e36',
    preferWikiSummary: false,
    wikiTitle: 'BMW_3_Series_(E30)',
    wikiFile: 'File:BMW E30 M3 front 20080726.jpg',
    wikiFallbackFile: 'File:BMW M3 E30 (5698107755).jpg',
    specs: {
      hp: 200,
      kw: 147,
      torqueNm: 240,
      zeroToHundred: 6.7,
      topSpeedKmh: 235,
      weightKg: 1200,
      engine: '2,3 l Reihenvierzylinder-Saugmotor (S14B23), 16V',
      engineCode: 'S14B23',
      aspiration: 'Saugmotor (Einzeldrosselanlage)',
      redlineRpm: 7250,
      displacement: '2.302 cm³',
      transmission: '5-Gang Dogleg-Schaltgetriebe (Getrag 265)',
      weightDistribution: '52:48',
      dragCoefficient: '0,33',
      fuelConsumption: '11,9 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '17.970 Exemplare',
      originalPrice: 'ca. 58.000 DM (~29.650 €)',
      collectorValue: '75.000 – 145.000 €',
      designer: 'Claus Luthe & Ercole Spada',
      funFact:
        'Für eine bessere Aerodynamik wurde die Heckscheibe flacher gestellt und der Kofferraumdeckel aus GFK um 40 mm angehoben – einzig Dach und Motorhaube blieben mit dem regulären 3er E30 identisch.',
      rivals: [
        'Mercedes-Benz 190E 2.3-16 / 2.5-16',
        'Ford Sierra RS Cosworth',
        'Lancia Delta HF Integrale',
      ],
    },
    history:
      'Ursprünglich ausschließlich zur Homologation für die Deutsche Tourenwagen-Meisterschaft (DTM) und die Gruppe A entwickelt, wurde der BMW M3 E30 zum erfolgreichsten Tourenwagen der Motorsportgeschichte. Die markanten, ausgestellten Kotflügel, die aerodynamisch flacher gestellte Heckscheibe und der drehfreudige S14-Vierzylinder mit Einzeldrosselklappen machten ihn über Nacht zur Ikone. Statt der ursprünglich geplanten 5.000 Exemplare rollten fast 18.000 Fahrzeuge aus den Hallen der BMW Motorsport GmbH.',
  },
  {
    id: 'bmw-m3-e36',
    brand: 'BMW',
    model: 'M3',
    generation: 'E36',
    fullName: 'BMW M3 (E36)',
    subtitle: 'Der Übergang zum seidenweichen Reihensechszylinder',
    years: '1992–1999',
    startYear: 1992,
    epoch: '1990er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M3',
    familyOrder: 2,
    predecessorId: 'bmw-m3-e30',
    successorId: 'bmw-m3-e46',
    preferWikiSummary: false,
    wikiTitle: 'BMW_3_Series_(E36)',
    wikiFile: 'File:BMW M3 Coupe E36.jpg',
    wikiFallbackFile: 'File:BMW E36 M3 front 20080227.jpg',
    specs: {
      hp: 321,
      kw: 236,
      torqueNm: 350,
      zeroToHundred: 5.5,
      topSpeedKmh: 250,
      weightKg: 1460,
      engine: '3,2 l Reihensechszylinder-Saugmotor (S50B32), Doppel-VANOS',
      engineCode: 'S50B32',
      aspiration: 'Saugmotor (Einzeldrosselanlage, Doppel-VANOS)',
      redlineRpm: 7600,
      displacement: '3.201 cm³',
      transmission: '6-Gang Schaltgetriebe (Getrag 420G)',
      weightDistribution: '50:50',
      dragCoefficient: '0,32',
      fuelConsumption: '11,1 L/100 km',
      nuerburgringTime: '8:20 min (Sport Auto, 3.2 Coupé)',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: '71.242 Exemplare',
      originalPrice: 'ca. 88.500 DM (~45.250 €)',
      collectorValue: '38.000 – 68.000 €',
      designer: 'Pinky Lai & Boyke Boyer',
      funFact:
        'Als erster M3 überhaupt war der E36 neben dem Coupé auch als viertürige Limousine und Cabrio erhältlich – und knackte mit dem 3,2-Liter-S50 als erster BMW-Seriensaugmotor die 100-PS-Literleistung.',
      rivals: [
        'Mercedes-Benz C 36 AMG',
        'Porsche 911 Carrera (993)',
        'Audi S2 Coupé',
      ],
    },
    history:
      'Mit der zweiten Generation schlug die BMW M GmbH ein völlig neues Kapitel auf: Statt eines kompromisslosen Rennwagen-Homologationsmodells entstand ein kultivierter, aber rasend schneller Sportwagen für jeden Tag. Nach dem 286 PS starken 3,0-Liter-Startmodell setzte der ab 1995 gebaute 3,2-Liter-Motor (S50B32) mit über 100 PS Literleistung, Doppel-VANOS und Sechsgang-Getriebe neue Maßstäbe im Sportwagenbau der 1990er Jahre.',
  },
  {
    id: 'bmw-m3-e46',
    brand: 'BMW',
    model: 'M3',
    generation: 'E46',
    fullName: 'BMW M3 (E46)',
    subtitle: 'Hochdrehzahl-Perfektion mit metallischem S54-Klang',
    years: '2000–2006',
    startYear: 2000,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M3',
    familyOrder: 3,
    predecessorId: 'bmw-m3-e36',
    successorId: 'bmw-m3-csl-e46',
    preferWikiSummary: false,
    wikiTitle: 'BMW_3_Series_(E46)',
    wikiFile: 'File:BMW M3 E46 Coupe.JPG',
    wikiFallbackFile: 'File:2002 BMW M3 (E46) coupe (2015-08-07) 01.jpg',
    specs: {
      hp: 343,
      kw: 252,
      torqueNm: 365,
      zeroToHundred: 5.2,
      topSpeedKmh: 250,
      weightKg: 1549,
      engine: '3,2 l Hochdrehzahl-Reihensechszylinder (S54B32), 8.000/min',
      engineCode: 'S54B32',
      aspiration: 'Saugmotor (6 Einzeldrosseln, Doppel-VANOS)',
      redlineRpm: 8000,
      displacement: '3.246 cm³',
      transmission: '6-Gang Schaltgetriebe (optional SMG II)',
      weightDistribution: '50:50',
      dragCoefficient: '0,33',
      fuelConsumption: '11,9 L/100 km',
      nuerburgringTime: '8:22 min (Sport Auto Supertest)',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: '85.744 Exemplare',
      originalPrice: 'ca. 54.000 €',
      collectorValue: '45.000 – 85.000 €',
      designer: 'Ulf Weidhase (unter Chris Bangle)',
      funFact:
        'Bei 8.000/min erreicht der S54-Reihensechszylinder eine mittlere Kolbengeschwindigkeit von 24,3 m/s – ein Wert auf damaligem Formel-1-Niveau. Das Triebwerk gewann sechsmal in Folge den „International Engine of the Year“-Award.',
      rivals: [
        'Mercedes-Benz C 32 AMG',
        'Audi S4 (B6)',
        'Porsche 911 Carrera (996)',
      ],
    },
    history:
      'Für viele Enthusiasten gilt der BMW M3 E46 bis heute als der ultimative analoge M3. Sein frei saugender S54-Reihensechszylinder dreht mühelos bis 8.000 Umdrehungen pro Minute, liefert eine unverwechselbare metallische Klangkulisse und wurde mehrfach als „International Engine of the Year“ ausgezeichnet. In Kombination mit dem variablen M-Differenzial, dem Powerdome auf der Aluminium-Motorhaube und der ausgewogenen Balance schuf BMW ein zeitloses Meisterwerk.',
  },
  {
    id: 'porsche-911-rs-27',
    brand: 'Porsche',
    model: '911 Carrera RS 2.7',
    generation: 'F-Modell',
    fullName: 'Porsche 911 Carrera RS 2.7',
    subtitle: 'Der Urvater aller leichtgewichtigen RS- und GT-Elfer',
    years: '1972–1973',
    startYear: 1972,
    epoch: '1970er',
    drivetrain: 'Heckmotor / Heckantrieb (RR)',
    drivetrainShort: 'Heckantrieb (RR)',
    family: 'Porsche 911 RS / GT3',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'porsche-911-gt3-996',
    preferWikiSummary: false,
    wikiTitle: 'Porsche_911_(classic)',
    wikiFile: 'File:Porsche 911 Carrera RS, Bj. 1972-73 (2016-07-02 01 Sp).JPG',
    wikiFallbackFile: 'File:Porsche Carrera RS white - blue.jpg',
    specs: {
      hp: 210,
      kw: 154,
      torqueNm: 255,
      zeroToHundred: 5.8,
      topSpeedKmh: 245,
      weightKg: 975,
      engine: '2,7 l luftgekühlter Sechszylinder-Boxermotor (Typ 911/83)',
      engineCode: 'Typ 911/83',
      aspiration: 'Saugmotor (Mechanische Bosch-Einspritzung)',
      redlineRpm: 7300,
      displacement: '2.687 cm³',
      transmission: '5-Gang Schaltgetriebe (Typ 915)',
      weightDistribution: '41:59',
      dragCoefficient: '0,40',
      fuelConsumption: '13,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Stuttgart-Zuffenhausen, Deutschland',
      productionCount: '1.580 Exemplare',
      originalPrice: '34.000 DM (~17.400 €)',
      collectorValue: '650.000 – 1.250.000 €',
      designer: 'F. A. „Butzi“ Porsche & Hermann Burst',
      funFact:
        'Der berühmte „Entenbürzel“-Heckspoiler reduzierte den Auftrieb an der Hinterachse um bis zu 75 %. Porsche musste den deutschen TÜV damals erst mit aufwendigen Windkanal- und Hochgeschwindigkeitsfahrten von seiner Zulassung überzeugen.',
      rivals: [
        'Ferrari 365 GTB/4 Daytona',
        'BMW 3.0 CSL',
        'De Tomaso Pantera',
      ],
    },
    history:
      'Als Porsche 1972 den 911 Carrera RS 2.7 vorstellte, war er das schnellste Serienfahrzeug aus deutscher Produktion. Um die FIA-Gruppe-4-Homologation zu erfüllen, mussten 500 Stück gebaut werden – die Nachfrage war jedoch so gewaltig, dass Porsche die Auflage verdreifachte. Dünnblech-Karosserie, Glaverbel-Dünnglas, mechanische Einspritzung und der legendäre „Entenbürzel“-Heckspoiler machten ihn zum geistigen Ahnherrn aller späteren GT3- und RS-Modelle.',
  },
  {
    id: 'porsche-911-gt3-996',
    brand: 'Porsche',
    model: '911 GT3',
    generation: '996',
    fullName: 'Porsche 911 GT3 (996)',
    subtitle: 'Die Geburt der GT3-Ära mit Le-Mans-Mezger-Triebwerk',
    years: '1999–2005',
    startYear: 1999,
    epoch: '1990er',
    drivetrain: 'Heckmotor / Heckantrieb (RR)',
    drivetrainShort: 'Heckantrieb (RR)',
    family: 'Porsche 911 RS / GT3',
    familyOrder: 2,
    predecessorId: 'porsche-911-rs-27',
    successorId: 'porsche-911-gt3-rs-992',
    preferWikiSummary: false,
    wikiTitle: 'Porsche_911_(996)',
    wikiFile: 'File:Porsche 911 GT3 serie 996.JPG',
    wikiFallbackFile: 'File:Porsche 996 GT3 1999 side.jpg',
    specs: {
      hp: 360,
      kw: 265,
      torqueNm: 370,
      zeroToHundred: 4.8,
      topSpeedKmh: 302,
      weightKg: 1350,
      engine: '3,6 l wassergekühlter Sechszylinder-Boxer (Mezger M96/76)',
      engineCode: 'M96/76 (Mezger)',
      aspiration: 'Saugmotor (Trockensumpfschmierung)',
      redlineRpm: 7800,
      displacement: '3.600 cm³',
      transmission: '6-Gang Schaltgetriebe (G96/90)',
      weightDistribution: '39:61',
      dragCoefficient: '0,30',
      fuelConsumption: '12,9 L/100 km',
      nuerburgringTime: '7:56 min (Walter Röhrl, Werkszeit 1999)',
      productionLocation: 'Stuttgart-Zuffenhausen & Weissach, Deutschland',
      productionCount: 'ca. 4.182 Exemplare (996.1 & 996.2)',
      originalPrice: 'ca. 179.500 DM (~91.800 €)',
      collectorValue: '105.000 – 165.000 €',
      designer: 'Pinky Lai (unter Harm Lagaay)',
      funFact:
        'Walter Röhrl umrundete mit dem 996 GT3 im Jahr 1999 als erster Fahrer überhaupt die Nürburgring-Nordschleife in einem straßenzugelassenen Serienfahrzeug auf Straßenreifen in unter acht Minuten (7:56 min).',
      rivals: [
        'Ferrari 360 Modena',
        'BMW M3 CSL (E46)',
        'Dodge Viper GTS',
      ],
    },
    history:
      'Auf dem Genfer Automobilsalon 1999 schlug die Geburtsstunde einer neuen Legende: Der 996 GT3 beerbte den geistigen Thron des Carrera RS. Angetrieben vom legendären, trocken-sumpfgeschmierten Mezger-Boxermotor mit Wurzeln im Le-Mans-Siegerwagen 911 GT1, knackte er als erster Serien-Elfer die magische Acht-Minuten-Marke auf der Nürburgring-Nordschleife – pilotiert von Walter Röhrl in 7:56 Minuten, ganz ohne ESP.',
  },
  {
    id: 'porsche-911-gt3-rs-992',
    brand: 'Porsche',
    model: '911 GT3 RS',
    generation: '992',
    fullName: 'Porsche 911 GT3 RS (992)',
    subtitle: 'Aktive Formel-1-Aerodynamik trifft 9.000/min-Saugmotor',
    years: '2022–heute',
    startYear: 2022,
    epoch: '2020er',
    drivetrain: 'Heckmotor / Heckantrieb (RR)',
    drivetrainShort: 'Heckantrieb (RR)',
    family: 'Porsche 911 RS / GT3',
    familyOrder: 3,
    predecessorId: 'porsche-911-gt3-996',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'Porsche_911_GT3',
    wikiFile: 'File:Porsche 911 GT3 RS 992.jpg',
    wikiFallbackFile: 'File:Porsche 911 GT3 (992) IMG 4288.jpg',
    specs: {
      hp: 525,
      kw: 386,
      torqueNm: 465,
      zeroToHundred: 3.2,
      topSpeedKmh: 296,
      weightKg: 1450,
      engine: '4,0 l Hochdrehzahl-Sechszylinder-Boxer (9.000/min, 6 Einzeldrosseln)',
      engineCode: 'MA2.75',
      aspiration: 'Saugmotor (6 Einzeldrosseln)',
      redlineRpm: 9000,
      displacement: '3.996 cm³',
      transmission: '7-Gang Porsche Doppelkupplungsgetriebe (PDK)',
      weightDistribution: '39:61',
      dragCoefficient: '0,39',
      fuelConsumption: '13,4 L/100 km',
      nuerburgringTime: '6:49,328 min (Jörg Bergmeister, 20,8 km)',
      productionLocation: 'Stuttgart-Zuffenhausen, Deutschland',
      productionCount: 'Kleinserie (ca. 4.500 geschätzt)',
      originalPrice: 'ab 248.157 €',
      collectorValue: '320.000 – 420.000 €',
      designer: 'Michael Mauer & Andreas Preuninger',
      funFact:
        'Er ist der erste Serien-Porsche mit einem echten Formel-1-DRS per Knopfdruck am Lenkrad und einem großen Mittelkühler statt Frontkofferraum – das Gesamtpaket generiert bis zu 860 kg Abtrieb bei 285 km/h.',
      rivals: [
        'Mercedes-AMG GT Black Series',
        'Ferrari 296 GTB Assetto Fiorano',
        'Lamborghini Huracán STO',
      ],
    },
    history:
      'Der 992 GT3 RS ist der radikalste straßenzugelassene 911, den Weissach je konstruiert hat. Statt eines Kofferraums sitzt in der Front ein großer Mittelkühler, während aktive Aerodynamik-Elemente samt DRS-Heckflügel bis zu 860 Kilogramm Abtrieb bei 285 km/h erzeugen. Mit einer Nordschleifen-Zeit von 6:49,328 Minuten verschiebt er die Grenzen der Physik – angetrieben von einem ungefilterten 4,0-Liter-Saugmotor.',
  },
  {
    id: 'ferrari-288-gto',
    brand: 'Ferrari',
    model: '288 GTO',
    generation: 'Tipo F114',
    fullName: 'Ferrari 288 GTO',
    subtitle: 'Der erste moderne Ferrari-Supersportwagen für die Gruppe B',
    years: '1984–1987',
    startYear: 1984,
    epoch: '1980er',
    drivetrain: 'Mittelmotor / Heckantrieb (MR)',
    drivetrainShort: 'Heckantrieb (MR)',
    family: 'Ferrari Flaggschiffe',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'ferrari-f40',
    preferWikiSummary: true,
    wikiTitle: 'Ferrari_288_GTO',
    wikiFile: 'File:Ferrari 288 GTO.jpg',
    wikiFallbackFile: 'File:Ferrari 288 GTO (1985).jpg',
    specs: {
      hp: 400,
      kw: 294,
      torqueNm: 496,
      zeroToHundred: 4.9,
      topSpeedKmh: 305,
      weightKg: 1160,
      engine: '2,9 l V8-Biturbo (Tipo F114B), 2 IHI-Turbolader & Ladeluftkühler',
      engineCode: 'Tipo F114B',
      aspiration: 'Biturbo (2x IHI-Lader + Ladeluftkühler)',
      redlineRpm: 7700,
      displacement: '2.855 cm³',
      transmission: '5-Gang Schaltgetriebe (offene Schaltkulisse)',
      weightDistribution: '42:58',
      dragCoefficient: '0,36',
      fuelConsumption: '16,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Maranello, Italien',
      productionCount: '272 Exemplare',
      originalPrice: 'ca. 195.000 DM (~99.700 €)',
      collectorValue: '3.500.000 – 4.800.000 €',
      designer: 'Leonardo Fioravanti (Pininfarina)',
      funFact:
        'Ursprünglich waren exakt 200 Einheiten für die FIA-Gruppe-B-Homologation geplant. Aufgrund der überwältigenden Nachfrage baute Ferrari 272 Stück – das allerletzte Exemplar wurde speziell für Formel-1-Weltmeister Niki Lauda gefertigt.',
      rivals: [
        'Porsche 959',
        'Lamborghini Countach 5000 QV',
        'Aston Martin V8 Vantage',
      ],
    },
    history:
      'Als Homologationsmodell für die legendäre FIA-Gruppe-B-Rundstreckenserie konzipiert, begründete der 288 GTO die Ahnenreihe der modernen Ferrari-Hypercars. Obwohl er optisch auf dem 308 GTB basierte, handelte es sich technisch um eine radikale Neukonstruktion mit längs eingebautem V8-Biturbo, Kevlar- und Fiberglas-Karosserieteilen sowie einem auf 305 km/h ausgelegten Chassis. Nach dem Ende der Gruppe B blieb der GTO ein reines Straßen-Juwel – und alle 272 Exemplare waren bereits vor Produktionsstart vergriffen.',
  },
  {
    id: 'ferrari-f40',
    brand: 'Ferrari',
    model: 'F40',
    generation: 'Tipo F120',
    fullName: 'Ferrari F40',
    subtitle: 'Enzo Ferraris letztes und kompromisslosestes Vermächtnis',
    years: '1987–1992',
    startYear: 1987,
    epoch: '1980er',
    drivetrain: 'Mittelmotor / Heckantrieb (MR)',
    drivetrainShort: 'Heckantrieb (MR)',
    family: 'Ferrari Flaggschiffe',
    familyOrder: 2,
    predecessorId: 'ferrari-288-gto',
    successorId: 'ferrari-f50',
    preferWikiSummary: true,
    wikiTitle: 'Ferrari_F40',
    wikiFile: 'File:Ferrari F40.jpg',
    wikiFallbackFile: 'File:Ferrari F40 side.JPG',
    specs: {
      hp: 478,
      kw: 352,
      torqueNm: 577,
      zeroToHundred: 4.1,
      topSpeedKmh: 324,
      weightKg: 1254,
      engine: '2,9 l V8-Biturbo (Tipo F120A), 32V, 1,1 bar Ladedruck',
      engineCode: 'Tipo F120A',
      aspiration: 'Biturbo (2x IHI-Lader, 1,1 bar)',
      redlineRpm: 7750,
      displacement: '2.936 cm³',
      transmission: '5-Gang Schaltgetriebe (offene Schaltkulisse)',
      weightDistribution: '42:58',
      dragCoefficient: '0,34',
      fuelConsumption: '18,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Maranello, Italien',
      productionCount: '1.315 Exemplare',
      originalPrice: 'ca. 444.000 DM (~227.000 €)',
      collectorValue: '2.800.000 – 3.800.000 €',
      designer: 'Leonardo Fioravanti & Pietro Camardella (Pininfarina)',
      funFact:
        'Um jedes Gramm zu sparen, trug Ferrari nur rund zwei Liter Lack auf die gesamte Karosserie auf – bei originalen, unlackierten F40 schimmert deshalb noch heute die Kevlar-Gewebestruktur leicht durch das Rosso Corsa.',
      rivals: [
        'Porsche 959',
        'Lamborghini Diablo',
        'Bugatti EB110',
      ],
    },
    history:
      'Zum 40-jährigen Markenjubiläum 1987 enthüllt, war der F40 das letzte Serienmodell, das noch unter der persönlichen Aufsicht von Firmengründer Enzo Ferrari entstand. Ohne ABS, ohne Servolenkung, ohne Teppich und mit hauchdünner Lackierung auf Kevlar- und Carbon-Paneelen war der F40 ein straßenzugelassener Rennwagen in Reinform. Als erstes Serienauto durchbrach er die Schallmauer von 200 mph (324 km/h) und feierte zudem im Motorsport als F40 LM und F40 GTE eindrucksvolle Auftritte in Le Mans und der BPR Global GT Series.',
  },
  {
    id: 'ferrari-f50',
    brand: 'Ferrari',
    model: 'F50',
    generation: 'Tipo F130',
    fullName: 'Ferrari F50',
    subtitle: 'Ein echtes Formel-1-Triebwerk im Carbon-Monocoque für die Straße',
    years: '1995–1997',
    startYear: 1995,
    epoch: '1990er',
    drivetrain: 'Mittelmotor / Heckantrieb (MR)',
    drivetrainShort: 'Heckantrieb (MR)',
    family: 'Ferrari Flaggschiffe',
    familyOrder: 3,
    predecessorId: 'ferrari-f40',
    successorId: 'ferrari-enzo',
    preferWikiSummary: true,
    wikiTitle: 'Ferrari_F50',
    wikiFile: 'File:Red Ferrari F50 (12098083845).jpg',
    wikiFallbackFile: 'File:Ferrari F50.jpg',
    specs: {
      hp: 520,
      kw: 382,
      torqueNm: 471,
      zeroToHundred: 3.8,
      topSpeedKmh: 325,
      weightKg: 1390,
      engine: '4,7 l V12-Saugmotor (Tipo F130B, 60V, 8.500/min, F1-Basis)',
      engineCode: 'Tipo F130B',
      aspiration: 'Saugmotor (5 Ventile/Zylinder, F1-Ableitung)',
      redlineRpm: 8500,
      displacement: '4.698 cm³',
      transmission: '6-Gang Schaltgetriebe (offene Schaltkulisse)',
      weightDistribution: '42:58',
      dragCoefficient: '0,37',
      fuelConsumption: '21,0 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Maranello, Italien',
      productionCount: '349 Exemplare',
      originalPrice: 'ca. 740.000 DM (~378.000 €)',
      collectorValue: '4.500.000 – 6.200.000 €',
      designer: 'Pietro Camardella & Lorenzo Ramaciotti (Pininfarina)',
      funFact:
        'Ferrari limitierte die Produktion bewusst auf exakt 349 Exemplare – genau eines weniger als die intern berechnete weltweite Nachfrage von 350 Käufern, ganz nach Enzo Ferraris legendärer Verkaufsphilosophie.',
      rivals: [
        'McLaren F1',
        'Porsche 911 GT1 Straßenversion',
        'Bugatti EB110 Super Sport',
      ],
    },
    history:
      'Für das 50-jährige Jubiläum ging Ferrari einen noch radikaleren Weg als beim F40: Der F50 erhielt ein vollwertiges Carbon-Monocoque und einen direkt mit dem Chassis verschraubten, tragenden 4,7-Liter-V12-Saugmotor, der unmittelbar vom Formel-1-Rennwagen 641 aus der Saison 1990 abgeleitet war. Mit abnehmbarem Targa-Dach, Pushrod-Fahrwerk und ohne jegliche elektronische Fahrhilfen bot er das ungefilterteste Formel-1-Erlebnis mit Straßenzulassung. Streng auf 349 Exemplare limitiert, zählt er heute zu den begehrtesten Sammler-Ferraris überhaupt.',
  },
  {
    id: 'ferrari-enzo',
    brand: 'Ferrari',
    model: 'Enzo Ferrari',
    generation: 'Tipo F140',
    fullName: 'Ferrari Enzo Ferrari',
    subtitle: 'Formel-1-Dominanz der Schumacher-Ära in Carbon gegossen',
    years: '2002–2004',
    startYear: 2002,
    epoch: '2000er',
    drivetrain: 'Mittelmotor / Heckantrieb (MR)',
    drivetrainShort: 'Heckantrieb (MR)',
    family: 'Ferrari Flaggschiffe',
    familyOrder: 4,
    predecessorId: 'ferrari-f50',
    successorId: 'ferrari-laferrari',
    preferWikiSummary: true,
    wikiTitle: 'Enzo_Ferrari_(automobile)',
    wikiFile: 'File:Red Ferrari Enzo Ferrari.jpg',
    wikiFallbackFile: 'File:Enzo side.JPG',
    specs: {
      hp: 660,
      kw: 485,
      torqueNm: 657,
      zeroToHundred: 3.6,
      topSpeedKmh: 350,
      weightKg: 1365,
      engine: '6,0 l V12-Saugmotor (Tipo F140B, 48V, 8.200/min)',
      engineCode: 'Tipo F140B',
      aspiration: 'Saugmotor (Variable Ventilsteuerung)',
      redlineRpm: 8200,
      displacement: '5.998 cm³',
      transmission: '6-Gang automatisiertes F1-Schaltgetriebe (150 ms)',
      weightDistribution: '44:56',
      dragCoefficient: '0,36',
      fuelConsumption: '22,8 L/100 km',
      nuerburgringTime: '7:25,21 min (Marc Basseng, Evo-Test)',
      productionLocation: 'Maranello, Italien',
      productionCount: '400 Exemplare',
      originalPrice: 'ca. 662.000 €',
      collectorValue: '3.500.000 – 5.000.000 €',
      designer: 'Ken Okuyama (Pininfarina)',
      funFact:
        'Für den Neukauf musste man persönlich von Ferrari eingeladen werden und bereits einen F40 und F50 besitzen. Ein 400. Exemplar entstand nachträglich und wurde zugunsten der Tsunami-Opfer für Papst Johannes Paul II. versteigert.',
      rivals: [
        'Porsche Carrera GT',
        'Mercedes-Benz SLR McLaren',
        'Pagani Zonda F',
      ],
    },
    history:
      'Benannt nach dem Firmengründer selbst, übertrug der Enzo Ferrari die überlegene Formel-1-Technologie der Michael-Schumacher-Ära direkt auf die Straße. Eine markante F1-Frontnase, aktive Unterboden-Aerodynamik ohne großen Heckflügel, Carbon-Keramik-Bremsen und ein blitzschnell schaltendes F1-Getriebe setzten 2002 völlig neue Maßstäbe. Sein neu entwickelter 6,0-Liter-V12 (F140) wurde zur Basis für fast alle nachfolgenden Ferrari-Zwölfzylinder sowie für den rennstreckenexklusiven FXX und den FIA-GT1-Weltmeister Maserati MC12.',
  },
  {
    id: 'ferrari-laferrari',
    brand: 'Ferrari',
    model: 'LaFerrari',
    generation: 'Tipo F150',
    fullName: 'Ferrari LaFerrari',
    subtitle: 'Die Geburt der HY-KERS-Hybrid-Ära mit 963 PS Systemleistung',
    years: '2013–2016',
    startYear: 2013,
    epoch: '2010er',
    drivetrain: 'Mittelmotor / Heckantrieb (MR Hybrid)',
    drivetrainShort: 'Heckantrieb (MR)',
    family: 'Ferrari Flaggschiffe',
    familyOrder: 5,
    predecessorId: 'ferrari-enzo',
    successorId: 'ferrari-sf90-stradale',
    preferWikiSummary: true,
    wikiTitle: 'LaFerrari',
    wikiFile: 'File:LaFerrari in Beverly Hills (14563979888).jpg',
    wikiFallbackFile: 'File:LaFerrari.jpg',
    specs: {
      hp: 963,
      kw: 708,
      torqueNm: 900,
      zeroToHundred: 2.9,
      topSpeedKmh: 350,
      weightKg: 1585,
      engine: '6,3 l V12-Saugmotor (800 PS, 9.250/min) + HY-KERS E-Motor (163 PS)',
      engineCode: 'Tipo F140FE',
      aspiration: 'Saugmotor + Elektro / Hybrid (HY-KERS)',
      redlineRpm: 9250,
      displacement: '6.262 cm³',
      transmission: '7-Gang F1-Doppelkupplungsgetriebe',
      weightDistribution: '41:59',
      dragCoefficient: '0,33',
      fuelConsumption: '14,2 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Maranello, Italien',
      productionCount: '499 Exemplare (+ 1 Charity-Exemplar)',
      originalPrice: 'ab 1.190.000 €',
      collectorValue: '3.800.000 – 4.900.000 €',
      designer: 'Flavio Manzoni (Centro Stile Ferrari)',
      funFact:
        'Die Sitze sind fest in das Carbon-Monocoque integriert und werden in Maranello individuell auf den Besitzer angepasst – statt der Sitzposition lassen sich Pedalerie und Lenkrad elektrisch verstellen.',
      rivals: [
        'Porsche 918 Spyder',
        'McLaren P1',
        'Koenigsegg Agera R',
      ],
    },
    history:
      'Als erster Ferrari mit vollständig im eigenen Centro Stile entworfenem Design und erstem Hybridantrieb der Markengeschichte bildete der LaFerrari zusammen mit dem Porsche 918 Spyder und McLaren P1 die legendäre „Holy Trinity“ der 2010er Jahre. Das aus der Formel 1 abgeleitete HY-KERS-System kombiniert einen bis 9.250/min kreischenden 6,3-Liter-V12-Sauger mit elektrischem Sofort-Drehmoment. Auf der Hausstrecke in Fiorano unterbot er den Enzo um volle fünf Sekunden und diente als Basis für das Track-Monster FXX-K.',
  },
  {
    id: 'ferrari-sf90-stradale',
    brand: 'Ferrari',
    model: 'SF90 Stradale',
    generation: 'Tipo F173',
    fullName: 'Ferrari SF90 Stradale',
    subtitle: '1.000 PS Plug-in-Hybrid-Speerspitze mit elektrischem Allradantrieb',
    years: '2019–2024',
    startYear: 2019,
    epoch: '2020er',
    drivetrain: 'Mittelmotor / Allradantrieb (e-AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'Ferrari Flaggschiffe',
    familyOrder: 6,
    predecessorId: 'ferrari-laferrari',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'Ferrari_SF90_Stradale',
    wikiFile: 'File:Ferrari SF90 Stradale (2021) (52571198763).jpg',
    wikiFallbackFile: 'File:Ferrari SF90 Stradale.jpg',
    specs: {
      hp: 1000,
      kw: 735,
      torqueNm: 800,
      zeroToHundred: 2.5,
      topSpeedKmh: 340,
      weightKg: 1670,
      engine: '4,0 l V8-Biturbo (780 PS) + 3 Elektromotoren (220 PS, Plug-in-Hybrid)',
      engineCode: 'Tipo F154FA',
      aspiration: 'Biturbo + Plug-in-Hybrid (3 E-Motoren)',
      redlineRpm: 8000,
      displacement: '3.990 cm³',
      transmission: '8-Gang F1-Doppelkupplungsgetriebe',
      weightDistribution: '45:55',
      dragCoefficient: '0,34',
      fuelConsumption: '6,1 L/100 km (WLTP gewichtet)',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Maranello, Italien',
      productionCount: 'Serienproduktion (ca. 3.000+ Exemplare)',
      originalPrice: 'ab 430.000 €',
      collectorValue: '440.000 – 580.000 €',
      designer: 'Flavio Manzoni (Centro Stile Ferrari)',
      funFact:
        'Das Achtgang-Doppelkupplungsgetriebe besitzt gar keinen mechanischen Rückwärtsgang mehr – der SF90 fährt ausschließlich rein elektrisch über die beiden vorderen E-Motoren rückwärts, um Gewicht zu sparen.',
      rivals: [
        'Lamborghini Revuelto',
        'McLaren 765LT',
        'Porsche 911 GT2 RS',
      ],
    },
    history:
      'Zum 90. Geburtstag der Scuderia Ferrari vorgestellt, sprengte der SF90 Stradale als erstes Serien-Plug-in-Hybrid-Modell aus Maranello die magische 1.000-PS-Grenze. Zwei Elektromotoren an der Vorderachse (RAC-e Torque Vectoring) und ein weiterer zwischen dem 780 PS starken V8-Biturbo und dem neuen Achtgang-Doppelkupplungsgetriebe katapultieren ihn in atemberaubenden 2,5 Sekunden auf Tempo 100. Dank aktiver „Shut-Off Gurney“-Aerodynamik am Heck übertraf er sogar den LaFerrari auf der Teststrecke in Fiorano.',
  },
  {
    id: 'bmw-1500-neue-klasse',
    brand: 'BMW',
    model: '1500 „Neue Klasse“',
    generation: 'Typ 115',
    fullName: 'BMW 1500 „Neue Klasse“',
    subtitle: 'Die sportliche Mittelklasse-Limousine, die BMW rettete',
    years: '1962–1966',
    startYear: 1962,
    epoch: '1960er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Neue Klasse & 3er',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-2002-turbo-e20',
    preferWikiSummary: true,
    wikiTitle: 'BMW_New_Class',
    wikiFile: 'File:BMW 1500 (1963) (52858551100).jpg',
    wikiFallbackFile: 'File:BMW 1500.jpg',
    specs: {
      hp: 80,
      kw: 59,
      torqueNm: 118,
      zeroToHundred: 15.0,
      topSpeedKmh: 150,
      weightKg: 1060,
      engine: '1,5 l Reihenvierzylinder-Saugmotor (M10), 8V',
      engineCode: 'M10B15 (M115)',
      aspiration: 'Saugmotor (Solex-Fallstromvergaser)',
      redlineRpm: 6000,
      displacement: '1.499 cm³',
      transmission: '4-Gang Schaltgetriebe',
      weightDistribution: '53:47',
      dragCoefficient: '0,44',
      fuelConsumption: '9,9 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '23.554 Exemplare (1500)',
      originalPrice: '9.485 DM (~4.850 €)',
      collectorValue: '28.000 – 48.000 €',
      designer: 'Wilhelm Hofmeister & Giovanni Michelotti',
      funFact:
        'Mit dem 1500 debütierte der weltberühmte „Hofmeister-Knick“ in der C-Säule, der bis heute ein zentrales Designmerkmal fast aller BMW-Modelle ist.',
      rivals: ['Alfa Romeo Giulia TI', 'Mercedes-Benz 190 (W110)', 'Ford Taunus 17M'],
    },
    history:
      'Auf der IAA 1961 enthüllt, begründete die „Neue Klasse“ das Segment der sportlichen Mittelklasse-Limousine und sicherte BMW das wirtschaftliche Überleben. Ihr neu konstruierter M10-Vierzylinder bildete über Jahrzehnte das Rückgrat der Marke bis hin zum Formel-1-Weltmeistermotor.',
  },
  {
    id: 'bmw-2002-turbo-e20',
    brand: 'BMW',
    model: '2002 turbo',
    generation: 'E20',
    fullName: 'BMW 2002 turbo (E20)',
    subtitle: 'Europas erstes Serienauto mit Abgasturbolader',
    years: '1973–1975',
    startYear: 1973,
    epoch: '1970er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Neue Klasse & 3er',
    familyOrder: 2,
    predecessorId: 'bmw-1500-neue-klasse',
    successorId: 'bmw-323i-e21',
    preferWikiSummary: false,
    wikiTitle: 'BMW_02_Series',
    wikiFile: 'File:BMW 2002 Turbo (2008-06-28) ret.jpg',
    wikiFallbackFile: 'File:BMW 2002 turbo (1).jpg',
    specs: {
      hp: 170,
      kw: 125,
      torqueNm: 240,
      zeroToHundred: 7.0,
      topSpeedKmh: 211,
      weightKg: 1080,
      engine: '2,0 l Reihenvierzylinder-Turbo (M10), KKK-Lader',
      engineCode: 'M31 (M10 Turbo)',
      aspiration: 'Turbolader (KKK, 0,55 bar, Kugelfischer-Einspritzung)',
      redlineRpm: 6400,
      displacement: '1.990 cm³',
      transmission: '4-Gang Schaltgetriebe (optional 5-Gang)',
      weightDistribution: '53:47',
      dragCoefficient: '0,41',
      fuelConsumption: '13,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '1.672 Exemplare',
      originalPrice: '18.720 DM (~9.570 €)',
      collectorValue: '115.000 – 185.000 €',
      designer: 'Georg Bertram & Manfred Rennen',
      funFact:
        'Der berühmte spiegelverkehrte „2002 turbo“-Schriftzug auf dem Frontspoiler sorgte mitten in der Ölkrise 1973 für politische Debatten und wurde ab Werk nur noch beigelegt.',
      rivals: ['Porsche 911 Carrera 2.7', 'Ford Capri RS 2600', 'Alfa Romeo 2000 GTV'],
    },
    history:
      'Als erstes europäisches Serienfahrzeug mit Abgasturbolader schockierte der 2002 turbo 1973 die Sportwagenwelt mit brutalem Schub und angenieteten Kotflügelverbreiterungen. Durch die einsetzende Ölkrise blieb die Stückzahl auf nur 1.672 Einheiten begrenzt.',
  },
  {
    id: 'bmw-323i-e21',
    brand: 'BMW',
    model: '323i',
    generation: 'E21',
    fullName: 'BMW 323i (E21)',
    subtitle: 'Der erste 3er BMW mit seidenweichem Reihensechszylinder',
    years: '1975–1983',
    startYear: 1975,
    epoch: '1970er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Neue Klasse & 3er',
    familyOrder: 3,
    predecessorId: 'bmw-2002-turbo-e20',
    successorId: 'bmw-m3-e30',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3_Series_(E21)',
    wikiFile: 'File:BMW E21 323i.jpg',
    wikiFallbackFile: 'File:BMW E21 front 20080726.jpg',
    specs: {
      hp: 143,
      kw: 105,
      torqueNm: 190,
      zeroToHundred: 8.7,
      topSpeedKmh: 190,
      weightKg: 1135,
      engine: '2,3 l Reihensechszylinder-Saugmotor (M20B23), 12V',
      engineCode: 'M20B23',
      aspiration: 'Saugmotor (Bosch K-Jetronic)',
      redlineRpm: 6400,
      displacement: '2.315 cm³',
      transmission: '4-Gang Schaltgetriebe (optional 5-Gang Schon-/Sportgetriebe)',
      weightDistribution: '54:46',
      dragCoefficient: '0,44',
      fuelConsumption: '11,4 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '137.107 Exemplare (323i)',
      originalPrice: 'ca. 22.850 DM (~11.680 €)',
      collectorValue: '28.000 – 52.000 €',
      designer: 'Paul Bracq',
      funFact:
        'Der E21 führte das zum Fahrer geneigte Cockpit ein und bot als 323i eine markante Doppelrohr-Auspuffanlage links und rechts sowie Scheibenbremsen an allen vier Rädern.',
      rivals: ['Alfa Romeo Alfetta GTV 2.0', 'Ford Capri 2.3 S', 'Volkswagen Golf GTI'],
    },
    history:
      'Als erster Vertreter der legendären 3er-Reihe löste der E21 die 02-Serie ab und brachte mit dem ab 1978 gebauten 323i erstmals einen Reihensechszylinder in die kompakte Mittelklasse. Sein agiles Fahrwerk und die Doppelscheinwerfer prägten das Markenimage nachhaltig.',
  },
  {
    id: 'bmw-m3-csl-e46',
    brand: 'BMW',
    model: 'M3 CSL',
    generation: 'E46',
    fullName: 'BMW M3 CSL (E46)',
    subtitle: 'Carbon-Airbox, 110 kg Diät und legendäres Ansauggeräusch',
    years: '2003',
    startYear: 2003,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M3',
    familyOrder: 4,
    predecessorId: 'bmw-m3-e46',
    successorId: 'bmw-m3-e92',
    preferWikiSummary: false,
    wikiTitle: 'BMW_3_Series_(E46)',
    wikiFile: 'File:Black BMW M3 CSL E46 fr.jpg',
    wikiFallbackFile: 'File:BMW M3 E46 Coupe.JPG',
    specs: {
      hp: 360,
      kw: 265,
      torqueNm: 370,
      zeroToHundred: 4.9,
      topSpeedKmh: 250,
      weightKg: 1385,
      engine: '3,2 l Hochdrehzahl-R6 (S54B32HP) mit Carbon-Airbox',
      engineCode: 'S54B32HP',
      aspiration: 'Saugmotor (Carbon-Airbox, 6 Einzeldrosseln)',
      redlineRpm: 8000,
      displacement: '3.246 cm³',
      transmission: '6-Gang SMG II mit Drivelogic',
      weightDistribution: '50:50',
      dragCoefficient: '0,33',
      fuelConsumption: '11,9 L/100 km',
      nuerburgringTime: '7:50 min (Sport Auto Supertest)',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: '1.383 Exemplare',
      originalPrice: '85.000 €',
      collectorValue: '125.000 – 195.000 €',
      designer: 'Ulf Weidhase (BMW M GmbH)',
      funFact:
        'Um exakt 110 kg gegenüber dem regulären M3 E46 einzusparen, erhielt der CSL ein Sichtcarbon-Dach, Dünnglas-Heckscheibe und sogar einen Kofferraumboden aus stabiler Wabenpappe.',
      rivals: ['Porsche 911 GT3 (996.2)', 'Ferrari 360 Challenge Stradale', 'Mercedes-Benz CLK DTM AMG'],
    },
    history:
      'Das Kürzel „Coupé Sport Leichtbau“ kehrte 2003 mit dem M3 CSL in Reinform zurück: Dank Carbon-Dach, Semi-Slicks und der ikonischen Carbon-Airbox brüllte der auf 360 PS erstarkte S54-Sechszylinder in 7:50 Minuten über die Nordschleife. Nur 1.383 Exemplare wurden gefertigt.',
  },
  {
    id: 'bmw-m3-e92',
    brand: 'BMW',
    model: 'M3',
    generation: 'E92',
    fullName: 'BMW M3 (E92)',
    subtitle: 'Der einzige Serien-M3 mit 8.400/min-V8-Saugmotor',
    years: '2007–2013',
    startYear: 2007,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M3',
    familyOrder: 5,
    predecessorId: 'bmw-m3-csl-e46',
    successorId: 'bmw-m3-f80',
    preferWikiSummary: false,
    wikiTitle: 'BMW_3_Series_(E90)',
    wikiFile: 'File:BMW M3 Coupe (E92).jpg',
    wikiFallbackFile: 'File:BMW E92 M3 front 20080726.jpg',
    specs: {
      hp: 420,
      kw: 309,
      torqueNm: 400,
      zeroToHundred: 4.8,
      topSpeedKmh: 250,
      weightKg: 1655,
      engine: '4,0 l Hochdrehzahl-V8-Saugmotor (S65B40), 32V',
      engineCode: 'S65B40',
      aspiration: 'Saugmotor (8 Einzeldrosselklappen)',
      redlineRpm: 8400,
      displacement: '3.999 cm³',
      transmission: '6-Gang Schaltgetriebe (optional 7-Gang M DKG)',
      weightDistribution: '51:49',
      dragCoefficient: '0,31',
      fuelConsumption: '12,4 L/100 km',
      nuerburgringTime: '8:05 min (Sport Auto Supertest)',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: '40.092 Exemplare (E92 Coupé)',
      originalPrice: 'ab 66.650 €',
      collectorValue: '42.000 – 72.000 €',
      designer: 'Marc Michael Markefka',
      funFact:
        'Der direkt vom M5-V10 abgeleitete S65-V8 war dank Aluminium-Silizium-Kurbelgehäuse rund 15 Kilogramm leichter als der Vorgänger-Reihensechszylinder aus dem E46.',
      rivals: ['Mercedes-Benz C 63 AMG (W204)', 'Audi RS 5 (8T)', 'Lexus IS F'],
    },
    history:
      'Als bislang einziger Serien-M3 setzte die vierte Generation auf einen frei saugenden V8 mit acht Einzeldrosselklappen und einer Nenndrehzahl bis 8.400 U/min. Serienmäßiges Carbon-Dach und charakteristischer Powerdome machten das E92 Coupé zur zeitlosen Klang-Ikone.',
  },
  {
    id: 'bmw-m3-f80',
    brand: 'BMW',
    model: 'M3',
    generation: 'F80',
    fullName: 'BMW M3 (F80)',
    subtitle: 'Rückkehr zum Reihensechszylinder – erstmals mit Biturbo-Power',
    years: '2014–2018',
    startYear: 2014,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M3',
    familyOrder: 6,
    predecessorId: 'bmw-m3-e92',
    successorId: 'bmw-m3-competition-g80',
    preferWikiSummary: false,
    wikiTitle: 'BMW_3_Series_(F30)',
    wikiFile: 'File:2015 BMW M3 (F80) sedan.jpg',
    wikiFallbackFile: 'File:BMW F80 M3 front.jpg',
    specs: {
      hp: 431,
      kw: 317,
      torqueNm: 550,
      zeroToHundred: 4.1,
      topSpeedKmh: 250,
      weightKg: 1595,
      engine: '3,0 l Reihensechszylinder-Biturbo (S55B30), 24V',
      engineCode: 'S55B30',
      aspiration: 'Biturbo (2x Mono-Scroll-Lader, Wasser-LLK)',
      redlineRpm: 7600,
      displacement: '2.979 cm³',
      transmission: '7-Gang M DKG (optional 6-Gang Schaltgetriebe)',
      weightDistribution: '51:49',
      dragCoefficient: '0,34',
      fuelConsumption: '8,3 L/100 km',
      nuerburgringTime: '7:52 min (Sport Auto)',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: '34.677 Exemplare',
      originalPrice: 'ab 71.500 €',
      collectorValue: '48.000 – 75.000 €',
      designer: 'Christopher Weil',
      funFact:
        'Erstmals wurde das Coupé als eigenständiger M4 ausgegliedert, sodass der F80 ausschließlich als muskulös verbreiterte Viertürer-Limousine mit Carbon-Dach und Carbon-Kardanwelle erschien.',
      rivals: ['Mercedes-AMG C 63 (W205)', 'Alfa Romeo Giulia Quadrifoglio', 'Audi RS 4 Avant (B9)'],
    },
    history:
      'Mit dem F80 vollzog die M GmbH den Wechsel zur Turboaufladung und senkte gleichzeitig das Gewicht gegenüber dem E90 durch massiven Einsatz von Carbon und Aluminium. Seine enorme Drehmomentwelle von 550 Nm ab 1.850/min definierte die moderne M-Performance neu.',
  },
  {
    id: 'bmw-m3-competition-g80',
    brand: 'BMW',
    model: 'M3 Competition',
    generation: 'G80',
    fullName: 'BMW M3 Competition (G80)',
    subtitle: '510 PS S58-Biturbo mit optionalem M xDrive Allradantrieb',
    years: '2021–heute',
    startYear: 2021,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive / FR)',
    drivetrainShort: 'Allrad / Heck (AWD)',
    family: 'BMW M3',
    familyOrder: 7,
    predecessorId: 'bmw-m3-f80',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_M3',
    wikiFile: 'File:BMW G80 M3 Competition.jpg',
    wikiFallbackFile: 'File:BMW M3 Competition (G80) IMG 4046.jpg',
    specs: {
      hp: 510,
      kw: 375,
      torqueNm: 650,
      zeroToHundred: 3.5,
      topSpeedKmh: 290,
      weightKg: 1780,
      engine: '3,0 l Reihensechszylinder-Biturbo (S58B30T0), 24V',
      engineCode: 'S58B30T0',
      aspiration: 'Biturbo (2x Mono-Scroll-Lader, 3D-gedruckter Zylinderkopf)',
      redlineRpm: 7200,
      displacement: '2.993 cm³',
      transmission: '8-Gang M Steptronic mit Drivelogic',
      weightDistribution: '52:48',
      dragCoefficient: '0,34',
      fuelConsumption: '10,1 L/100 km',
      nuerburgringTime: '7:28,76 min (M3 CS / Touring-Basis)',
      productionLocation: 'München, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 94.200 €',
      collectorValue: '75.000 – 105.000 €',
      designer: 'Domagoj Dukec & Oliver Heilmer',
      funFact:
        'Erstmals in der M3-Geschichte ist mit M xDrive ein Allradantrieb verfügbar, der sich per Knopfdruck komplett in einen reinen 2WD-Heckantriebs-Modus umschalten lässt.',
      rivals: ['Alfa Romeo Giulia Quadrifoglio', 'Mercedes-AMG C 63 S E Performance', 'Audi RS 4 Competition'],
    },
    history:
      'Trotz polarisierender vertikaler Doppelniere überzeugte der G80 M3 Competition Fachpresse und Trackday-Fahrer mit überragender Vorderachs-Präzision und standfestem S58-Biturbo. Als M3 Touring erfüllte er zudem erstmals den jahrzehntelangen Wunsch nach einem Serien-Kombi.',
  },
  {
    id: 'bmw-130i-e87',
    brand: 'BMW',
    model: '130i',
    generation: 'E87',
    fullName: 'BMW 130i (E87)',
    subtitle: 'Der einzigartige Kompakt-Hatchback mit Reihensechszylinder & Heckantrieb',
    years: '2005–2011',
    startYear: 2005,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 1er',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-m135i-f20',
    preferWikiSummary: true,
    wikiTitle: 'BMW_1_Series_(E87)',
    wikiFile: 'File:BMW 130i E87.jpg',
    wikiFallbackFile: 'File:BMW 1 Series E87.jpg',
    specs: {
      hp: 265,
      kw: 195,
      torqueNm: 315,
      zeroToHundred: 6.1,
      topSpeedKmh: 250,
      weightKg: 1450,
      engine: '3,0 l Reihensechszylinder-Saugmotor (N52B30), Valvetronic',
      engineCode: 'N52B30',
      aspiration: 'Saugmotor (Magnesium-Alu-Verbundblock, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.996 cm³',
      transmission: '6-Gang Schaltgetriebe (optional 6-Gang Automatik)',
      weightDistribution: '50:50',
      dragCoefficient: '0,31',
      fuelConsumption: '9,2 L/100 km',
      nuerburgringTime: '8:38 min (Sport Auto)',
      productionLocation: 'Regensburg & Leipzig, Deutschland',
      productionCount: 'ca. 28.000 Exemplare (geschätzt)',
      originalPrice: 'ab 32.500 €',
      collectorValue: '15.000 – 26.000 €',
      designer: 'Chris Chapman (unter Chris Bangle)',
      funFact:
        'Der 130i war weltweit der einzige Fünftürer der Kompaktklasse mit längs eingebautem Reihensechszylinder-Saugmotor, 50:50-Gewichtsverteilung und reinem Heckantrieb.',
      rivals: ['VW Golf V R32', 'Audi S3 (8P)', 'Alfa Romeo 147 GTA'],
    },
    history:
      'Während die gesamte Kompaktklasse auf Frontantrieb setzte, brachte BMW 2005 mit dem 130i E87 einen 265 PS starken Dreiliter-Saugmotor mit Hinterradantrieb ins Steilheck-Format. Dank drehfreudigem N52-Triebwerk gilt er heute als gefragter Youngtimer für Puristen.',
  },
  {
    id: 'bmw-1er-m-coupe-e82',
    brand: 'BMW',
    model: '1er M Coupé',
    generation: 'E82',
    fullName: 'BMW 1er M Coupé (E82)',
    subtitle: 'Das streng limitierte Skunkworks-Meisterstück mit breiten Hüften',
    years: '2011',
    startYear: 2011,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 1er M & M2',
    familyOrder: 1,
    predecessorId: 'bmw-130i-e87',
    successorId: 'bmw-m2-competition-f87',
    preferWikiSummary: true,
    wikiTitle: 'BMW_1_Series_(E87)',
    wikiFile: 'File:BMW 1M Coupe Valencia Orange.jpg',
    wikiFallbackFile: 'File:BMW 1 Series M Coupe.jpg',
    specs: {
      hp: 340,
      kw: 250,
      torqueNm: 450,
      zeroToHundred: 4.9,
      topSpeedKmh: 250,
      weightKg: 1495,
      engine: '3,0 l Reihensechszylinder-Biturbo (N54B30TO), Overboost 500 Nm',
      engineCode: 'N54B30TO',
      aspiration: 'Biturbo (2x Turbolader + 50 Nm Overboost)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '6-Gang Schaltgetriebe',
      weightDistribution: '52:48',
      dragCoefficient: '0,37',
      fuelConsumption: '9,6 L/100 km',
      nuerburgringTime: '8:15 min (Sport Auto Supertest)',
      productionLocation: 'Leipzig, Deutschland',
      productionCount: '6.309 Exemplare',
      originalPrice: 'ab 50.500 €',
      collectorValue: '62.000 – 95.000 €',
      designer: 'Christopher Weil',
      funFact:
        'Um den historischen Namen M1 nicht zu verwässern, taufte BMW den Wagen offiziell „1er M Coupé“ – und verpasste ihm kurzerhand die komplette Hinterachse und Bremsanlage des M3 E92.',
      rivals: ['Audi TT RS (8J)', 'Porsche Cayman R (987)', 'Nissan 370Z'],
    },
    history:
      'In Rekordzeit von einem kleinen Team der M GmbH entwickelt, kombinierte das 1er M Coupé den kurzen Radstand des E82 mit der breiten Spur des M3 E92 und einem handschaltbaren N54-Biturbo. Nur ein einziges Jahr gebaut, stieg sein Sammlerwert rasch über den Neupreis.',
  },
  {
    id: 'bmw-m135i-f20',
    brand: 'BMW',
    model: 'M135i',
    generation: 'F20',
    fullName: 'BMW M135i (F20)',
    subtitle: 'M Performance Turbo-Sechszylinder im kompakten Hecktriebler',
    years: '2012–2016',
    startYear: 2012,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 1er',
    familyOrder: 2,
    predecessorId: 'bmw-130i-e87',
    successorId: 'bmw-m135i-xdrive-f40',
    preferWikiSummary: true,
    wikiTitle: 'BMW_1_Series_(F20)',
    wikiFile: 'File:BMW M135i F20.jpg',
    wikiFallbackFile: 'File:BMW 1 Series F20.jpg',
    specs: {
      hp: 320,
      kw: 235,
      torqueNm: 450,
      zeroToHundred: 4.9,
      topSpeedKmh: 250,
      weightKg: 1500,
      engine: '3,0 l Reihensechszylinder-Turbo (N55B30O0), TwinScroll',
      engineCode: 'N55B30O0',
      aspiration: 'Single-Turbo (Twin-Scroll, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '6-Gang Schaltgetriebe (optional 8-Gang ZF Automatik)',
      weightDistribution: '52:48',
      dragCoefficient: '0,33',
      fuelConsumption: '8,0 L/100 km',
      nuerburgringTime: '8:18 min (Sport Auto Supertest)',
      productionLocation: 'Regensburg & Leipzig, Deutschland',
      productionCount: 'Großserie (M Performance)',
      originalPrice: 'ab 39.850 €',
      collectorValue: '19.000 – 30.000 €',
      designer: 'Nicolas Huet',
      funFact:
        'Der F20 M135i war das allererste M-Performance-Benzinmodell überhaupt und bildete mit seinem Facelift-Bruder M140i den Schlusspunkt der Sechszylinder-Heckantriebs-Ära im 1er.',
      rivals: ['Mercedes-Benz A 45 AMG (W176)', 'Audi S3 (8V)', 'VW Golf VII R'],
    },
    history:
      'Als erster M-Performance-Benziner überbrückte der M135i ab 2012 die Lücke zwischen Serie und Vollblut-M-Modell. Mit 320 PS (ab 2015: 326 PS), bärenstarkem Drehmoment und Hinterradantrieb bot er eine einzigartige Balance aus Alltagskomfort und Querdynamik.',
  },
  {
    id: 'bmw-m135i-xdrive-f40',
    brand: 'BMW',
    model: 'M135i xDrive',
    generation: 'F40',
    fullName: 'BMW M135i xDrive (F40)',
    subtitle: 'Der radikale Plattformwechsel auf Turbo-Vierzylinder & Allrad',
    years: '2019–2024',
    startYear: 2019,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW 1er',
    familyOrder: 3,
    predecessorId: 'bmw-m135i-f20',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_1_Series_(F40)',
    wikiFile: 'File:BMW M135i xDrive F40.jpg',
    wikiFallbackFile: 'File:BMW 1 Series F40.jpg',
    specs: {
      hp: 306,
      kw: 225,
      torqueNm: 450,
      zeroToHundred: 4.8,
      topSpeedKmh: 250,
      weightKg: 1600,
      engine: '2,0 l Reihenvierzylinder-Turbo (B48A20T1), 16V',
      engineCode: 'B48A20T1',
      aspiration: 'Single-Turbo (Twin-Scroll, 2,0 bar Ladedruck)',
      redlineRpm: 6500,
      displacement: '1.998 cm³',
      transmission: '8-Gang Steptronic Sport mit Torsen-Sperre vorn',
      weightDistribution: '59:41',
      dragCoefficient: '0,34',
      fuelConsumption: '7,4 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Leipzig & Regensburg, Deutschland',
      productionCount: 'Großserie',
      originalPrice: 'ab 48.900 €',
      collectorValue: '29.000 – 44.000 €',
      designer: 'Sébastien Ingrassia',
      funFact:
        'Sein B48A20T1 war bei Markteinführung der stärkste Vierzylindermotor der BMW-Unternehmensgeschichte und übernahm die Traktionskontrolle ARB direkt vom Elektroauto i3s.',
      rivals: ['Mercedes-AMG A 35 4MATIC', 'Audi S3 (8Y)', 'VW Golf VIII R'],
    },
    history:
      'Mit der dritten 1er-Generation F40 verabschiedete sich BMW vom Heckantrieb zugunsten der UKL2-Front-/Allradplattform für mehr Innenraum. Der M135i xDrive kompensierte dies mit 306 PS, mechanischer Torsen-Vorderachssperre und hoher Allwetter-Traktion.',
  },
  {
    id: 'bmw-m2-competition-f87',
    brand: 'BMW',
    model: 'M2 Competition',
    generation: 'F87',
    fullName: 'BMW M2 Competition (F87)',
    subtitle: 'Kompaktes Traum-Coupé mit echtem M3/M4-S55-Biturbo',
    years: '2018–2021',
    startYear: 2018,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 1er M & M2',
    familyOrder: 2,
    predecessorId: 'bmw-1er-m-coupe-e82',
    successorId: 'bmw-m2-g87',
    preferWikiSummary: false,
    wikiTitle: 'BMW_2_Series_(F22)',
    wikiFile: 'File:BMW M2 Competition (F87) IMG 3628.jpg',
    wikiFallbackFile: 'File:BMW M2 Competition F87.jpg',
    specs: {
      hp: 410,
      kw: 302,
      torqueNm: 550,
      zeroToHundred: 4.2,
      topSpeedKmh: 280,
      weightKg: 1625,
      engine: '3,0 l Reihensechszylinder-Biturbo (S55B30), 24V',
      engineCode: 'S55B30',
      aspiration: 'Biturbo (2x Mono-Scroll-Lader)',
      redlineRpm: 7600,
      displacement: '2.979 cm³',
      transmission: '6-Gang Schaltgetriebe (optional 7-Gang M DKG)',
      weightDistribution: '52:48',
      dragCoefficient: '0,35',
      fuelConsumption: '9,9 L/100 km',
      nuerburgringTime: '7:52,36 min (Sport Auto Supertest)',
      productionLocation: 'Leipzig, Deutschland',
      productionCount: 'ca. 28.000 Exemplare (Competition)',
      originalPrice: 'ab 61.900 €',
      collectorValue: '48.000 – 68.000 €',
      designer: 'Hussein Al-Attar',
      funFact:
        'Neben dem S55-Motor übernahm der M2 Competition auch die markante 1,5 kg leichte CFK-Domstrebe aus dem M4, die die Vorderachspräzision spürbar schärfte.',
      rivals: ['Porsche 718 Cayman GTS', 'Audi TT RS (8S)', 'Mercedes-AMG CLA 45 S'],
    },
    history:
      'Als Nachfolger des regulären F87 M2 erhielt der M2 Competition 2018 das vollwertige S55-Biturbo-Triebwerk samt Kühlpaket aus dem M4. Mit kompakten Abmessungen, klassischer Handschaltung und spielerischem Heck gilt er als moderner M-Klassiker.',
  },
  {
    id: 'bmw-m2-g87',
    brand: 'BMW',
    model: 'M2',
    generation: 'G87',
    fullName: 'BMW M2 (G87)',
    subtitle: 'Kantiges Design und 460 PS S58-Biturbo auf M4-Technikbasis',
    years: '2023–heute',
    startYear: 2023,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 1er M & M2',
    familyOrder: 3,
    predecessorId: 'bmw-m2-competition-f87',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_M2',
    wikiFile: 'File:2023 BMW M2 (G87).jpg',
    wikiFallbackFile: 'File:BMW G87 M2.jpg',
    specs: {
      hp: 460,
      kw: 338,
      torqueNm: 550,
      zeroToHundred: 4.1,
      topSpeedKmh: 285,
      weightKg: 1775,
      engine: '3,0 l Reihensechszylinder-Biturbo (S58B30T0), 24V',
      engineCode: 'S58B30T0',
      aspiration: 'Biturbo (2x Mono-Scroll-Lader)',
      redlineRpm: 7200,
      displacement: '2.993 cm³',
      transmission: '8-Gang M Steptronic (optional 6-Gang Schaltgetriebe)',
      weightDistribution: '52:48',
      dragCoefficient: '0,34',
      fuelConsumption: '9,8 L/100 km',
      nuerburgringTime: '7:38,706 min (Werkszeit, Jörg Weidinger)',
      productionLocation: 'San Luis Potosí, Mexiko',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 72.800 €',
      collectorValue: '65.000 – 82.000 €',
      designer: 'Jose Alberto Casas Peña',
      funFact:
        'Der G87 ist der letzte rein verbrennergetriebene BMW M ohne jede Hybridisierung und unterbot auf der Nordschleife den Vorgänger M2 Competition um mehr als 13 Sekunden.',
      rivals: ['Porsche 718 Cayman GTS 4.0', 'Toyota GR Supra 3.0', 'Audi RS 3 Limousine'],
    },
    history:
      'Auf der verkürzten CLAR-Plattform des G82 M4 aufgebaut, übernimmt die zweite M2-Generation Achsen, Bremsen und den gewaltigen S58-Biturbo (ab 2024 sogar 480 PS). Trotz höherem Gewicht glänzt er mit extremer Traktion und optionalem Handschaltgetriebe.',
  },
  {
    id: 'bmw-m4-gts-f82',
    brand: 'BMW',
    model: 'M4 GTS',
    generation: 'F82',
    fullName: 'BMW M4 GTS (F82)',
    subtitle: 'Track-Tool mit Wassereinspritzung und OLED-Rückleuchten',
    years: '2016',
    startYear: 2016,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M4',
    familyOrder: 1,
    predecessorId: 'bmw-m3-e92',
    successorId: 'bmw-m4-csl-g82',
    preferWikiSummary: false,
    wikiTitle: 'BMW_4_Series_(F32)',
    wikiFile: 'File:BMW M4 GTS F82.jpg',
    wikiFallbackFile: 'File:BMW M4 (F82).jpg',
    specs: {
      hp: 500,
      kw: 368,
      torqueNm: 600,
      zeroToHundred: 3.8,
      topSpeedKmh: 305,
      weightKg: 1585,
      engine: '3,0 l R6-Biturbo (S55B30) mit Wassereinspritzung',
      engineCode: 'S55B30 (Water Injection)',
      aspiration: 'Biturbo + Saugrohr-Wassereinspritzung',
      redlineRpm: 7600,
      displacement: '2.979 cm³',
      transmission: '7-Gang M DKG',
      weightDistribution: '52:48',
      dragCoefficient: '0,36',
      fuelConsumption: '8,5 L/100 km',
      nuerburgringTime: '7:27,88 min (Werkszeit)',
      productionLocation: 'München & Garching, Deutschland',
      productionCount: '700 Exemplare (+ 103 Sondermodelle)',
      originalPrice: '142.600 €',
      collectorValue: '115.000 – 160.000 €',
      designer: 'BMW M GmbH',
      funFact:
        'Ein 5-Liter-Wassertank im Kofferraum sprüht bei Volllast feinen Wassernebel in den Sammler, senkt die Ansaugtemperatur um bis zu 25 °C und ermöglicht 500 PS ohne Klopfgefahr.',
      rivals: ['Porsche 911 GT3 (991.1)', 'Mercedes-AMG GT R', 'Jaguar XE SV Project 8'],
    },
    history:
      'Zum 30. Geburtstag des M3 enthüllt, feierte der streng limitierte M4 GTS gleich zwei Weltpremieren im Serienbau: Wassereinspritzung im Turbomotor und serienmäßige OLED-Rückleuchten. Mit Überrollbügel, Gewindefahrwerk und 7:28 min auf der Nordschleife war er ein radikales Rennstreckengerät.',
  },
  {
    id: 'bmw-m4-csl-g82',
    brand: 'BMW',
    model: 'M4 CSL',
    generation: 'G82',
    fullName: 'BMW M4 CSL (G82)',
    subtitle: '550 PS, 100 kg weniger Gewicht und schnellster Serien-BMW aller Zeiten',
    years: '2022',
    startYear: 2022,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M4',
    familyOrder: 2,
    predecessorId: 'bmw-m4-gts-f82',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_M4',
    wikiFile: 'File:BMW M4 CSL G82.jpg',
    wikiFallbackFile: 'File:BMW M4 (G82).jpg',
    specs: {
      hp: 550,
      kw: 405,
      torqueNm: 650,
      zeroToHundred: 3.7,
      topSpeedKmh: 307,
      weightKg: 1625,
      engine: '3,0 l Reihensechszylinder-Biturbo (S58B30T0), 2,1 bar',
      engineCode: 'S58B30T0 (CSL)',
      aspiration: 'Biturbo (2,1 bar Ladedruck, Titan-Endschalldämpfer)',
      redlineRpm: 7200,
      displacement: '2.993 cm³',
      transmission: '8-Gang M Steptronic',
      weightDistribution: '53:47',
      dragCoefficient: '0,35',
      fuelConsumption: '10,1 L/100 km',
      nuerburgringTime: '7:18,137 min (Werkszeit, 20,8 km)',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '1.000 Exemplare',
      originalPrice: '165.200 €',
      collectorValue: '155.000 – 210.000 €',
      designer: 'BMW M GmbH',
      funFact:
        'Durch Entfall der Rückbank, Carbon-Vollschalensitze, CFK-Motorhaube, Titan-Auspuff und Laserlicht-Akzente in Gelb sparte BMW exakt 100 kg gegenüber dem M4 Competition ein.',
      rivals: ['Porsche 911 GT3 (992)', 'Alfa Romeo Giulia GTAm', 'Mercedes-AMG GT Black Series'],
    },
    history:
      'Pünktlich zum 50-jährigen Bestehen der BMW M GmbH belebte der auf 1.000 Stück limitierte M4 CSL das legendäre Leichtbau-Kürzel neu. Mit 550 PS rein an der Hinterachse und 7:18,137 Minuten wurde er zum bis dato schnellsten Serien-BMW auf der Nürburgring-Nordschleife.',
  },
  {
    id: 'bmw-z1-e30z',
    brand: 'BMW',
    model: 'Z1',
    generation: 'E30/Z',
    fullName: 'BMW Z1 (E30/Z)',
    subtitle: 'Futuristischer Technikträger mit elektrisch versenkbaren Türen',
    years: '1989–1991',
    startYear: 1989,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Roadster & Z-Reihe',
    familyOrder: 2,
    predecessorId: 'bmw-328-roadster',
    successorId: 'bmw-z3-m-coupe-e36-8',
    preferWikiSummary: true,
    wikiTitle: 'BMW_Z1',
    wikiFile: 'File:BMW Z1 (1990).jpg',
    wikiFallbackFile: 'File:BMW Z1.jpg',
    specs: {
      hp: 170,
      kw: 125,
      torqueNm: 222,
      zeroToHundred: 7.9,
      topSpeedKmh: 225,
      weightKg: 1250,
      engine: '2,5 l Reihensechszylinder-Saugmotor (M20B25), 12V',
      engineCode: 'M20B25',
      aspiration: 'Saugmotor (Bosch Motronic)',
      redlineRpm: 6500,
      displacement: '2.494 cm³',
      transmission: '5-Gang Schaltgetriebe (Getrag 260)',
      weightDistribution: '49:51',
      dragCoefficient: '0,36',
      fuelConsumption: '9,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '8.000 Exemplare',
      originalPrice: '83.000 DM (~42.440 €)',
      collectorValue: '55.000 – 95.000 €',
      designer: 'Harm Lagaay (BMW Technik GmbH)',
      funFact:
        'Alle Kunststoff-Außenhautteile lassen sich theoretisch in rund 40 Minuten komplett gegen eine andere Farbe tauschen – und man darf völlig legal mit versenkten Türen fahren.',
      rivals: ['Alfa Romeo Spider (Serie 4)', 'Mercedes-Benz 300 SL (R129)', 'Mazda MX-5 (NA)'],
    },
    history:
      'Als erstes Projekt der neu gegründeten BMW Technik GmbH läutete der Z1 die moderne Z-Reihe („Zukunft“) ein. Neben den spektakulären versenkbaren Türen führte er erstmals die Z-Hinterachse ein, die später das Handling des 3er E36 revolutionierte.',
  },
  {
    id: 'bmw-z3-m-coupe-e36-8',
    brand: 'BMW',
    model: 'Z3 M Coupé',
    generation: 'E36/8',
    fullName: 'BMW Z3 M Coupé (E36/8)',
    subtitle: 'Der legendäre „Turnschuh“ mit M3-Power und extrem steifer Karosserie',
    years: '1998–2002',
    startYear: 1998,
    epoch: '1990er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Roadster & Z-Reihe',
    familyOrder: 3,
    predecessorId: 'bmw-z1-e30z',
    successorId: 'bmw-z8-e52',
    preferWikiSummary: true,
    wikiTitle: 'BMW_M_Coupé_and_Roadster',
    wikiFile: 'File:BMW M Coupe (E36-8).jpg',
    wikiFallbackFile: 'File:BMW Z3 M Coupe.jpg',
    specs: {
      hp: 321,
      kw: 236,
      torqueNm: 350,
      zeroToHundred: 5.4,
      topSpeedKmh: 250,
      weightKg: 1465,
      engine: '3,2 l Reihensechszylinder-Saugmotor (S50B32 / ab 2001 S54)',
      engineCode: 'S50B32 / S54B32',
      aspiration: 'Saugmotor (6 Einzeldrosseln)',
      redlineRpm: 7600,
      displacement: '3.201 cm³',
      transmission: '5-Gang Schaltgetriebe',
      weightDistribution: '51:49',
      dragCoefficient: '0,37',
      fuelConsumption: '11,1 L/100 km',
      nuerburgringTime: '8:22 min (Sport Auto Supertest)',
      productionLocation: 'Spartanburg, USA',
      productionCount: '6.291 Exemplare',
      originalPrice: 'ca. 94.000 DM (~48.060 €)',
      collectorValue: '55.000 – 115.000 €',
      designer: 'Burkhard Göschel & Joji Nagashima',
      funFact:
        'Das Shooting-Brake-Coupé entstand zunächst als heimliches Feierabendprojekt von BMW-Ingenieuren, die den Z3 Roadster massiv versteifen wollten – die Verwindungssteifigkeit verdreifachte sich fast.',
      rivals: ['Porsche 911 Carrera (996)', 'TVR Cerbera', 'Audi TT 1.8T quattro'],
    },
    history:
      'Aufgrund seiner unverwechselbaren Shooting-Brake-Silhouette liebevoll „Turnschuh“ genannt, zählt das Z3 M Coupé heute zu den kultigsten BMW M aller Zeiten. Mit kurzem Radstand, mechanischer Differenzialsperre und erst dem S50-, später dem S54-Motor fordert es echte Fahrerhände.',
  },
  {
    id: 'bmw-z8-e52',
    brand: 'BMW',
    model: 'Z8',
    generation: 'E52',
    fullName: 'BMW Z8 (E52)',
    subtitle: 'Handgefertigte Aluminium-Skulptur mit M5-V8 und Bond-Kultstatus',
    years: '2000–2003',
    startYear: 2000,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Roadster & Z-Reihe',
    familyOrder: 4,
    predecessorId: 'bmw-z3-m-coupe-e36-8',
    successorId: 'bmw-z4-m-coupe-e86',
    preferWikiSummary: true,
    wikiTitle: 'BMW_Z8',
    wikiFile: 'File:BMW Z8 (E52).jpg',
    wikiFallbackFile: 'File:BMW Z8.jpg',
    specs: {
      hp: 400,
      kw: 294,
      torqueNm: 500,
      zeroToHundred: 4.7,
      topSpeedKmh: 250,
      weightKg: 1585,
      engine: '4,9 l V8-Saugmotor (S62B50), 32V, Doppel-VANOS',
      engineCode: 'S62B50',
      aspiration: 'Saugmotor (8 Einzeldrosseln)',
      redlineRpm: 7000,
      displacement: '4.941 cm³',
      transmission: '6-Gang Schaltgetriebe (Getrag 420G)',
      weightDistribution: '50:50',
      dragCoefficient: '0,38',
      fuelConsumption: '14,5 L/100 km',
      nuerburgringTime: '8:15 min (Sport Auto Supertest)',
      productionLocation: 'Dingolfing & München, Deutschland',
      productionCount: '5.703 Exemplare',
      originalPrice: '235.000 DM (~120.150 €)',
      collectorValue: '210.000 – 320.000 €',
      designer: 'Henrik Fisker (unter Chris Bangle)',
      funFact:
        'BMW garantierte Käufern des Z8 eine Ersatzteilversorgung von mindestens 50 Jahren; für den James-Bond-Film „Die Welt ist nicht genug“ entstanden vor Serienstart spezielle Stunt-Nachbauten.',
      rivals: ['Ferrari 360 Spider', 'Aston Martin DB7 Vantage Volante', 'Mercedes-Benz SL 55 AMG'],
    },
    history:
      'Als Hommage an den legendären BMW 507 von 1956 vereinte der Z8 einen handgefertigten Aluminium-Spaceframe mit dem 400 PS starken S62-V8 aus dem M5 E39. Sein zeitloses Retro-Design von Henrik Fisker machte ihn vom ersten Tag an zur gesuchten Sammler-Ikone.',
  },
  {
    id: 'bmw-z4-m-coupe-e86',
    brand: 'BMW',
    model: 'Z4 M Coupé',
    generation: 'E86',
    fullName: 'BMW Z4 M Coupé (E86)',
    subtitle: 'Hydraulische Lenkung, S54-Hochdrehzahl-R6 und kompromisslose Agilität',
    years: '2006–2008',
    startYear: 2006,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Roadster & Z-Reihe',
    familyOrder: 5,
    predecessorId: 'bmw-z8-e52',
    successorId: 'bmw-z4-sdrive35is-e89',
    preferWikiSummary: false,
    wikiTitle: 'BMW_Z4_(E85)',
    wikiFile: 'File:2007 BMW Z4 M Coupe Black.jpg',
    wikiFallbackFile: 'File:BMW Z4 Coupé front.JPG',
    specs: {
      hp: 343,
      kw: 252,
      torqueNm: 365,
      zeroToHundred: 5.0,
      topSpeedKmh: 250,
      weightKg: 1495,
      engine: '3,2 l Hochdrehzahl-Reihensechszylinder (S54B32), 24V',
      engineCode: 'S54B32',
      aspiration: 'Saugmotor (6 Einzeldrosseln, Doppel-VANOS)',
      redlineRpm: 8000,
      displacement: '3.246 cm³',
      transmission: '6-Gang Schaltgetriebe',
      weightDistribution: '50:50',
      dragCoefficient: '0,35',
      fuelConsumption: '12,1 L/100 km',
      nuerburgringTime: '8:15 min (Sport Auto Supertest)',
      productionLocation: 'Spartanburg, USA',
      productionCount: '4.275 Exemplare',
      originalPrice: 'ab 55.900 €',
      collectorValue: '42.000 – 72.000 €',
      designer: 'Tomasz Sycha (unter Anders Warming)',
      funFact:
        'Während die regulären Z4 E85/E86 eine elektrische Servolenkung nutzten, baute die M GmbH für das Z4 M Coupé eigens wieder eine hydraulische Lenkung ein – für ungefiltertes Feedback.',
      rivals: ['Porsche Cayman S (987)', 'Nissan 350Z', 'Audi TT 3.2 quattro'],
    },
    history:
      'Als geistiger Erbe des Z3 M Coupé erhielt das Z4 M Coupé den gefeierten 343-PS-S54-Motor und die Hochleistungsbremsen des M3 CSL. Mit seiner extrem steifen Fastback-Karosserie und nur 4.275 gebauten Exemplaren gehört es zu den puristischsten Sportcoupés der 2000er.',
  },
  {
    id: 'bmw-z4-sdrive35is-e89',
    brand: 'BMW',
    model: 'Z4 sDrive35is',
    generation: 'E89',
    fullName: 'BMW Z4 sDrive35is (E89)',
    subtitle: 'Klappdach-Roadster mit 340 PS N54-Biturbo und 7-Gang-DKG',
    years: '2010–2016',
    startYear: 2010,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Roadster & Z-Reihe',
    familyOrder: 6,
    predecessorId: 'bmw-z4-m-coupe-e86',
    successorId: 'bmw-z4-m40i-g29',
    preferWikiSummary: true,
    wikiTitle: 'BMW_Z4_(E89)',
    wikiFile: 'File:BMW Z4 sDrive35is E89.jpg',
    wikiFallbackFile: 'File:BMW Z4 (E89).jpg',
    specs: {
      hp: 340,
      kw: 250,
      torqueNm: 450,
      zeroToHundred: 4.8,
      topSpeedKmh: 250,
      weightKg: 1600,
      engine: '3,0 l Reihensechszylinder-Biturbo (N54B30TO), Overboost 500 Nm',
      engineCode: 'N54B30TO',
      aspiration: 'Biturbo (2x Turbolader + 50 Nm Overboost)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '7-Gang Doppelkupplungsgetriebe (DKG)',
      weightDistribution: '49:51',
      dragCoefficient: '0,35',
      fuelConsumption: '9,0 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: 'ca. 11.000 Exemplare (35is geschätzt)',
      originalPrice: 'ab 56.750 €',
      collectorValue: '28.000 – 45.000 €',
      designer: 'Juliane Blasi & Nadya Arnaout',
      funFact:
        'Der Z4 E89 war der erste BMW überhaupt, dessen Exterieur und Interieur vollständig von zwei Designerinnen entworfen wurden – und der einzige Z4 mit zweiteiligem Aluminium-Klappdach.',
      rivals: ['Mercedes-Benz SLK 55 AMG (R172)', 'Porsche Boxster S (987/981)', 'Audi TTS Roadster'],
    },
    history:
      'Da BMW beim E89 auf einen echten Z4 M verzichtete, übernahm ab 2010 der sDrive35is mit dem 340-PS-Biturbo des 1er M Coupé die Rolle des Topmodells. Er kombinierte klassische Langhauben-Roadster-Proportionen mit ganzjährigem Hardtop-Komfort.',
  },
  {
    id: 'bmw-z4-m40i-g29',
    brand: 'BMW',
    model: 'Z4 M40i',
    generation: 'G29',
    fullName: 'BMW Z4 M40i (G29)',
    subtitle: 'Rückkehr zum leichten Stoffverdeck und preisgekröntem B58-Turbo',
    years: '2019–heute',
    startYear: 2019,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Roadster & Z-Reihe',
    familyOrder: 7,
    predecessorId: 'bmw-z4-sdrive35is-e89',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_Z4_(G29)',
    wikiFile: 'File:BMW G29 Z4 M40i.jpg',
    wikiFallbackFile: 'File:BMW Z4 (G29).jpg',
    specs: {
      hp: 340,
      kw: 250,
      torqueNm: 500,
      zeroToHundred: 4.5,
      topSpeedKmh: 250,
      weightKg: 1610,
      engine: '3,0 l Reihensechszylinder-Turbo (B58B30O1), TwinScroll',
      engineCode: 'B58B30O1',
      aspiration: 'Single-Turbo (Twin-Scroll, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.998 cm³',
      transmission: '8-Gang Steptronic Sport (ab 2024 auch 6-Gang Handschaltung)',
      weightDistribution: '50:50',
      dragCoefficient: '0,34',
      fuelConsumption: '7,9 L/100 km',
      nuerburgringTime: '7:55,41 min (Sport Auto Supertest)',
      productionLocation: 'Graz, Österreich (Magna Steyr)',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 60.950 €',
      collectorValue: '44.000 – 68.000 €',
      designer: 'Calvin Luk',
      funFact:
        'Der G29 entstand in einer Kooperation mit Toyota, die auf derselben Plattform das GR Supra Coupé baut – ab 2024 spendierte BMW dem M40i mit dem „Pure Impulse“-Paket sogar wieder eine Handschaltung.',
      rivals: ['Porsche 718 Boxster S', 'Jaguar F-Type P450 Convertible', 'Mercedes-AMG SLC 43'],
    },
    history:
      'Mit dem G29 kehrte der Z4 zum schnellen, leichten Textilverdeck zurück und gewann deutlich an Agilität und Verwindungssteifigkeit. Der bärenstarke B58-Reihensechszylinder samt M-Sportdifferenzial macht den M40i zu einem der letzten klassischen Sechszylinder-Roadster.',
  },
  {
    id: 'bmw-i3s-i01',
    brand: 'BMW',
    model: 'i3s',
    generation: 'I01',
    fullName: 'BMW i3s (I01)',
    subtitle: 'Visionärer Carbon-Kleinwagen mit sportlichem Heckantriebs-Punch',
    years: '2017–2022',
    startYear: 2017,
    epoch: '2010er',
    drivetrain: 'Heckmotor / Heckantrieb (RR Elektro)',
    drivetrainShort: 'Heckantrieb (EV)',
    family: 'BMW i',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-i4-m50-g26',
    preferWikiSummary: true,
    wikiTitle: 'BMW_i3',
    wikiFile: 'File:BMW i3s (I01).jpg',
    wikiFallbackFile: 'File:BMW i3.jpg',
    specs: {
      hp: 184,
      kw: 135,
      torqueNm: 270,
      zeroToHundred: 6.9,
      topSpeedKmh: 160,
      weightKg: 1365,
      engine: 'Hybrid-Synchron-Elektromotor an der Hinterachse (42,2 kWh Akku)',
      engineCode: 'IB1P25B',
      aspiration: 'Elektroantrieb (1-Gang Direktantrieb)',
      redlineRpm: 11400,
      displacement: '0 cm³ (Elektro)',
      transmission: '1-Gang Eingang-Untersetzungsgetriebe',
      weightDistribution: '47:53',
      dragCoefficient: '0,29',
      fuelConsumption: '16,3 kWh/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Leipzig, Deutschland',
      productionCount: 'ca. 250.000 Exemplare (i3 gesamt)',
      originalPrice: 'ab 41.150 €',
      collectorValue: '16.000 – 26.000 €',
      designer: 'Richard Kim & Benoit Jacob',
      funFact:
        'Der i3 war das erste Großserienauto mit einer Fahrgastzelle vollständig aus kohlenstofffaserverstärktem Kunststoff (CFK) – und wiegt trotz Batterie weniger als ein damaliger VW Golf.',
      rivals: ['Mini Cooper SE', 'VW e-Golf', 'Honda e'],
    },
    history:
      'Seiner Zeit um Jahre voraus, kombinierte der i3 ein federleichtes Carbon-Monocoque auf Aluminium-Fahrgestell mit nachhaltigen Naturmaterialien im Innenraum. Die geschärfte s-Version brachte 2017 mehr Leistung, eine um 40 mm breitere Spur und beeindruckende Ampel-Sprintwerte.',
  },
  {
    id: 'bmw-i4-m50-g26',
    brand: 'BMW',
    model: 'i4 M50',
    generation: 'G26',
    fullName: 'BMW i4 M50 (G26)',
    subtitle: 'Das erste vollelektrische BMW-M-Modell mit 544 PS Dual-Motor-Allrad',
    years: '2021–heute',
    startYear: 2021,
    epoch: '2020er',
    drivetrain: 'Dual-Elektromotor / Allradantrieb (e-AWD)',
    drivetrainShort: 'Allradantrieb (EV)',
    family: 'BMW i',
    familyOrder: 2,
    predecessorId: 'bmw-i3s-i01',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_i4',
    wikiFile: 'File:2022 BMW i4 M50.jpg',
    wikiFallbackFile: 'File:BMW i4.jpg',
    specs: {
      hp: 544,
      kw: 400,
      torqueNm: 795,
      zeroToHundred: 3.9,
      topSpeedKmh: 225,
      weightKg: 2290,
      engine: '2 fremderregte Synchron-Elektromotoren (83,9 kWh Akku)',
      engineCode: 'eDrive50 (M50)',
      aspiration: 'Elektroantrieb (Dual-Motor, Sport-Boost)',
      redlineRpm: 17000,
      displacement: '0 cm³ (Elektro)',
      transmission: '1-Gang Eingang-Untersetzungsgetriebe',
      weightDistribution: '48:52',
      dragCoefficient: '0,25',
      fuelConsumption: '18,0 kWh/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 69.900 €',
      collectorValue: '48.000 – 75.000 €',
      designer: 'Domagoj Dukec',
      funFact:
        'Der i4 M50 war zwei Jahre in Folge das weltweit meistverkaufte Modell der gesamten BMW M GmbH – und kommt komplett ohne Seltene Erden in seinen Elektromotoren aus.',
      rivals: ['Tesla Model 3 Performance', 'Polestar 2 BST Edition', 'Porsche Taycan 4S'],
    },
    history:
      'Als erstes rein elektrisches Performance-Modell aus Garching bewies der i4 M50, dass klassische Gran-Coupé-Proportionen und vollelektrischer Schub perfekt harmonieren. 795 Nm Sofort-Drehmoment und ein extrem tiefer Schwerpunkt liefern souveräne Beschleunigung auf M3-Niveau.',
  },
  {
    id: 'bmw-328-roadster',
    brand: 'BMW',
    model: '328 Roadster',
    generation: 'Typ 328',
    fullName: 'BMW 328 Roadster',
    subtitle: 'Die Vorkriegs-Rennlegende und der Urvater aller BMW-Sportwagen',
    years: '1936–1940',
    startYear: 1936,
    epoch: '1930er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Roadster & Z-Reihe',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-z1-e30z',
    preferWikiSummary: true,
    wikiTitle: 'BMW_328',
    wikiFile: 'File:1938 BMW 328 Roadster.jpg',
    wikiFallbackFile: 'File:BMW 328 Roadster.jpg',
    specs: {
      hp: 80,
      kw: 59,
      torqueNm: 126,
      zeroToHundred: 9.5,
      topSpeedKmh: 155,
      weightKg: 830,
      engine: '2,0 l Reihensechszylinder-Saugmotor (M328), 3 Solex-Vergaser',
      engineCode: 'M328',
      aspiration: 'Saugmotor (3 Fallstromvergaser, Halbkugel-Brennraum)',
      redlineRpm: 5000,
      displacement: '1.971 cm³',
      transmission: '4-Gang Schaltgetriebe (Hurth / ZF)',
      weightDistribution: '49:51',
      dragCoefficient: '0,45',
      fuelConsumption: '12,0 L/100 km',
      nuerburgringTime: 'Eifelrennen-Sieger 1936 (Ernst Henne)',
      productionLocation: 'Eisenach, Deutschland',
      productionCount: '464 Exemplare',
      originalPrice: '7.400 RM',
      collectorValue: '650.000 – 1.100.000 €',
      designer: 'Fritz Fiedler & Peter Szymanowski',
      funFact:
        'Direkt bei seinem allerersten öffentlichen Auftritt beim Eifelrennen 1936 auf dem Nürburgring gewann Ernst Henne im Prototyp des 328 gegen deutlich hubraumstärkere Kompressor-Rennwagen.',
      rivals: ['Alfa Romeo 6C 2300', 'Bugatti Type 57', 'Jaguar SS 100'],
    },
    history:
      'Mit nur 830 Kilogramm Leergewicht, Rohrrahmen, Aluminium-Zylinderkopf mit V-förmig hängenden Ventilen und aerodynamisch integrierten Scheinwerfern war der 328 seiner Zeit weit voraus. Siege bei der Mille Miglia und in Le Mans machten ihn zum ewigen Mythos der Marke BMW.',
  },
  {
    id: 'bmw-m1-e26',
    brand: 'BMW',
    model: 'M1',
    generation: 'E26',
    fullName: 'BMW M1 (E26)',
    subtitle: 'Der einzige Mittelmotor-Supersportwagen der BMW-Geschichte',
    years: '1978–1981',
    startYear: 1978,
    epoch: '1970er',
    drivetrain: 'Mittelmotor / Heckantrieb (MR)',
    drivetrainShort: 'Heckantrieb (MR)',
    family: 'BMW M-Ikonen',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-m635csi-e24',
    preferWikiSummary: true,
    wikiTitle: 'BMW_M1',
    wikiFile: 'File:BMW M1 (E26).jpg',
    wikiFallbackFile: 'File:1980 BMW M1.jpg',
    specs: {
      hp: 277,
      kw: 204,
      torqueNm: 330,
      zeroToHundred: 5.6,
      topSpeedKmh: 262,
      weightKg: 1300,
      engine: '3,5 l Reihensechszylinder-Saugmotor (M88), 24V, Trockensumpf',
      engineCode: 'M88',
      aspiration: 'Saugmotor (6 Einzeldrosseln, Kugelfischer-Einspritzung)',
      redlineRpm: 7000,
      displacement: '3.453 cm³',
      transmission: '5-Gang Schaltgetriebe (ZF DS 25/2)',
      weightDistribution: '44:56',
      dragCoefficient: '0,38',
      fuelConsumption: '15,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Modena (Italien) & Stuttgart (Baur)',
      productionCount: '453 Exemplare',
      originalPrice: '100.000 DM (~51.130 €)',
      collectorValue: '550.000 – 850.000 €',
      designer: 'Giorgetto Giugiaro (Italdesign)',
      funFact:
        'Ursprünglich sollte Lamborghini den Bau übernehmen; nach deren Insolvenz entstand eine legendäre Lieferkette zwischen Italien und Stuttgart – und die Procar-Rennserie im Formel-1-Vorprogramm.',
      rivals: ['Ferrari 512 BB', 'Porsche 911 Turbo (930)', 'Lamborghini Countach LP400S'],
    },
    history:
      'Als erstes eigenständiges Modell der BMW Motorsport GmbH verband der M1 italienisches Keilform-Design von Giugiaro mit deutscher Motorenbaukunst. Sein legendärer M88-Reihensechszylinder bildete später das Herzstück für M635CSi und M5 E28.',
  },
  {
    id: 'bmw-507-roadster',
    brand: 'BMW',
    model: '507 Roadster',
    generation: 'Typ 507',
    fullName: 'BMW 507 Roadster',
    subtitle: 'Albrecht von Goertz’ zeitlose Aluminium-Ikone mit V8-Herz',
    years: '1956–1959',
    startYear: 1956,
    epoch: '1950er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Roadster & Z-Reihe',
    familyOrder: 1.5,
    predecessorId: 'bmw-328-roadster',
    successorId: 'bmw-z8-e52',
    preferWikiSummary: true,
    wikiTitle: 'BMW_507',
    wikiFile: 'File:BMW 507 Roadster.jpg',
    wikiFallbackFile: 'File:BMW 507 (1958).jpg',
    specs: {
      hp: 150,
      kw: 110,
      torqueNm: 235,
      zeroToHundred: 11.1,
      topSpeedKmh: 200,
      weightKg: 1330,
      engine: '3,2 l Vollaluminium-V8-Saugmotor (OHV), 2 Doppelvergaser',
      engineCode: 'M507/1',
      aspiration: 'Saugmotor (2x Zenith-Doppelvergaser)',
      redlineRpm: 5000,
      displacement: '3.168 cm³',
      transmission: '4-Gang Schaltgetriebe (ZF)',
      weightDistribution: '51:49',
      dragCoefficient: '0,44',
      fuelConsumption: '17,0 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '252 Exemplare',
      originalPrice: '26.500 DM (~13.550 €)',
      collectorValue: '1.900.000 – 2.800.000 €',
      designer: 'Albrecht Graf von Goertz',
      funFact:
        'Elvis Presley kaufte während seiner Militärzeit in Deutschland einen weißen 507 – und ließ ihn rot umlackieren, weil Fans ständig Lippenstift-Botschaften auf den Lack schrieben.',
      rivals: ['Mercedes-Benz 300 SL Roadster', 'Jaguar XK150', 'Porsche 356 Speedster'],
    },
    history:
      'Handgedengelt aus Aluminium und mit einem der schönsten Designs der Automobilgeschichte gesegnet, war der 507 als Konkurrent zum 300 SL gedacht. Durch enorme Produktionskosten wurde jedes Auto zum Verlustgeschäft, doch genau diese Rarität macht ihn heute millionenschwer.',
  },
  {
    id: 'bmw-isetta-300',
    brand: 'BMW',
    model: 'Isetta 300',
    generation: 'Typ 102',
    fullName: 'BMW Isetta 300',
    subtitle: 'Das legendäre „Motocoupé“ mit Fronttür aus dem Wirtschaftswunder',
    years: '1955–1962',
    startYear: 1955,
    epoch: '1950er',
    drivetrain: 'Heckmotor / Heckantrieb (RR)',
    drivetrainShort: 'Heckantrieb (RR)',
    family: 'BMW Nachkriegs-Klassiker',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-700-coupe',
    preferWikiSummary: true,
    wikiTitle: 'Isetta',
    wikiFile: 'File:BMW Isetta 300.jpg',
    wikiFallbackFile: 'File:BMW Isetta.jpg',
    specs: {
      hp: 13,
      kw: 10,
      torqueNm: 18,
      zeroToHundred: 30.0,
      topSpeedKmh: 85,
      weightKg: 350,
      engine: '0,3 l Einzylinder-Viertaktmotor (Motorrad-Basis R25)',
      engineCode: 'M247 (298 cm³)',
      aspiration: 'Saugmotor (Bing-Vergaser, Luftkühlung)',
      redlineRpm: 5800,
      displacement: '298 cm³',
      transmission: '4-Gang Schaltgetriebe (mit Rückwärtsgang)',
      weightDistribution: '40:60',
      dragCoefficient: '0,49',
      fuelConsumption: '3,7 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '161.728 Exemplare',
      originalPrice: '2.580 DM (~1.320 €)',
      collectorValue: '24.000 – 45.000 €',
      designer: 'Ermenegildo Preti & Pierluigi Raggi (Iso)',
      funFact:
        'Da die gesamte Front inklusive Lenksäule nach vorne aufschwingt, durfte die Isetta quer zur Fahrbahn parken – und das serienmäßige Faltdach diente offiziell als Notausstieg.',
      rivals: ['Messerschmitt Kabinenroller KR200', 'Goggomobil T250', 'Heinkel Kabine'],
    },
    history:
      'In Lizenz vom italienischen Hersteller Iso gebaut und mit einem zuverlässigen BMW-Viertaktmotor veredelt, sicherte die Isetta dem angeschlagenen Werk in den 1950er Jahren das Überleben. Über 160.000 verkaufte „Knutschkugeln“ machten sie zum Symbol der Nachkriegsmobilität.',
  },
  {
    id: 'bmw-700-coupe',
    brand: 'BMW',
    model: '700 Coupé',
    generation: 'Typ 107',
    fullName: 'BMW 700 Coupé',
    subtitle: 'Der elegante Heckmotor-Retter vor der „Neuen Klasse“',
    years: '1959–1965',
    startYear: 1959,
    epoch: '1950er',
    drivetrain: 'Heckmotor / Heckantrieb (RR)',
    drivetrainShort: 'Heckantrieb (RR)',
    family: 'BMW Nachkriegs-Klassiker',
    familyOrder: 2,
    predecessorId: 'bmw-isetta-300',
    successorId: 'bmw-1500-neue-klasse',
    preferWikiSummary: true,
    wikiTitle: 'BMW_700',
    wikiFile: 'File:BMW 700 Coupe.jpg',
    wikiFallbackFile: 'File:BMW 700.jpg',
    specs: {
      hp: 40,
      kw: 29,
      torqueNm: 51,
      zeroToHundred: 19.5,
      topSpeedKmh: 135,
      weightKg: 650,
      engine: '0,7 l luftgekühlter Zweizylinder-Boxermotor (R67-Basis)',
      engineCode: 'M107 (Sport)',
      aspiration: 'Saugmotor (2x Solex-Fallstromvergaser)',
      redlineRpm: 5700,
      displacement: '697 cm³',
      transmission: '4-Gang Schaltgetriebe (voll synchronisiert)',
      weightDistribution: '42:58',
      dragCoefficient: '0,42',
      fuelConsumption: '6,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '188.211 Exemplare (700 gesamt)',
      originalPrice: '5.300 DM (~2.710 €)',
      collectorValue: '26.000 – 55.000 €',
      designer: 'Giovanni Michelotti',
      funFact:
        'Der 700 war der allererste BMW mit selbsttragender Ganzstahlkarosserie und rettete die Marke 1959 buchstäblich in letzter Minute vor der geplanten Übernahme durch Daimler-Benz.',
      rivals: ['NSU Sport-Prinz', 'Fiat 600 Abarth', 'VW Karmann Ghia'],
    },
    history:
      'Auf Initiative des Wiener BMW-Importeurs Wolfgang Denzel von Giovanni Michelotti gezeichnet, erwies sich das 700 Coupé als sportlicher Verkaufsschlager. Mit seinem geringen Gewicht feierte er zudem zahlreiche Klassensiege im Berg- und Tourenwagensport.',
  },
  {
    id: 'bmw-3-0-csl-e9',
    brand: 'BMW',
    model: '3.0 CSL „Batmobil“',
    generation: 'E9',
    fullName: 'BMW 3.0 CSL „Batmobil“ (E9)',
    subtitle: 'Das geflügelte Leichtbau-Coupé und Seriensieger der Tourenwagen-EM',
    years: '1973–1975',
    startYear: 1973,
    epoch: '1970er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 6er & Große Coupés',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-m635csi-e24',
    preferWikiSummary: true,
    wikiTitle: 'BMW_E9',
    wikiFile: 'File:BMW 3.0 CSL Batmobile.jpg',
    wikiFallbackFile: 'File:BMW 3.0 CSL.jpg',
    specs: {
      hp: 206,
      kw: 151,
      torqueNm: 286,
      zeroToHundred: 7.3,
      topSpeedKmh: 220,
      weightKg: 1270,
      engine: '3,2 l Reihensechszylinder-Saugmotor (M30B32), 12V',
      engineCode: 'M30B32',
      aspiration: 'Saugmotor (Bosch D-Jetronic)',
      redlineRpm: 6200,
      displacement: '3.153 cm³',
      transmission: '4-Gang Schaltgetriebe (Getrag)',
      weightDistribution: '53:47',
      dragCoefficient: '0,40',
      fuelConsumption: '14,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München / Osnabrück (Karmann)',
      productionCount: '167 Exemplare („Batmobil“-Serie)',
      originalPrice: 'ca. 39.500 DM (~20.200 €)',
      collectorValue: '280.000 – 480.000 €',
      designer: 'Wilhelm Hofmeister & BMW Motorsport',
      funFact:
        'Da der gigantische Heckflügel keine deutsche Straßenzulassung erhielt, legte BMW das komplette Aerodynamik-Paket ab Werk lose in den Kofferraum – zur Selbstmontage nach der Auslieferung.',
      rivals: ['Porsche 911 Carrera RS 2.7', 'Ford Capri RS 3100', 'Mercedes-Benz 350 SLC'],
    },
    history:
      'Als erstes großes Motorsport-Projekt der jungen BMW Motorsport GmbH dominierte der 3.0 CSL die Tourenwagen-Europameisterschaft mit sechs Titeln. Aluminium-Hauben, Dünnblech und das spektakuläre Flügelwerk brachten der 3,2-Liter-Endausbaustufe den Spitznamen „Batmobil“ ein.',
  },
  {
    id: 'bmw-m535i-e12',
    brand: 'BMW',
    model: 'M535i',
    generation: 'E12',
    fullName: 'BMW M535i (E12)',
    subtitle: 'Der offizielle Urvater aller BMW-M-Sportlimousinen',
    years: '1980–1981',
    startYear: 1980,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M5',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-m5-e28',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(E12)',
    wikiFile: 'File:BMW E12 M535i.jpg',
    wikiFallbackFile: 'File:BMW E12 front.jpg',
    specs: {
      hp: 218,
      kw: 160,
      torqueNm: 310,
      zeroToHundred: 7.5,
      topSpeedKmh: 222,
      weightKg: 1430,
      engine: '3,5 l Reihensechszylinder-Saugmotor (M90), 12V',
      engineCode: 'M90 (M30B35)',
      aspiration: 'Saugmotor (Bosch L-Jetronic)',
      redlineRpm: 6200,
      displacement: '3.453 cm³',
      transmission: '5-Gang Dogleg-Sportgetriebe (Getrag 265)',
      weightDistribution: '53:47',
      dragCoefficient: '0,44',
      fuelConsumption: '13,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing & München (BMW Motorsport)',
      productionCount: '1.410 Exemplare',
      originalPrice: '43.590 DM (~22.290 €)',
      collectorValue: '58.000 – 95.000 €',
      designer: 'Paul Bracq',
      funFact:
        'Der M535i E12 war das allererste Großserien-Straßenauto mit einem „M“ im Modellnamen und wurde in Handarbeit bei der BMW Motorsport GmbH in München fertiggestellt.',
      rivals: ['Mercedes-Benz 280 E (W123)', 'Opel Monza 3.0 E', 'Alfa Romeo Alfetta GTV6'],
    },
    history:
      'Mit dem kräftigen 3,5-Liter-Triebwerk aus dem 635CSi, Sperrdifferenzial, Recaro-Sitzen und Bilstein-Fahrwerk begründete der M535i 1980 die Klasse der hochpotenten Business-Limousinen. Er bereitete direkt den Boden für den ersten echten M5.',
  },
  {
    id: 'bmw-m5-e28',
    brand: 'BMW',
    model: 'M5',
    generation: 'E28',
    fullName: 'BMW M5 (E28)',
    subtitle: 'Handgebauter Wolf im Schafspelz mit M1-Triebwerk',
    years: '1985–1988',
    startYear: 1985,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M5',
    familyOrder: 2,
    predecessorId: 'bmw-m535i-e12',
    successorId: 'bmw-m5-e34',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(E28)',
    wikiFile: 'File:BMW M5 E28.jpg',
    wikiFallbackFile: 'File:BMW E28 M5.jpg',
    specs: {
      hp: 286,
      kw: 210,
      torqueNm: 340,
      zeroToHundred: 6.5,
      topSpeedKmh: 245,
      weightKg: 1430,
      engine: '3,5 l Reihensechszylinder-Saugmotor (M88/3), 24V',
      engineCode: 'M88/3',
      aspiration: 'Saugmotor (6 Einzeldrosselklappen)',
      redlineRpm: 6900,
      displacement: '3.453 cm³',
      transmission: '5-Gang Schaltgetriebe (Getrag 280)',
      weightDistribution: '53:47',
      dragCoefficient: '0,37',
      fuelConsumption: '13,2 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München / Garching (Handfertigung)',
      productionCount: '2.241 Exemplare',
      originalPrice: '81.000 DM (~41.410 €)',
      collectorValue: '90.000 – 165.000 €',
      designer: 'Claus Luthe',
      funFact:
        'Bei seiner Vorstellung 1985 war der E28 M5 die schnellste Serienlimousine der Welt – und ließ sich auf Wunsch komplett ohne Spoiler oder Typenschilder als unscheinbarer 518i-Lookalike bestellen.',
      rivals: ['Mercedes-Benz 300 E AMG', 'Audi 200 quattro 20V', 'Ford Sierra RS Cosworth'],
    },
    history:
      'Als die Ingenieure der BMW Motorsport GmbH den 286-PS-Sechszylinder aus dem Supersportwagen M1 in die dezente E28-Limousine verpflanzten, schufen sie eine neue Fahrzeuggattung. Mit nur 2.241 handgebauten Einheiten ist er heute der seltenste Serien-M5.',
  },
  {
    id: 'bmw-m5-e34',
    brand: 'BMW',
    model: 'M5',
    generation: 'E34',
    fullName: 'BMW M5 (E34)',
    subtitle: 'Der letzte handgefertigte M5 mit Reihensechszylinder',
    years: '1988–1995',
    startYear: 1988,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M5',
    familyOrder: 3,
    predecessorId: 'bmw-m5-e28',
    successorId: 'bmw-m5-e39',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(E34)',
    wikiFile: 'File:BMW M5 E34.jpg',
    wikiFallbackFile: 'File:BMW E34 M5.jpg',
    specs: {
      hp: 340,
      kw: 250,
      torqueNm: 400,
      zeroToHundred: 5.9,
      topSpeedKmh: 250,
      weightKg: 1650,
      engine: '3,8 l Reihensechszylinder-Saugmotor (S38B38), 24V',
      engineCode: 'S38B38',
      aspiration: 'Saugmotor (6 Einzeldrosseln, Schaltsaugrohr)',
      redlineRpm: 7250,
      displacement: '3.795 cm³',
      transmission: '6-Gang Schaltgetriebe (Getrag 420G ab 1994)',
      weightDistribution: '51:49',
      dragCoefficient: '0,32',
      fuelConsumption: '13,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Garching, Deutschland (Handfertigung)',
      productionCount: '12.254 Exemplare (davon 891 Touring)',
      originalPrice: 'ca. 122.000 DM (~62.380 €)',
      collectorValue: '42.000 – 85.000 €',
      designer: 'Claus Luthe & Ercole Spada',
      funFact:
        'Der E34 M5 war der erste M5, der ab Werk auch als Touring-Kombi gebaut wurde (nur 891 Stück) und trug legendäre „Turbinen“- bzw. „Schaufelrad“-Felgen zur aktiven Bremskühlung.',
      rivals: ['Mercedes-Benz 500 E (W124)', 'Lotus Omega', 'Audi RS2 Avant'],
    },
    history:
      'Als Krönung der klassischen Reihensechszylinder-M5 startete der E34 mit 315 PS (3,6 l) und erreichte ab 1992 mit dem 3,8-Liter-S38 gewaltige 340 PS. Jeder einzelne Wagen wurde noch weitgehend in Handarbeit bei der M GmbH in Garching montiert.',
  },
  {
    id: 'bmw-m5-e39',
    brand: 'BMW',
    model: 'M5',
    generation: 'E39',
    fullName: 'BMW M5 (E39)',
    subtitle: '400 PS V8-Handschalter – für viele die perfekte Sportlimousine',
    years: '1998–2003',
    startYear: 1998,
    epoch: '1990er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M5',
    familyOrder: 4,
    predecessorId: 'bmw-m5-e34',
    successorId: 'bmw-m5-e60',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(E39)',
    wikiFile: 'File:BMW M5 E39.jpg',
    wikiFallbackFile: 'File:2001 BMW M5 (E39).jpg',
    specs: {
      hp: 400,
      kw: 294,
      torqueNm: 500,
      zeroToHundred: 5.3,
      topSpeedKmh: 250,
      weightKg: 1795,
      engine: '4,9 l V8-Saugmotor (S62B50), 32V, Doppel-VANOS',
      engineCode: 'S62B50',
      aspiration: 'Saugmotor (8 Einzeldrosselklappen)',
      redlineRpm: 7000,
      displacement: '4.941 cm³',
      transmission: '6-Gang Schaltgetriebe (Getrag 420G)',
      weightDistribution: '51:49',
      dragCoefficient: '0,31',
      fuelConsumption: '13,9 L/100 km',
      nuerburgringTime: '8:28 min (Sport Auto Supertest)',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '20.482 Exemplare',
      originalPrice: '140.000 DM (~71.580 €)',
      collectorValue: '38.000 – 75.000 €',
      designer: 'Joji Nagashima',
      funFact:
        'Der E39 M5 führte das ikonische Vierrohr-Auspuffdesign aller modernen BMW M-Modelle ein – und besaß LED-Warnfelder im Drehzahlmesser, die bei kaltem Motor schrittweise erloschen.',
      rivals: ['Mercedes-Benz E 55 AMG (W210)', 'Audi RS 6 (C5)', 'Jaguar XJR (X308)'],
    },
    history:
      'Erstmals mit einem V8-Triebwerk ausgerüstet und direkt auf der regulären Produktionslinie in Dingolfing gefertigt, setzte der E39 M5 1998 Maßstäbe in Balance, Souveränität und zeitloser Eleganz. Seine Kombination aus 400 PS Saug-V8 und Sechsgang-Handschaltung ist bis heute unerreicht kultig.',
  },
  {
    id: 'bmw-m5-e60',
    brand: 'BMW',
    model: 'M5',
    generation: 'E60',
    fullName: 'BMW M5 (E60)',
    subtitle: 'Formel-1-Klang in der Business-Limousine dank 5,0-Liter-V10',
    years: '2005–2010',
    startYear: 2005,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M5',
    familyOrder: 5,
    predecessorId: 'bmw-m5-e39',
    successorId: 'bmw-m5-f10',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(E60)',
    wikiFile: 'File:BMW M5 (E60).jpg',
    wikiFallbackFile: 'File:BMW E60 M5.jpg',
    specs: {
      hp: 507,
      kw: 373,
      torqueNm: 520,
      zeroToHundred: 4.7,
      topSpeedKmh: 250,
      weightKg: 1830,
      engine: '5,0 l Hochdrehzahl-V10-Saugmotor (S85B50), 40V',
      engineCode: 'S85B50',
      aspiration: 'Saugmotor (10 Einzeldrosseln, 8.250/min)',
      redlineRpm: 8250,
      displacement: '4.999 cm³',
      transmission: '7-Gang SMG III (automatisiertes Schaltgetriebe)',
      weightDistribution: '51:49',
      dragCoefficient: '0,31',
      fuelConsumption: '14,8 L/100 km',
      nuerburgringTime: '8:13 min (Sport Auto Supertest)',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '20.548 Exemplare (inkl. 1.025 Touring)',
      originalPrice: 'ab 86.200 €',
      collectorValue: '35.000 – 65.000 €',
      designer: 'Davide Arcangeli (unter Chris Bangle)',
      funFact:
        'Im Standardmodus startet der S85-V10 aus Komfortgründen mit „nur“ 400 PS – erst per Druck auf die M-Taste am Lenkrad werden alle 507 PS und das volle Formel-1-Ansprechverhalten entfesselt.',
      rivals: ['Mercedes-Benz E 63 AMG (W211)', 'Audi RS 6 (C6)', 'Cadillac CTS-V'],
    },
    history:
      'Inspiriert vom BMW-Williams-Formel-1-Engagement, schenkte die M GmbH dem E60 M5 einen der spektakulärsten Serienmotoren aller Zeiten: einen frei saugenden V10 mit 10 Einzeldrosseln. Ohne elektronische Abregelung rannte die Limousine weit über 300 km/h.',
  },
  {
    id: 'bmw-m5-f10',
    brand: 'BMW',
    model: 'M5',
    generation: 'F10',
    fullName: 'BMW M5 (F10)',
    subtitle: 'Wechsel auf 560 PS V8-Biturbo und blitzschnelles Doppelkupplungsgetriebe',
    years: '2011–2016',
    startYear: 2011,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M5',
    familyOrder: 6,
    predecessorId: 'bmw-m5-e60',
    successorId: 'bmw-m5-cs-f90',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(F10)',
    wikiFile: 'File:BMW M5 F10.jpg',
    wikiFallbackFile: 'File:2012 BMW M5 (F10).jpg',
    specs: {
      hp: 560,
      kw: 412,
      torqueNm: 680,
      zeroToHundred: 4.3,
      topSpeedKmh: 305,
      weightKg: 1945,
      engine: '4,4 l V8-Biturbo (S63B44Tü), Hot-V-Lader',
      engineCode: 'S63B44Tü',
      aspiration: 'Biturbo (Twin-Scroll im Zylinder-V)',
      redlineRpm: 7200,
      displacement: '4.395 cm³',
      transmission: '7-Gang M Doppelkupplungsgetriebe (DKG)',
      weightDistribution: '52:48',
      dragCoefficient: '0,33',
      fuelConsumption: '9,9 L/100 km',
      nuerburgringTime: '7:55 min (Sport Auto Supertest)',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'ca. 19.533 Exemplare',
      originalPrice: 'ab 102.700 €',
      collectorValue: '38.000 – 58.000 €',
      designer: 'Jacek Fröhlich',
      funFact:
        'Mit dem Sondermodell „30 Jahre M5“ erreichte der F10 2014 als erster Serien-BMW exakt 600 PS – und blieb zugleich der letzte M5 mit reinem Heckantrieb.',
      rivals: ['Mercedes-Benz E 63 AMG (W212)', 'Audi RS 6 Avant (C7)', 'Jaguar XFR-S'],
    },
    history:
      'Der F10 M5 läutete 2011 die Turbo-Ära der Baureihe ein und steigerte das Drehmoment gegenüber dem V10 um gewaltige 160 Nm bei deutlich geringerem Verbrauch. Mit 7:55 min auf der Nordschleife war er fast 20 Sekunden schneller als sein Vorgänger.',
  },
  {
    id: 'bmw-m5-cs-f90',
    brand: 'BMW',
    model: 'M5 CS',
    generation: 'F90',
    fullName: 'BMW M5 CS (F90)',
    subtitle: '635 PS, 70 kg Leichtbau und gelbes Motorsport-Laserlicht',
    years: '2021–2022',
    startYear: 2021,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive / 2WD)',
    drivetrainShort: 'Allrad / Heck (AWD)',
    family: 'BMW M5',
    familyOrder: 7,
    predecessorId: 'bmw-m5-f10',
    successorId: 'bmw-m5-g90',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(G30)',
    wikiFile: 'File:BMW M5 CS (F90).jpg',
    wikiFallbackFile: 'File:BMW M5 (F90).jpg',
    specs: {
      hp: 635,
      kw: 467,
      torqueNm: 750,
      zeroToHundred: 3.0,
      topSpeedKmh: 305,
      weightKg: 1900,
      engine: '4,4 l V8-Biturbo (S63B44T4), 32V',
      engineCode: 'S63B44T4',
      aspiration: 'Biturbo (Twin-Scroll, 1,7 bar)',
      redlineRpm: 7200,
      displacement: '4.395 cm³',
      transmission: '8-Gang M Steptronic mit M xDrive',
      weightDistribution: '54:46',
      dragCoefficient: '0,34',
      fuelConsumption: '11,3 L/100 km',
      nuerburgringTime: '7:29,57 min (Sport Auto Supertest)',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'ca. 1.100 Exemplare (1 Modelljahr)',
      originalPrice: '180.400 €',
      collectorValue: '165.000 – 220.000 €',
      designer: 'BMW M GmbH',
      funFact:
        'Der M5 CS besitzt selbst im Fond zwei vollwertige Einzelschalensitze und trägt auf den vorderen Carbon-Kopfstützen eine eingeprägte Silhouette der Nürburgring-Nordschleife.',
      rivals: ['Mercedes-AMG GT 63 S 4-Türer', 'Porsche Panamera Turbo S', 'Audi RS 7 Performance'],
    },
    history:
      'Als kompromisslose Krönung der F90-Baureihe kombinierte der auf ein Jahr limitierte M5 CS Carbon-Motorhaube, Goldbronze-Akzente und 635 PS mit einem messerscharf abgestimmten Fahrwerk. Von vielen Testern wird er als der fahrdynamisch beste M5 aller Zeiten gefeiert.',
  },
  {
    id: 'bmw-m5-g90',
    brand: 'BMW',
    model: 'M5',
    generation: 'G90',
    fullName: 'BMW M5 (G90)',
    subtitle: '727 PS M-Hybrid-V8 – der stärkste M5 der Markengeschichte',
    years: '2024–heute',
    startYear: 2024,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M Hybrid AWD)',
    drivetrainShort: 'Allrad (Hybrid)',
    family: 'BMW M5',
    familyOrder: 8,
    predecessorId: 'bmw-m5-cs-f90',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_M5',
    wikiFile: 'File:BMW M5 G90.jpg',
    wikiFallbackFile: 'File:BMW M5 (G90).jpg',
    specs: {
      hp: 727,
      kw: 535,
      torqueNm: 1000,
      zeroToHundred: 3.5,
      topSpeedKmh: 305,
      weightKg: 2435,
      engine: '4,4 l V8-Biturbo (S68, 585 PS) + E-Motor (197 PS, Plug-in-Hybrid)',
      engineCode: 'S68B44T0 (M Hybrid)',
      aspiration: 'Biturbo + Plug-in-Hybrid (18,6 kWh Akku)',
      redlineRpm: 7200,
      displacement: '4.395 cm³',
      transmission: '8-Gang M Steptronic mit integriertem E-Motor',
      weightDistribution: '52:48',
      dragCoefficient: '0,31',
      fuelConsumption: '1,7 L/100 km (WLTP gewichtet)',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 144.000 €',
      collectorValue: '135.000 – 160.000 €',
      designer: 'Domagoj Dukec',
      funFact:
        'Mit 1.000 Nm Systemdrehmoment übertrifft der G90 selbst den legendären M5 CS um 250 Nm und fährt rein elektrisch bis zu 69 Kilometer weit – erstmals seit dem E61 auch wieder als M5 Touring (G99).',
      rivals: ['Mercedes-AMG E 53 / GT 63 S E Performance', 'Porsche Panamera Turbo E-Hybrid', 'Audi RS 6 GT'],
    },
    history:
      'In der siebten Generation übernimmt der M5 den elektrifizierten M-Hybrid-Antriebstrang aus dem Langstrecken-Prototypen M Hybrid V8. Trotz spürbarem Gewichtszuwachs durch die Batterie sorgen Hinterachslenkung und 727 PS für gewaltige Durchzugskraft.',
  },
  {
    id: 'bmw-m635csi-e24',
    brand: 'BMW',
    model: 'M635CSi',
    generation: 'E24',
    fullName: 'BMW M635CSi (E24)',
    subtitle: 'Die elegante „Sharknose“ mit dem 286-PS-Triebwerk aus dem M1',
    years: '1984–1989',
    startYear: 1984,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 6er & Große Coupés',
    familyOrder: 2,
    predecessorId: 'bmw-3-0-csl-e9',
    successorId: 'bmw-m6-e63',
    preferWikiSummary: true,
    wikiTitle: 'BMW_6_Series_(E24)',
    wikiFile: 'File:BMW M635CSi E24.jpg',
    wikiFallbackFile: 'File:BMW E24 M635CSi.jpg',
    specs: {
      hp: 286,
      kw: 210,
      torqueNm: 340,
      zeroToHundred: 6.4,
      topSpeedKmh: 255,
      weightKg: 1500,
      engine: '3,5 l Reihensechszylinder-Saugmotor (M88/3), 24V',
      engineCode: 'M88/3',
      aspiration: 'Saugmotor (6 Einzeldrosselklappen)',
      redlineRpm: 6900,
      displacement: '3.453 cm³',
      transmission: '5-Gang Schaltgetriebe (Getrag 280)',
      weightDistribution: '53:47',
      dragCoefficient: '0,39',
      fuelConsumption: '13,4 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '5.855 Exemplare',
      originalPrice: '89.500 DM (~45.760 €)',
      collectorValue: '65.000 – 120.000 €',
      designer: 'Paul Bracq',
      funFact:
        'In Nordamerika und Japan wurde der M635CSi offiziell als „M6“ verkauft – und trug dort wegen der strengeren Abgasvorschriften eine auf 260 PS gedrosselte Katalysator-Version (S38B35).',
      rivals: ['Porsche 928 S', 'Mercedes-Benz 500 SEC (C126)', 'Ferrari 400i'],
    },
    history:
      'Mit Paul Bracqs unverwechselbarer Haifisch-Front und dem hochdrehenden 24-Ventil-Motor des M1 war der M635CSi der schnellste BMW-Gran-Turismo der 1980er Jahre. Er vereinte luxuriöse Langstreckentauglichkeit mit reinrassiger Motorsport-Technik.',
  },
  {
    id: 'bmw-m6-e63',
    brand: 'BMW',
    model: 'M6',
    generation: 'E63',
    fullName: 'BMW M6 (E63)',
    subtitle: '507-PS-V10-Saugmotor und Sichtcarbon-Dach im Grand-Tourer-Kleid',
    years: '2005–2010',
    startYear: 2005,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 6er & Große Coupés',
    familyOrder: 3,
    predecessorId: 'bmw-m635csi-e24',
    successorId: 'bmw-m6-gran-coupe-f06',
    preferWikiSummary: true,
    wikiTitle: 'BMW_6_Series_(E63)',
    wikiFile: 'File:BMW M6 E63.jpg',
    wikiFallbackFile: 'File:BMW E63 M6.jpg',
    specs: {
      hp: 507,
      kw: 373,
      torqueNm: 520,
      zeroToHundred: 4.6,
      topSpeedKmh: 250,
      weightKg: 1710,
      engine: '5,0 l Hochdrehzahl-V10-Saugmotor (S85B50), 40V',
      engineCode: 'S85B50',
      aspiration: 'Saugmotor (10 Einzeldrosseln, 8.250/min)',
      redlineRpm: 8250,
      displacement: '4.999 cm³',
      transmission: '7-Gang SMG III',
      weightDistribution: '51:49',
      dragCoefficient: '0,31',
      fuelConsumption: '14,8 L/100 km',
      nuerburgringTime: '8:09 min (Sport Auto Supertest)',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '9.087 Exemplare (E63 Coupé)',
      originalPrice: 'ab 106.500 €',
      collectorValue: '32.000 – 58.000 €',
      designer: 'Adrian van Hooydonk (unter Chris Bangle)',
      funFact:
        'Durch sein serienmäßiges CFK-Dach, Aluminium-Türen und Kunststoff-Kotflügel war das M6 Coupé rund 120 kg leichter als der technisch eng verwandte M5 E60.',
      rivals: ['Aston Martin DB9', 'Mercedes-Benz CL 55 AMG', 'Porsche 911 Carrera S (997)'],
    },
    history:
      'Als zweitüriges Schwestermodell des M5 E60 brachte der M6 den kreischenden S85-V10 in ein noch sportlicheres, leichteres Coupé-Format. Mit optionalem M Driver’s Package erreichte er ab Werk 305 km/h und galt als echter Autobahn-Express.',
  },
  {
    id: 'bmw-m6-gran-coupe-f06',
    brand: 'BMW',
    model: 'M6 Gran Coupé',
    generation: 'F06',
    fullName: 'BMW M6 Gran Coupé (F06)',
    subtitle: 'Viertürige Design-Skulptur mit 560 PS Biturbo-V8',
    years: '2013–2018',
    startYear: 2013,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 6er & Große Coupés',
    familyOrder: 4,
    predecessorId: 'bmw-m6-e63',
    successorId: 'bmw-m8-competition-f92',
    preferWikiSummary: true,
    wikiTitle: 'BMW_6_Series_(F12)',
    wikiFile: 'File:BMW M6 Gran Coupe F06.jpg',
    wikiFallbackFile: 'File:BMW F06 M6 Gran Coupe.jpg',
    specs: {
      hp: 560,
      kw: 412,
      torqueNm: 680,
      zeroToHundred: 4.2,
      topSpeedKmh: 305,
      weightKg: 1950,
      engine: '4,4 l V8-Biturbo (S63B44Tü), 32V',
      engineCode: 'S63B44Tü',
      aspiration: 'Biturbo (Twin-Scroll im Zylinder-V)',
      redlineRpm: 7200,
      displacement: '4.395 cm³',
      transmission: '7-Gang M Doppelkupplungsgetriebe (DKG)',
      weightDistribution: '52:48',
      dragCoefficient: '0,32',
      fuelConsumption: '9,9 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'ca. 7.900 Exemplare (F06 M6)',
      originalPrice: 'ab 128.800 €',
      collectorValue: '42.000 – 68.000 €',
      designer: 'Nader Faghihzadeh',
      funFact:
        'Das konturierte Sichtcarbon-Dach des M6 Gran Coupé besitzt eine aerodynamische Mittelrinne, die optisch innen im Alcantara-Dachhimmel exakt nachgebildet wurde.',
      rivals: ['Audi RS 7 (4G)', 'Mercedes-Benz CLS 63 AMG (C218)', 'Porsche Panamera Turbo'],
    },
    history:
      'Als Antwort auf CLS 63 AMG und Audi RS 7 stellte BMW dem zweitürigen M6 das gestreckte, rahmenlose M6 Gran Coupé zur Seite. Mit Competition-Paket leistete der V8-Biturbo bis zu 600 PS und verband zeitloses Design mit extremer Langstrecken-Performance.',
  },
  {
    id: 'bmw-850csi-e31',
    brand: 'BMW',
    model: '850CSi',
    generation: 'E31',
    fullName: 'BMW 850CSi (E31)',
    subtitle: 'Der handgeschaltete M-V12-Keil mit Klappscheinwerfern',
    years: '1992–1996',
    startYear: 1992,
    epoch: '1990er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 8er',
    familyOrder: 1,
    predecessorId: 'bmw-m635csi-e24',
    successorId: 'bmw-m8-competition-f92',
    preferWikiSummary: true,
    wikiTitle: 'BMW_8_Series_(E31)',
    wikiFile: 'File:BMW 850CSi E31.jpg',
    wikiFallbackFile: 'File:BMW E31 850CSi.jpg',
    specs: {
      hp: 380,
      kw: 280,
      torqueNm: 550,
      zeroToHundred: 6.0,
      topSpeedKmh: 250,
      weightKg: 1865,
      engine: '5,6 l V12-Saugmotor (S70B56), 24V',
      engineCode: 'S70B56',
      aspiration: 'Saugmotor (Elektronische Drosselklappen)',
      redlineRpm: 6000,
      displacement: '5.576 cm³',
      transmission: '6-Gang Schaltgetriebe (Getrag 560G)',
      weightDistribution: '52:48',
      dragCoefficient: '0,29',
      fuelConsumption: '14,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '1.510 Exemplare',
      originalPrice: '185.000 DM (~94.590 €)',
      collectorValue: '110.000 – 195.000 €',
      designer: 'Klaus Kapitza (unter Claus Luthe)',
      funFact:
        'Obwohl der geplante M8-Prototyp nie in Serie ging, trägt jeder 850CSi eine echte WBS-Fahrgestellnummer der BMW M GmbH – und sein S70-V12 diente als Basis für den legendären McLaren-F1-Motor.',
      rivals: ['Ferrari 456 GT', 'Porsche 928 GTS', 'Mercedes-Benz S 600 Coupé (C140)'],
    },
    history:
      'Als sportliches Topmodell der futuristischen 8er-Reihe E31 kombinierte der 850CSi aktive Hinterachskinematik (AHK), straffes M-Fahrwerk und einen exklusiv von der M GmbH entwickelten 5,6-Liter-V12. Mit nur 1.510 gebauten Exemplaren ist er ein gesuchter Traum-Klassiker.',
  },
  {
    id: 'bmw-m8-competition-f92',
    brand: 'BMW',
    model: 'M8 Competition Coupé',
    generation: 'F92',
    fullName: 'BMW M8 Competition Coupé (F92)',
    subtitle: 'Das 625-PS-Flaggschiff-Coupé mit M xDrive und Langstrecken-DNA',
    years: '2019–heute',
    startYear: 2019,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive / 2WD)',
    drivetrainShort: 'Allrad / Heck (AWD)',
    family: 'BMW 8er',
    familyOrder: 2,
    predecessorId: 'bmw-850csi-e31',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_M8',
    wikiFile: 'File:BMW M8 Competition Coupe F92.jpg',
    wikiFallbackFile: 'File:BMW M8 Coupe.jpg',
    specs: {
      hp: 625,
      kw: 460,
      torqueNm: 750,
      zeroToHundred: 3.2,
      topSpeedKmh: 305,
      weightKg: 1960,
      engine: '4,4 l V8-Biturbo (S63B44T4), 32V',
      engineCode: 'S63B44T4',
      aspiration: 'Biturbo (Twin-Scroll im Zylinder-V)',
      redlineRpm: 7200,
      displacement: '4.395 cm³',
      transmission: '8-Gang M Steptronic mit M xDrive',
      weightDistribution: '54:46',
      dragCoefficient: '0,33',
      fuelConsumption: '10,6 L/100 km',
      nuerburgringTime: '7:32,79 min (Sport Auto Supertest)',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 176.000 €',
      collectorValue: '92.000 – 145.000 €',
      designer: 'John Buckingham',
      funFact:
        'Parallel zur Straßenversion entstand der M8 GTE für die 24 Stunden von Le Mans und Daytona – und das Serien-Coupé lässt sich per M xDrive ebenfalls vollständig auf reinen Heckantrieb umschalten.',
      rivals: ['Mercedes-AMG GT 63 Coupé', 'Porsche 911 Turbo (992)', 'Aston Martin DB11 V8'],
    },
    history:
      'Fast drei Jahrzehnte nach dem geheimen E31-Prototyp brachte BMW 2019 endlich einen offiziellen M8 auf die Straße. Mit 625 PS, brachialer Allrad-Traktion und Carbon-Dach vereint er GT-Luxus mit Supersportwagen-Beschleunigung.',
  },
  {
    id: 'bmw-745i-turbo-e23',
    brand: 'BMW',
    model: '745i Turbo',
    generation: 'E23',
    fullName: 'BMW 745i Turbo (E23)',
    subtitle: 'Der erste 7er – mit digitaler Motorelektronik und Turbo-Sechszylinder',
    years: '1980–1986',
    startYear: 1980,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 7er',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-750il-e32',
    preferWikiSummary: true,
    wikiTitle: 'BMW_7_Series_(E23)',
    wikiFile: 'File:BMW E23 745i.jpg',
    wikiFallbackFile: 'File:BMW 7 Series E23.jpg',
    specs: {
      hp: 252,
      kw: 185,
      torqueNm: 380,
      zeroToHundred: 7.9,
      topSpeedKmh: 227,
      weightKg: 1590,
      engine: '3,4 l Reihensechszylinder-Turbo (M106), Ladeluftkühler',
      engineCode: 'M106 (ab 1983)',
      aspiration: 'Turbolader (KKK K27, Ladeluftkühlung)',
      redlineRpm: 6000,
      displacement: '3.430 cm³',
      transmission: '4-Gang Automatik (ZF 4HP22)',
      weightDistribution: '53:47',
      dragCoefficient: '0,42',
      fuelConsumption: '13,2 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '16.031 Exemplare (745i)',
      originalPrice: 'ca. 63.000 DM (~32.210 €)',
      collectorValue: '24.000 – 48.000 €',
      designer: 'Paul Bracq',
      funFact:
        'Die Bezeichnung „745i“ spiegelte den rechnerischen 1,4-fachen Turbo-Faktor auf den 3,2-Liter-Hubraum wider – nur für Südafrika baute BMW stattdessen den M88-Saugmotor aus dem M1 ein.',
      rivals: ['Mercedes-Benz 500 SE (W126)', 'Jaguar XJ12', 'Maserati Quattroporte III'],
    },
    history:
      'Als erste Generation der 7er-Reihe führte der E23 Check-Control, Bordcomputer und digitale Motorelektronik in die Luxusklasse ein. Da ein geplanter V12 wegen der Ölkrise gestoppt wurde, übernahm der 252 PS starke 745i Turbo souverän die Rolle des Spitzenmodells.',
  },
  {
    id: 'bmw-750il-e32',
    brand: 'BMW',
    model: '750iL',
    generation: 'E32',
    fullName: 'BMW 750iL (E32)',
    subtitle: 'Deutschlands erster Nachkriegs-V12 – laufruhig bis zum Münztest',
    years: '1987–1994',
    startYear: 1987,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 7er',
    familyOrder: 2,
    predecessorId: 'bmw-745i-turbo-e23',
    successorId: 'bmw-750i-e38',
    preferWikiSummary: true,
    wikiTitle: 'BMW_7_Series_(E32)',
    wikiFile: 'File:BMW E32 750iL.jpg',
    wikiFallbackFile: 'File:BMW 7 Series E32.jpg',
    specs: {
      hp: 300,
      kw: 220,
      torqueNm: 450,
      zeroToHundred: 7.4,
      topSpeedKmh: 250,
      weightKg: 1860,
      engine: '5,0 l Vollaluminium-V12-Saugmotor (M70B50), 24V',
      engineCode: 'M70B50',
      aspiration: 'Saugmotor (2 getrennte 6-Zyl.-Steuerungen)',
      redlineRpm: 6000,
      displacement: '4.988 cm³',
      transmission: '4-Gang Automatik (ZF 4HP24)',
      weightDistribution: '53:47',
      dragCoefficient: '0,32',
      fuelConsumption: '14,1 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '33.368 Exemplare (750iL)',
      originalPrice: '126.000 DM (~64.420 €)',
      collectorValue: '18.000 – 38.000 €',
      designer: 'Ercole Spada & Hans Kerschbaum',
      funFact:
        'Mit dem 750i führte BMW 1987 die freiwillige elektronische Abregelung bei 250 km/h ein – und bot im E32 ab 1991 weltweit als erstes Serienauto Xenon-Scheinwerfer an.',
      rivals: ['Mercedes-Benz 560 SEL (W126)', 'Audi V8', 'Jaguar Sovereign V12'],
    },
    history:
      'Auf dem Genfer Salon 1987 sorgte der 750iL für ein Erdbeben in der Oberklasse: Als erster deutscher Pkw-Zwölfzylinder seit dem Zweiten Weltkrieg zwang er sogar Mercedes-Benz zur kurzfristigen Neuentwicklung eines eigenen V12. Seine seidige Laufkultur ist legendär.',
  },
  {
    id: 'bmw-750i-e38',
    brand: 'BMW',
    model: '750i',
    generation: 'E38',
    fullName: 'BMW 750i (E38)',
    subtitle: 'Zeitlose Oberklasse-Eleganz mit 5,4-Liter-V12 und Kultstatus',
    years: '1994–2001',
    startYear: 1994,
    epoch: '1990er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 7er',
    familyOrder: 3,
    predecessorId: 'bmw-750il-e32',
    successorId: 'bmw-760li-e65',
    preferWikiSummary: true,
    wikiTitle: 'BMW_7_Series_(E38)',
    wikiFile: 'File:BMW E38 750i.jpg',
    wikiFallbackFile: 'File:BMW 7 Series E38.jpg',
    specs: {
      hp: 326,
      kw: 240,
      torqueNm: 490,
      zeroToHundred: 6.6,
      topSpeedKmh: 250,
      weightKg: 1995,
      engine: '5,4 l V12-Saugmotor (M73B54), 24V',
      engineCode: 'M73B54',
      aspiration: 'Saugmotor (Vollaluminium-V12)',
      redlineRpm: 6000,
      displacement: '5.379 cm³',
      transmission: '5-Gang Steptronic Automatik (ZF 5HP30)',
      weightDistribution: '52:48',
      dragCoefficient: '0,30',
      fuelConsumption: '13,6 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '15.759 Exemplare (750i/iL gesamt ca. 48.000)',
      originalPrice: 'ca. 160.000 DM (~81.810 €)',
      collectorValue: '22.000 – 45.000 €',
      designer: 'Boyke Boyer',
      funFact:
        'Der E38 war das erste europäische Serienfahrzeug mit integriertem Satelliten-Navigationssystem sowie Vorhang-Airbags – und wurde als ferngesteuerter 750iL in „James Bond – Der Morgen stirbt nie“ unsterblich.',
      rivals: ['Mercedes-Benz S 600 (W140)', 'Audi A8 4.2 quattro (D2)', 'Lexus LS 400'],
    },
    history:
      'Für viele Kenner gilt der E38 als der formvollendetste 7er BMW aller Zeiten: flach, gestreckt und sportlich-dezent statt wuchtig. Mit dem weiterentwickelten 5,4-Liter-M73-Zwölfzylinder verband er majestätische Ruhe mit erstaunlicher Handlichkeit.',
  },
  {
    id: 'bmw-760li-e65',
    brand: 'BMW',
    model: '760Li',
    generation: 'E65/E66',
    fullName: 'BMW 760Li (E65/E66)',
    subtitle: 'Technologischer Meilenstein mit iDrive und erstem Direkteinspritzer-V12',
    years: '2003–2008',
    startYear: 2003,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 7er',
    familyOrder: 4,
    predecessorId: 'bmw-750i-e38',
    successorId: 'bmw-760li-f01',
    preferWikiSummary: true,
    wikiTitle: 'BMW_7_Series_(E65)',
    wikiFile: 'File:BMW E65 760Li.jpg',
    wikiFallbackFile: 'File:BMW 7 Series E65.jpg',
    specs: {
      hp: 445,
      kw: 327,
      torqueNm: 600,
      zeroToHundred: 5.6,
      topSpeedKmh: 250,
      weightKg: 2255,
      engine: '6,0 l V12-Saugmotor (N73B60), 48V, Valvetronic & DI',
      engineCode: 'N73B60',
      aspiration: 'Saugmotor (Benzin-Direkteinspritzung, Valvetronic)',
      redlineRpm: 6500,
      displacement: '5.972 cm³',
      transmission: '6-Gang Automatik (ZF 6HP26)',
      weightDistribution: '51:49',
      dragCoefficient: '0,31',
      fuelConsumption: '13,6 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'ca. 16.000 Exemplare (760i/Li)',
      originalPrice: 'ab 122.000 €',
      collectorValue: '16.000 – 32.000 €',
      designer: 'Adrian van Hooydonk (unter Chris Bangle)',
      funFact:
        'Der N73-Motor war der weltweit erste Serien-V12 mit Benzin-Direkteinspritzung und bildete in vergrößerter 6,75-Liter-Form auch das Herzstück des neuen Rolls-Royce Phantom VII.',
      rivals: ['Mercedes-Benz S 600 (W220)', 'Audi A8 W12 (D3)', 'VW Phaeton W12'],
    },
    history:
      'Obwohl Chris Bangles markantes Design anfangs stark polarisierte, wurde der E65/E66 zum meistverkauften 7er seiner Zeit. Mit dem revolutionären Bediensystem iDrive, aktiver Wankstabilisierung und dem 445 PS starken 6,0-Liter-V12 setzte der 760Li technische Maßstäbe.',
  },
  {
    id: 'bmw-760li-f01',
    brand: 'BMW',
    model: '760Li',
    generation: 'F01/F02',
    fullName: 'BMW 760Li (F01/F02)',
    subtitle: 'Erster Biturbo-V12 im 7er mit 544 PS und 8-Gang-Automatik',
    years: '2009–2015',
    startYear: 2009,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 7er',
    familyOrder: 5,
    predecessorId: 'bmw-760li-e65',
    successorId: 'bmw-m760li-g12',
    preferWikiSummary: true,
    wikiTitle: 'BMW_7_Series_(F01)',
    wikiFile: 'File:BMW F02 760Li.jpg',
    wikiFallbackFile: 'File:BMW 7 Series F01.jpg',
    specs: {
      hp: 544,
      kw: 400,
      torqueNm: 750,
      zeroToHundred: 4.6,
      topSpeedKmh: 250,
      weightKg: 2250,
      engine: '6,0 l V12-Biturbo (N74B60), 48V, Doppel-VANOS',
      engineCode: 'N74B60',
      aspiration: 'Biturbo (2x Turbolader, Direkteinspritzung)',
      redlineRpm: 6250,
      displacement: '5.972 cm³',
      transmission: '8-Gang Automatik (ZF 8HP90)',
      weightDistribution: '52:48',
      dragCoefficient: '0,31',
      fuelConsumption: '12,9 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'ca. 8.500 Exemplare (760i/Li geschätzt)',
      originalPrice: 'ab 143.700 €',
      collectorValue: '24.000 – 45.000 €',
      designer: 'Karim Habib',
      funFact:
        'Im 760Li feierte die weltberühmte ZF-8-Gang-Automatik ihre Serienpremiere bei BMW – und die vollen 750 Nm Drehmoment liegen bereits ab flüsterleisen 1.500 Umdrehungen an.',
      rivals: ['Mercedes-Benz S 600 (W221)', 'Audi A8 L W12 (D4)', 'Bentley Flying Spur'],
    },
    history:
      'Mit eleganteren Proportionen und der völlig neu konstruierten Biturbo-V12-Maschine N74 hob der F01/F02 760Li die Souveränität der 7er-Reihe auf Sportwagen-Niveau. In nur 4,6 Sekunden beschleunigte die über fünf Meter lange Staatslimousine auf Tempo 100.',
  },
  {
    id: 'bmw-m760li-g12',
    brand: 'BMW',
    model: 'M760Li xDrive',
    generation: 'G11/G12',
    fullName: 'BMW M760Li xDrive (G11/G12)',
    subtitle: 'Das große 610-PS-Finale der legendären BMW-V12-Ära',
    years: '2016–2022',
    startYear: 2016,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW 7er',
    familyOrder: 6,
    predecessorId: 'bmw-760li-f01',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_7_Series_(G11)',
    wikiFile: 'File:BMW M760Li xDrive G12.jpg',
    wikiFallbackFile: 'File:BMW 7 Series G11.jpg',
    specs: {
      hp: 610,
      kw: 448,
      torqueNm: 800,
      zeroToHundred: 3.7,
      topSpeedKmh: 305,
      weightKg: 2255,
      engine: '6,6 l V12-Biturbo (N74B66TU), 48V',
      engineCode: 'N74B66TU',
      aspiration: 'Biturbo (2x Mono-Scroll-Lader, 6,6 l)',
      redlineRpm: 6500,
      displacement: '6.592 cm³',
      transmission: '8-Gang Steptronic Sport (ZF 8HP95)',
      weightDistribution: '53:47',
      dragCoefficient: '0,28',
      fuelConsumption: '12,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Kleinserie (inkl. „The Final V12“-Edition)',
      originalPrice: 'ab 168.090 €',
      collectorValue: '58.000 – 98.000 €',
      designer: 'Nader Faghihzadeh',
      funFact:
        'Mit dem M760Li verabschiedete sich BMW nach 35 Jahren endgültig vom Zwölfzylindermotor in eigenen Serienmodellen – die letzten zwölf Exemplare entstanden 2022 als streng limitierte „The Final V12“-Edition.',
      rivals: ['Mercedes-AMG S 65 (W222)', 'Audi S8 (D5)', 'Bentley Flying Spur W12'],
    },
    history:
      'Erstmals erhielt ein 7er das „M“ im Modellnamen und den auf 6,6 Liter vergrößerten Rolls-Royce-Biturbo-V12 samt Allradantrieb und Carbon-Core-Karosserie. Mit 3,7 Sekunden auf 100 km/h war der M760Li bei seinem Erscheinen der bis dato am schnellsten beschleunigende Serien-BMW.',
  },
  // ==========================================================================
  // 50 WEITERE EIGENSTÄNDIGE BMW-GENERATIONEN (HISTORIE, 2ER–8ER & X-REIHE)
  // ==========================================================================
  {
    id: 'bmw-3-15-dixi-da2',
    brand: 'BMW',
    model: '3/15 PS „Dixi“',
    generation: 'DA2',
    fullName: 'BMW 3/15 PS „Dixi“ (DA2)',
    subtitle: 'Das allererste Serienautomobil mit BMW-Emblem',
    years: '1929–1932',
    startYear: 1929,
    epoch: '1920er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Vorkriegs- & Klassik-Limousinen',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-326',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3/15',
    wikiFile: 'File:BMW 3-15 PS DA2.jpg',
    wikiFallbackFile: 'File:BMW Dixi DA2.jpg',
    specs: {
      hp: 15,
      kw: 11,
      torqueNm: 38,
      zeroToHundred: 30.0,
      topSpeedKmh: 76,
      weightKg: 495,
      engine: '0,75 l Reihenvierzylinder-Saugmotor (Austin-Lizenz), 8V',
      engineCode: 'DA2 (749 cm³)',
      aspiration: 'Saugmotor (Solex-Vergaser, Thermosiphon-Kühlung)',
      redlineRpm: 3000,
      displacement: '749 cm³',
      transmission: '3-Gang Schaltgetriebe (unsynchronisiert)',
      weightDistribution: '48:52',
      dragCoefficient: '0,55',
      fuelConsumption: '5,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Eisenach, Deutschland',
      productionCount: '12.318 Exemplare (DA2)',
      originalPrice: '2.200 RM',
      collectorValue: '22.000 – 42.000 €',
      designer: 'Austin Seven Lizenz / Werk Eisenach',
      funFact:
        'Mit dem Kauf der Fahrzeugfabrik Eisenach 1928 sicherte sich BMW die Lizenz zum Bau des Austin Seven – der verbesserte DA2 mit Ganzstahlkarosserie und Vierradbremsen begründete BMWs Automobilgeschichte.',
      rivals: ['Opel 4/20 PS „Laubfrosch“', 'Hanomag 3/16 PS', 'DKW F1'],
    },
    history:
      'Als Weiterentwicklung des Dixi 3/15 DA1 trug der 1929 vorgestellte DA2 erstmals das weiß-blaue BMW-Emblem. Dank robuster Technik, Ganzstahlaufbau und erschwinglichem Preis machte er BMW schlagartig zum erfolgreichen Automobilhersteller.',
  },
  {
    id: 'bmw-326',
    brand: 'BMW',
    model: '326',
    generation: 'Typ 326',
    fullName: 'BMW 326',
    subtitle: 'Stromlinienförmige Sechszylinder-Limousine der Vorkriegszeit',
    years: '1936–1941',
    startYear: 1936,
    epoch: '1930er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Vorkriegs- & Klassik-Limousinen',
    familyOrder: 2,
    predecessorId: 'bmw-3-15-dixi-da2',
    successorId: 'bmw-501-502',
    preferWikiSummary: true,
    wikiTitle: 'BMW_326',
    wikiFile: 'File:BMW 326.jpg',
    wikiFallbackFile: 'File:1938 BMW 326.jpg',
    specs: {
      hp: 50,
      kw: 37,
      torqueNm: 108,
      zeroToHundred: 23.0,
      topSpeedKmh: 115,
      weightKg: 1100,
      engine: '2,0 l Reihensechszylinder-Saugmotor (M326), 12V',
      engineCode: 'M326',
      aspiration: 'Saugmotor (2x Solex-Vergaser)',
      redlineRpm: 4200,
      displacement: '1.971 cm³',
      transmission: '4-Gang Schaltgetriebe (Freilauf 1./2. Gang)',
      weightDistribution: '51:49',
      dragCoefficient: '0,48',
      fuelConsumption: '12,0 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Eisenach, Deutschland',
      productionCount: '15.936 Exemplare',
      originalPrice: '5.500 RM',
      collectorValue: '48.000 – 95.000 €',
      designer: 'Fritz Fiedler & Peter Szymanowski',
      funFact:
        'Der 326 war BMWs erste viertürige Limousine mit hydraulischen Bremsen, Kastenrahmen und Drehstab-Hinterachse – und trug erstmals das hochformatige Nieren-Design in eleganter Stromlinienform.',
      rivals: ['Mercedes-Benz 230 (W143)', 'Wanderer W24', 'Opel Super 6'],
    },
    history:
      'Auf der Berliner Automobilausstellung 1936 enthüllt, avancierte der 326 mit fast 16.000 gebauten Einheiten zum meistverkauften BMW-Sechszylinder vor dem Zweiten Weltkrieg. Seine moderne Konstruktion beeinflusste die Marke bis in die 1950er Jahre.',
  },
  {
    id: 'bmw-501-502',
    brand: 'BMW',
    model: '501 / 502 „Barockengel“',
    generation: 'Typ 501/502',
    fullName: 'BMW 501 / 502 „Barockengel“',
    subtitle: 'Repräsentative Nachkriegs-Oberklasse mit Deutschlands erstem Leichtmetall-V8',
    years: '1952–1964',
    startYear: 1952,
    epoch: '1950er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Vorkriegs- & Klassik-Limousinen',
    familyOrder: 3,
    predecessorId: 'bmw-326',
    successorId: 'bmw-3-0-si-e3',
    preferWikiSummary: true,
    wikiTitle: 'BMW_501',
    wikiFile: 'File:BMW 502.jpg',
    wikiFallbackFile: 'File:BMW 501.jpg',
    specs: {
      hp: 100,
      kw: 74,
      torqueNm: 180,
      zeroToHundred: 16.5,
      topSpeedKmh: 160,
      weightKg: 1410,
      engine: '2,6 l Vollaluminium-V8-Saugmotor (502), OHV',
      engineCode: 'M502 (OHV V8)',
      aspiration: 'Saugmotor (Solex-Doppelvergaser)',
      redlineRpm: 4800,
      displacement: '2.580 cm³',
      transmission: '4-Gang Lenkradschaltung (voll synchronisiert)',
      weightDistribution: '52:48',
      dragCoefficient: '0,47',
      fuelConsumption: '13,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: 'ca. 21.800 Exemplare (501/502/V8 gesamt)',
      originalPrice: '17.450 DM (502 V8, ~8.920 €)',
      collectorValue: '42.000 – 88.000 €',
      designer: 'Peter Szymanowski',
      funFact:
        'Der ab 1954 im 502 eingesetzte Leichtmetall-V8 war der erste Serien-Achtzylinder Deutschlands nach dem Zweiten Weltkrieg – als Einsatzwagen der TV-Serie „Funkstreife Isar 12“ wurde der Barockengel legendär.',
      rivals: ['Mercedes-Benz 300 „Adenauer“', 'Opel Kapitän', 'Borgward Hansa 2400'],
    },
    history:
      'Als erster Pkw aus dem wiederaufgebauten Münchner Stammwerk begründete der 501/502 BMWs Ruf für souveräne Reisekultur. Seine schwungvoll geschwungenen Kotflügel brachten ihm im Volksmund den unvergesslichen Spitznamen „Barockengel“ ein.',
  },
  {
    id: 'bmw-3200-cs',
    brand: 'BMW',
    model: '3200 CS',
    generation: 'Typ 532',
    fullName: 'BMW 3200 CS',
    subtitle: 'Von Bertone gezeichnetes V8-Luxuscoupé mit erstem Hofmeister-Knick',
    years: '1962–1965',
    startYear: 1962,
    epoch: '1960er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 6er & Große Coupés',
    familyOrder: 0.2,
    predecessorId: 'bmw-501-502',
    successorId: 'bmw-2800-cs-e9',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3200_CS',
    wikiFile: 'File:BMW 3200 CS.jpg',
    wikiFallbackFile: 'File:1964 BMW 3200 CS.jpg',
    specs: {
      hp: 160,
      kw: 118,
      torqueNm: 240,
      zeroToHundred: 11.5,
      topSpeedKmh: 200,
      weightKg: 1450,
      engine: '3,2 l Vollaluminium-V8-Saugmotor (OHV), 2 Doppelvergaser',
      engineCode: 'M507/2',
      aspiration: 'Saugmotor (2x Zenith-Doppelvergaser)',
      redlineRpm: 5600,
      displacement: '3.168 cm³',
      transmission: '4-Gang Schaltgetriebe',
      weightDistribution: '53:47',
      dragCoefficient: '0,43',
      fuelConsumption: '16,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Turin (Bertone) & München',
      productionCount: '603 Exemplare',
      originalPrice: '29.850 DM (~15.260 €)',
      collectorValue: '95.000 – 175.000 €',
      designer: 'Giorgetto Giugiaro (bei Bertone)',
      funFact:
        'Da der 3200 CS noch wenige Monate vor dem 1500 ausgeliefert wurde, war er das allererste käufliche BMW-Serienmodell mit dem weltberühmten Hofmeister-Knick in der C-Säule.',
      rivals: ['Mercedes-Benz 220 SEb Coupé', 'Ferrari 250 GTE', 'Maserati 3500 GT'],
    },
    history:
      'Als krönender Abschluss der Barockengel-Plattform erhielt der 3200 CS eine elegante, lichtdurchflutete Coupé-Karosserie aus Italien und den starken 3,2-Liter-V8. Nur 603 handgefertigte Einheiten entstanden, darunter ein einziges Cabrio für Herbert Quandt.',
  },
  {
    id: 'bmw-1600-gt',
    brand: 'BMW',
    model: '1600 GT',
    generation: 'Typ 118 GT',
    fullName: 'BMW 1600 GT',
    subtitle: 'Italienische Frua-Linien treffen auf den drehfreudigen BMW-1600-TI-Motor',
    years: '1967–1968',
    startYear: 1967,
    epoch: '1960er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Neue Klasse & 3er',
    familyOrder: 1.5,
    predecessorId: 'bmw-1500-neue-klasse',
    successorId: 'bmw-2002-turbo-e20',
    preferWikiSummary: true,
    wikiTitle: 'Glas_GT',
    wikiFile: 'File:BMW 1600 GT.jpg',
    wikiFallbackFile: 'File:Glas GT.jpg',
    specs: {
      hp: 105,
      kw: 77,
      torqueNm: 131,
      zeroToHundred: 10.6,
      topSpeedKmh: 190,
      weightKg: 960,
      engine: '1,6 l Reihenvierzylinder-Saugmotor (M10 / 1600 TI), 8V',
      engineCode: 'M10B16 TI',
      aspiration: 'Saugmotor (2x Solex-Doppelvergaser)',
      redlineRpm: 6200,
      displacement: '1.573 cm³',
      transmission: '4-Gang Schaltgetriebe (Porsche-Synchronisierung)',
      weightDistribution: '52:48',
      dragCoefficient: '0,40',
      fuelConsumption: '10,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '1.259 Exemplare',
      originalPrice: '15.850 DM (~8.100 €)',
      collectorValue: '55.000 – 98.000 €',
      designer: 'Pietro Frua',
      funFact:
        'Nach der Übernahme der Hans Glas GmbH übernahm BMW das traumschöne Glas-GT-Coupé, verpasste ihm BMW-Niere, 1600-TI-Motor sowie Schräglenker-Hinterachse – und sicherte sich damit das Werk Dingolfing.',
      rivals: ['Alfa Romeo Giulia Sprint GT', 'Porsche 912', 'Lancia Fulvia Coupé'],
    },
    history:
      'Nur gut ein Jahr lang produziert, vereinte der 1600 GT italienisches Frua-Design mit bewährter Münchner Antriebstechnik und einem Kampfgewicht unter einer Tonne. Heute zählt das seltene Coupé zu den begehrtesten Geheimtipps der BMW-Klassikszene.',
  },
  {
    id: 'bmw-2800-cs-e9',
    brand: 'BMW',
    model: '2800 CS',
    generation: 'E9',
    fullName: 'BMW 2800 CS (E9)',
    subtitle: 'Der stilprägende Startschuss der legendären E9-Sechszylinder-Coupés',
    years: '1968–1971',
    startYear: 1968,
    epoch: '1960er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 6er & Große Coupés',
    familyOrder: 0.6,
    predecessorId: 'bmw-3200-cs',
    successorId: 'bmw-3-0-csl-e9',
    preferWikiSummary: true,
    wikiTitle: 'BMW_E9',
    wikiFile: 'File:BMW 2800 CS.jpg',
    wikiFallbackFile: 'File:BMW E9 2800 CS.jpg',
    specs: {
      hp: 170,
      kw: 125,
      torqueNm: 235,
      zeroToHundred: 8.6,
      topSpeedKmh: 206,
      weightKg: 1290,
      engine: '2,8 l Reihensechszylinder-Saugmotor (M30B28), 12V',
      engineCode: 'M30B28',
      aspiration: 'Saugmotor (2x Zenith-Registervergaser)',
      redlineRpm: 6200,
      displacement: '2.788 cm³',
      transmission: '4-Gang Schaltgetriebe (optional 3-Gang Automatik)',
      weightDistribution: '54:46',
      dragCoefficient: '0,41',
      fuelConsumption: '13,2 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Osnabrück (Karmann) & München',
      productionCount: '9.399 Exemplare',
      originalPrice: '22.900 DM (~11.710 €)',
      collectorValue: '58.000 – 105.000 €',
      designer: 'Wilhelm Hofmeister',
      funFact:
        'Um den langen neuen M30-Reihensechszylinder unterzubringen, verlängerte BMW einfach den Vorderbau des 2000 CS – so entstanden die ikonischen, zeitlos gestreckten Proportionen der E9-Baureihe.',
      rivals: ['Mercedes-Benz 280 SE Coupé', 'Porsche 911 T', 'Jaguar E-Type 2+2'],
    },
    history:
      'Mit rahmenlosen Seitenscheiben, Doppelscheinwerfern und dem seidenweichen M30-Sechszylinder setzte der 2800 CS 1968 neue Maßstäbe im deutschen Gran-Turismo-Bau. Er bildete direkt die technische und optische Grundlage für den späteren 3.0 CSL.',
  },
  {
    id: 'bmw-3-0-si-e3',
    brand: 'BMW',
    model: '3.0 Si',
    generation: 'E3',
    fullName: 'BMW 3.0 Si (E3)',
    subtitle: 'Die rasante 200-PS-Oberklasse-Limousine vor der ersten 7er-Reihe',
    years: '1971–1977',
    startYear: 1971,
    epoch: '1970er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 7er',
    familyOrder: 0.5,
    predecessorId: 'bmw-501-502',
    successorId: 'bmw-745i-turbo-e23',
    preferWikiSummary: true,
    wikiTitle: 'BMW_New_Six',
    wikiFile: 'File:BMW E3 3.0 Si.jpg',
    wikiFallbackFile: 'File:BMW E3.jpg',
    specs: {
      hp: 200,
      kw: 147,
      torqueNm: 272,
      zeroToHundred: 7.8,
      topSpeedKmh: 211,
      weightKg: 1440,
      engine: '3,0 l Reihensechszylinder-Saugmotor (M30B30), 12V',
      engineCode: 'M30B30',
      aspiration: 'Saugmotor (Bosch D-Jetronic / L-Jetronic)',
      redlineRpm: 6200,
      displacement: '2.985 cm³',
      transmission: '4-Gang Schaltgetriebe (optional 3-Gang Automatik)',
      weightDistribution: '53:47',
      dragCoefficient: '0,44',
      fuelConsumption: '14,2 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: '19.523 Exemplare (3.0 Si)',
      originalPrice: '24.600 DM (~12.580 €)',
      collectorValue: '24.000 – 48.000 €',
      designer: 'Wilhelm Hofmeister & Giovanni Michelotti',
      funFact:
        'Mit 200 PS aus dem eingespritzten Dreiliter-Sechszylinder lief der 3.0 Si über 210 km/h und zog auf der Autobahn problemlos an zeitgenössischen Sportwagen vorbei.',
      rivals: ['Mercedes-Benz 280 SE (W116)', 'Jaguar XJ6 4.2', 'Opel Diplomat B V8'],
    },
    history:
      'Die E3-Baureihe („New Six“) brachte BMW 1968 erfolgreich in die internationale Oberklasse zurück. Als sportlicher Höhepunkt kombinierte der 3.0 Si ab 1971 das elegante Langstrecken-Format mit Bosch-Einspritzung und echtem Sportwagen-Temprament.',
  },
  {
    id: 'bmw-325i-e30',
    brand: 'BMW',
    model: '325i',
    generation: 'E30',
    fullName: 'BMW 325i (E30)',
    subtitle: 'Die drehfreudige Sechszylinder-Ikone der kompakten 80er-Limousine',
    years: '1985–1991',
    startYear: 1985,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 3er-Reihe',
    familyOrder: 1,
    predecessorId: 'bmw-323i-e21',
    successorId: 'bmw-335i-e90',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3_Series_(E30)',
    wikiFile: 'File:BMW E30 325i.jpg',
    wikiFallbackFile: 'File:BMW E30 front.jpg',
    specs: {
      hp: 170,
      kw: 125,
      torqueNm: 222,
      zeroToHundred: 8.3,
      topSpeedKmh: 218,
      weightKg: 1180,
      engine: '2,5 l Reihensechszylinder-Saugmotor (M20B25), 12V',
      engineCode: 'M20B25',
      aspiration: 'Saugmotor (Bosch Motronic)',
      redlineRpm: 6500,
      displacement: '2.494 cm³',
      transmission: '5-Gang Schaltgetriebe (Getrag 260)',
      weightDistribution: '53:47',
      dragCoefficient: '0,37',
      fuelConsumption: '10,4 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München & Regensburg, Deutschland',
      productionCount: 'Großserie (Teil von 2,34 Mio. E30)',
      originalPrice: 'ca. 35.500 DM (~18.150 €)',
      collectorValue: '24.000 – 48.000 €',
      designer: 'Claus Luthe',
      funFact:
        'Neben Limousine, Cabrio und Touring bot BMW den 325i ab 1985 als 325iX erstmals in der Markengeschichte mit permanentem Allradantrieb an.',
      rivals: ['Mercedes-Benz 190E 2.6 (W201)', 'Audi 90 2.3E quattro', 'Alfa Romeo 75 3.0 V6'],
    },
    history:
      'Für viele Fahrer verkörpert der 325i E30 das reinste BMW-Fahrgefühl: geringes Gewicht, knackige Handschaltung, unverwechselbarer M20-Sechszylinder-Sound und klares fahrerorientiertes Cockpit. Als Cabrio und Touring wurde er zur zeitlosen Stilikone.',
  },
  {
    id: 'bmw-318ti-compact-e36',
    brand: 'BMW',
    model: '318ti Compact',
    generation: 'E36/5',
    fullName: 'BMW 318ti Compact (E36/5)',
    subtitle: 'Kurzheck-Einstiegs-BMW mit drehfreudigem 16V-Vierzylinder und Heckantrieb',
    years: '1994–2000',
    startYear: 1994,
    epoch: '1990er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 3er Compact',
    familyOrder: 1,
    predecessorId: 'bmw-325i-e30',
    successorId: 'bmw-325ti-compact-e46',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3_Series_Compact',
    wikiFile: 'File:BMW E36 Compact.jpg',
    wikiFallbackFile: 'File:BMW 318ti Compact.jpg',
    specs: {
      hp: 140,
      kw: 103,
      torqueNm: 180,
      zeroToHundred: 9.9,
      topSpeedKmh: 209,
      weightKg: 1250,
      engine: '1,9 l Reihenvierzylinder-Saugmotor (M44B19), 16V',
      engineCode: 'M44B19',
      aspiration: 'Saugmotor (DOHC 16V, Bosch Motronic)',
      redlineRpm: 6500,
      displacement: '1.895 cm³',
      transmission: '5-Gang Schaltgetriebe',
      weightDistribution: '51:49',
      dragCoefficient: '0,34',
      fuelConsumption: '8,1 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: 'ca. 371.498 Exemplare (E36 Compact gesamt)',
      originalPrice: 'ca. 39.500 DM (~20.200 €)',
      collectorValue: '6.500 – 14.000 €',
      designer: 'Boyke Boyer',
      funFact:
        'Um Platz für den kurzen Kofferraum zu sparen, übernahm der E36 Compact die bewährte Schräglenker-Hinterachse des älteren E30 – was ihn besonders agil und bei Trackday-Einsteigern extrem beliebt macht.',
      rivals: ['VW Golf III GTI 16V', 'Audi A3 1.8T (8L)', 'Alfa Romeo 145 Quadrifoglio'],
    },
    history:
      'Mit 23 Zentimetern weniger Länge als die Limousine eröffnete der 3er Compact 1994 das Premium-Kompaktsegment mit Hinterradantrieb. Der 140 PS starke 318ti („Turismo Internazionale“) überzeugte mit hoher Drehfreude und spielerischem Handling.',
  },
  {
    id: 'bmw-325ti-compact-e46',
    brand: 'BMW',
    model: '325ti Compact',
    generation: 'E46/5',
    fullName: 'BMW 325ti Compact (E46/5)',
    subtitle: '192-PS-Reihensechszylinder im eigenwilligen Kurzheck-Format',
    years: '2001–2004',
    startYear: 2001,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 3er Compact',
    familyOrder: 2,
    predecessorId: 'bmw-318ti-compact-e36',
    successorId: 'bmw-130i-e87',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3_Series_(E46)',
    wikiFile: 'File:BMW E46 Compact.jpg',
    wikiFallbackFile: 'File:BMW 325ti Compact.jpg',
    specs: {
      hp: 192,
      kw: 141,
      torqueNm: 245,
      zeroToHundred: 7.1,
      topSpeedKmh: 235,
      weightKg: 1480,
      engine: '2,5 l Reihensechszylinder-Saugmotor (M54B25), Doppel-VANOS',
      engineCode: 'M54B25',
      aspiration: 'Saugmotor (Doppel-VANOS, 24V)',
      redlineRpm: 6500,
      displacement: '2.494 cm³',
      transmission: '5-Gang Schaltgetriebe (ab 2003 6-Gang / SMG)',
      weightDistribution: '50:50',
      dragCoefficient: '0,34',
      fuelConsumption: '8,9 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: 'ca. 220.000 Exemplare (E46 Compact gesamt)',
      originalPrice: 'ab 30.800 €',
      collectorValue: '9.000 – 18.000 €',
      designer: 'Erik Goplen (DesignworksUSA)',
      funFact:
        'Der E46 Compact besaß eine direktere Lenkübersetzung als die reguläre E46-Limousine und ein völlig eigenständiges Doppelscheinwerfer-Gesicht – ab 2004 löste ihn die neue 1er-Reihe ab.',
      rivals: ['Mercedes-Benz C 230 Kompressor Sportcoupé', 'VW Golf IV V6 4Motion', 'Audi A3 3.2 quattro'],
    },
    history:
      'Als letzte Generation des 3er Compact erhielt der E46/5 erstmals die aufwendige Mehrlenker-Hinterachse der regulären Baureihe. Mit dem laufruhigen 2,5-Liter-M54-Sechszylinder bot der 325ti sportliche Fahrleistungen in kompakter Verpackung.',
  },
  {
    id: 'bmw-335i-e90',
    brand: 'BMW',
    model: '335i',
    generation: 'E90',
    fullName: 'BMW 335i (E90)',
    subtitle: 'Rückkehr des Turbo-Benziners bei BMW mit legendärem N54-Biturbo',
    years: '2006–2011',
    startYear: 2006,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 3er-Reihe',
    familyOrder: 2,
    predecessorId: 'bmw-325i-e30',
    successorId: 'bmw-340i-f30',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3_Series_(E90)',
    wikiFile: 'File:BMW E90 335i.jpg',
    wikiFallbackFile: 'File:BMW 3 Series E90.jpg',
    specs: {
      hp: 306,
      kw: 225,
      torqueNm: 400,
      zeroToHundred: 5.6,
      topSpeedKmh: 250,
      weightKg: 1610,
      engine: '3,0 l Reihensechszylinder-Biturbo (N54B30), Direkteinspritzung',
      engineCode: 'N54B30',
      aspiration: 'Biturbo (2x kleine Mitsubishi-Lader, kaum Turboloch)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '6-Gang Schaltgetriebe (optional 6-Gang Automatik)',
      weightDistribution: '51:49',
      dragCoefficient: '0,30',
      fuelConsumption: '9,5 L/100 km',
      nuerburgringTime: '8:26 min (Sport Auto, E92)',
      productionLocation: 'München, Regensburg & Leipzig',
      productionCount: 'Großserie',
      originalPrice: 'ab 43.200 €',
      collectorValue: '16.000 – 28.000 €',
      designer: 'Joji Nagashima',
      funFact:
        'Mit dem N54 kehrte BMW nach über 20 Jahren Pause zum Benzin-Turbolader zurück – dank geschmiedeter Kurbelwelle gilt der Motor heute als der „deutsche 2JZ“ mit enormem Tuning-Potenzial.',
      rivals: ['Audi S4 (B8)', 'Mercedes-Benz C 350 (W204)', 'Infiniti G37'],
    },
    history:
      'Als der 335i 2006 mit 306 PS und 400 Nm ab 1.300/min erschien, überraschte er mit Fahrleistungen auf Augenhöhe zum vorherigen M3 E46. Sein zweifach aufgeladener N54-Motor (ab 2010 N55) gewann dreimal den „Engine of the Year“-Titel.',
  },
  {
    id: 'bmw-340i-f30',
    brand: 'BMW',
    model: '340i',
    generation: 'F30',
    fullName: 'BMW 340i (F30)',
    subtitle: 'Das erfolgreiche Debüt des hochgelobten B58-Reihensechszylinders',
    years: '2015–2018',
    startYear: 2015,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 3er-Reihe',
    familyOrder: 3,
    predecessorId: 'bmw-335i-e90',
    successorId: 'bmw-m340i-g20',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3_Series_(F30)',
    wikiFile: 'File:BMW F30 340i.jpg',
    wikiFallbackFile: 'File:BMW 3 Series F30.jpg',
    specs: {
      hp: 326,
      kw: 240,
      torqueNm: 450,
      zeroToHundred: 5.1,
      topSpeedKmh: 250,
      weightKg: 1615,
      engine: '3,0 l Reihensechszylinder-Turbo (B58B30M0), Closed-Deck',
      engineCode: 'B58B30M0',
      aspiration: 'Single-Turbo (Twin-Scroll, Wasser-Ladeluftkühler)',
      redlineRpm: 7000,
      displacement: '2.998 cm³',
      transmission: '8-Gang ZF Steptronic (optional 6-Gang Handschaltung)',
      weightDistribution: '51:49',
      dragCoefficient: '0,29',
      fuelConsumption: '7,4 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München & Regensburg, Deutschland',
      productionCount: 'Großserie',
      originalPrice: 'ab 47.450 €',
      collectorValue: '26.000 – 40.000 €',
      designer: 'Christopher Weil',
      funFact:
        'Der F30 340i war 2015 das allererste BMW-Modell mit dem modularen B58-Motor – und zugleich der letzte nicht-M-3er, der sich als Sechszylinder noch mit Sechsgang-Handschaltung bestellen ließ.',
      rivals: ['Mercedes-AMG C 43 (W205)', 'Audi S4 (B9)', 'Jaguar XE S'],
    },
    history:
      'Mit dem Facelift 2015 löste der 340i den bisherigen 335i ab und führte das völlig neu entwickelte Closed-Deck-Triebwerk B58 ein. Dank M Performance Power & Sound Kit (360 PS) und extremer Standfestigkeit ist er heute ein gefragter Alltagssportler.',
  },
  {
    id: 'bmw-m340i-g20',
    brand: 'BMW',
    model: 'M340i xDrive',
    generation: 'G20',
    fullName: 'BMW M340i xDrive (G20)',
    subtitle: '374 PS B58-Allrounder mit M-Sportdifferenzial und 48V-Mildhybrid',
    years: '2019–heute',
    startYear: 2019,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW 3er-Reihe',
    familyOrder: 4,
    predecessorId: 'bmw-340i-f30',
    successorId: 'bmw-m3-competition-g80',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3_Series_(G20)',
    wikiFile: 'File:BMW G20 M340i.jpg',
    wikiFallbackFile: 'File:BMW 3 Series G20.jpg',
    specs: {
      hp: 374,
      kw: 275,
      torqueNm: 500,
      zeroToHundred: 4.4,
      topSpeedKmh: 250,
      weightKg: 1745,
      engine: '3,0 l Reihensechszylinder-Turbo (B58B30O1) + 48V-Mildhybrid',
      engineCode: 'B58B30O1',
      aspiration: 'Single-Turbo (Twin-Scroll + 48V-Riemenstarter)',
      redlineRpm: 7000,
      displacement: '2.998 cm³',
      transmission: '8-Gang Steptronic Sport (ZF 8HP)',
      weightDistribution: '51:49',
      dragCoefficient: '0,26',
      fuelConsumption: '7,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 61.950 €',
      collectorValue: '44.000 – 68.000 €',
      designer: 'Alexey Kezha',
      funFact:
        'Mit 4,4 Sekunden auf Tempo 100 sprintet der „zivile“ M340i xDrive schneller als ein BMW M3 E92 – und erreicht gleichzeitig eine reale Autobahn-Reichweite von über 700 Kilometern.',
      rivals: ['Audi S4 (B9)', 'Mercedes-AMG C 43 (W206)', 'Alfa Romeo Giulia Veloce'],
    },
    history:
      'Als erste M-Performance-Variante in der 3er-Reihe rückte der G20 M340i fahrdynamisch extrem nahe an den vollwertigen M3 heran. Heckbetontes xDrive, elektronische Hinterachssperre und der butterweiche B58-Sechszylinder machen ihn zum Klassenprimus.',
  },
  {
    id: 'bmw-m3-touring-g81',
    brand: 'BMW',
    model: 'M3 Touring',
    generation: 'G81',
    fullName: 'BMW M3 Touring (G81)',
    subtitle: 'Der allererste Serien-M3-Kombi – mit Nordschleifen-Rekord',
    years: '2022–heute',
    startYear: 2022,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive / 2WD)',
    drivetrainShort: 'Allrad / Heck (AWD)',
    family: 'BMW M3',
    familyOrder: 8,
    predecessorId: 'bmw-m3-competition-g80',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_M3',
    wikiFile: 'File:BMW G81 M3 Touring.jpg',
    wikiFallbackFile: 'File:BMW M3 Touring.jpg',
    specs: {
      hp: 510,
      kw: 375,
      torqueNm: 650,
      zeroToHundred: 3.6,
      topSpeedKmh: 280,
      weightKg: 1940,
      engine: '3,0 l Reihensechszylinder-Biturbo (S58B30T0), 24V',
      engineCode: 'S58B30T0',
      aspiration: 'Biturbo (2x Mono-Scroll-Lader)',
      redlineRpm: 7200,
      displacement: '2.993 cm³',
      transmission: '8-Gang M Steptronic mit M xDrive',
      weightDistribution: '51:49',
      dragCoefficient: '0,36',
      fuelConsumption: '10,4 L/100 km',
      nuerburgringTime: '7:35,060 min (Kombi-Rekord 2022, 20,8 km)',
      productionLocation: 'München, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 97.800 €',
      collectorValue: '88.000 – 118.000 €',
      designer: 'BMW M GmbH',
      funFact:
        'Nach dem legendären, nie gebauten M3 E46 Touring Einzelstück von 2000 brauchte es 36 Jahre M3-Geschichte, bis der G81 endlich in Serie ging – und sofort den Nordschleifen-Rekord für Kombis holte.',
      rivals: ['Audi RS 4 Avant Competition', 'Mercedes-AMG C 63 S T-Modell', 'Alpina B3 Touring'],
    },
    history:
      'Zum 50-jährigen M-Jubiläum 2022 erfüllte BMW endlich den größten Traum der Fangemeinde: den ersten Serien-M3 Touring. Ausschließlich als Competition mit M xDrive (ab 2024 sogar 530 PS) verbindet er 1.510 Liter Ladevolumen mit Supersportwagen-Traktion.',
  },
  {
    id: 'bmw-m235i-f22',
    brand: 'BMW',
    model: 'M235i Coupé',
    generation: 'F22',
    fullName: 'BMW M235i Coupé (F22)',
    subtitle: 'Kompaktes 326-PS-Heckantriebs-Coupé in der Tradition des 2002',
    years: '2014–2016',
    startYear: 2014,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 2er Coupé',
    familyOrder: 1,
    predecessorId: 'bmw-1er-m-coupe-e82',
    successorId: 'bmw-m240i-g42',
    preferWikiSummary: true,
    wikiTitle: 'BMW_2_Series_(F22)',
    wikiFile: 'File:BMW F22 M235i.jpg',
    wikiFallbackFile: 'File:BMW 2 Series F22.jpg',
    specs: {
      hp: 326,
      kw: 240,
      torqueNm: 450,
      zeroToHundred: 4.8,
      topSpeedKmh: 250,
      weightKg: 1530,
      engine: '3,0 l Reihensechszylinder-Turbo (N55B30O0), TwinScroll',
      engineCode: 'N55B30O0',
      aspiration: 'Single-Turbo (Twin-Scroll, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '6-Gang Schaltgetriebe (optional 8-Gang ZF Automatik)',
      weightDistribution: '51:49',
      dragCoefficient: '0,33',
      fuelConsumption: '8,1 L/100 km',
      nuerburgringTime: '8:18 min (Sport Auto Supertest)',
      productionLocation: 'Leipzig, Deutschland',
      productionCount: 'Großserie (M Performance)',
      originalPrice: 'ab 43.750 €',
      collectorValue: '24.000 – 36.000 €',
      designer: 'Christopher Weil',
      funFact:
        'Auf Basis des F22 entstand der werksseitig aufgebaute Kundensport-Rennwagen M235i Racing, der eine eigene extrem beliebte Markenpokal-Klasse bei den 24 Stunden auf dem Nürburgring stellte.',
      rivals: ['Audi TTS Coupé (8S)', 'Porsche Cayman (981)', 'Nissan 370Z'],
    },
    history:
      'Als Nachfolger des 1er Coupé E82 begründete der F22 die eigenständige 2er-Baureihe mit klassischem Hinterradantrieb. Der M235i überzeugte mit kurzem Radstand, optionaler mechanischer M-Performance-Sperre und harmonischem N55-Sechszylinder.',
  },
  {
    id: 'bmw-m240i-g42',
    brand: 'BMW',
    model: 'M240i xDrive',
    generation: 'G42',
    fullName: 'BMW M240i xDrive (G42)',
    subtitle: 'Kompaktes CLAR-Coupé mit 374 PS B58-Turbo und Allrad-Traktion',
    years: '2021–heute',
    startYear: 2021,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW 2er Coupé',
    familyOrder: 2,
    predecessorId: 'bmw-m235i-f22',
    successorId: 'bmw-m2-g87',
    preferWikiSummary: true,
    wikiTitle: 'BMW_2_Series_(G42)',
    wikiFile: 'File:BMW G42 M240i.jpg',
    wikiFallbackFile: 'File:BMW 2 Series G42.jpg',
    specs: {
      hp: 374,
      kw: 275,
      torqueNm: 500,
      zeroToHundred: 4.3,
      topSpeedKmh: 250,
      weightKg: 1765,
      engine: '3,0 l Reihensechszylinder-Turbo (B58B30O1), TwinScroll',
      engineCode: 'B58B30O1',
      aspiration: 'Single-Turbo (Twin-Scroll, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.998 cm³',
      transmission: '8-Gang Steptronic Sport (ZF 8HP)',
      weightDistribution: '52:48',
      dragCoefficient: '0,30',
      fuelConsumption: '8,1 L/100 km',
      nuerburgringTime: '7:57 min (Sport Auto)',
      productionLocation: 'San Luis Potosí, Mexiko',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 56.000 €',
      collectorValue: '44.000 – 62.000 €',
      designer: 'Jose Alberto Casas Peña',
      funFact:
        'Während 1er und 2er Gran Coupé auf Frontantrieb wechselten, behielt das 2er Coupé G42 als einziges Kompakt-Coupé seiner Klasse die Längsmotor-CLAR-Plattform samt Powerdome und Einzellampen-Hommage an den 02.',
      rivals: ['Audi RS 3 Limousine', 'Mercedes-AMG CLA 45 S', 'Toyota GR Supra 3.0'],
    },
    history:
      'Auf dem Fahrwerk des 4er G22 aufbauend, legte der M240i xDrive 2021 deutlich bei Spurweite, Steifigkeit und Traktion zu. Mit 4,3 Sekunden von 0 auf 100 km/h sprintet er auf Augenhöhe zum vorherigen M2 F87.',
  },
  {
    id: 'bmw-225xe-f45',
    brand: 'BMW',
    model: '225xe Active Tourer',
    generation: 'F45',
    fullName: 'BMW 225xe Active Tourer (F45)',
    subtitle: 'BMWs erster Front-/Allrad-Van mit i8-verwandtem Plug-in-Hybrid',
    years: '2014–2021',
    startYear: 2014,
    epoch: '2010er',
    drivetrain: 'Front-Verbrenner + Heck-E-Motor (e-AWD)',
    drivetrainShort: 'Allrad (Hybrid)',
    family: 'BMW 2er Active Tourer',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-230e-u06',
    preferWikiSummary: true,
    wikiTitle: 'BMW_2_Series_Active_Tourer',
    wikiFile: 'File:BMW F45 Active Tourer.jpg',
    wikiFallbackFile: 'File:BMW 225xe Active Tourer.jpg',
    specs: {
      hp: 224,
      kw: 165,
      torqueNm: 385,
      zeroToHundred: 6.7,
      topSpeedKmh: 202,
      weightKg: 1735,
      engine: '1,5 l Dreizylinder-Turbo (136 PS) + Heck-E-Motor (88 PS, PHEV)',
      engineCode: 'B38A15M0 + eDrive',
      aspiration: 'Single-Turbo + Plug-in-Hybrid',
      redlineRpm: 6500,
      displacement: '1.499 cm³',
      transmission: '6-Gang Steptronic Automatik (Aisin)',
      weightDistribution: '55:45',
      dragCoefficient: '0,28',
      fuelConsumption: '2,0 L/100 km (NEFZ gewichtet)',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Leipzig, Deutschland',
      productionCount: 'Großserie (Teil von >430.000 F45)',
      originalPrice: 'ab 37.800 €',
      collectorValue: '13.000 – 22.000 €',
      designer: 'Michael de Bono',
      funFact:
        'Der F45 war 2014 der allererste BMW der Firmengeschichte mit Frontantriebs-Plattform – als 225xe drehte er das Antriebslayout des BMW i8 exakt um: Verbrenner vorn, Elektromotor hinten.',
      rivals: ['Mercedes-Benz B 250 e (W246)', 'VW Golf Sportsvan', 'Audi A3 Sportback e-tron'],
    },
    history:
      'Obwohl Puristen den ersten Kompaktvan mit Quermotor kritisch beäugten, eroberte der 2er Active Tourer über 70 Prozent Neukunden für BMW. Der ab 2016 erhältliche Plug-in-Hybrid 225xe bot dank elektrischem Allradantrieb überraschend flotte Fahrleistungen.',
  },
  {
    id: 'bmw-230e-u06',
    brand: 'BMW',
    model: '230e xDrive Active Tourer',
    generation: 'U06',
    fullName: 'BMW 230e xDrive Active Tourer (U06)',
    subtitle: '326 PS Systemleistung und bis zu 93 km E-Reichweite im Kompaktvan',
    years: '2022–heute',
    startYear: 2022,
    epoch: '2020er',
    drivetrain: 'Front-Verbrenner + Heck-E-Motor (e-AWD)',
    drivetrainShort: 'Allrad (Hybrid)',
    family: 'BMW 2er Active Tourer',
    familyOrder: 2,
    predecessorId: 'bmw-225xe-f45',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_2_Series_Active_Tourer',
    wikiFile: 'File:BMW U06 Active Tourer.jpg',
    wikiFallbackFile: 'File:BMW 2 Series Active Tourer U06.jpg',
    specs: {
      hp: 326,
      kw: 240,
      torqueNm: 477,
      zeroToHundred: 5.5,
      topSpeedKmh: 205,
      weightKg: 1995,
      engine: '1,5 l Dreizylinder-Turbo (150 PS) + Heck-E-Motor (177 PS, PHEV)',
      engineCode: 'B38A15P + eDrive Gen5',
      aspiration: 'Single-Turbo + Plug-in-Hybrid (16,3 kWh Akku)',
      redlineRpm: 6500,
      displacement: '1.499 cm³',
      transmission: '7-Gang Steptronic Doppelkupplungsgetriebe',
      weightDistribution: '54:46',
      dragCoefficient: '0,26',
      fuelConsumption: '0,8 L/100 km (WLTP gewichtet)',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Leipzig, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 49.000 €',
      collectorValue: '34.000 – 48.000 €',
      designer: 'BMW Group Design',
      funFact:
        'Mit 326 PS Systemleistung und 5,5 Sekunden von 0 auf 100 km/h übertrifft der unscheinbare Familien-Van 230e xDrive sogar die Beschleunigung eines BMW M3 E36.',
      rivals: ['Mercedes-Benz B 250 e (W247)', 'VW Golf GTE', 'Volvo XC40 Recharge PHEV'],
    },
    history:
      'Die zweite Generation U06 brachte BMW Curved Display, iDrive 8/9 und die fünfte eDrive-Generation in den Kompaktvan. Als Topmodell kombiniert der 230e xDrive souveräne Allrad-Traktion mit alltagstauglicher Elektro-Reichweite von rund 90 Kilometern.',
  },
  {
    id: 'bmw-435i-f32',
    brand: 'BMW',
    model: '435i Coupé',
    generation: 'F32',
    fullName: 'BMW 435i Coupé (F32)',
    subtitle: 'Die Geburt der eigenständigen 4er-Reihe mit tiefem Schwerpunkt',
    years: '2013–2016',
    startYear: 2013,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 4er Coupé',
    familyOrder: 1,
    predecessorId: 'bmw-335i-e90',
    successorId: 'bmw-m440i-g22',
    preferWikiSummary: true,
    wikiTitle: 'BMW_4_Series_(F32)',
    wikiFile: 'File:BMW F32 435i.jpg',
    wikiFallbackFile: 'File:BMW 4 Series F32.jpg',
    specs: {
      hp: 306,
      kw: 225,
      torqueNm: 400,
      zeroToHundred: 5.1,
      topSpeedKmh: 250,
      weightKg: 1600,
      engine: '3,0 l Reihensechszylinder-Turbo (N55B30M0), TwinScroll',
      engineCode: 'N55B30M0',
      aspiration: 'Single-Turbo (Twin-Scroll, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '8-Gang ZF Steptronic (optional 6-Gang Schaltgetriebe)',
      weightDistribution: '51:49',
      dragCoefficient: '0,28',
      fuelConsumption: '7,9 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'München, Deutschland',
      productionCount: 'Großserie',
      originalPrice: 'ab 47.800 €',
      collectorValue: '23.000 – 35.000 €',
      designer: 'Nicolas Huet',
      funFact:
        'Bei seinem Debüt 2013 besaß der F32 den tiefsten Schwerpunkt aller aktuellen BMW-Serienmodelle unter 500 mm – sogar noch tiefer als die 3er-Limousine F30.',
      rivals: ['Audi S5 Coupé (8T)', 'Mercedes-Benz E 350 Coupé (C207)', 'Lexus RC 350'],
    },
    history:
      'Mit der Ausgliederung von Coupé, Cabrio und Gran Coupé aus der 3er-Reihe schuf BMW 2013 die sportlich-elegante 4er-Baureihe. Der 435i verband fließende Proportionen mit dem klangstarken N55-Sechszylinder und wurde 2016 vom 440i abgelöst.',
  },
  {
    id: 'bmw-m440i-g22',
    brand: 'BMW',
    model: 'M440i xDrive Coupé',
    generation: 'G22',
    fullName: 'BMW M440i xDrive Coupé (G22)',
    subtitle: 'Polarisierende Vertikal-Niere und souveräne 374-PS-GT-Performance',
    years: '2020–heute',
    startYear: 2020,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW 4er Coupé',
    familyOrder: 2,
    predecessorId: 'bmw-435i-f32',
    successorId: 'bmw-m4-csl-g82',
    preferWikiSummary: true,
    wikiTitle: 'BMW_4_Series_(G22)',
    wikiFile: 'File:BMW G22 M440i.jpg',
    wikiFallbackFile: 'File:BMW 4 Series G22.jpg',
    specs: {
      hp: 374,
      kw: 275,
      torqueNm: 500,
      zeroToHundred: 4.5,
      topSpeedKmh: 250,
      weightKg: 1815,
      engine: '3,0 l Reihensechszylinder-Turbo (B58B30O1) + 48V-Mildhybrid',
      engineCode: 'B58B30O1',
      aspiration: 'Single-Turbo (Twin-Scroll + 48V-Mildhybrid)',
      redlineRpm: 7000,
      displacement: '2.998 cm³',
      transmission: '8-Gang Steptronic Sport (ZF 8HP)',
      weightDistribution: '50:50',
      dragCoefficient: '0,26',
      fuelConsumption: '7,7 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 66.000 €',
      collectorValue: '46.000 – 68.000 €',
      designer: 'Lim Seung-mo',
      funFact:
        'Trotz der heftig diskutierten großen Vertikal-Niere als Hommage an BMW 328 und 3.0 CSi erreichte der G22 dank präziser Luftführung einen bemerkenswert niedrigen cW-Wert von 0,25–0,26.',
      rivals: ['Audi S5 Coupé (F5)', 'Mercedes-AMG CLE 53', 'Ford Mustang GT'],
    },
    history:
      'In der zweiten Generation differenzierte sich das 4er Coupé optisch und fahrwerksseitig noch deutlicher vom 3er G20. Mit 23 mm breiterer Hinterachsspur, 50:50-Balance und M-Sportdifferenzial liefert der M440i xDrive beeindruckende Kurvendynamik.',
  },
  {
    id: 'bmw-335i-gt-f34',
    brand: 'BMW',
    model: '335i Gran Turismo',
    generation: 'F34',
    fullName: 'BMW 335i Gran Turismo (F34)',
    subtitle: 'Langradstand-Fließheck mit ausfahrbarem Spoiler und 5er-Beinfreiheit',
    years: '2013–2020',
    startYear: 2013,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW Gran Turismo',
    familyOrder: 1,
    predecessorId: 'bmw-340i-f30',
    successorId: 'bmw-550i-gt-f07',
    preferWikiSummary: true,
    wikiTitle: 'BMW_3_Series_(F30)',
    wikiFile: 'File:BMW F34 335i GT.jpg',
    wikiFallbackFile: 'File:BMW 3 Series GT F34.jpg',
    specs: {
      hp: 306,
      kw: 225,
      torqueNm: 400,
      zeroToHundred: 5.4,
      topSpeedKmh: 250,
      weightKg: 1715,
      engine: '3,0 l Reihensechszylinder-Turbo (N55B30M0), TwinScroll',
      engineCode: 'N55B30M0',
      aspiration: 'Single-Turbo (Twin-Scroll, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '8-Gang ZF Steptronic (optional 6-Gang Schaltgetriebe)',
      weightDistribution: '51:49',
      dragCoefficient: '0,29',
      fuelConsumption: '8,1 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Großserie (einzige 3er-GT-Generation)',
      originalPrice: 'ab 47.400 €',
      collectorValue: '19.000 – 30.000 €',
      designer: 'Page Beermann',
      funFact:
        'Der F34 war der allererste BMW mit aktivem, ab 110 km/h elektrisch ausfahrendem Heckspoiler – und nutzte den um 110 mm verlängerten Radstand der chinesischen 3er-Langversion F35.',
      rivals: ['Audi A5 Sportback 3.0 TFSI', 'Skoda Superb 2.0 TSI', 'VW Arteon'],
    },
    history:
      'Als eigenständiges Raumkonzept zwischen 3er Touring und 5er Limousine bot der 3er Gran Turismo riesige Kniefreiheit im Fond, rahmenlose Türen und eine große Heckklappe. Als 335i (später 340i) kombinierte er diesen Reisekomfort mit 306 PS.',
  },
  {
    id: 'bmw-535i-e34',
    brand: 'BMW',
    model: '535i',
    generation: 'E34',
    fullName: 'BMW 535i (E34)',
    subtitle: 'Unverwüstlicher Big-Six-Reiseklassiker mit 3,4-Liter-M30-Sechszylinder',
    years: '1988–1993',
    startYear: 1988,
    epoch: '1980er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 5er-Reihe',
    familyOrder: 1,
    predecessorId: 'bmw-m535i-e12',
    successorId: 'bmw-540i-e39',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(E34)',
    wikiFile: 'File:BMW E34 535i.jpg',
    wikiFallbackFile: 'File:BMW 5 Series E34.jpg',
    specs: {
      hp: 211,
      kw: 155,
      torqueNm: 305,
      zeroToHundred: 7.7,
      topSpeedKmh: 235,
      weightKg: 1525,
      engine: '3,4 l Reihensechszylinder-Saugmotor (M30B35), 12V',
      engineCode: 'M30B35',
      aspiration: 'Saugmotor (Bosch Motronic 1.3)',
      redlineRpm: 6200,
      displacement: '3.430 cm³',
      transmission: '5-Gang Schaltgetriebe (Getrag 260/6)',
      weightDistribution: '51:49',
      dragCoefficient: '0,31',
      fuelConsumption: '11,5 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '97.679 Exemplare (535i)',
      originalPrice: 'ca. 63.000 DM (~32.210 €)',
      collectorValue: '16.000 – 32.000 €',
      designer: 'Ercole Spada (unter Claus Luthe)',
      funFact:
        'Der E34 535i markierte den letzten Einsatz des legendären, seit 1968 gebauten „Big Six“ M30-Triebwerks im 5er, bevor 1992 die neuen V8-Modelle 530i und 540i übernahmen.',
      rivals: ['Mercedes-Benz 300 E-24 (W124)', 'Opel Omega 3000 24V', 'Audi 100 S4'],
    },
    history:
      'Bis zur Einführung der V8-Motoren war der 535i die komfortable, bärenstarke Speerspitze unterhalb des M5 E34. Seine extrem verwindungssteife Karosserie und der nahezu unzerstörbare M30-Sechszylinder machen ihn zu einem der beliebtesten Youngtimer.',
  },
  {
    id: 'bmw-540i-e39',
    brand: 'BMW',
    model: '540i',
    generation: 'E39',
    fullName: 'BMW 540i (E39)',
    subtitle: '286-PS-V8-Understatement mit optionaler 6-Gang-Handschaltung',
    years: '1996–2003',
    startYear: 1996,
    epoch: '1990er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 5er-Reihe',
    familyOrder: 2,
    predecessorId: 'bmw-535i-e34',
    successorId: 'bmw-550i-f10',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(E39)',
    wikiFile: 'File:BMW E39 540i.jpg',
    wikiFallbackFile: 'File:BMW 5 Series E39.jpg',
    specs: {
      hp: 286,
      kw: 210,
      torqueNm: 440,
      zeroToHundred: 6.2,
      topSpeedKmh: 250,
      weightKg: 1660,
      engine: '4,4 l V8-Saugmotor (M62B44 / ab 1998 TU mit VANOS), 32V',
      engineCode: 'M62TUB44',
      aspiration: 'Saugmotor (Vollaluminium-V8, Single-VANOS)',
      redlineRpm: 6200,
      displacement: '4.398 cm³',
      transmission: '6-Gang Schaltgetriebe (Getrag 420G) / 5-Gang Automatik',
      weightDistribution: '51:49',
      dragCoefficient: '0,28',
      fuelConsumption: '12,3 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'ca. 88.000 Exemplare (540i Limousine & Touring)',
      originalPrice: 'ca. 98.000 DM (~50.110 €)',
      collectorValue: '16.000 – 34.000 €',
      designer: 'Joji Nagashima',
      funFact:
        'Da der E39 M5 nie als Kombi gebaut wurde, war der 540i Touring mit Sechsgang-Schaltgetriebe und 440 Nm Drehmoment der inoffizielle M5-Touring-Ersatz seiner Ära.',
      rivals: ['Mercedes-Benz E 430 (W210)', 'Audi A6 4.2 quattro (C5)', 'Lexus GS 430'],
    },
    history:
      'Als perfekter Kompromiss aus gediegener Langstrecken-Ruhe und sattem Achtzylinder-Druck gilt der E39 540i bis heute als Maßstab seiner Klasse. Sein Aluminium-Fahrwerk und die zeitlose Linienführung lassen ihn auch Jahrzehnte später modern wirken.',
  },
  {
    id: 'bmw-m5-touring-e61',
    brand: 'BMW',
    model: 'M5 Touring',
    generation: 'E61',
    fullName: 'BMW M5 Touring (E61)',
    subtitle: 'Der einzige Serien-Kombi der Geschichte mit 507-PS-V10-Saugmotor',
    years: '2007–2010',
    startYear: 2007,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW M5',
    familyOrder: 5.5,
    predecessorId: 'bmw-m5-e60',
    successorId: 'bmw-m5-f10',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(E60)',
    wikiFile: 'File:BMW E61 M5 Touring.jpg',
    wikiFallbackFile: 'File:BMW M5 Touring E61.jpg',
    specs: {
      hp: 507,
      kw: 373,
      torqueNm: 520,
      zeroToHundred: 4.8,
      topSpeedKmh: 250,
      weightKg: 1955,
      engine: '5,0 l Hochdrehzahl-V10-Saugmotor (S85B50), 40V',
      engineCode: 'S85B50',
      aspiration: 'Saugmotor (10 Einzeldrosseln, 8.250/min)',
      redlineRpm: 8250,
      displacement: '4.999 cm³',
      transmission: '7-Gang SMG III',
      weightDistribution: '50:50',
      dragCoefficient: '0,32',
      fuelConsumption: '15,0 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: '1.025 Exemplare',
      originalPrice: 'ab 94.300 €',
      collectorValue: '62.000 – 110.000 €',
      designer: 'Davide Arcangeli / BMW M GmbH',
      funFact:
        'Mit nur 1.025 gebauten Exemplaren und exklusivem Vertrieb außerhalb Nordamerikas ist der E61 M5 Touring der wohl spektakulärste und seltenste Saugmotor-Familienkombi aller Zeiten.',
      rivals: ['Audi RS 6 Avant (C6)', 'Mercedes-Benz E 63 AMG T-Modell (S211)', 'Dodge Magnum SRT-8'],
    },
    history:
      'Zwölf Jahre nach dem E34 legte die M GmbH 2007 wieder einen M5 Touring auf – und pflanzte den hochdrehenden Formel-1-inspirierten S85-V10 in den geräumigen E61-Kombi. Mit Luftfederung hinten und 1.650 Litern Stauraum entstand eine wahre Sammler-Legende.',
  },
  {
    id: 'bmw-550i-f10',
    brand: 'BMW',
    model: '550i',
    generation: 'F10',
    fullName: 'BMW 550i (F10)',
    subtitle: 'Souveräner Hot-V-Biturbo-V8-Cruiser mit bis zu 450 PS',
    years: '2010–2016',
    startYear: 2010,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (optional xDrive)',
    drivetrainShort: 'Heck / Allrad (FR)',
    family: 'BMW 5er-Reihe',
    familyOrder: 3,
    predecessorId: 'bmw-540i-e39',
    successorId: 'bmw-m550i-g30',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(F10)',
    wikiFile: 'File:BMW F10 550i.jpg',
    wikiFallbackFile: 'File:BMW 5 Series F10.jpg',
    specs: {
      hp: 450,
      kw: 330,
      torqueNm: 650,
      zeroToHundred: 4.6,
      topSpeedKmh: 250,
      weightKg: 1905,
      engine: '4,4 l V8-Biturbo (N63B44TU ab 2013), 32V',
      engineCode: 'N63B44TU',
      aspiration: 'Biturbo (2x Lader im Zylinder-V, Valvetronic)',
      redlineRpm: 6500,
      displacement: '4.395 cm³',
      transmission: '8-Gang ZF Steptronic (ZF 8HP70)',
      weightDistribution: '52:48',
      dragCoefficient: '0,29',
      fuelConsumption: '8,6 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Großserie',
      originalPrice: 'ab 72.100 €',
      collectorValue: '20.000 – 34.000 €',
      designer: 'Jacek Fröhlich',
      funFact:
        'Der F10 550i brachte erstmals die „Hot-V“-Biturbo-Architektur in die 5er-Reihe und startete 2010 mit 407 PS, bevor das Facelift 2013 die Leistung per Valvetronic auf mächtige 450 PS anhob.',
      rivals: ['Mercedes-Benz E 500 (W212)', 'Audi S6 (C7)', 'Jaguar XF Supercharged'],
    },
    history:
      'Auf der Plattform des 7er F01 gebaut, setzte der F10 auf souveräne Langstrecken-Eleganz und Doppelquerlenker-Vorderachse. Als 550i bot er mühelosen Achtzylinder-Druck und diente als diskrete Alternative zum radikaleren M5.',
  },
  {
    id: 'bmw-m550i-g30',
    brand: 'BMW',
    model: 'M550i xDrive',
    generation: 'G30',
    fullName: 'BMW M550i xDrive (G30)',
    subtitle: '530 PS V8-Biturbo – schneller im Sprint als ein M5 F10',
    years: '2017–2023',
    startYear: 2017,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW 5er-Reihe',
    familyOrder: 4,
    predecessorId: 'bmw-550i-f10',
    successorId: 'bmw-i5-m60-g60',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(G30)',
    wikiFile: 'File:BMW G30 M550i.jpg',
    wikiFallbackFile: 'File:BMW 5 Series G30.jpg',
    specs: {
      hp: 530,
      kw: 390,
      torqueNm: 750,
      zeroToHundred: 3.8,
      topSpeedKmh: 250,
      weightKg: 1990,
      engine: '4,4 l V8-Biturbo (N63B44T3 ab 2019), 32V',
      engineCode: 'N63B44T3',
      aspiration: 'Biturbo (2x Twin-Scroll im Zylinder-V)',
      redlineRpm: 6500,
      displacement: '4.395 cm³',
      transmission: '8-Gang Steptronic Sport (ZF 8HP)',
      weightDistribution: '53:47',
      dragCoefficient: '0,25',
      fuelConsumption: '10,6 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Großserie (M Performance)',
      originalPrice: 'ab 91.200 €',
      collectorValue: '42.000 – 66.000 €',
      designer: 'John Buckingham',
      funFact:
        'Mit dem 530-PS-Update aus dem M850i knackte der M550i xDrive 2019 die 3,8-Sekunden-Marke auf Tempo 100 – und war damit fast eine halbe Sekunde schneller als der M5 der Vorgängergeneration F10.',
      rivals: ['Mercedes-AMG E 53 (W213)', 'Audi S6 (C8)', 'Porsche Panamera 4S'],
    },
    history:
      'Leichter und aerodynamischer als sein Vorgänger, wurde der G30 M550i xDrive zum Inbegriff des schnellen Autobahn-Understatements. Nach 462 PS zum Start erhob die 530-PS-Ausbaustufe ihn zum letzten rein verbrennergetriebenen V8-5er unterhalb des M5.',
  },
  {
    id: 'bmw-i5-m60-g60',
    brand: 'BMW',
    model: 'i5 M60 xDrive',
    generation: 'G60',
    fullName: 'BMW i5 M60 xDrive (G60)',
    subtitle: '601 PS vollelektrische Business-Power mit 820 Nm Sport-Boost',
    years: '2023–heute',
    startYear: 2023,
    epoch: '2020er',
    drivetrain: 'Dual-Elektromotor / Allradantrieb (e-AWD)',
    drivetrainShort: 'Allradantrieb (EV)',
    family: 'BMW 5er-Reihe',
    familyOrder: 5,
    predecessorId: 'bmw-m550i-g30',
    successorId: 'bmw-m5-g90',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(G60)',
    wikiFile: 'File:BMW G60 i5 M60.jpg',
    wikiFallbackFile: 'File:BMW 5 Series G60.jpg',
    specs: {
      hp: 601,
      kw: 442,
      torqueNm: 820,
      zeroToHundred: 3.8,
      topSpeedKmh: 230,
      weightKg: 2380,
      engine: '2 fremderregte Synchron-Elektromotoren (81,2 kWh netto)',
      engineCode: 'eDrive60 (Gen5)',
      aspiration: 'Elektroantrieb (Dual-Motor, M Sport Boost)',
      redlineRpm: 17000,
      displacement: '0 cm³ (Elektro)',
      transmission: '1-Gang Eingang-Untersetzungsgetriebe',
      weightDistribution: '49:51',
      dragCoefficient: '0,25',
      fuelConsumption: '18,2 kWh/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 99.500 €',
      collectorValue: '68.000 – 98.000 €',
      designer: 'Nicolas Huet (unter Domagoj Dukec)',
      funFact:
        'Über das „Boost“-Schaltpaddel links am Lenkrad ruft der Fahrer für zehn Sekunden die vollen 820 Nm ab – begleitet von einem eigens von Filmkomponist Hans Zimmer entwickelten M-Soundscape.',
      rivals: ['Mercedes-AMG EQE 53 4MATIC+', 'Audi S6 e-tron', 'Porsche Taycan 4S'],
    },
    history:
      'Mit der achten 5er-Generation G60 startete 2023 erstmals ein vollelektrischer i5 – direkt auch als M Performance Topmodell M60 xDrive sowie als Touring (G61). Mit Hinterachslenkung und aktiver Wankstabilisierung überträgt er das 5er-Konzept ins Elektrozeitalter.',
  },
  {
    id: 'bmw-550i-gt-f07',
    brand: 'BMW',
    model: '550i Gran Turismo',
    generation: 'F07',
    fullName: 'BMW 550i Gran Turismo (F07)',
    subtitle: 'Luxuriöser Oberklasse-Reisekreuzer auf 7er-Radstand mit V8-Biturbo',
    years: '2009–2017',
    startYear: 2009,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (optional xDrive)',
    drivetrainShort: 'Heck / Allrad (FR)',
    family: 'BMW Gran Turismo',
    familyOrder: 2,
    predecessorId: 'bmw-335i-gt-f34',
    successorId: 'bmw-640i-gt-g32',
    preferWikiSummary: true,
    wikiTitle: 'BMW_5_Series_(F10)',
    wikiFile: 'File:BMW F07 550i GT.jpg',
    wikiFallbackFile: 'File:BMW 5 Series GT F07.jpg',
    specs: {
      hp: 407,
      kw: 300,
      torqueNm: 600,
      zeroToHundred: 5.5,
      topSpeedKmh: 250,
      weightKg: 2135,
      engine: '4,4 l V8-Biturbo (N63B44O0 / ab 2012 TU 450 PS), 32V',
      engineCode: 'N63B44O0',
      aspiration: 'Biturbo (2x Lader im Zylinder-V)',
      redlineRpm: 6500,
      displacement: '4.395 cm³',
      transmission: '8-Gang ZF Steptronic (ZF 8HP)',
      weightDistribution: '51:49',
      dragCoefficient: '0,31',
      fuelConsumption: '11,2 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Großserie',
      originalPrice: 'ab 75.300 €',
      collectorValue: '15.000 – 26.000 €',
      designer: 'Christopher Weil',
      funFact:
        'Der F07 besaß eine raffinierte zweiteilige Heckklappe, die sich wahlweise klein wie bei einer Limousine oder komplett samt Heckscheibe wie bei einem Kombi öffnen ließ.',
      rivals: ['Audi A7 Sportback 3.0 TFSI', 'Mercedes-Benz CLS Shooting Brake', 'Porsche Panamera S'],
    },
    history:
      'Auf dem 3,07 Meter langen Radstand des 7er F01 konstruiert, verband der 5er Gran Turismo das Raumgefühl einer Luxuslimousine mit erhöhter Sitzposition und variablem Gepäckraum. Der 550i sorgte mit seinem V8-Biturbo für mühelose Langstrecken-Souveränität.',
  },
  {
    id: 'bmw-640i-gt-g32',
    brand: 'BMW',
    model: '640i Gran Turismo',
    generation: 'G32',
    fullName: 'BMW 640i Gran Turismo (G32)',
    subtitle: 'Eleganter Langstrecken-GT mit Luftfederung und 150 kg Diät',
    years: '2017–2023',
    startYear: 2017,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (optional xDrive)',
    drivetrainShort: 'Heck / Allrad (FR)',
    family: 'BMW Gran Turismo',
    familyOrder: 3,
    predecessorId: 'bmw-550i-gt-f07',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_6_Series_(G32)',
    wikiFile: 'File:BMW G32 640i GT.jpg',
    wikiFallbackFile: 'File:BMW 6 Series GT G32.jpg',
    specs: {
      hp: 340,
      kw: 250,
      torqueNm: 450,
      zeroToHundred: 5.4,
      topSpeedKmh: 250,
      weightKg: 1845,
      engine: '3,0 l Reihensechszylinder-Turbo (B58B30M0), TwinScroll',
      engineCode: 'B58B30M0',
      aspiration: 'Single-Turbo (Twin-Scroll, ab 2020 48V-Mildhybrid)',
      redlineRpm: 7000,
      displacement: '2.998 cm³',
      transmission: '8-Gang Steptronic Automatik (ZF 8HP)',
      weightDistribution: '51:49',
      dragCoefficient: '0,25',
      fuelConsumption: '7,4 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Großserie (letzter 6er)',
      originalPrice: 'ab 68.100 €',
      collectorValue: '30.000 – 48.000 €',
      designer: 'Hussein Al-Attar',
      funFact:
        'Durch die CLAR-Mischbauweise speckte der G32 rund 150 kg gegenüber dem F07 ab, wuchs auf 610 Liter Kofferraumvolumen und senkt sich dank serienmäßiger Luftfederung ab 120 km/h automatisch um 10 mm ab.',
      rivals: ['Audi A7 Sportback 55 TFSI', 'Mercedes-Benz CLS 450', 'Porsche Panamera'],
    },
    history:
      'Zur Neuordnung der Modellpalette beerbte der G32 als 6er Gran Turismo 2017 den bisherigen 5er GT mit deutlich flacherer, harmonischerer Dachlinie. Als Top-Benziner überzeugte der 640i mit seidenweichem B58-Sechszylinder und herausragendem Reisekomfort.',
  },
  {
    id: 'bmw-650i-e64',
    brand: 'BMW',
    model: '650i Cabrio',
    generation: 'E64',
    fullName: 'BMW 650i Cabrio (E64)',
    subtitle: 'Offener V8-Saugmotor-Cruiser mit charakteristischem Finnen-Verdeck',
    years: '2004–2010',
    startYear: 2004,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Heckantrieb (FR)',
    drivetrainShort: 'Heckantrieb (FR)',
    family: 'BMW 6er & Große Coupés',
    familyOrder: 2.5,
    predecessorId: 'bmw-m635csi-e24',
    successorId: 'bmw-650i-f13',
    preferWikiSummary: true,
    wikiTitle: 'BMW_6_Series_(E63)',
    wikiFile: 'File:BMW E64 650i.jpg',
    wikiFallbackFile: 'File:BMW 6 Series E64.jpg',
    specs: {
      hp: 367,
      kw: 270,
      torqueNm: 490,
      zeroToHundred: 5.7,
      topSpeedKmh: 250,
      weightKg: 1910,
      engine: '4,8 l V8-Saugmotor (N62B48TU), 32V, Valvetronic',
      engineCode: 'N62B48TU',
      aspiration: 'Saugmotor (Valvetronic, Doppel-VANOS)',
      redlineRpm: 6500,
      displacement: '4.799 cm³',
      transmission: '6-Gang Automatik (optional 6-Gang Schaltgetriebe / SMG)',
      weightDistribution: '51:49',
      dragCoefficient: '0,31',
      fuelConsumption: '12,6 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'ca. 54.000 Exemplare (E64 gesamt)',
      originalPrice: 'ab 85.400 €',
      collectorValue: '19.000 – 34.000 €',
      designer: 'Adrian van Hooydonk (unter Chris Bangle)',
      funFact:
        'Die vertikale Glas-Heckscheibe des Finnen-Stoffverdecks lässt sich unabhängig vom Dach elektrisch versenken und dient im offenen Betrieb gleichzeitig als integriertes Windschott.',
      rivals: ['Mercedes-Benz SL 500 (R230)', 'Jaguar XK8 / XK Convertible', 'Maserati Spyder'],
    },
    history:
      'Nach 14 Jahren Pause feierte die 6er-Reihe 2003/2004 mit E63 Coupé und E64 Cabrio ihr Comeback. Der ab 2005 angebotene 650i ersetzte den 645Ci und verwöhnte offene Langstreckenfahrer mit sonorem 4,8-Liter-V8-Saugmotor.',
  },
  {
    id: 'bmw-650i-f13',
    brand: 'BMW',
    model: '650i Coupé',
    generation: 'F13',
    fullName: 'BMW 650i Coupé (F13)',
    subtitle: 'Zeitloser Luxus-Grand-Tourer mit 450 PS V8-Biturbo',
    years: '2011–2018',
    startYear: 2011,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Heckantrieb (optional xDrive)',
    drivetrainShort: 'Heck / Allrad (FR)',
    family: 'BMW 6er & Große Coupés',
    familyOrder: 3.5,
    predecessorId: 'bmw-650i-e64',
    successorId: 'bmw-m850i-g16',
    preferWikiSummary: true,
    wikiTitle: 'BMW_6_Series_(F12)',
    wikiFile: 'File:BMW F13 650i.jpg',
    wikiFallbackFile: 'File:BMW 6 Series F13.jpg',
    specs: {
      hp: 450,
      kw: 330,
      torqueNm: 650,
      zeroToHundred: 4.6,
      topSpeedKmh: 250,
      weightKg: 1845,
      engine: '4,4 l V8-Biturbo (N63B44TU ab 2012), 32V',
      engineCode: 'N63B44TU',
      aspiration: 'Biturbo (2x Lader im Zylinder-V, Valvetronic)',
      redlineRpm: 6500,
      displacement: '4.395 cm³',
      transmission: '8-Gang ZF Steptronic Automatik',
      weightDistribution: '52:48',
      dragCoefficient: '0,29',
      fuelConsumption: '8,6 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Großserie',
      originalPrice: 'ab 85.700 €',
      collectorValue: '28.000 – 46.000 €',
      designer: 'Nader Faghihzadeh',
      funFact:
        'Das F13 Coupé war das erste BMW-Modell mit optionalen Voll-LED-Scheinwerfern und führte das Bang-&-Olufsen-High-End-Soundsystem mit ausfahrbarem Center-Speaker im Armaturenbrett ein.',
      rivals: ['Mercedes-Benz S 500 Coupé (C217)', 'Porsche 911 Carrera S (991)', 'Aston Martin DB9'],
    },
    history:
      'Mit gestreckter Haifisch-Front und deutlich eleganteren Linien als beim E63 avancierte die F12/F13-Generation zu einem der schönsten modernen BMW-Coupés. Der 650i bot mit 450 PS und optionalem xDrive souveräne Reiseleistung knapp unterhalb des M6.',
  },
  {
    id: 'bmw-m850i-g16',
    brand: 'BMW',
    model: 'M850i xDrive Gran Coupé',
    generation: 'G16',
    fullName: 'BMW M850i xDrive Gran Coupé (G16)',
    subtitle: 'Viertüriger 530-PS-Luxus-GT mit breiten Schultern und Hinterachslenkung',
    years: '2019–heute',
    startYear: 2019,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW 8er',
    familyOrder: 1.5,
    predecessorId: 'bmw-m6-gran-coupe-f06',
    successorId: 'bmw-m8-competition-f92',
    preferWikiSummary: true,
    wikiTitle: 'BMW_8_Series_(G15)',
    wikiFile: 'File:BMW G16 M850i Gran Coupe.jpg',
    wikiFallbackFile: 'File:BMW 8 Series G16.jpg',
    specs: {
      hp: 530,
      kw: 390,
      torqueNm: 750,
      zeroToHundred: 3.9,
      topSpeedKmh: 250,
      weightKg: 2070,
      engine: '4,4 l V8-Biturbo (N63B44T3), 32V',
      engineCode: 'N63B44T3',
      aspiration: 'Biturbo (2x Twin-Scroll im Zylinder-V)',
      redlineRpm: 6500,
      displacement: '4.395 cm³',
      transmission: '8-Gang Steptronic Sport (ZF 8HP)',
      weightDistribution: '53:47',
      dragCoefficient: '0,29',
      fuelConsumption: '10,7 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Dingolfing, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 122.700 €',
      collectorValue: '62.000 – 98.000 €',
      designer: 'John Buckingham',
      funFact:
        'Für das Gran Coupé G16 verlängerte BMW den Radstand gegenüber dem zweitürigen 8er Coupé um stolze 201 Millimeter und gestaltete ab der A-Säule fast jedes Karosserieteil neu.',
      rivals: ['Mercedes-AMG GT 53 4-Türer', 'Porsche Panamera GTS', 'Audi S7 / RS 7'],
    },
    history:
      'Als eleganter Nachfolger des 6er Gran Coupé verbindet das 8er Gran Coupé vier rahmenlose Türen mit der dramatischen Silhouette eines Luxussportwagens. Der M850i xDrive katapultiert vier Insassen in unter vier Sekunden auf Landstraßentempo.',
  },
  {
    id: 'bmw-x1-e84',
    brand: 'BMW',
    model: 'X1 xDrive28i',
    generation: 'E84',
    fullName: 'BMW X1 xDrive28i (E84)',
    subtitle: 'Der erste kompakte BMW-SUV – noch auf echter 3er-Heckantriebs-Basis',
    years: '2009–2015',
    startYear: 2009,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive, 40:60 heckbetont)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X1 & X2',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-x1-f48',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X1_(E84)',
    wikiFile: 'File:BMW E84 X1.jpg',
    wikiFallbackFile: 'File:BMW X1 E84 front.jpg',
    specs: {
      hp: 258,
      kw: 190,
      torqueNm: 310,
      zeroToHundred: 6.8,
      topSpeedKmh: 230,
      weightKg: 1685,
      engine: '3,0 l Reihensechszylinder-Saugmotor (N52B30, bis 2011)',
      engineCode: 'N52B30',
      aspiration: 'Saugmotor (Valvetronic, Doppel-VANOS)',
      redlineRpm: 7000,
      displacement: '2.996 cm³',
      transmission: '6-Gang Steptronic Automatik',
      weightDistribution: '51:49',
      dragCoefficient: '0,34',
      fuelConsumption: '9,4 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Leipzig, Deutschland',
      productionCount: '820.529 Exemplare (E84 gesamt)',
      originalPrice: 'ab 41.500 €',
      collectorValue: '11.000 – 19.000 €',
      designer: 'Richard Kim',
      funFact:
        'Der E84 war der einzige X1 auf Basis der längsmotorisierten 3er-Plattform (E91 Touring) – und damit der einzige X1, der ab Werk mit frei saugendem Reihensechszylinder erhältlich war.',
      rivals: ['Audi Q3 (8U)', 'Mercedes-Benz GLA (X156)', 'VW Tiguan 2.0 TSI'],
    },
    history:
      'Mit dem E84 erfand BMW 2009 das Segment der kompakten Premium-SUVs und verkaufte über 820.000 Stück. Als frühes Topmodell bot der xDrive28i den hochgelobten 3,0-Liter-Saug-Sechszylinder, bevor 2011 ein 245-PS-Vierzylinder-Turbo übernahm.',
  },
  {
    id: 'bmw-x1-f48',
    brand: 'BMW',
    model: 'X1 xDrive25i',
    generation: 'F48',
    fullName: 'BMW X1 xDrive25i (F48)',
    subtitle: 'Wechsel auf die geräumige UKL2-Plattform mit 231 PS Turbo-Vierzylinder',
    years: '2015–2022',
    startYear: 2015,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X1 & X2',
    familyOrder: 2,
    predecessorId: 'bmw-x1-e84',
    successorId: 'bmw-x1-m35i-u11',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X1_(F48)',
    wikiFile: 'File:BMW F48 X1.jpg',
    wikiFallbackFile: 'File:BMW X1 F48.jpg',
    specs: {
      hp: 231,
      kw: 170,
      torqueNm: 350,
      zeroToHundred: 6.5,
      topSpeedKmh: 235,
      weightKg: 1615,
      engine: '2,0 l Reihenvierzylinder-Turbo (B48A20O0), 16V',
      engineCode: 'B48A20O0',
      aspiration: 'Single-Turbo (Twin-Scroll, Valvetronic)',
      redlineRpm: 6500,
      displacement: '1.998 cm³',
      transmission: '8-Gang Steptronic Automatik (Aisin)',
      weightDistribution: '58:42',
      dragCoefficient: '0,31',
      fuelConsumption: '6,6 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: 'Großserie (>1,9 Mio. F48)',
      originalPrice: 'ab 42.900 €',
      collectorValue: '19.000 – 31.000 €',
      designer: 'Calvin Luk',
      funFact:
        'Durch den Wechsel auf quer eingebaute Motoren schrumpfte die Außenlänge leicht, während der Kofferraum um stattliche 85 auf 505 Liter anwuchs und der F48 zum absoluten Bestseller wurde.',
      rivals: ['Mercedes-Benz GLA 250', 'Audi Q3 45 TFSI', 'Volvo XC40 T5'],
    },
    history:
      'Die zweite X1-Generation setzte auf die kompakte UKL2-Architektur und vereinte deutlich klassischere SUV-Proportionen mit viel Platz im Fond. Der 231 PS starke xDrive25i markierte das sportliche Benzin-Topmodell der Baureihe.',
  },
  {
    id: 'bmw-x1-m35i-u11',
    brand: 'BMW',
    model: 'X1 M35i',
    generation: 'U11',
    fullName: 'BMW X1 M35i (U11)',
    subtitle: 'Erster M-Performance-X1 mit 300 PS, Vierrohr-Auspuff und Torsen-Sperre',
    years: '2023–heute',
    startYear: 2023,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X1 & X2',
    familyOrder: 3,
    predecessorId: 'bmw-x1-f48',
    successorId: 'bmw-ix1-u11',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X1_(U11)',
    wikiFile: 'File:BMW U11 X1 M35i.jpg',
    wikiFallbackFile: 'File:BMW X1 U11.jpg',
    specs: {
      hp: 300,
      kw: 221,
      torqueNm: 400,
      zeroToHundred: 5.4,
      topSpeedKmh: 250,
      weightKg: 1740,
      engine: '2,0 l Reihenvierzylinder-Turbo (B48A20T2), 16V',
      engineCode: 'B48A20T2',
      aspiration: 'Single-Turbo (Twin-Scroll, duale Einspritzung)',
      redlineRpm: 6500,
      displacement: '1.998 cm³',
      transmission: '7-Gang Steptronic Doppelkupplungsgetriebe + Torsen-Sperre',
      weightDistribution: '58:42',
      dragCoefficient: '0,28',
      fuelConsumption: '8,1 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 62.000 €',
      collectorValue: '48.000 – 65.000 €',
      designer: 'BMW Group Design',
      funFact:
        'Der U11 X1 M35i ist das erste M-Performance-Modell mit vier echten Endrohren und bietet als erster Kompakt-BMW optional eine M Compound-Bremsanlage mit 385-mm-Scheiben vorn.',
      rivals: ['Mercedes-AMG GLA 35 4MATIC', 'VW T-Roc R', 'Cupra Formentor VZ'],
    },
    history:
      'In dritter Generation wuchs der X1 auf volle 4,50 Meter und erhielt 2023 erstmals eine scharfe M35i-Spitzenversion. Mit mechanischer Vorderachssperre, adaptivem M-Fahrwerk und 300 PS (317 PS in den USA) setzt er die dynamische Spitze im Segment.',
  },
  {
    id: 'bmw-ix1-u11',
    brand: 'BMW',
    model: 'iX1 xDrive30',
    generation: 'U11',
    fullName: 'BMW iX1 xDrive30 (U11)',
    subtitle: 'Vollelektrischer 313-PS-Kompakt-SUV mit Dual-Motor-Allrad',
    years: '2022–heute',
    startYear: 2022,
    epoch: '2020er',
    drivetrain: 'Dual-Elektromotor / Allradantrieb (e-AWD)',
    drivetrainShort: 'Allradantrieb (EV)',
    family: 'BMW X1 & X2',
    familyOrder: 4,
    predecessorId: 'bmw-x1-m35i-u11',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_X1_(U11)',
    wikiFile: 'File:BMW iX1 xDrive30.jpg',
    wikiFallbackFile: 'File:BMW X1 U11.jpg',
    specs: {
      hp: 313,
      kw: 230,
      torqueNm: 494,
      zeroToHundred: 5.6,
      topSpeedKmh: 180,
      weightKg: 2085,
      engine: '2 fremderregte Synchron-Elektromotoren (64,7 kWh netto)',
      engineCode: 'eDrive30 (Gen5)',
      aspiration: 'Elektroantrieb (Dual-Motor, Boost-Modus)',
      redlineRpm: 16000,
      displacement: '0 cm³ (Elektro)',
      transmission: '1-Gang Eingang-Untersetzungsgetriebe',
      weightDistribution: '50:50',
      dragCoefficient: '0,26',
      fuelConsumption: '16,9 kWh/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 55.000 €',
      collectorValue: '36.000 – 54.000 €',
      designer: 'BMW Group Design',
      funFact:
        'Der iX1 läuft in Regensburg flexibel auf exakt derselben Produktionslinie wie Benziner, Diesel und Plug-in-Hybrid des X1 und erreicht bis zu 440 km WLTP-Reichweite.',
      rivals: ['Mercedes-Benz EQA 350 4MATIC', 'Volvo EX40 Twin Motor', 'Audi Q4 e-tron 50'],
    },
    history:
      'Als erster vollelektrischer Kompakt-Allrad-SUV von BMW demokratisierte der iX1 xDrive30 die fünfte eDrive-Generation. Mit 494 Nm Sofort-Drehmoment und hoher Alltagstauglichkeit wurde er rasch zu einem der meistverkauften Elektro-BMWs Europas.',
  },
  {
    id: 'bmw-x2-m35i-f39',
    brand: 'BMW',
    model: 'X2 M35i',
    generation: 'F39',
    fullName: 'BMW X2 M35i (F39)',
    subtitle: 'Flaches Crossover-Coupé mit C-Säulen-Emblem und 306-PS-Vierzylinder',
    years: '2019–2023',
    startYear: 2019,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X1 & X2',
    familyOrder: 2.5,
    predecessorId: 'bmw-x1-f48',
    successorId: 'bmw-x1-m35i-u11',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X2',
    wikiFile: 'File:BMW F39 X2 M35i.jpg',
    wikiFallbackFile: 'File:BMW X2 F39.jpg',
    specs: {
      hp: 306,
      kw: 225,
      torqueNm: 450,
      zeroToHundred: 4.9,
      topSpeedKmh: 250,
      weightKg: 1685,
      engine: '2,0 l Reihenvierzylinder-Turbo (B48A20T1), 16V',
      engineCode: 'B48A20T1',
      aspiration: 'Single-Turbo (Twin-Scroll, 2,0 bar)',
      redlineRpm: 6500,
      displacement: '1.998 cm³',
      transmission: '8-Gang Steptronic Sport + M-Torsen-Sperre',
      weightDistribution: '58:42',
      dragCoefficient: '0,32',
      fuelConsumption: '7,4 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Regensburg, Deutschland',
      productionCount: 'Großserie',
      originalPrice: 'ab 55.200 €',
      collectorValue: '28.000 – 42.000 €',
      designer: 'Thomas Sycha',
      funFact:
        'Als Design-Verbeugung vor den legendären 2000 CS und 3.0 CSL Coupés trägt der X2 F39 klassische BMW-Rundembleme auf beiden C-Säulen – und debütierte mit dem stärksten Serien-Vierzylinder der Marke.',
      rivals: ['Mercedes-AMG GLA 35', 'VW T-Roc R', 'Mini Countryman JCW'],
    },
    history:
      'Flacher, breiter und extrovertierter als der verwandte X1 F48, sprach der erste X2 ab 2018 eine jüngere Kundschaft an. Die 306 PS starke M35i-Version katapultierte das Crossover-Coupé mit mechanischer Sperre in unter fünf Sekunden auf Tempo 100.',
  },
  {
    id: 'bmw-x3-e83',
    brand: 'BMW',
    model: 'X3 3.0si',
    generation: 'E83',
    fullName: 'BMW X3 3.0si (E83)',
    subtitle: 'Der Begründer der Mittelklasse-SAVs und xDrive-Premierenmodell',
    years: '2003–2010',
    startYear: 2003,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X3 & iX3',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-x3-f25',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X3',
    wikiFile: 'File:BMW E83 X3.jpg',
    wikiFallbackFile: 'File:BMW X3 E83.jpg',
    specs: {
      hp: 272,
      kw: 200,
      torqueNm: 315,
      zeroToHundred: 7.2,
      topSpeedKmh: 210,
      weightKg: 1815,
      engine: '3,0 l Reihensechszylinder-Saugmotor (N52B30 ab 2006), 24V',
      engineCode: 'N52B30',
      aspiration: 'Saugmotor (Magnesium-Alu-Block, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.996 cm³',
      transmission: '6-Gang Schaltgetriebe (optional 6-Gang Automatik)',
      weightDistribution: '50:50',
      dragCoefficient: '0,35',
      fuelConsumption: '10,1 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Graz, Österreich (Magna Steyr)',
      productionCount: '614.824 Exemplare (E83 gesamt)',
      originalPrice: 'ab 47.400 €',
      collectorValue: '9.000 – 17.000 €',
      designer: 'Anders Warming (unter Chris Bangle)',
      funFact:
        'Mit dem E83 feierte 2003 das vollvariable Allradsystem „xDrive“ seine Weltpremiere – und der gesamte erste X3 wurde exklusiv bei Magna Steyr in Österreich entwickelt und gefertigt.',
      rivals: ['Mercedes-Benz GLK 350 (X204)', 'Audi Q5 3.2 FSI (8R)', 'Land Rover Freelander 2'],
    },
    history:
      'Als kleinerer, straffer abgestimmter Bruder des X5 schuf der E83 2003 das boomende Premium-Mittelklasse-SUV-Segment. Nach dem Facelift 2006 setzte der 272 PS starke 3.0si-Saugmotor die sportliche Benzin-Krone auf.',
  },
  {
    id: 'bmw-x3-f25',
    brand: 'BMW',
    model: 'X3 xDrive35i',
    generation: 'F25',
    fullName: 'BMW X3 xDrive35i (F25)',
    subtitle: '306 PS Reihensechszylinder-Turbo im erwachsenen Allround-SAV',
    years: '2010–2017',
    startYear: 2010,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X3 & iX3',
    familyOrder: 2,
    predecessorId: 'bmw-x3-e83',
    successorId: 'bmw-x3-m-f97',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X3',
    wikiFile: 'File:BMW F25 X3.jpg',
    wikiFallbackFile: 'File:BMW X3 F25.jpg',
    specs: {
      hp: 306,
      kw: 225,
      torqueNm: 400,
      zeroToHundred: 5.6,
      topSpeedKmh: 245,
      weightKg: 1880,
      engine: '3,0 l Reihensechszylinder-Turbo (N55B30M0), TwinScroll',
      engineCode: 'N55B30M0',
      aspiration: 'Single-Turbo (Twin-Scroll, Valvetronic)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '8-Gang ZF Steptronic Automatik',
      weightDistribution: '51:49',
      dragCoefficient: '0,34',
      fuelConsumption: '8,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'Großserie (>1,1 Mio. F25)',
      originalPrice: 'ab 51.850 €',
      collectorValue: '18.000 – 30.000 €',
      designer: 'Erik Goplen (DesignworksUSA)',
      funFact:
        'Mit dem F25 verlagerte BMW die X3-Fertigung von Österreich ins amerikanische SUV-Kompetenzwerk Spartanburg – der neue X3 war fast exakt so groß wie der allererste X5 E53.',
      rivals: ['Audi Q5 3.0 TFSI', 'Porsche Macan S', 'Mercedes-Benz GLC 43'],
    },
    history:
      'Deutlich komfortabler, geräumiger und hochwertiger als sein Vorgänger, wuchs der F25 zum echten Familien-Flaggschiff heran. Der 306 PS starke xDrive35i mit Achtgang-Automatik kombinierte hohe Reisetauglichkeit mit überraschend dynamischen Sprintwerten.',
  },
  {
    id: 'bmw-x3-m-f97',
    brand: 'BMW',
    model: 'X3 M Competition',
    generation: 'F97',
    fullName: 'BMW X3 M Competition (F97)',
    subtitle: '510 PS – der erste echte X3 M und Geburtshelfer des S58-Motors',
    years: '2019–2024',
    startYear: 2019,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X3 & iX3',
    familyOrder: 3,
    predecessorId: 'bmw-x3-f25',
    successorId: 'bmw-x3-m50-g45',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X3',
    wikiFile: 'File:BMW F97 X3 M Competition.jpg',
    wikiFallbackFile: 'File:BMW X3 M F97.jpg',
    specs: {
      hp: 510,
      kw: 375,
      torqueNm: 650,
      zeroToHundred: 3.8,
      topSpeedKmh: 285,
      weightKg: 2085,
      engine: '3,0 l Reihensechszylinder-Biturbo (S58B30T0), 24V',
      engineCode: 'S58B30T0',
      aspiration: 'Biturbo (2x Mono-Scroll-Lader, 3D-Zylinderkopf)',
      redlineRpm: 7200,
      displacement: '2.993 cm³',
      transmission: '8-Gang M Steptronic mit M xDrive',
      weightDistribution: '52:48',
      dragCoefficient: '0,36',
      fuelConsumption: '10,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'Kleinserie (M GmbH)',
      originalPrice: 'ab 93.400 €',
      collectorValue: '55.000 – 82.000 €',
      designer: 'Calvin Luk / BMW M GmbH',
      funFact:
        'Der hochgelobte S58-Biturbo debütierte 2019 nicht im M3, sondern zuerst in X3 M (F97) und X4 M (F98) – und erhielt beim LCI 2021 das Drehmoment-Update auf 650 Nm.',
      rivals: ['Mercedes-AMG GLC 63 S', 'Alfa Romeo Stelvio Quadrifoglio', 'Porsche Macan GTS'],
    },
    history:
      'Erstmals veredelte die M GmbH 2019 die X3-Baureihe (G01) zu einem kompromisslosen Hochleistungs-SAV. Mit 510 PS, aktivem M-Differenzial und extrem straffer Abstimmung bot der X3 M Competition echte Sportwagen-Rundenzeiten im Familienformat.',
  },
  {
    id: 'bmw-x3-m50-g45',
    brand: 'BMW',
    model: 'X3 M50 xDrive',
    generation: 'G45',
    fullName: 'BMW X3 M50 xDrive (G45)',
    subtitle: 'Vierte X3-Generation mit 398 PS B58-Mildhybrid und monolithischem Design',
    years: '2024–heute',
    startYear: 2024,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X3 & iX3',
    familyOrder: 4,
    predecessorId: 'bmw-x3-m-f97',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_X3_(G45)',
    wikiFile: 'File:BMW G45 X3 M50.jpg',
    wikiFallbackFile: 'File:BMW X3 G45.jpg',
    specs: {
      hp: 398,
      kw: 293,
      torqueNm: 580,
      zeroToHundred: 4.6,
      topSpeedKmh: 250,
      weightKg: 2055,
      engine: '3,0 l Reihensechszylinder-Turbo (B58B30TÜ2) + 48V-Mildhybrid',
      engineCode: 'B58B30TÜ2',
      aspiration: 'Single-Turbo (Twin-Scroll + 48V-E-Maschine im Getriebe)',
      redlineRpm: 7000,
      displacement: '2.998 cm³',
      transmission: '8-Gang Steptronic Sport (ZF 8HP)',
      weightDistribution: '51:49',
      dragCoefficient: '0,28',
      fuelConsumption: '7,7 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 82.500 €',
      collectorValue: '68.000 – 88.000 €',
      designer: 'BMW Group Design',
      funFact:
        'Der G45 war das erste Benzinmodell, bei dem BMW das traditionelle „i“ in der Modellbezeichnung strich – aus dem M40i wurde der noch stärkere X3 M50 xDrive mit beleuchteter Niere.',
      rivals: ['Audi SQ5 (GU)', 'Mercedes-AMG GLC 43 (X254)', 'Porsche Macan 4 Electric'],
    },
    history:
      'Mit klarer, flächiger Formensprache, neuem iDrive 9 und dem stärksten jemals in einem M-Performance-Modell verbauten B58-Sechszylinder (398 PS) führt der G45 die Verbrenner-Linie des Bestsellers X3 in die zweite Hälfte der 2020er Jahre.',
  },
  {
    id: 'bmw-ix3-g08',
    brand: 'BMW',
    model: 'iX3',
    generation: 'G08',
    fullName: 'BMW iX3 (G08)',
    subtitle: 'Der erste Elektro-SUV von BMW mit klassischem Heckantrieb',
    years: '2020–heute',
    startYear: 2020,
    epoch: '2020er',
    drivetrain: 'Heckmotor / Heckantrieb (RR Elektro)',
    drivetrainShort: 'Heckantrieb (EV)',
    family: 'BMW X3 & iX3',
    familyOrder: 3.5,
    predecessorId: 'bmw-x3-f25',
    successorId: 'bmw-x3-m50-g45',
    preferWikiSummary: true,
    wikiTitle: 'BMW_iX3',
    wikiFile: 'File:BMW iX3 G08.jpg',
    wikiFallbackFile: 'File:BMW iX3.jpg',
    specs: {
      hp: 286,
      kw: 210,
      torqueNm: 400,
      zeroToHundred: 6.8,
      topSpeedKmh: 180,
      weightKg: 2260,
      engine: 'Fremderregter Synchron-Elektromotor hinten (73,8 kWh netto)',
      engineCode: 'eDrive Gen5 (G08)',
      aspiration: 'Elektroantrieb (1-Gang Direktantrieb, ohne Seltene Erden)',
      redlineRpm: 17000,
      displacement: '0 cm³ (Elektro)',
      transmission: '1-Gang Eingang-Untersetzungsgetriebe',
      weightDistribution: '43:57',
      dragCoefficient: '0,29',
      fuelConsumption: '18,5 kWh/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Shenyang, China (BMW Brilliance)',
      productionCount: 'Großserie',
      originalPrice: 'ab 66.300 €',
      collectorValue: '30.000 – 46.000 €',
      designer: 'Calvin Luk',
      funFact:
        'Der iX3 G08 war 2020 das erste Serienfahrzeug mit BMWs fünfter eDrive-Generation, das erste für Europa aus China importierte BMW-Modell und einer der wenigen Mittelklasse-SUVs mit reinem Hinterradantrieb.',
      rivals: ['Mercedes-Benz EQC 400', 'Audi Q4 / Q8 e-tron', 'Tesla Model Y'],
    },
    history:
      'Auf Basis des X3 G01 elektrifiziert, schloss der iX3 die Lücke zwischen dem revolutionären i3 und der modernen BMW-i-Generation. Durch aerodynamische Felgen und hohe Effizienz überzeugte er im Alltag mit bis zu 461 km WLTP-Reichweite.',
  },
  {
    id: 'bmw-x4-m40i-f26',
    brand: 'BMW',
    model: 'X4 M40i',
    generation: 'F26',
    fullName: 'BMW X4 M40i (F26)',
    subtitle: 'Sportliches Mittelklasse-SAC mit 360 PS N55-Sechszylinder',
    years: '2015–2018',
    startYear: 2015,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Allradantrieb (xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X4',
    familyOrder: 1,
    predecessorId: 'bmw-x3-f25',
    successorId: 'bmw-x4-m-f98',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X4',
    wikiFile: 'File:BMW F26 X4 M40i.jpg',
    wikiFallbackFile: 'File:BMW X4 F26.jpg',
    specs: {
      hp: 360,
      kw: 265,
      torqueNm: 465,
      zeroToHundred: 4.9,
      topSpeedKmh: 250,
      weightKg: 1920,
      engine: '3,0 l Reihensechszylinder-Turbo (N55B30T0), TwinScroll',
      engineCode: 'N55B30T0',
      aspiration: 'Single-Turbo (Twin-Scroll, M2-Motor-Basis)',
      redlineRpm: 7000,
      displacement: '2.979 cm³',
      transmission: '8-Gang Steptronic Sport (ZF 8HP)',
      weightDistribution: '51:49',
      dragCoefficient: '0,34',
      fuelConsumption: '8,6 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'Großserie (Teil von >200.000 F26)',
      originalPrice: 'ab 65.000 €',
      collectorValue: '28.000 – 42.000 €',
      designer: 'Christoph Nordmann',
      funFact:
        'Der 360 PS starke N55B30T0 im X4 M40i teilte sich Kolben, Kurbelwellenlager und wesentliche Hochleistungskomponenten direkt mit dem kurz darauf erschienenen BMW M2 F87.',
      rivals: ['Mercedes-AMG GLC 43 Coupé', 'Porsche Macan GTS', 'Jaguar F-Pace S'],
    },
    history:
      'Als kleinerer Bruder des X6 übertrug der F26 2014 die Coupé-Dachlinie auf die kompaktere X3-Basis. Das ab 2015 angebotene Topmodell M40i knackte als erster X4 die Fünf-Sekunden-Marke auf Tempo 100.',
  },
  {
    id: 'bmw-x4-m-f98',
    brand: 'BMW',
    model: 'X4 M Competition',
    generation: 'F98',
    fullName: 'BMW X4 M Competition (F98)',
    subtitle: '510 PS S58-Hochleistungs-Coupé-SUV mit bis zu 285 km/h Spitze',
    years: '2019–heute',
    startYear: 2019,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X4',
    familyOrder: 2,
    predecessorId: 'bmw-x4-m40i-f26',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_X4',
    wikiFile: 'File:BMW F98 X4 M Competition.jpg',
    wikiFallbackFile: 'File:BMW X4 M F98.jpg',
    specs: {
      hp: 510,
      kw: 375,
      torqueNm: 650,
      zeroToHundred: 3.8,
      topSpeedKmh: 285,
      weightKg: 2085,
      engine: '3,0 l Reihensechszylinder-Biturbo (S58B30T0), 24V',
      engineCode: 'S58B30T0',
      aspiration: 'Biturbo (2x Mono-Scroll-Lader)',
      redlineRpm: 7200,
      displacement: '2.993 cm³',
      transmission: '8-Gang M Steptronic mit M xDrive',
      weightDistribution: '52:48',
      dragCoefficient: '0,35',
      fuelConsumption: '10,7 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'Kleinserie (M GmbH)',
      originalPrice: 'ab 95.600 €',
      collectorValue: '58.000 – 85.000 €',
      designer: 'Alexander Schneider / BMW M GmbH',
      funFact:
        'Mit dem optionalen M Driver’s Package rennt das über zwei Tonnen schwere SUV-Coupé echte 285 km/h – und nutzt denselben S58-Antriebsstrang wie der aktuelle M3/M4.',
      rivals: ['Mercedes-AMG GLC 63 S Coupé', 'Porsche Macan Turbo', 'Alfa Romeo Stelvio QV'],
    },
    history:
      'Auf Basis der zweiten X4-Generation G02 schuf die M GmbH 2019 den ersten kompromisslosen X4 M. Dank geschmiedeter Motorkomponenten, gewaltiger Bremsanlage und heckbetontem M xDrive verbindet er Coupé-Optik mit extremer Längs- und Querdynamik.',
  },
  {
    id: 'bmw-x5-46is-e53',
    brand: 'BMW',
    model: 'X5 4.6is',
    generation: 'E53',
    fullName: 'BMW X5 4.6is (E53)',
    subtitle: 'Der Urahn aller Performance-SUVs mit Alpina-entwickeltem 4,6-Liter-V8',
    years: '2002–2003',
    startYear: 2002,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Allradantrieb (Permanenter AWD 38:62)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X5',
    familyOrder: 1,
    predecessorId: null,
    successorId: 'bmw-x5-m-e70',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X5_(E53)',
    wikiFile: 'File:BMW E53 X5 4.6is.jpg',
    wikiFallbackFile: 'File:BMW X5 E53.jpg',
    specs: {
      hp: 347,
      kw: 255,
      torqueNm: 480,
      zeroToHundred: 6.5,
      topSpeedKmh: 240,
      weightKg: 2180,
      engine: '4,6 l V8-Saugmotor (M62B46, Alpina-B10-Basis), 32V',
      engineCode: 'M62B46',
      aspiration: 'Saugmotor (Vollaluminium-V8, Einzelabstimmung)',
      redlineRpm: 6500,
      displacement: '4.619 cm³',
      transmission: '5-Gang Steptronic Automatik (ZF 5HP24)',
      weightDistribution: '52:48',
      dragCoefficient: '0,38',
      fuelConsumption: '14,9 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'ca. 6.000 Exemplare (4.6is)',
      originalPrice: 'ab 76.500 €',
      collectorValue: '18.000 – 34.000 €',
      designer: 'Frank Stephenson',
      funFact:
        'Der 4.6is war der geistige Vorläufer des X5 M: Sein 4,6-Liter-V8 stammte technisch vom Alpina B10 V8, lief 240 km/h und wurde exklusiv in vier ikonischen Farben wie Imolarot und Estorilblau angeboten.',
      rivals: ['Mercedes-Benz ML 55 AMG (W163)', 'Porsche Cayenne Turbo (955)', 'Range Rover 4.4'],
    },
    history:
      'Als erster SUV von BMW kombinierte der E53 ab 1999 eine selbsttragende Karosserie mit dem sportlichen Fahrverhalten eines 5er E39. Die kurzzeitig gebaute Topversion 4.6is (2004 abgelöst vom 4.8is) legte den Grundstein für alle sportlichen BMW-SUVs.',
  },
  {
    id: 'bmw-x5-m-e70',
    brand: 'BMW',
    model: 'X5 M',
    generation: 'E70',
    fullName: 'BMW X5 M (E70)',
    subtitle: 'Der allererste BMW M mit Allradantrieb und V8-Biturbo',
    years: '2009–2013',
    startYear: 2009,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X5',
    familyOrder: 2,
    predecessorId: 'bmw-x5-46is-e53',
    successorId: 'bmw-x5-m-f85',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X5_(E70)',
    wikiFile: 'File:BMW E70 X5 M.jpg',
    wikiFallbackFile: 'File:BMW X5 E70.jpg',
    specs: {
      hp: 555,
      kw: 408,
      torqueNm: 680,
      zeroToHundred: 4.7,
      topSpeedKmh: 250,
      weightKg: 2380,
      engine: '4,4 l V8-Biturbo (S63B44O0), Cross-Bank-Abgaskrümmer',
      engineCode: 'S63B44O0',
      aspiration: 'Biturbo (2x Twin-Scroll im Zylinder-V)',
      redlineRpm: 7000,
      displacement: '4.395 cm³',
      transmission: '6-Gang M Sport-Automatik',
      weightDistribution: '52:48',
      dragCoefficient: '0,38',
      fuelConsumption: '13,9 L/100 km',
      nuerburgringTime: '8:24 min (Sport Auto)',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'ca. 13.000 Exemplare (E70 X5 M)',
      originalPrice: 'ab 105.900 €',
      collectorValue: '24.000 – 38.000 €',
      designer: 'Pierre Leclercq',
      funFact:
        'Zusammen mit dem X6 M brach der E70 X5 M 2009 gleich zwei Tabus der BMW M GmbH auf einmal: Es waren die allerersten M-Modelle mit Turbolader UND mit Allradantrieb.',
      rivals: ['Porsche Cayenne Turbo S (957)', 'Mercedes-Benz ML 63 AMG (W164)', 'Jeep Grand Cherokee SRT8'],
    },
    history:
      'Mit dem revolutionären S63-V8-Biturbo und 555 PS katapultierte der E70 X5 M das SUV-Segment in bislang ungeahnte Leistungsregionen. Dank aktiver Wankstabilisierung und Dynamic Performance Control an der Hinterachse bog der 2,4-Tonner erstaunlich agil um Kurven.',
  },
  {
    id: 'bmw-x5-m-f85',
    brand: 'BMW',
    model: 'X5 M',
    generation: 'F85',
    fullName: 'BMW X5 M (F85)',
    subtitle: '575 PS, 8-Gang-Steptronic und rasiermesserscharfes SUV-Handling',
    years: '2015–2018',
    startYear: 2015,
    epoch: '2010er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X5',
    familyOrder: 3,
    predecessorId: 'bmw-x5-m-e70',
    successorId: 'bmw-x5-m-f95',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X5_(F15)',
    wikiFile: 'File:BMW F85 X5 M.jpg',
    wikiFallbackFile: 'File:BMW X5 F15.jpg',
    specs: {
      hp: 575,
      kw: 423,
      torqueNm: 750,
      zeroToHundred: 4.2,
      topSpeedKmh: 250,
      weightKg: 2350,
      engine: '4,4 l V8-Biturbo (S63B44T2), 32V, Valvetronic',
      engineCode: 'S63B44T2',
      aspiration: 'Biturbo (2x Twin-Scroll im Zylinder-V)',
      redlineRpm: 7200,
      displacement: '4.395 cm³',
      transmission: '8-Gang M Steptronic Automatik',
      weightDistribution: '52:48',
      dragCoefficient: '0,36',
      fuelConsumption: '11,1 L/100 km',
      nuerburgringTime: '8:05 min (Sport Auto)',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'Großserie (M GmbH)',
      originalPrice: 'ab 117.700 €',
      collectorValue: '42.000 – 62.000 €',
      designer: 'Mark Johnson',
      funFact:
        'Mit einer Nordschleifen-Rundenzeit von 8:05 Minuten war der 2,35 Tonnen schwere F85 X5 M exakt so schnell wie ein BMW M3 E92 – und senkte zugleich den Verbrauch um über 20 Prozent gegenüber dem E70.',
      rivals: ['Mercedes-AMG GLE 63 S (W166)', 'Porsche Cayenne Turbo S (958)', 'Range Rover Sport SVR'],
    },
    history:
      'Auf Basis des X5 F15 verfeinerte die zweite X5-M-Generation 2015 Motor, Getriebe und Fahrwerk spürbar. 750 Nm Drehmoment, das blitzschnelle Achtgang-Getriebe und opulentes Vollleder-Interieur machten ihn zum ultimativen Power-Allrounder.',
  },
  {
    id: 'bmw-x5-m-f95',
    brand: 'BMW',
    model: 'X5 M Competition',
    generation: 'F95',
    fullName: 'BMW X5 M Competition (F95)',
    subtitle: '625 PS Biturbo-V8 und 3,8-Sekunden-Katapult auf der CLAR-Plattform',
    years: '2020–heute',
    startYear: 2020,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X5',
    familyOrder: 4,
    predecessorId: 'bmw-x5-m-f85',
    successorId: 'bmw-xm-label-red-g09',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X5_(G05)',
    wikiFile: 'File:BMW F95 X5 M Competition.jpg',
    wikiFallbackFile: 'File:BMW X5 G05.jpg',
    specs: {
      hp: 625,
      kw: 460,
      torqueNm: 750,
      zeroToHundred: 3.8,
      topSpeedKmh: 290,
      weightKg: 2385,
      engine: '4,4 l V8-Biturbo (S63B44T4 / ab 2023 S68 + 48V), 32V',
      engineCode: 'S63B44T4 / S68',
      aspiration: 'Biturbo (Twin-Scroll, ab 2023 48V-Mildhybrid)',
      redlineRpm: 7200,
      displacement: '4.395 cm³',
      transmission: '8-Gang M Steptronic mit M xDrive',
      weightDistribution: '52:48',
      dragCoefficient: '0,36',
      fuelConsumption: '12,8 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'Laufende Serienproduktion',
      originalPrice: 'ab 142.800 €',
      collectorValue: '88.000 – 145.000 €',
      designer: 'BMW M GmbH',
      funFact:
        'Erstmals erhielt der X5 M ab Werk Mischbereifung in unterschiedlichen Felgendurchmessern (21 Zoll vorn, 22 Zoll hinten) sowie einen 4WD-Sport-Modus für besonders heckbetontes Herausbeschleunigen.',
      rivals: ['Audi RS Q8', 'Porsche Cayenne Turbo GT', 'Mercedes-AMG GLE 63 S (V167)'],
    },
    history:
      'In dritter Generation rückte der X5 M Competition technisch direkt an M5 F90 und M8 heran und übernahm ab dem Facelift 2023 sogar den neuen 48V-Mildhybrid-V8 S68. Mit bis zu 290 km/h Spitze zählt er zu den schnellsten SUVs der Welt.',
  },
  {
    id: 'bmw-x6-m-e71',
    brand: 'BMW',
    model: 'X6 M',
    generation: 'E71',
    fullName: 'BMW X6 M (E71)',
    subtitle: 'Das extrovertierte erste Sports Activity Coupé mit 555-PS-M-V8',
    years: '2009–2014',
    startYear: 2009,
    epoch: '2000er',
    drivetrain: 'Frontmotor / Allradantrieb (M xDrive AWD)',
    drivetrainShort: 'Allradantrieb (AWD)',
    family: 'BMW X6 & XM',
    familyOrder: 1,
    predecessorId: 'bmw-x5-m-e70',
    successorId: 'bmw-xm-label-red-g09',
    preferWikiSummary: true,
    wikiTitle: 'BMW_X6',
    wikiFile: 'File:BMW E71 X6 M.jpg',
    wikiFallbackFile: 'File:BMW X6 E71.jpg',
    specs: {
      hp: 555,
      kw: 408,
      torqueNm: 680,
      zeroToHundred: 4.7,
      topSpeedKmh: 250,
      weightKg: 2380,
      engine: '4,4 l V8-Biturbo (S63B44O0), Cross-Bank-Abgaskrümmer',
      engineCode: 'S63B44O0',
      aspiration: 'Biturbo (2x Twin-Scroll im Zylinder-V)',
      redlineRpm: 7000,
      displacement: '4.395 cm³',
      transmission: '6-Gang M Sport-Automatik',
      weightDistribution: '52:48',
      dragCoefficient: '0,37',
      fuelConsumption: '13,9 L/100 km',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'ca. 10.500 Exemplare (E71 X6 M)',
      originalPrice: 'ab 108.500 €',
      collectorValue: '24.000 – 40.000 €',
      designer: 'Pierre Leclercq',
      funFact:
        'Der E71 X6 begründete 2008 weltweit die gesamte Gattung der SUV-Coupés – und der X6 M war der allererste Serien-BMW mit dem legendären, patentierten Cross-Bank-Abgaskrümmer des S63-Motors.',
      rivals: ['Porsche Cayenne Turbo S', 'Infiniti FX50', 'Mercedes-Benz ML 63 AMG'],
    },
    history:
      'Anfangs für seine kühne Coupé-SUV-Form heftig diskutiert, wurde der E71 X6 zum globalen Trendsetter, den fast alle Konkurrenten später kopierten. Als 555 PS starker X6 M definierte er gemeinsam mit dem X5 M die moderne Ära der M-Allradler.',
  },
  {
    id: 'bmw-xm-label-red-g09',
    brand: 'BMW',
    model: 'XM Label Red',
    generation: 'G09',
    fullName: 'BMW XM Label Red (G09)',
    subtitle: '748 PS & 1.000 Nm – der stärkste Serien-BMW aller Zeiten',
    years: '2023–heute',
    startYear: 2023,
    epoch: '2020er',
    drivetrain: 'Frontmotor / Allradantrieb (M Hybrid AWD)',
    drivetrainShort: 'Allrad (Hybrid)',
    family: 'BMW X6 & XM',
    familyOrder: 2,
    predecessorId: 'bmw-x5-m-f95',
    successorId: null,
    preferWikiSummary: true,
    wikiTitle: 'BMW_XM',
    wikiFile: 'File:BMW XM Label Red.jpg',
    wikiFallbackFile: 'File:BMW XM.jpg',
    specs: {
      hp: 748,
      kw: 550,
      torqueNm: 1000,
      zeroToHundred: 3.8,
      topSpeedKmh: 290,
      weightKg: 2795,
      engine: '4,4 l V8-Biturbo (S68, 585 PS) + E-Motor (197 PS, Plug-in-Hybrid)',
      engineCode: 'S68B44T0 (M Hybrid)',
      aspiration: 'Biturbo + Plug-in-Hybrid (25,7 kWh netto)',
      redlineRpm: 7200,
      displacement: '4.395 cm³',
      transmission: '8-Gang M Steptronic mit integriertem E-Motor',
      weightDistribution: '51:49',
      dragCoefficient: '0,36',
      fuelConsumption: '1,7 L/100 km (WLTP gewichtet)',
      nuerburgringTime: 'Keine offizielle Werkszeit',
      productionLocation: 'Spartanburg, USA',
      productionCount: 'Limitiert (500 Label Red Edition + Serie)',
      originalPrice: 'ab 203.000 €',
      collectorValue: '155.000 – 215.000 €',
      designer: 'Bosung Kim (unter Domagoj Dukec)',
      funFact:
        'Der XM ist nach dem legendären Mittelmotor-M1 von 1978 erst das zweite vollständig eigenständige Modell der BMW M GmbH – und mit 748 PS das leistungsstärkste Serienauto der gesamten BMW-Geschichte.',
      rivals: ['Lamborghini Urus SE', 'Porsche Cayenne Turbo E-Hybrid', 'Aston Martin DBX707'],
    },
    history:
      'Zum 50-jährigen M-Jubiläum vorgestellt, markierte der XM den Einstieg der M GmbH in die elektrifizierte V8-Hybrid-Ära. Die auf 748 PS und 1.000 Nm hochgezüchtete Label-Red-Speerspitze verbindet bis zu 83 km Elektro-Reichweite mit kompromisslosem Luxus.',
  },
];

// Hilfsfunktion: Direkte Wikimedia Special:FilePath URL in Zielbreite (900px für Karten, 2000px für HD)
const buildSpecialFilePathUrl = (fileTitle, width = CARD_THUMB_WIDTH) => {
  const cleanName = fileTitle.replace(/^File:/i, '').replace(/ /g, '_');
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(cleanName)}?width=${width}`;
};

// Hilfsfunktion: Skaliert Wikipedia-Thumbnail-URLs gezielt auf scharfe 900px Kartenbreite
const upscaleWikiThumb = (thumbUrl, targetWidth = CARD_THUMB_WIDTH) => {
  if (!thumbUrl) return null;
  if (/\/\d+px-/.test(thumbUrl)) {
    return thumbUrl.replace(/\/\d+px-/, `/${targetWidth}px-`);
  }
  return thumbUrl;
};

// ============================================================================
// CUSTOM HOOK: WIKIPEDIA REST SUMMARY API + VERIFIZIERTE FRONT-THREE-QUARTER BILDER
// ============================================================================

function useVehicleImages(vehicles) {
  const [imageMap, setImageMap] = useState(() => {
    const initial = {};
    vehicles.forEach((v) => {
      initial[v.id] = {
        cardUrl: buildSpecialFilePathUrl(v.wikiFile, CARD_THUMB_WIDTH),
        hdUrl: buildSpecialFilePathUrl(v.wikiFile, 2000),
        fallbackCardUrl: buildSpecialFilePathUrl(v.wikiFallbackFile, CARD_THUMB_WIDTH),
        fallbackHdUrl: buildSpecialFilePathUrl(v.wikiFallbackFile, 2000),
        loadedFromApi: false,
      };
    });
    return initial;
  });

  useEffect(() => {
    let isMounted = true;

    const fetchAllVehicleImages = async () => {
      const wikiSummaryMap = {};
      const commonsTitleToInfo = {};

      // 1) Kuratierte Front-/Schräg-vorne-Hauptbilder über die offizielle Wikipedia REST Summary API
      const uniqueWikiTitles = Array.from(
        new Set(vehicles.map((v) => v.wikiTitle).filter(Boolean))
      );

      await Promise.all(
        uniqueWikiTitles.map(async (title) => {
          try {
            const res = await fetch(
              `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
            );
            if (!res.ok) return;
            const data = await res.json();
            const original = data?.originalimage?.source || null;
            const thumb = data?.thumbnail?.source || null;
            if (original || thumb) {
              wikiSummaryMap[title] = {
                card: upscaleWikiThumb(thumb, CARD_THUMB_WIDTH) || original,
                original: original || thumb,
              };
            }
          } catch (err) {
            console.warn('Wikipedia Summary Fetch Hinweis:', title, err);
          }
        })
      );

      // 2) Batch-Abfrage für baureihenspezifische Front-Three-Quarter-Dateien via Wikimedia Commons API
      const commonsTargets = vehicles.filter((v) => !v.preferWikiSummary);
      const allTitles = Array.from(
        new Set(commonsTargets.flatMap((v) => [v.wikiFile, v.wikiFallbackFile]).filter(Boolean))
      );
      const chunks = [];
      for (let i = 0; i < allTitles.length; i += WIKIMEDIA_BATCH_SIZE) {
        chunks.push(allTitles.slice(i, i + WIKIMEDIA_BATCH_SIZE));
      }

      await Promise.all(
        chunks.map(async (chunk) => {
          try {
            const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
              chunk.join('|')
            )}&prop=imageinfo&iiprop=url&iiurlwidth=${CARD_THUMB_WIDTH}&format=json&origin=*`;

            const response = await fetch(apiUrl);
            if (!response.ok) return;

            const data = await response.json();
            const pages = data?.query?.pages;
            if (!pages) return;

            Object.values(pages).forEach((page) => {
              if (!page.missing && page.imageinfo && page.imageinfo[0]) {
                const info = page.imageinfo[0];
                commonsTitleToInfo[page.title] = {
                  card: info.thumburl || info.url,
                  original: info.url || info.thumburl,
                };
              }
            });
          } catch (chunkErr) {
            console.warn('Wikimedia Commons Batch-Fetch Hinweis:', chunkErr);
          }
        })
      );

      if (!isMounted) return;

      setImageMap((prev) => {
        const next = { ...prev };
        vehicles.forEach((v) => {
          const summaryImg = v.wikiTitle ? wikiSummaryMap[v.wikiTitle] : null;
          const directPrimary = commonsTitleToInfo[v.wikiFile];
          const directFallback = commonsTitleToInfo[v.wikiFallbackFile];

          let chosen = null;
          let backup = null;

          if (v.preferWikiSummary && summaryImg) {
            chosen = summaryImg;
            backup = directPrimary || directFallback;
          } else if (directPrimary) {
            chosen = directPrimary;
            backup = directFallback || summaryImg;
          } else if (directFallback) {
            chosen = directFallback;
            backup = summaryImg;
          } else if (summaryImg) {
            chosen = summaryImg;
            backup = null;
          }

          if (chosen) {
            next[v.id] = {
              cardUrl: chosen.card,
              hdUrl: chosen.original,
              fallbackCardUrl: backup?.card || chosen.original || prev[v.id].fallbackCardUrl,
              fallbackHdUrl: backup?.original || chosen.card || prev[v.id].fallbackHdUrl,
              loadedFromApi: true,
            };
          }
        });
        return next;
      });
    };

    fetchAllVehicleImages();
    return () => {
      isMounted = false;
    };
  }, [vehicles]);

  return imageMap;
}

// ============================================================================
// KOMPONENTE: CARIMAGE (VOLLFLÄCHIG, RANDLOS, OBJECT-COVER, OHNE HOVER-SCALING)
// ============================================================================

const CarImage = React.memo(function CarImage({
  vehicle,
  imageInfo,
  quality = 'card', // 'card' (schnelles 900px-Thumbnail) | 'hd' (unkomprimiertes Original)
  className = '',
  alt,
}) {
  const primarySrc = quality === 'hd' ? imageInfo?.hdUrl || imageInfo?.cardUrl : imageInfo?.cardUrl;
  const fallbackSrc =
    quality === 'hd'
      ? imageInfo?.fallbackHdUrl || imageInfo?.fallbackCardUrl
      : imageInfo?.fallbackCardUrl;

  const [src, setSrc] = useState(primarySrc || '');
  const [triedFallback, setTriedFallback] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (primarySrc) {
      setSrc(primarySrc);
      setTriedFallback(false);
    }
  }, [primarySrc, vehicle.id]);

  const handleError = () => {
    if (!triedFallback && fallbackSrc) {
      setTriedFallback(true);
      setSrc(fallbackSrc);
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden">
      {!isLoaded && (
        <div className="absolute inset-0 bg-slate-900 animate-pulse flex items-center justify-center">
          <Car className="w-7 h-7 text-slate-700" />
        </div>
      )}
      <img
        src={src}
        alt={alt || `${vehicle.fullName} – Fahrzeugansicht`}
        loading={quality === 'hd' ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        className={`block w-full h-full object-cover object-center contrast-[1.04] transition-opacity duration-200 ease-out ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
});

// ============================================================================
// KOMPONENTE: VOLLBILD-LIGHTBOX MIT PINCH-TO-ZOOM, DOPPELTIPP & PANNING
// ============================================================================

function LightboxModal({ vehicle, imageInfo, onClose }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const pinchStartDistRef = useRef(null);
  const pinchStartScaleRef = useRef(1);
  const panStartRef = useRef(null);
  const lastTapRef = useRef(0);
  const mouseDragStartRef = useRef(null);

  const clampScale = (val) => Math.min(3.5, Math.max(1, val));

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const toggleQuickZoom = useCallback(() => {
    setScale((prev) => {
      if (prev > 1.15) {
        setOffset({ x: 0, y: 0 });
        return 1;
      }
      return 2.25;
    });
  }, []);

  const stepZoom = useCallback((delta) => {
    setScale((prev) => {
      const next = clampScale(Number((prev + delta).toFixed(2)));
      if (next <= 1.01) {
        setOffset({ x: 0, y: 0 });
        return 1;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') stepZoom(0.5);
      if (e.key === '-') stepZoom(-0.5);
      if (e.key === '0') resetZoom();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose, stepZoom, resetZoom]);

  const getTouchDistance = (t1, t2) => {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinchStartDistRef.current = getTouchDistance(e.touches[0], e.touches[1]);
      pinchStartScaleRef.current = scale;
      panStartRef.current = null;
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 300) {
        e.preventDefault();
        toggleQuickZoom();
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      if (scale > 1.02) {
        panStartRef.current = {
          x: e.touches[0].clientX - offset.x,
          y: e.touches[0].clientY - offset.y,
        };
      }
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      e.preventDefault();
      const currentDist = getTouchDistance(e.touches[0], e.touches[1]);
      const ratio = currentDist / pinchStartDistRef.current;
      const nextScale = clampScale(pinchStartScaleRef.current * ratio);
      setScale(nextScale);
      if (nextScale <= 1.02) {
        setOffset({ x: 0, y: 0 });
      }
    } else if (e.touches.length === 1 && panStartRef.current && scale > 1.02) {
      e.preventDefault();
      const maxPan = 220 * (scale - 1);
      const nextX = Math.max(
        -maxPan,
        Math.min(maxPan, e.touches[0].clientX - panStartRef.current.x)
      );
      const nextY = Math.max(
        -maxPan,
        Math.min(maxPan, e.touches[0].clientY - panStartRef.current.y)
      );
      setOffset({ x: nextX, y: nextY });
    }
  };

  const handleTouchEnd = (e) => {
    if (e.touches.length < 2) {
      pinchStartDistRef.current = null;
    }
    if (e.touches.length === 0) {
      panStartRef.current = null;
      if (scale <= 1.05) {
        resetZoom();
      }
    }
  };

  const handleMouseDown = (e) => {
    if (scale <= 1.02) return;
    e.preventDefault();
    setIsDragging(true);
    mouseDragStartRef.current = {
      x: e.clientX - offset.x,
      y: e.clientY - offset.y,
    };
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !mouseDragStartRef.current) return;
    const maxPan = 280 * (scale - 1);
    const nextX = Math.max(-maxPan, Math.min(maxPan, e.clientX - mouseDragStartRef.current.x));
    const nextY = Math.max(-maxPan, Math.min(maxPan, e.clientY - mouseDragStartRef.current.y));
    setOffset({ x: nextX, y: nextY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    mouseDragStartRef.current = null;
  };

  if (!vehicle) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex flex-col items-center justify-between p-3 sm:p-6"
      onClick={onClose}
    >
      {/* Top Controls – große Touch-Ziele für Smartphones */}
      <div
        className="w-full max-w-6xl flex items-center justify-between gap-2 pb-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-sky-400 block truncate">
            {vehicle.brand} · {vehicle.years}
          </span>
          <h3 className="text-base sm:text-xl font-bold text-white truncate">
            {vehicle.fullName}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => stepZoom(-0.5)}
            disabled={scale <= 1}
            aria-label="Verkleinern"
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-900 hover:bg-slate-800 hover:border-sky-400/60 disabled:opacity-40 text-slate-200 border border-slate-800 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.97] cursor-pointer flex items-center justify-center"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={scale > 1.05 ? resetZoom : toggleQuickZoom}
            className="min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-slate-900 hover:bg-slate-800 hover:border-sky-400/60 text-slate-200 border border-slate-800 text-xs font-mono font-semibold transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.97] cursor-pointer"
            title="Zoom zurücksetzen oder umschalten"
          >
            {Math.round(scale * 100)}%
          </button>

          <button
            type="button"
            onClick={() => stepZoom(0.5)}
            disabled={scale >= 3.5}
            aria-label="Vergrößern"
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-900 hover:bg-slate-800 hover:border-sky-400/60 disabled:opacity-40 text-slate-200 border border-slate-800 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.97] cursor-pointer flex items-center justify-center"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Lightbox schließen"
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-900 hover:bg-slate-800 hover:border-sky-400/60 text-slate-200 border border-slate-800 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.97] cursor-pointer flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Interaktive Touch- & Zoom-Bühne (lädt erst hier das volle HD-Original) */}
      <div
        className="relative w-full max-w-6xl flex-1 min-h-0 overflow-hidden rounded-2xl bg-gradient-to-b from-slate-800/40 to-slate-900 border border-slate-800/80 flex items-center justify-center touch-none select-none p-2 sm:p-4"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={toggleQuickZoom}
      >
        <img
          src={imageInfo?.hdUrl || imageInfo?.cardUrl}
          alt={`${vehicle.fullName} – HD-Ansicht`}
          decoding="async"
          draggable={false}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: isDragging || pinchStartDistRef.current ? 'none' : 'transform 160ms ease-out',
          }}
          className={`max-h-full max-w-full object-contain contrast-[1.04] select-none will-change-transform ${
            scale > 1.02
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-zoom-in'
          }`}
        />
      </div>

      <p className="pt-3 text-[11px] sm:text-xs text-slate-400 text-center shrink-0">
        Pinch-to-Zoom oder Doppeltipp zum Vergrößern · Ziehen zum Verschieben · Wikipedia / Wikimedia Commons HD
      </p>
    </div>
  );
}

// ============================================================================
// KOMPONENTE: MARKEN-NAMENSGEBUNG & MODELL-SYSTEMATIK MODAL
// ============================================================================

function BrandNamingModal({
  activeBrand,
  availableBrands,
  brandVehicleCounts,
  onSelectBrand,
  onClose,
}) {
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeBrand]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  if (!activeBrand) return null;

  const guide = getBrandNamingGuide(activeBrand);

  return (
    <div
      className="fixed inset-0 z-[45] bg-slate-950/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-slate-900 rounded-t-2xl sm:rounded-2xl overflow-hidden border-t sm:border border-slate-800 shadow-2xl max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fester Modal-Header mit Marken-Switcher (sauber vom Scroll-Bereich getrennt) */}
        <div className="shrink-0 bg-slate-900 border-b border-slate-800/80 px-5 sm:px-7 pt-5 pb-4 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-widest text-sky-400 block">
                  Namens-Systematik
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight truncate">
                  {guide.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Namens-Systematik schließen"
              className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-sky-400/60 text-slate-200 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.97] cursor-pointer flex items-center justify-center shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dynamischer Marken-Wechsler */}
          <div className="flex flex-wrap items-center gap-2">
            {availableBrands.map((brand) => {
              const isSelected = brand === activeBrand;
              const count = brandVehicleCounts[brand] || 0;
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => onSelectBrand(brand)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-[border-color,background-color,color,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? 'bg-sky-500/15 border-sky-400/60 text-sky-300'
                      : 'bg-slate-950/70 border-slate-800 hover:border-sky-400/40 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{brand}</span>
                  {count > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                        isSelected
                          ? 'bg-sky-400/20 text-sky-200'
                          : 'bg-slate-900 text-slate-500'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollbarer Inhalt mit Custom-Scrollbar innerhalb der Modal-Rundung */}
        <div
          ref={scrollContainerRef}
          className="overflow-y-auto overscroll-contain flex-1 min-h-0 p-5 sm:p-7 space-y-6 bg-slate-900"
        >
          {/* Grundprinzip / Zusammenfassung */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/70 border border-slate-800/70">
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              Grundprinzip bei {activeBrand}
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {guide.summary}
            </p>
          </div>

          {/* Strukturierte Bausteine (Breakdown) */}
          <section>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400 shrink-0" />
              Die wichtigsten Bausteine & Kürzel
            </h3>
            <div className="space-y-3">
              {guide.breakdown.map((item) => (
                <div
                  key={item.code}
                  className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/70 hover:border-sky-400/40 transition-[border-color] duration-150 ease-out"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center self-start px-3 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-xs sm:text-sm font-mono font-bold text-sky-300">
                      {item.code}
                    </span>
                    {item.example && (
                      <span className="text-[11px] sm:text-xs font-mono text-slate-400">
                        Bsp.: <span className="text-slate-200">{item.example}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Typische Ausnahmen & Insider-Fakten */}
          {guide.quirks && guide.quirks.length > 0 && (
            <section className="pb-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-cyan-400 shrink-0" />
                Ausnahmen & Insider-Fakten
              </h3>
              <div className="space-y-2.5">
                {guide.quirks.map((quirk, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-sky-500/5 border border-sky-500/20 flex items-start gap-3"
                  >
                    <div className="p-1.5 rounded-lg bg-sky-500/15 text-sky-400 shrink-0 mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {quirk}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONENTE: DETAIL-MODAL (VOLLFLÄCHIGER HERO-BANNER + NAHTLOSER GRADIENT)
// ============================================================================

function VehicleDetailModal({
  vehicle,
  allVehicles,
  imageMap,
  compareIds,
  isTopModal = true,
  onClose,
  onSelectVehicle,
  onOpenLightbox,
  onOpenBrandGuide,
  onToggleCompare,
}) {
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [vehicle?.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape' && isTopModal) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose, isTopModal]);

  if (!vehicle) return null;

  const predecessor = allVehicles.find((v) => v.id === vehicle.predecessorId) || null;
  const successor = allVehicles.find((v) => v.id === vehicle.successorId) || null;
  const familyMembers = allVehicles
    .filter((v) => v.family === vehicle.family)
    .sort((a, b) => a.familyOrder - b.familyOrder);

  const powerToWeight = (vehicle.specs.weightKg / vehicle.specs.hp).toFixed(2);
  const isInCompare = compareIds.includes(vehicle.id);

  const engineDriveSpecs = [
    { icon: Cog, label: 'Motor', value: vehicle.specs.engine },
    { icon: Cpu, label: 'Motorcode', value: vehicle.specs.engineCode },
    { icon: Zap, label: 'Aufladung', value: vehicle.specs.aspiration },
    {
      icon: Gauge,
      label: 'Maximaldrehzahl',
      value: `${vehicle.specs.redlineRpm.toLocaleString('de-DE')} U/min`,
    },
    { icon: Layers, label: 'Hubraum', value: vehicle.specs.displacement },
    { icon: SlidersHorizontal, label: 'Getriebe', value: vehicle.specs.transmission },
    { icon: Car, label: 'Antriebskonzept', value: vehicle.drivetrain },
    { icon: Fuel, label: 'Ø Verbrauch', value: vehicle.specs.fuelConsumption },
  ];

  const aeroPerformanceSpecs = [
    {
      icon: Scale,
      label: 'Leergewicht & Leistungsgewicht',
      value: `${vehicle.specs.weightKg.toLocaleString('de-DE')} kg (${powerToWeight} kg/PS)`,
    },
    {
      icon: ArrowLeftRight,
      label: 'Gewichtsverteilung (v/h)',
      value: vehicle.specs.weightDistribution,
    },
    { icon: Wind, label: 'Luftwiderstand (cW-Wert)', value: vehicle.specs.dragCoefficient },
    {
      icon: Flag,
      label: 'Nürburgring-Nordschleife',
      value: vehicle.specs.nuerburgringTime,
      accent: vehicle.specs.nuerburgringTime !== 'Keine offizielle Werkszeit',
    },
  ];

  const productionMarketSpecs = [
    { icon: Calendar, label: 'Bauzeit & Epoche', value: `${vehicle.years} (${vehicle.epoch})` },
    { icon: MapPin, label: 'Produktionsort / Werk', value: vehicle.specs.productionLocation },
    { icon: Hash, label: 'Stückzahl', value: vehicle.specs.productionCount },
    { icon: User, label: 'Designer', value: vehicle.specs.designer },
    { icon: DollarSign, label: 'Damaliger Neupreis', value: vehicle.specs.originalPrice },
    {
      icon: Trophy,
      label: 'Aktueller Sammlerwert',
      value: vehicle.specs.collectorValue,
      accent: true,
    },
  ];

  const renderSpecGrid = (items) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60 min-w-0"
          >
            <div className="p-2 rounded-lg bg-slate-900 text-slate-400 shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs text-slate-400">{item.label}</div>
              <div
                className={`text-sm font-semibold mt-0.5 break-words ${
                  item.accent ? 'text-cyan-400' : 'text-slate-100'
                }`}
              >
                {item.value}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-40 bg-slate-950/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-slate-900 rounded-t-3xl sm:rounded-3xl overflow-hidden border-t sm:border border-slate-800 shadow-2xl h-[94dvh] sm:h-auto sm:max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrollbarer Inhalt – sauber getrennt vom abgerundeten Außenrahmen */}
        <div
          ref={scrollContainerRef}
          className="overflow-y-auto overscroll-contain flex-1 min-h-0 bg-slate-900"
        >
          {/* Vollflächiges, randloses Hero-Bild bis an die äußeren Kanten mit nahtlosem Gradienten */}
          <div
            onClick={() => onOpenLightbox(vehicle)}
            title="Klicken für HD-Zoom"
            className="relative aspect-[16/10] max-h-[430px] w-full bg-slate-900 overflow-hidden cursor-zoom-in"
          >
            <CarImage
              vehicle={vehicle}
              imageInfo={imageMap[vehicle.id]}
              quality="hd"
            />
            <div className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-32 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

            {/* Schwebende Aktions-Buttons oben rechts ohne Backdrop-Blur */}
            <div
              className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-1.5 sm:gap-2 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => onOpenLightbox(vehicle)}
                className="flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 hover:border-sky-400/60 text-slate-100 text-xs font-medium border border-slate-800 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 text-sky-400" />
                <span className="hidden sm:inline">HD-Zoom</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Details schließen"
                className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 hover:border-sky-400/60 text-slate-100 border border-slate-800 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Inhalt – Titel, Marken-Badges und Vergleichen-Button direkt unterhalb des Gradienten */}
          <div className="relative z-10 -mt-px p-4 sm:p-8 pt-3 sm:pt-4 space-y-7 sm:space-y-8 bg-slate-900">
            {/* Fahrzeug-Kopfzeile */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-800/70">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenBrandGuide(vehicle.brand)}
                    title="Namensgebung erklären"
                    aria-label={`Namensgebung bei ${vehicle.brand} erklären`}
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-slate-950/85 hover:bg-sky-500/15 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-sky-400 hover:text-sky-300 border border-slate-800/80 hover:border-sky-400/60 transition-[border-color,background-color,color,transform] duration-150 ease-out active:scale-[0.97] cursor-pointer"
                  >
                    <span>{vehicle.brand}</span>
                    <Info className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-85" />
                  </button>
                  <span className="px-2.5 sm:px-3 py-1 rounded-full bg-slate-950/85 text-[11px] sm:text-xs font-mono text-slate-200 border border-slate-800/80">
                    {vehicle.years}
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-slate-400">
                    {vehicle.family} · Gen. {vehicle.generation}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight break-words">
                  {vehicle.fullName}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                  {vehicle.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleCompare(vehicle.id)}
                className={`shrink-0 self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer ${
                  isInCompare
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                    : 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                }`}
              >
                {isInCompare ? (
                  <>
                    <Check className="w-4 h-4" />
                    Im Vergleich
                  </>
                ) : (
                  <>
                    <ArrowLeftRight className="w-4 h-4" />
                    Vergleichen
                  </>
                )}
              </button>
            </div>

            {/* 4 Kern-Performance-Kacheln */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
              <div className="bg-slate-950/70 rounded-2xl p-3.5 sm:p-4 border border-slate-800/70 min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Zap className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span className="truncate">Leistung</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-white">
                  {vehicle.specs.hp} <span className="text-xs sm:text-sm font-sans text-slate-400">PS</span>
                </div>
                <div className="text-xs font-mono text-slate-400 mt-0.5">
                  {vehicle.specs.kw} kW
                </div>
              </div>

              <div className="bg-slate-950/70 rounded-2xl p-3.5 sm:p-4 border border-slate-800/70 min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Flame className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">Drehmoment</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-white">
                  {vehicle.specs.torqueNm}{' '}
                  <span className="text-xs sm:text-sm font-sans text-slate-400">Nm</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 truncate">Maximalkraft</div>
              </div>

              <div className="bg-slate-950/70 rounded-2xl p-3.5 sm:p-4 border border-slate-800/70 min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">0–100 km/h</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-white">
                  {vehicle.specs.zeroToHundred.toFixed(1).replace('.', ',')}{' '}
                  <span className="text-xs sm:text-sm font-sans text-slate-400">s</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 truncate">Sprintwert</div>
              </div>

              <div className="bg-slate-950/70 rounded-2xl p-3.5 sm:p-4 border border-slate-800/70 min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                  <Gauge className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span className="truncate">Vmax</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold font-mono text-white">
                  {vehicle.specs.topSpeedKmh}{' '}
                  <span className="text-xs sm:text-sm font-sans text-slate-400">km/h</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5 truncate">Spitze</div>
              </div>
            </div>

            {/* Historie */}
            <section>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-sky-400 shrink-0" />
                Historie & Bedeutung
              </h3>
              <p className="text-slate-300 leading-relaxed text-sm sm:text-base bg-slate-950/50 rounded-2xl p-4 sm:p-5 border border-slate-800/60 break-words">
                {vehicle.history}
              </p>
            </section>

            {/* Motor & Antrieb */}
            <section>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                <Cog className="w-4 h-4 text-sky-400 shrink-0" />
                Motor & Antrieb
              </h3>
              {renderSpecGrid(engineDriveSpecs)}
            </section>

            {/* Aerodynamik, Fahrwerk & Nordschleife */}
            <section>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                <Wind className="w-4 h-4 text-cyan-400 shrink-0" />
                Aerodynamik, Fahrwerk & Nordschleife
              </h3>
              {renderSpecGrid(aeroPerformanceSpecs)}
            </section>

            {/* Produktion, Marktwert, Konkurrenten & Fun Fact */}
            <section className="space-y-4">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-sky-400 shrink-0" />
                Produktion, Marktwert & Konkurrenten
              </h3>
              {renderSpecGrid(productionMarketSpecs)}

              {/* Zeitgenössische Konkurrenten */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/60">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  <Target className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  Zeitgenössische Konkurrenten
                </div>
                <div className="flex flex-wrap gap-2">
                  {vehicle.specs.rivals.map((rival) => (
                    <span
                      key={rival}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm font-medium text-slate-200"
                    >
                      {rival}
                    </span>
                  ))}
                </div>
              </div>

              {/* Fun Fact Box */}
              <div className="p-4 sm:p-5 rounded-2xl bg-sky-500/5 border border-sky-500/20 flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-sky-500/15 text-sky-400 shrink-0">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold uppercase tracking-widest text-sky-400 mb-1">
                    Fun Fact & Hintergrund
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed break-words">
                    {vehicle.specs.funFact}
                  </p>
                </div>
              </div>
            </section>

            {/* Klickbarer Stammbaum – vollständig responsiv ohne Abschneiden */}
            <section className="pt-1 pb-2">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">Stammbaum · {vehicle.family}</span>
              </h3>

              {/* Direkte Vorgänger / Nachfolger Navigation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {predecessor ? (
                  <button
                    type="button"
                    onClick={() => onSelectVehicle(predecessor)}
                    className="group flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-400/60 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.99] text-left cursor-pointer min-w-0"
                  >
                    <div className="p-2 rounded-xl bg-slate-900 text-slate-400 group-hover:text-sky-400 transition-colors duration-150 shrink-0">
                      <ArrowLeft className="w-4 h-4" />
                    </div>
                    <div className="w-20 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                      <CarImage
                        vehicle={predecessor}
                        imageInfo={imageMap[predecessor.id]}
                        quality="card"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Vorgänger
                      </div>
                      <div className="text-sm font-bold text-white truncate group-hover:text-sky-300 transition-colors duration-150">
                        {predecessor.fullName}
                      </div>
                      <div className="text-xs font-mono text-slate-400">{predecessor.years}</div>
                    </div>
                  </button>
                ) : (
                  <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/40 border border-slate-800/50 text-slate-500 min-w-0">
                    <div className="p-2 rounded-xl bg-slate-900/70 shrink-0">
                      <ArrowLeft className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-wider">Vorgänger</div>
                      <div className="text-sm font-medium text-slate-400 truncate">
                        Ur-Modell dieser Baureihe
                      </div>
                    </div>
                  </div>
                )}

                {successor ? (
                  <button
                    type="button"
                    onClick={() => onSelectVehicle(successor)}
                    className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-400/60 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.99] text-right cursor-pointer min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Nachfolger
                      </div>
                      <div className="text-sm font-bold text-white truncate group-hover:text-sky-300 transition-colors duration-150">
                        {successor.fullName}
                      </div>
                      <div className="text-xs font-mono text-slate-400">{successor.years}</div>
                    </div>
                    <div className="w-20 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                      <CarImage
                        vehicle={successor}
                        imageInfo={imageMap[successor.id]}
                        quality="card"
                      />
                    </div>
                    <div className="p-2 rounded-xl bg-slate-900 text-slate-400 group-hover:text-sky-400 transition-colors duration-150 shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </button>
                ) : (
                  <div className="flex items-center justify-end gap-3 p-3.5 rounded-2xl bg-slate-950/40 border border-slate-800/50 text-slate-500 text-right min-w-0">
                    <div className="min-w-0">
                      <div className="text-[11px] uppercase tracking-wider">Nachfolger</div>
                      <div className="text-sm font-medium text-slate-400 truncate">
                        Aktuelle Speerspitze im Archiv
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-900/70 shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                )}
              </div>

              {/* Komplette Modellfamilien-Übersicht */}
              <div className="bg-slate-950/60 rounded-2xl p-3.5 sm:p-4 border border-slate-800/60">
                <div className="text-xs font-semibold text-slate-400 mb-3">
                  Alle Generationen der Familie ({familyMembers.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {familyMembers.map((member, idx) => {
                    const isCurrent = member.id === vehicle.id;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => onSelectVehicle(member)}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.99] text-left cursor-pointer min-w-0 ${
                          isCurrent
                            ? 'bg-sky-500/15 border-sky-400/60 text-white'
                            : 'bg-slate-900/90 border-slate-800 hover:border-sky-400/50 text-slate-300 hover:text-white'
                        }`}
                      >
                        <div className="relative w-16 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                          <CarImage
                            vehicle={member}
                            imageInfo={imageMap[member.id]}
                            quality="card"
                          />
                          <span className="absolute top-0.5 left-0.5 px-1 rounded bg-slate-950/85 text-[9px] font-mono font-bold text-sky-400">
                            {idx + 1}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold truncate">
                            {member.model} {member.generation}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 truncate">
                            {member.years} · {member.specs.hp} PS
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONENTE: FAHRZEUGKARTE (KOMPAKT FÜR 2-SPALTEN-MOBILE & VOLLFLÄCHIG 16:10)
// ============================================================================

const VehicleCard = React.memo(function VehicleCard({
  vehicle,
  imageInfo,
  isInCompare,
  onOpenDetail,
  onOpenLightbox,
  onOpenBrandGuide,
  onToggleCompare,
}) {
  return (
    <article
      onClick={() => onOpenDetail(vehicle)}
      className="group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800/80 hover:border-sky-400/60 active:scale-[0.99] transition-[border-color,transform,opacity] duration-150 ease-out cursor-pointer flex flex-col"
    >
      {/* Randloses 16:10-Bild mit nahtlosem dunklem Gradienten – kein Scale-Flackern, keine weiße Linie */}
      <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
        <CarImage
          vehicle={vehicle}
          imageInfo={imageInfo}
          quality="card"
        />
        <div className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-16 sm:h-24 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

        {/* Obere Badges & Schnell-Buttons – kompakt auf Mobile für 2-Spalten-Grid */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1 sm:gap-1.5 z-10 max-w-[62%]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenBrandGuide(vehicle.brand);
            }}
            title="Namensgebung erklären"
            aria-label={`Namensgebung bei ${vehicle.brand} erklären`}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg bg-slate-950/85 hover:bg-sky-500/20 border border-transparent hover:border-sky-400/60 text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-sky-400 hover:text-sky-300 transition-[border-color,background-color,color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer shrink-0"
          >
            <span>{vehicle.brand}</span>
            <Info className="w-2.5 h-2.5 sm:w-3 sm:h-3 opacity-85" />
          </button>
          <span className="hidden sm:inline-block px-2.5 py-1 rounded-lg bg-slate-950/85 text-[11px] font-mono text-slate-200 truncate">
            {vehicle.years}
          </span>
        </div>

        <div
          className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 flex items-center gap-1 sm:gap-1.5 z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenLightbox(vehicle)}
            title="Bild in Lightbox vergrößern"
            aria-label={`${vehicle.fullName} vergrößern`}
            className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-950/85 hover:bg-slate-900 text-slate-200 hover:text-white transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.96] cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleCompare(vehicle.id)}
            title={isInCompare ? 'Aus Vergleich entfernen' : 'Zum Vergleich hinzufügen'}
            aria-label={isInCompare ? 'Aus Vergleich entfernen' : 'Zum Vergleich hinzufügen'}
            className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.96] cursor-pointer ${
              isInCompare
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-slate-950/85 hover:bg-slate-900 text-slate-200 hover:text-white'
            }`}
          >
            {isInCompare ? (
              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <ArrowLeftRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Karteninhalt – nahtlos in bg-slate-900 ohne jede helle Trennlinie */}
      <div className="relative z-10 -mt-px px-3 pb-3 pt-1.5 sm:px-5 sm:pb-5 sm:pt-2 flex-1 flex flex-col justify-between bg-slate-900">
        <div>
          <div className="flex items-center justify-between gap-1.5">
            <h3 className="text-xs sm:text-lg font-bold text-white group-hover:text-sky-300 transition-colors duration-150 truncate">
              {vehicle.fullName}
            </h3>
            <span className="hidden sm:inline text-[11px] font-medium text-slate-400 shrink-0">
              {vehicle.epoch}
            </span>
          </div>
          <div className="sm:hidden text-[10px] font-mono text-slate-400 mt-0.5 truncate">
            {vehicle.years}
          </div>
          <p className="hidden sm:line-clamp-2 text-xs text-slate-400 mt-1 leading-relaxed">
            {vehicle.subtitle}
          </p>
        </div>

        {/* 4 kompakte Kennzahlen – auf Mobile 2x2 für optimale Lesbarkeit im 2-Spalten-Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 mt-2.5 sm:mt-4 bg-slate-950/60 rounded-xl p-2 sm:p-2.5">
          <div className="text-center min-w-0">
            <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-500">PS</div>
            <div className="text-xs sm:text-sm font-bold font-mono text-white">{vehicle.specs.hp}</div>
          </div>
          <div className="text-center min-w-0">
            <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-500">0–100</div>
            <div className="text-xs sm:text-sm font-bold font-mono text-white">
              {vehicle.specs.zeroToHundred.toFixed(1).replace('.', ',')}s
            </div>
          </div>
          <div className="text-center min-w-0">
            <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-500">Vmax</div>
            <div className="text-xs sm:text-sm font-bold font-mono text-white">
              {vehicle.specs.topSpeedKmh}
            </div>
          </div>
          <div className="text-center min-w-0">
            <div className="text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-500">Gewicht</div>
            <div className="text-xs sm:text-sm font-bold font-mono text-white">
              {vehicle.specs.weightKg}
            </div>
          </div>
        </div>

        {/* Footer-Zeile mit schneller hellblauer Left-to-Right Underline Hover-Animation */}
        <div className="flex items-center justify-between mt-2.5 sm:mt-3.5 text-[11px] sm:text-xs text-slate-400 gap-1.5">
          <span className="flex items-center gap-1 min-w-0">
            <GitBranch className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{vehicle.family}</span>
          </span>
          <span
            className={`${UNDERLINE_HOVER_CLASS} text-sky-400 font-semibold shrink-0 pb-0.5`}
          >
            Details <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform duration-150 ease-out" />
          </span>
        </div>
      </div>
    </article>
  );
});

// ============================================================================
// ANSICHT 1: HAUPTMENÜ (MAIN MENU)
// ============================================================================

function MainMenuView({
  onNavigate,
  onOpenBrandGuide,
  availableBrands,
  vehicleCount,
  familyCount,
  compareCount,
}) {
  return (
    <div className="min-h-screen flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-12 max-w-6xl mx-auto">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-sky-400 mb-5">
          <Sparkles className="w-3.5 h-3.5" />
          Automobil-Enzyklopädie · Edition 2026
        </div>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white">
          Motor<span className="text-sky-400">Vault</span>
        </h1>
        <p className="mt-4 text-slate-400 text-base sm:text-lg leading-relaxed">
          Entdecke legendäre Sportwagen im Detail – mit gestochen scharfen Profilen,
          tiefen technischen Daten, verknüpften Modell-Stammbäumen und direktem Vergleich.
        </p>

        {/* Mini-Statistiken */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-mono text-slate-400">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800/80">
            <strong className="text-white">{vehicleCount}</strong> Ikonen im Archiv
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800/80">
            <strong className="text-white">{familyCount}</strong> Modell-Stammbäume
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800/80">
            <strong className="text-white">1936–2026</strong> Zeitspanne
          </span>
        </div>
      </div>

      {/* 2x2 Hauptmenü-Kacheln – schnelle GPU-Übergänge ohne schwere Schatten */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Kachel 1: Fahrzeug-Lexikon */}
        <button
          type="button"
          onClick={() => onNavigate('encyclopedia')}
          className="group relative text-left bg-slate-900 rounded-3xl p-7 sm:p-8 border border-slate-800 hover:border-sky-400/60 active:scale-[0.99] transition-[border-color,transform,opacity] duration-150 ease-out overflow-hidden cursor-pointer"
        >
          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform duration-150 ease-out">
                <Car className="w-7 h-7" />
              </div>
              <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-xs font-bold">
                {vehicleCount} Fahrzeuge
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white group-hover:text-sky-300 transition-colors duration-150">
              Fahrzeug-Lexikon
            </h2>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Durchsuche und filtere alle Modelle nach Marke, Epoche oder Antrieb. Inklusive
              HD-Lightbox, Detaildaten und klickbarem Generationen-Stammbaum.
            </p>
            <div className={`mt-6 pb-0.5 text-sm font-semibold text-sky-400 ${UNDERLINE_HOVER_CLASS}`}>
              Lexikon öffnen <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150 ease-out" />
            </div>
          </div>
        </button>

        {/* Kachel 2: Direkter Vergleich */}
        <button
          type="button"
          onClick={() => onNavigate('compare')}
          className="group relative text-left bg-slate-900 rounded-3xl p-7 sm:p-8 border border-slate-800 hover:border-sky-400/60 active:scale-[0.99] transition-[border-color,transform,opacity] duration-150 ease-out overflow-hidden cursor-pointer"
        >
          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform duration-150 ease-out">
                <ArrowLeftRight className="w-7 h-7" />
              </div>
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold">
                Side-by-Side {compareCount > 0 ? `(${compareCount})` : ''}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors duration-150">
              Direkter Vergleich
            </h2>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Stelle zwei Legenden direkt nebeneinander: Leistung, Drehmoment, 0–100 km/h,
              Vmax, Leistungsgewicht und Sammlerwert im klaren Kopf-an-Kopf-Duell.
            </p>
            <div className={`mt-6 pb-0.5 text-sm font-semibold text-cyan-400 ${UNDERLINE_HOVER_CLASS}`}>
              Vergleich starten <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150 ease-out" />
            </div>
          </div>
        </button>

        {/* Kachel 3: Marken-Namensgebung & Modell-Systematik */}
        <button
          type="button"
          onClick={() => onOpenBrandGuide(availableBrands[0] || 'BMW')}
          className="group relative md:col-span-2 text-left bg-slate-900 rounded-3xl p-7 sm:p-8 border border-slate-800 hover:border-sky-400/60 active:scale-[0.99] transition-[border-color,transform,opacity] duration-150 ease-out overflow-hidden cursor-pointer"
        >
          <div className="absolute -right-12 -top-12 w-52 h-52 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform duration-150 ease-out shrink-0">
                  <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-xs font-bold">
                  {availableBrands.length} Marken-Guides
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white group-hover:text-sky-300 transition-colors duration-150">
                Namens-Systematik
              </h2>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Verstehe auf einen Blick, was hinter Kürzeln wie E30, G80, 992 GT3 RS, GTO oder
                SF90 steckt – inklusive Aufbau-Bausteinen und Insider-Ausnahmen jeder Marke.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {availableBrands.map((brand) => (
                  <span
                    key={brand}
                    className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-xs font-semibold text-slate-300"
                  >
                    {brand}
                  </span>
                ))}
              </div>
            </div>
            <div className={`shrink-0 self-start md:self-center pb-0.5 text-sm font-semibold text-sky-400 ${UNDERLINE_HOVER_CLASS}`}>
              Guides durchblättern <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150 ease-out" />
            </div>
          </div>
        </button>

        {/* Kachel 4: Silhouetten-Quiz (Coming Soon) */}
        <div className="relative bg-slate-900/60 rounded-3xl p-7 sm:p-8 border border-slate-800/70 overflow-hidden select-none">
          <div className="flex items-center justify-between mb-6">
            <div className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-500">
              <Sparkles className="w-7 h-7" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-400 text-xs font-semibold border border-slate-700/80">
              <Lock className="w-3 h-3" />
              Coming Soon
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-300">Silhouetten-Quiz</h2>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Erkenne ikonische Sportwagen allein anhand ihrer Seitenlinie und Dachkontur –
            mit Zeitlimit und Highscore-Jagd.
          </p>
          <div className="mt-6 text-xs font-medium uppercase tracking-widest text-slate-600">
            In Entwicklung
          </div>
        </div>

        {/* Kachel 4: Higher or Lower (Coming Soon) */}
        <div className="relative bg-slate-900/60 rounded-3xl p-7 sm:p-8 border border-slate-800/70 overflow-hidden select-none">
          <div className="flex items-center justify-between mb-6">
            <div className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-500">
              <Gauge className="w-7 h-7" />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-400 text-xs font-semibold border border-slate-700/80">
              <Lock className="w-3 h-3" />
              Coming Soon
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-300">Higher or Lower</h2>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            Mehr PS, schneller auf 100 km/h oder höherer Sammlerwert? Teste dein
            Automobilwissen in endlosen Duellen.
          </p>
          <div className="mt-6 text-xs font-medium uppercase tracking-widest text-slate-600">
            In Entwicklung
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// ANSICHT 2: FAHRZEUG-LEXIKON (MIT 2-SPALTEN-MOBILE, 24ER-PAGINATION & TOP-BTN)
// ============================================================================

function EncyclopediaView({
  vehicles,
  imageMap,
  compareIds,
  onOpenDetail,
  onOpenLightbox,
  onOpenBrandGuide,
  onToggleCompare,
  onGoToCompare,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('Alle');
  const [selectedEpoch, setSelectedEpoch] = useState('Alle');
  const [selectedDrivetrain, setSelectedDrivetrain] = useState('Alle');
  const [sortBy, setSortBy] = useState('year-asc');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const loadMoreRef = useRef(null);

  const brands = useMemo(() => ['Alle', ...new Set(vehicles.map((v) => v.brand))], [vehicles]);
  const epochs = useMemo(
    () => ['Alle', ...Array.from(new Set(vehicles.map((v) => v.epoch))).sort()],
    [vehicles]
  );
  const drivetrains = useMemo(
    () => ['Alle', ...new Set(vehicles.map((v) => v.drivetrain))],
    [vehicles]
  );

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, selectedBrand, selectedEpoch, selectedDrivetrain, sortBy]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedBrand !== 'Alle' ||
    selectedEpoch !== 'Alle' ||
    selectedDrivetrain !== 'Alle' ||
    sortBy !== 'year-asc';

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedBrand('Alle');
    setSelectedEpoch('Alle');
    setSelectedDrivetrain('Alle');
    setSortBy('year-asc');
    setVisibleCount(PAGE_SIZE);
  }, []);

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = vehicles.filter((v) => {
      if (selectedBrand !== 'Alle' && v.brand !== selectedBrand) return false;
      if (selectedEpoch !== 'Alle' && v.epoch !== selectedEpoch) return false;
      if (selectedDrivetrain !== 'Alle' && v.drivetrain !== selectedDrivetrain) return false;
      if (q) {
        const haystack = [
          v.fullName,
          v.brand,
          v.model,
          v.generation,
          v.subtitle,
          v.epoch,
          v.family,
          v.specs.engine,
          v.specs.designer,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'year-asc':
          return a.startYear - b.startYear;
        case 'year-desc':
          return b.startYear - a.startYear;
        case 'hp-desc':
          return b.specs.hp - a.specs.hp;
        case 'accel-asc':
          return a.specs.zeroToHundred - b.specs.zeroToHundred;
        case 'vmax-desc':
          return b.specs.topSpeedKmh - a.specs.topSpeedKmh;
        case 'weight-asc':
          return a.specs.weightKg - b.specs.weightKg;
        case 'name-asc':
          return a.fullName.localeCompare(b.fullName, 'de');
        default:
          return 0;
      }
    });
  }, [vehicles, searchQuery, selectedBrand, selectedEpoch, selectedDrivetrain, sortBy]);

  const visibleVehicles = useMemo(
    () => filteredVehicles.slice(0, visibleCount),
    [filteredVehicles, visibleCount]
  );

  // Automatisches Nachladen nach unten (+24) über einfachen IntersectionObserver
  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || visibleCount >= filteredVehicles.length) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => prev + 24);
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [visibleCount, filteredVehicles.length]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20">
      {/* Titel & Vergleichs-Hinweis */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Fahrzeug-Lexikon</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Klicke auf eine Karte für technische Daten & Stammbaum, oder nutze das Zoom- &
            Vergleichs-Symbol.
          </p>
        </div>

        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={onGoToCompare}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 hover:border-sky-400/70 text-sky-300 text-sm font-semibold transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer self-start md:self-auto"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Direkter Vergleich ({compareIds.length}/2)
          </button>
        )}
      </div>

      {/* Such- & Filterleiste */}
      <div className="bg-slate-900 rounded-2xl p-3.5 sm:p-5 border border-slate-800/80 mb-6 sm:mb-8 space-y-3.5 sm:space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3">
          {/* Suche */}
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Suche nach Modell, Motor, Designer..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition-[border-color] duration-150 ease-out"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Suche leeren"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Marke */}
          <div className="lg:col-span-2 relative">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              aria-label="Nach Marke filtern"
              className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-400/60 cursor-pointer"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b === 'Alle' ? 'Marke: Alle' : b}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Epoche */}
          <div className="lg:col-span-2 relative">
            <select
              value={selectedEpoch}
              onChange={(e) => setSelectedEpoch(e.target.value)}
              aria-label="Nach Epoche filtern"
              className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-400/60 cursor-pointer"
            >
              {epochs.map((ep) => (
                <option key={ep} value={ep}>
                  {ep === 'Alle' ? 'Epoche: Alle' : ep}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Antrieb */}
          <div className="lg:col-span-2 relative">
            <select
              value={selectedDrivetrain}
              onChange={(e) => setSelectedDrivetrain(e.target.value)}
              aria-label="Nach Antrieb filtern"
              className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-400/60 cursor-pointer"
            >
              {drivetrains.map((d) => (
                <option key={d} value={d}>
                  {d === 'Alle' ? 'Antrieb: Alle' : d}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Sortierung */}
          <div className="lg:col-span-2 relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sortierung wählen"
              className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-400/60 cursor-pointer"
            >
              <option value="year-asc">Baujahr (älteste)</option>
              <option value="year-desc">Baujahr (neueste)</option>
              <option value="hp-desc">Leistung (höchste)</option>
              <option value="accel-asc">0–100 km/h (schnellste)</option>
              <option value="vmax-desc">Vmax (höchste)</option>
              <option value="weight-asc">Gewicht (leichteste)</option>
              <option value="name-asc">Name (A–Z)</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Ergebniszähler, Marken-Guide-Hinweis & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-slate-400 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span>
              <strong className="text-white">{visibleVehicles.length}</strong> von{' '}
              <strong className="text-slate-200">{filteredVehicles.length}</strong> Treffern
              angezeigt (Archiv: {vehicles.length})
            </span>

            {selectedBrand !== 'Alle' && (
              <button
                type="button"
                onClick={() => onOpenBrandGuide(selectedBrand)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 hover:border-sky-400/60 text-sky-300 text-xs font-semibold transition-[border-color,background-color,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer"
              >
                <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>So funktioniert die Namensgebung bei {selectedBrand}</span>
              </button>
            )}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className={`${UNDERLINE_HOVER_CLASS} text-sky-400 hover:text-sky-300 font-medium cursor-pointer pb-0.5`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Filter zurücksetzen
            </button>
          )}
        </div>
      </div>

      {/* Fahrzeug-Grid: 2 Spalten auf Smartphones, 2 auf Tablets, 3 auf Desktop */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-slate-900 rounded-2xl p-12 text-center border border-slate-800">
          <Car className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">Keine passenden Fahrzeuge gefunden</h3>
          <p className="text-sm text-slate-400 mt-1">
            Passe deine Suchbegriffe oder Filterkriterien an.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer"
          >
            Alle Fahrzeuge anzeigen
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {visibleVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                imageInfo={imageMap[vehicle.id]}
                isInCompare={compareIds.includes(vehicle.id)}
                onOpenDetail={onOpenDetail}
                onOpenLightbox={onOpenLightbox}
                onOpenBrandGuide={onOpenBrandGuide}
                onToggleCompare={onToggleCompare}
              />
            ))}
          </div>

          {/* Unsichtbarer Sentinel für automatisches Nachladen nach unten */}
          <div ref={loadMoreRef} className="h-10" />

          {/* „Nach oben“-Button unterhalb der Liste */}
          <div className="mt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={scrollToTop}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-400/60 text-slate-200 font-semibold text-sm transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer"
            >
              <ArrowUp className="w-4 h-4 text-sky-400" />
              Nach oben
            </button>
          </div>
        </>
      )}

      {/* Schwebender „Nach oben“-Button ohne backdrop-blur für ruckelfreies Scrollen */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Nach oben scrollen"
          className="fixed bottom-5 right-5 z-30 p-3.5 rounded-2xl bg-slate-900/95 hover:bg-slate-800 hover:border-sky-400/60 text-sky-400 border border-slate-700/80 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.96] cursor-pointer"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

// ============================================================================
// ANSICHT 3: SIDE-BY-SIDE FAHRZEUGVERGLEICH
// ============================================================================

function CompareView({
  vehicles,
  imageMap,
  leftId,
  rightId,
  onChangeLeft,
  onChangeRight,
  onSwap,
  onOpenDetail,
  onOpenLightbox,
}) {
  const leftCar = vehicles.find((v) => v.id === leftId) || vehicles[0];
  const rightCar = vehicles.find((v) => v.id === rightId) || vehicles[1];

  const leftPtw = leftCar.specs.weightKg / leftCar.specs.hp;
  const rightPtw = rightCar.specs.weightKg / rightCar.specs.hp;

  const numericRows = [
    {
      label: 'Leistung (PS)',
      leftVal: leftCar.specs.hp,
      rightVal: rightCar.specs.hp,
      format: (v) => `${v} PS`,
      higherIsBetter: true,
    },
    {
      label: 'Leistung (kW)',
      leftVal: leftCar.specs.kw,
      rightVal: rightCar.specs.kw,
      format: (v) => `${v} kW`,
      higherIsBetter: true,
    },
    {
      label: 'Drehmoment',
      leftVal: leftCar.specs.torqueNm,
      rightVal: rightCar.specs.torqueNm,
      format: (v) => `${v} Nm`,
      higherIsBetter: true,
    },
    {
      label: 'Maximaldrehzahl',
      leftVal: leftCar.specs.redlineRpm,
      rightVal: rightCar.specs.redlineRpm,
      format: (v) => `${v.toLocaleString('de-DE')} U/min`,
      higherIsBetter: true,
    },
    {
      label: '0–100 km/h',
      leftVal: leftCar.specs.zeroToHundred,
      rightVal: rightCar.specs.zeroToHundred,
      format: (v) => `${v.toFixed(1).replace('.', ',')} s`,
      higherIsBetter: false,
    },
    {
      label: 'Höchstgeschwindigkeit',
      leftVal: leftCar.specs.topSpeedKmh,
      rightVal: rightCar.specs.topSpeedKmh,
      format: (v) => `${v} km/h`,
      higherIsBetter: true,
    },
    {
      label: 'Leergewicht',
      leftVal: leftCar.specs.weightKg,
      rightVal: rightCar.specs.weightKg,
      format: (v) => `${v.toLocaleString('de-DE')} kg`,
      higherIsBetter: false,
    },
    {
      label: 'Leistungsgewicht',
      leftVal: Number(leftPtw.toFixed(2)),
      rightVal: Number(rightPtw.toFixed(2)),
      format: (v) => `${v.toFixed(2).replace('.', ',')} kg/PS`,
      higherIsBetter: false,
    },
  ];

  const textRows = [
    { label: 'Bauzeit', left: leftCar.years, right: rightCar.years },
    { label: 'Motor', left: leftCar.specs.engine, right: rightCar.specs.engine },
    { label: 'Motorcode', left: leftCar.specs.engineCode, right: rightCar.specs.engineCode },
    { label: 'Aufladung', left: leftCar.specs.aspiration, right: rightCar.specs.aspiration },
    { label: 'Getriebe', left: leftCar.specs.transmission, right: rightCar.specs.transmission },
    { label: 'Antrieb', left: leftCar.drivetrain, right: rightCar.drivetrain },
    {
      label: 'Gewichtsverteilung',
      left: leftCar.specs.weightDistribution,
      right: rightCar.specs.weightDistribution,
    },
    { label: 'cW-Wert', left: leftCar.specs.dragCoefficient, right: rightCar.specs.dragCoefficient },
    { label: 'Ø Verbrauch', left: leftCar.specs.fuelConsumption, right: rightCar.specs.fuelConsumption },
    {
      label: 'Nordschleife',
      left: leftCar.specs.nuerburgringTime,
      right: rightCar.specs.nuerburgringTime,
    },
    {
      label: 'Produktionsort',
      left: leftCar.specs.productionLocation,
      right: rightCar.specs.productionLocation,
    },
    { label: 'Stückzahl', left: leftCar.specs.productionCount, right: rightCar.specs.productionCount },
    { label: 'Neupreis', left: leftCar.specs.originalPrice, right: rightCar.specs.originalPrice },
    { label: 'Sammlerwert', left: leftCar.specs.collectorValue, right: rightCar.specs.collectorValue },
    { label: 'Designer', left: leftCar.specs.designer, right: rightCar.specs.designer },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Direkter Vergleich</h1>
          <p className="text-sm text-slate-400 mt-1">
            Wähle zwei Fahrzeuge für die Gegenüberstellung. Bestwerte werden automatisch markiert.
          </p>
        </div>
        <button
          type="button"
          onClick={onSwap}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-400/60 text-slate-200 text-sm font-medium transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer self-start sm:self-auto"
        >
          <ArrowLeftRight className="w-4 h-4 text-sky-400" />
          Seiten tauschen
        </button>
      </div>

      {/* Fahrzeug-Auswahlkarten (Side-by-Side) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {[
          { side: 'Links', car: leftCar, onChange: onChangeLeft, accent: 'cyan' },
          { side: 'Rechts', car: rightCar, onChange: onChangeRight, accent: 'sky' },
        ].map(({ side, car, onChange, accent }) => (
          <div
            key={side}
            className="group bg-slate-900 rounded-2xl overflow-hidden border border-slate-800/80 hover:border-sky-400/60 transition-[border-color,transform,opacity] duration-150 ease-out"
          >
            {/* Dropdown oben */}
            <div className="p-4 bg-slate-900 flex items-center gap-3">
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider shrink-0 ${
                  accent === 'cyan'
                    ? 'bg-cyan-500/15 text-cyan-400'
                    : 'bg-sky-500/15 text-sky-400'
                }`}
              >
                {side}
              </span>
              <div className="relative flex-1 min-w-0">
                <select
                  value={car.id}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-full appearance-none px-3.5 py-2 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm font-semibold text-white focus:outline-none focus:border-sky-400/60 cursor-pointer truncate"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.fullName} ({v.years})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Randloses 16:10-Bild mit nahtlosem dunklem Gradienten */}
            <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
              <CarImage vehicle={car} imageInfo={imageMap[car.id]} quality="card" />
              <div className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-24 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
              <button
                type="button"
                onClick={() => onOpenLightbox(car)}
                title="In Lightbox vergrößern"
                aria-label={`${car.fullName} vergrößern`}
                className="absolute top-3 right-3 p-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 text-slate-200 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.96] cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Kurzinfo – -mt-px & z-10 gegen Subpixel-Linien */}
            <div className="relative z-10 -mt-px px-5 pb-5 pt-2 flex items-center justify-between gap-3 bg-slate-900">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-white truncate">{car.fullName}</h2>
                <p className="text-xs text-slate-400 truncate">
                  {car.years} · {car.drivetrainShort}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDetail(car)}
                className={`${UNDERLINE_HOVER_CLASS} text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer shrink-0 py-1`}
              >
                Datenblatt <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Numerischer Leistungsvergleich mit Balken */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800/80 overflow-hidden mb-6">
        <div className="px-5 py-4 bg-slate-950/50 border-b border-slate-800/70">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
            <Gauge className="w-4 h-4 text-sky-400" />
            Messwerte & Performance
          </h3>
        </div>
        <div className="divide-y divide-slate-800/60">
          {numericRows.map((row) => {
            const tie = row.leftVal === row.rightVal;
            const leftWins =
              !tie && (row.higherIsBetter ? row.leftVal > row.rightVal : row.leftVal < row.rightVal);
            const rightWins = !tie && !leftWins;

            const maxVal = Math.max(row.leftVal, row.rightVal);
            const leftPct = row.higherIsBetter
              ? (row.leftVal / maxVal) * 100
              : (Math.min(row.leftVal, row.rightVal) / row.leftVal) * 100;
            const rightPct = row.higherIsBetter
              ? (row.rightVal / maxVal) * 100
              : (Math.min(row.leftVal, row.rightVal) / row.rightVal) * 100;

            return (
              <div key={row.label} className="p-4 sm:px-6">
                <div className="grid grid-cols-3 items-center gap-2 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`text-xs sm:text-base font-bold font-mono truncate ${
                        leftWins ? 'text-emerald-400' : 'text-white'
                      }`}
                    >
                      {row.format(row.leftVal)}
                    </span>
                    {leftWins && <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />}
                  </div>

                  <div className="text-center text-[11px] sm:text-xs font-medium text-slate-400 break-words">
                    {row.label}
                  </div>

                  <div className="flex items-center justify-end gap-1.5 min-w-0">
                    {rightWins && <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />}
                    <span
                      className={`text-xs sm:text-base font-bold font-mono truncate ${
                        rightWins ? 'text-emerald-400' : 'text-white'
                      }`}
                    >
                      {row.format(row.rightVal)}
                    </span>
                  </div>
                </div>

                {/* Visuelle Vergleichsbalken */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-2 rounded-full bg-slate-950 overflow-hidden flex justify-end">
                    <div
                      className={`h-full rounded-full transition-[width] duration-200 ease-out ${
                        leftWins ? 'bg-emerald-400' : 'bg-cyan-500/70'
                      }`}
                      style={{ width: `${Math.max(12, leftPct)}%` }}
                    />
                  </div>
                  <div className="h-2 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-[width] duration-200 ease-out ${
                        rightWins ? 'bg-emerald-400' : 'bg-sky-500/70'
                      }`}
                      style={{ width: `${Math.max(12, rightPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Technische Details & Marktdaten – auf Mobile sauber gestapelt ohne Abschneiden */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800/80 overflow-hidden">
        <div className="px-5 py-4 bg-slate-950/50 border-b border-slate-800/70">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
            <Cog className="w-4 h-4 text-sky-400" />
            Technik, Produktion & Wert
          </h3>
        </div>
        <div className="divide-y divide-slate-800/60">
          {textRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 p-4 sm:px-6 items-start sm:items-center"
            >
              <div className="sm:hidden text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                {row.label}
              </div>
              <div className="sm:col-span-5 text-sm text-slate-200 font-medium break-words">
                <span className="sm:hidden text-xs font-bold text-cyan-400 mr-1.5">Links:</span>
                {row.left}
              </div>
              <div className="hidden sm:block sm:col-span-2 sm:text-center text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                {row.label}
              </div>
              <div className="sm:col-span-5 sm:text-right text-sm text-slate-200 font-medium break-words">
                <span className="sm:hidden text-xs font-bold text-sky-400 mr-1.5">Rechts:</span>
                {row.right}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// HAUPT-APP: MOTORVAULT
// ============================================================================

export default function App() {
  const [view, setView] = useState('menu'); // 'menu' | 'encyclopedia' | 'compare'
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [lightboxVehicle, setLightboxVehicle] = useState(null);
  const [brandGuideBrand, setBrandGuideBrand] = useState(null);

  // Zustand für den Side-by-Side Vergleich (Standard: E30 M3 vs. 911 Carrera RS 2.7)
  const [compareIds, setCompareIds] = useState(['bmw-m3-e30', 'porsche-911-rs-27']);

  // Kuratierter Bild-Resolver: 900px-Thumbnails für Karten, HD-Original für Detail/Lightbox
  const imageMap = useVehicleImages(VEHICLES);

  const familyCount = useMemo(
    () => new Set(VEHICLES.map((v) => v.family)).size,
    []
  );

  // Dynamische Markenliste & Fahrzeuganzahl je Marke (automatisch bereit für neue Marken)
  const availableBrands = useMemo(
    () =>
      Array.from(
        new Set([...Object.keys(BRAND_NAMING_GUIDES), ...VEHICLES.map((v) => v.brand)])
      ),
    []
  );

  const brandVehicleCounts = useMemo(() => {
    const counts = {};
    VEHICLES.forEach((v) => {
      counts[v.brand] = (counts[v.brand] || 0) + 1;
    });
    return counts;
  }, []);

  // Stabile Callbacks für optimale React.memo-Performance im Grid
  const handleToggleCompare = useCallback((id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length < 2) {
        return [...prev, id];
      }
      return [prev[1], id];
    });
  }, []);

  const handleGoToCompare = useCallback(() => setView('compare'), []);
  const handleCloseDetail = useCallback(() => setSelectedVehicle(null), []);
  const handleCloseLightbox = useCallback(() => setLightboxVehicle(null), []);
  const handleOpenBrandGuide = useCallback((brand) => setBrandGuideBrand(brand), []);
  const handleCloseBrandGuide = useCallback(() => setBrandGuideBrand(null), []);

  const leftCompareId = compareIds[0] || VEHICLES[0].id;
  const rightCompareId =
    compareIds[1] ||
    (VEHICLES.find((v) => v.id !== leftCompareId) || VEHICLES[1]).id;

  const handleSetLeftCompare = useCallback((id) => {
    setCompareIds((prev) => [id, prev[1] || VEHICLES[1].id]);
  }, []);

  const handleSetRightCompare = useCallback((id) => {
    setCompareIds((prev) => [prev[0] || VEHICLES[0].id, id]);
  }, []);

  const handleSwapCompare = useCallback(() => {
    setCompareIds((prev) => {
      const left = prev[0] || VEHICLES[0].id;
      const right =
        prev[1] || (VEHICLES.find((v) => v.id !== left) || VEHICLES[1]).id;
      return [right, left];
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500/30 selection:text-sky-200 overflow-x-hidden">
      {/* Globales Dark-Slate Custom-Scrollbar-Styling (Hauptseite, Detail-Modal & Vergleich) */}
      <style>{`
        /* Firefox & moderne Browser */
        * {
          scrollbar-width: thin;
          scrollbar-color: #334155 #020617;
        }

        /* Chrome, Edge, Safari */
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }

        ::-webkit-scrollbar-track {
          background: transparent;
        }

        ::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 9999px;
          border: 1px solid transparent;
          background-clip: content-box;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #38bdf8;
        }

        ::-webkit-scrollbar-button {
          display: none;
          width: 0;
          height: 0;
        }

        ::-webkit-scrollbar-corner {
          background: transparent;
        }
      `}</style>

      {/* Subtiler Hintergrund-Glow in Cyan/Sky */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-sky-500/5 rounded-full blur-3xl" />
      </div>

      {/* Top Navigation (in Unteransichten) – leichtgewichtig ohne teuren Blur */}
      {view !== 'menu' && (
        <header className="sticky top-0 z-30 bg-slate-950/95 border-b border-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-400/60 text-slate-200 text-sm font-medium transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-sky-400" />
                <span className={UNDERLINE_HOVER_CLASS}>Hauptmenü</span>
              </button>

              <button
                type="button"
                onClick={() => setView('menu')}
                className="hidden sm:flex items-center gap-2 text-lg font-black tracking-tight text-white ml-2 cursor-pointer"
              >
                Motor<span className="text-sky-400">Vault</span>
              </button>
            </div>

            {/* Schneller Ansichts-Wechsler mit Left-to-Right Underline Hover */}
            <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setView('encyclopedia')}
                className={`group px-3 sm:px-3.5 py-2 rounded-xl text-sm font-semibold transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer ${
                  view === 'encyclopedia'
                    ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <span className={UNDERLINE_HOVER_CLASS}>Lexikon</span>
              </button>
              <button
                type="button"
                onClick={() => setView('compare')}
                className={`group inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-sm font-semibold transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer ${
                  view === 'compare'
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span className={UNDERLINE_HOVER_CLASS}>Vergleich</span>
              </button>
            </nav>
          </div>
        </header>
      )}

      {/* Aktive Ansicht */}
      <main className="relative z-10">
        {view === 'menu' && (
          <MainMenuView
            onNavigate={setView}
            onOpenBrandGuide={handleOpenBrandGuide}
            availableBrands={availableBrands}
            vehicleCount={VEHICLES.length}
            familyCount={familyCount}
            compareCount={compareIds.length}
          />
        )}

        {view === 'encyclopedia' && (
          <EncyclopediaView
            vehicles={VEHICLES}
            imageMap={imageMap}
            compareIds={compareIds}
            onOpenDetail={setSelectedVehicle}
            onOpenLightbox={setLightboxVehicle}
            onOpenBrandGuide={handleOpenBrandGuide}
            onToggleCompare={handleToggleCompare}
            onGoToCompare={handleGoToCompare}
          />
        )}

        {view === 'compare' && (
          <CompareView
            vehicles={VEHICLES}
            imageMap={imageMap}
            leftId={leftCompareId}
            rightId={rightCompareId}
            onChangeLeft={handleSetLeftCompare}
            onChangeRight={handleSetRightCompare}
            onSwap={handleSwapCompare}
            onOpenDetail={setSelectedVehicle}
            onOpenLightbox={setLightboxVehicle}
          />
        )}
      </main>

      {/* Detail-Modal */}
      {selectedVehicle && (
        <VehicleDetailModal
          vehicle={selectedVehicle}
          allVehicles={VEHICLES}
          imageMap={imageMap}
          compareIds={compareIds}
          isTopModal={!brandGuideBrand && !lightboxVehicle}
          onClose={handleCloseDetail}
          onSelectVehicle={setSelectedVehicle}
          onOpenLightbox={setLightboxVehicle}
          onOpenBrandGuide={handleOpenBrandGuide}
          onToggleCompare={handleToggleCompare}
        />
      )}

      {/* Marken-Namensgebung & Modell-Systematik Modal (über dem Detail-Modal) */}
      {brandGuideBrand && (
        <BrandNamingModal
          activeBrand={brandGuideBrand}
          availableBrands={availableBrands}
          brandVehicleCounts={brandVehicleCounts}
          onSelectBrand={setBrandGuideBrand}
          onClose={handleCloseBrandGuide}
        />
      )}

      {/* Lightbox-Bildzoom */}
      {lightboxVehicle && (
        <LightboxModal
          vehicle={lightboxVehicle}
          imageInfo={imageMap[lightboxVehicle.id]}
          onClose={handleCloseLightbox}
        />
      )}
    </div>
  );
}
