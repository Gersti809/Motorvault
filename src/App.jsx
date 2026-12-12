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
// DATENBANK: IKONISCHE FAHRZEUGE MIT WIKIPEDIA SUMMARY API & STAMMBAUM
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
    wikiSummaryTitle: null, // Baureihen-spezifisches HD-Originalfoto direkt über Wikimedia Commons
    wikiFile: 'File:BMW M3 E30 (5698107755).jpg',
    wikiFallbackFile: 'File:BMW M3 Coupé Cecotto Edition (E30, 1989) (52858552981).jpg',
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
    wikiSummaryTitle: null,
    wikiFile: 'File:BMW M3 Coupe E36.jpg',
    wikiFallbackFile: 'File:BMW M3 E36 coupe.jpg',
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
    wikiSummaryTitle: null,
    wikiFile: 'File:BMW M3 E46 Coupe.JPG',
    wikiFallbackFile: 'File:BMW M3 E46 Cabrio side.JPG',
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
    wikiSummaryTitle: null,
    wikiFile: 'File:1973 Porsche 911 Carrera RS 2.7 Chassis 9113601383.jpg',
    wikiFallbackFile: 'File:Porsche 911 Carrera RS 2.7 (1973) (53626901801).jpg',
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
    wikiSummaryTitle: null,
    wikiFile: 'File:Porsche 996 GT3 1999 side.jpg',
    wikiFallbackFile: 'File:Porsche 911 GT3 serie 996.JPG',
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
    wikiSummaryTitle: null,
    wikiFile: 'File:Porsche 911 GT3 RS 992.jpg',
    wikiFallbackFile: 'File:Porsche 911 GT3 RS (992, 2023) (52874246178).jpg',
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
    wikiSummaryTitle: 'Ferrari_288_GTO',
    wikiFile: 'File:Ferrari 288 GTO (1985) (55678517833).jpg',
    wikiFallbackFile: 'File:Ferrari 288 GTO.jpg',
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
    wikiSummaryTitle: 'Ferrari_F40',
    wikiFile: 'File:Red Ferrari F40 Side View.jpg',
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
    // Offizielle Wikipedia REST Summary API liefert das echte Komplettfahrzeug (nicht den F130-Motor!)
    wikiSummaryTitle: 'Ferrari_F50',
    wikiFile: 'File:Ferrari F50 (1996) (55677947745).jpg',
    wikiFallbackFile: 'File:1995 Ferrari F50.jpg',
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
    wikiSummaryTitle: 'Ferrari_Enzo',
    wikiFile: 'File:Enzo side.JPG',
    wikiFallbackFile: 'File:Red Ferrari Enzo Ferrari.jpg',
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
    wikiSummaryTitle: 'LaFerrari',
    wikiFile: 'File:LaFerrari in Beverly Hills (14563979888).jpg',
    wikiFallbackFile: 'File:Ferrari LaFerrari Retro Classics 2020 IMG 0318.jpg',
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
    wikiSummaryTitle: 'Ferrari_SF90_Stradale',
    wikiFile: 'File:Ferrari SF90 Stradale (2021) (52571198763).jpg',
    wikiFallbackFile: 'File:Ferrari SF90 Stradale - 53080399147.jpg',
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
    wikiSummaryTitle: 'BMW_New_Class',
    wikiFile: 'File:BMW 1500 (1963) (52858551100).jpg',
    wikiFallbackFile: 'File:BMW 1500 side.jpg',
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
    wikiSummaryTitle: 'BMW_02_Series',
    wikiFile: 'File:BMW 2002 turbo (1974).jpg',
    wikiFallbackFile: 'File:1974 BMW 2002 Turbo.jpg',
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
    wikiSummaryTitle: 'BMW_3_Series_(E21)',
    wikiFile: 'File:BMW E21 323i.jpg',
    wikiFallbackFile: 'File:BMW 323i E21.jpg',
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
    wikiSummaryTitle: null,
    wikiFile: 'File:Black BMW M3 CSL E46 fr.jpg',
    wikiFallbackFile: 'File:Black BMW M3 CSL E46 rr.jpg',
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
    wikiSummaryTitle: 'BMW_3_Series_(E90)',
    wikiFile: 'File:BMW M3 E92 side.jpg',
    wikiFallbackFile: 'File:BMW M3 Coupe (E92).jpg',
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
    wikiSummaryTitle: 'BMW_3_Series_(F30)',
    wikiFile: 'File:BMW M3 F80 side.jpg',
    wikiFallbackFile: 'File:2015 BMW M3 (F80) sedan.jpg',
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
    wikiSummaryTitle: 'BMW_M3',
    wikiFile: 'File:BMW G80 M3 Competition.jpg',
    wikiFallbackFile: 'File:BMW M3 Competition (G80) side.jpg',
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
    wikiSummaryTitle: 'BMW_1_Series_(E87)',
    wikiFile: 'File:BMW 130i E87.jpg',
    wikiFallbackFile: 'File:BMW 1 Series E87 side.jpg',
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
    wikiSummaryTitle: 'BMW_1_Series_M_Coupe',
    wikiFile: 'File:BMW 1M Coupe Valencia Orange.jpg',
    wikiFallbackFile: 'File:BMW 1 Series M Coupe side.jpg',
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
    wikiSummaryTitle: 'BMW_1_Series_(F20)',
    wikiFile: 'File:BMW M135i F20.jpg',
    wikiFallbackFile: 'File:BMW 1 Series F20 side.jpg',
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
    wikiSummaryTitle: 'BMW_1_Series_(F40)',
    wikiFile: 'File:BMW M135i xDrive F40.jpg',
    wikiFallbackFile: 'File:BMW 1 Series F40 side.jpg',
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
    wikiSummaryTitle: 'BMW_2_Series_(F22)',
    wikiFile: 'File:BMW M2 Competition F87.jpg',
    wikiFallbackFile: 'File:BMW M2 F87 side.jpg',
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
    wikiSummaryTitle: 'BMW_M2',
    wikiFile: 'File:BMW M2 G87 side.jpg',
    wikiFallbackFile: 'File:2023 BMW M2 (G87).jpg',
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
    wikiSummaryTitle: 'BMW_4_Series_(F32)',
    wikiFile: 'File:BMW M4 GTS F82.jpg',
    wikiFallbackFile: 'File:2016 BMW M4 GTS.jpg',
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
    wikiSummaryTitle: 'BMW_M4',
    wikiFile: 'File:BMW M4 CSL G82.jpg',
    wikiFallbackFile: 'File:2022 BMW M4 CSL.jpg',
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
    wikiSummaryTitle: 'BMW_Z1',
    wikiFile: 'File:BMW Z1 side.jpg',
    wikiFallbackFile: 'File:BMW Z1 (1990).jpg',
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
    wikiSummaryTitle: 'BMW_M_Coupé_and_Roadster',
    wikiFile: 'File:BMW Z3 M Coupe side.jpg',
    wikiFallbackFile: 'File:BMW M Coupe (E36-8).jpg',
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
    wikiSummaryTitle: 'BMW_Z8',
    wikiFile: 'File:BMW Z8 side.jpg',
    wikiFallbackFile: 'File:BMW Z8 (E52).jpg',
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
    wikiSummaryTitle: 'BMW_Z4_(E85)',
    wikiFile: 'File:BMW Z4 M Coupe E86.jpg',
    wikiFallbackFile: 'File:BMW Z4 M Coupe side.jpg',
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
    wikiSummaryTitle: 'BMW_Z4_(E89)',
    wikiFile: 'File:BMW Z4 sDrive35is E89.jpg',
    wikiFallbackFile: 'File:BMW Z4 (E89) side.jpg',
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
    wikiSummaryTitle: 'BMW_Z4_(G29)',
    wikiFile: 'File:BMW Z4 M40i G29 side.jpg',
    wikiFallbackFile: 'File:BMW G29 Z4 M40i.jpg',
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
    wikiSummaryTitle: 'BMW_i3',
    wikiFile: 'File:BMW i3s side.jpg',
    wikiFallbackFile: 'File:BMW i3s (I01).jpg',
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
    wikiSummaryTitle: 'BMW_i4',
    wikiFile: 'File:BMW i4 M50 side.jpg',
    wikiFallbackFile: 'File:2022 BMW i4 M50.jpg',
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
    wikiSummaryTitle: 'BMW_328',
    wikiFile: 'File:BMW 328 Roadster side.jpg',
    wikiFallbackFile: 'File:1938 BMW 328 Roadster.jpg',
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
];

// Hilfsfunktion: Direkte Wikimedia Special:FilePath URL in Zielbreite (900px für Karten, 2000px für HD)
const buildSpecialFilePathUrl = (fileTitle, width = CARD_THUMB_WIDTH) => {
  const cleanName = fileTitle.replace(/^File:/i, '').replace(/ /g, '_');
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(cleanName)}?width=${width}`;
};

// Hilfsfunktion: Skaliert eine Wikimedia-Thumbnail-URL sauber auf die gewünschte Kartenbreite (900px)
const scaleWikimediaThumbUrl = (thumbUrl, targetWidth = CARD_THUMB_WIDTH) => {
  if (!thumbUrl) return null;
  if (thumbUrl.includes('/thumb/')) {
    return thumbUrl.replace(/\/\d+px-([^/]+)$/, `/${targetWidth}px-$1`);
  }
  return thumbUrl;
};

// ============================================================================
// CUSTOM HOOK: INTELLIGENTE BILDGRÖSSEN (900px KARTEN-THUMB VS. HD-ORIGINAL)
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
      const summaryResults = {};
      const commonsTitleToUrl = {};

      // 1) Wikipedia REST Summary API: 900px-Thumbnail für schnelle Karten, originalimage.source für Detail/Lightbox
      const summaryPromise = Promise.all(
        vehicles
          .filter((v) => Boolean(v.wikiSummaryTitle))
          .map(async (v) => {
            try {
              const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
                v.wikiSummaryTitle
              )}`;
              const res = await fetch(summaryUrl, {
                headers: { Accept: 'application/json' },
              });
              if (!res.ok) return;
              const data = await res.json();
              const originalSrc = data?.originalimage?.source;
              const rawThumbSrc = data?.thumbnail?.source;
              const crispCardThumb = scaleWikimediaThumbUrl(rawThumbSrc, CARD_THUMB_WIDTH);
              if (originalSrc || crispCardThumb) {
                summaryResults[v.id] = {
                  card: crispCardThumb || originalSrc,
                  original: originalSrc || crispCardThumb,
                };
              }
            } catch (err) {
              console.warn(`Wikipedia Summary API Hinweis (${v.id}):`, err);
            }
          })
      );

      // 2) Wikimedia Commons API: iiurlwidth=900 für schnelle Karten + info.url für volle HD-Auflösung
      const allTitles = Array.from(
        new Set(vehicles.flatMap((v) => [v.wikiFile, v.wikiFallbackFile]).filter(Boolean))
      );
      const chunks = [];
      for (let i = 0; i < allTitles.length; i += WIKIMEDIA_BATCH_SIZE) {
        chunks.push(allTitles.slice(i, i + WIKIMEDIA_BATCH_SIZE));
      }

      const commonsPromise = Promise.all(
        chunks.map(async (chunk) => {
          try {
            const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
              chunk.join('|')
            )}&prop=imageinfo&iiprop=url|size&iiurlwidth=${CARD_THUMB_WIDTH}&format=json&origin=*`;

            const response = await fetch(apiUrl);
            if (!response.ok) return;

            const data = await response.json();
            const pages = data?.query?.pages;
            if (!pages) return;

            Object.values(pages).forEach((page) => {
              if (page.imageinfo && page.imageinfo[0]) {
                const info = page.imageinfo[0];
                commonsTitleToUrl[page.title] = {
                  card: info.thumburl || info.url,
                  original: info.url || info.thumburl,
                };
              }
            });
          } catch (chunkErr) {
            console.warn('Wikimedia Commons Chunk-Fetch Hinweis:', chunkErr);
          }
        })
      );

      await Promise.all([summaryPromise, commonsPromise]);

      if (!isMounted) return;

      setImageMap((prev) => {
        const next = { ...prev };
        vehicles.forEach((v) => {
          const summaryImg = summaryResults[v.id];
          const primaryCommons = commonsTitleToUrl[v.wikiFile];
          const fallbackCommons = commonsTitleToUrl[v.wikiFallbackFile];

          if (summaryImg?.original) {
            next[v.id] = {
              cardUrl: summaryImg.card || summaryImg.original,
              hdUrl: summaryImg.original,
              fallbackCardUrl:
                primaryCommons?.card ||
                fallbackCommons?.card ||
                summaryImg.original ||
                prev[v.id].fallbackCardUrl,
              fallbackHdUrl:
                primaryCommons?.original ||
                fallbackCommons?.original ||
                summaryImg.card ||
                prev[v.id].fallbackHdUrl,
              loadedFromApi: true,
            };
          } else if (primaryCommons?.card || primaryCommons?.original) {
            next[v.id] = {
              cardUrl: primaryCommons.card || primaryCommons.original,
              hdUrl: primaryCommons.original || primaryCommons.card,
              fallbackCardUrl:
                fallbackCommons?.card ||
                primaryCommons.original ||
                prev[v.id].fallbackCardUrl,
              fallbackHdUrl:
                fallbackCommons?.original ||
                primaryCommons.card ||
                prev[v.id].fallbackHdUrl,
              loadedFromApi: true,
            };
          } else if (fallbackCommons?.card || fallbackCommons?.original) {
            next[v.id] = {
              cardUrl: fallbackCommons.card || fallbackCommons.original,
              hdUrl: fallbackCommons.original || fallbackCommons.card,
              fallbackCardUrl: prev[v.id].fallbackCardUrl,
              fallbackHdUrl: prev[v.id].fallbackHdUrl,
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
// KOMPONENTE: CARIMAGE (900px FÜR KARTEN, HD-ORIGINAL FÜR DETAIL/LIGHTBOX)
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
          <Car className="w-8 h-8 text-slate-700" />
        </div>
      )}
      <img
        src={src}
        alt={alt || vehicle.fullName}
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
        className="relative w-full max-w-6xl flex-1 min-h-0 overflow-hidden rounded-2xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-center touch-none select-none"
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
          alt={vehicle.fullName}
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
        Pinch-to-Zoom oder Doppeltipp zum Vergrößern · Ziehen zum Verschieben · Wikipedia / Wikimedia Commons
      </p>
    </div>
  );
}

// ============================================================================
// KOMPONENTE: DETAIL-MODAL MIT TECHNISCHEN DATEN & MOBILE-STAMMBAUM
// ============================================================================

function VehicleDetailModal({
  vehicle,
  allVehicles,
  imageMap,
  compareIds,
  onClose,
  onSelectVehicle,
  onOpenLightbox,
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
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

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
          {/* Hero-Bild in voller HD-Originalauflösung, ohne backdrop-blur-Bremsen */}
          <div className="relative h-60 sm:h-80 md:h-96 w-full bg-slate-900 overflow-hidden">
            <CarImage
              vehicle={vehicle}
              imageInfo={imageMap[vehicle.id]}
              quality="hd"
            />
            <div className="absolute inset-x-0 top-0 -bottom-0.5 bg-gradient-to-t from-slate-900 via-slate-900/40 to-slate-950/35 pointer-events-none" />

            {/* Top Action Buttons – performant ohne backdrop-blur */}
            <div className="absolute top-3.5 left-3.5 right-3.5 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="px-2.5 sm:px-3 py-1 rounded-full bg-slate-950/85 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-sky-400 border border-slate-800/80 shrink-0">
                  {vehicle.brand}
                </span>
                <span className="px-2.5 sm:px-3 py-1 rounded-full bg-slate-950/85 text-[11px] sm:text-xs font-mono text-slate-200 border border-slate-800/80 truncate">
                  {vehicle.years}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(vehicle)}
                  className="flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 hover:border-sky-400/60 text-slate-100 text-xs font-medium border border-slate-800/80 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span className="hidden sm:inline">HD-Zoom</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Details schließen"
                  className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 hover:border-sky-400/60 text-slate-100 border border-slate-800/80 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Titel am unteren Bildrand */}
            <div className="absolute bottom-3 left-4 right-4 sm:bottom-4 sm:left-8 sm:right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-sky-400/90 mb-0.5 truncate">
                  {vehicle.family} · Generation {vehicle.generation}
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight break-words">
                  {vehicle.fullName}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 line-clamp-2">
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
          </div>

          {/* Inhalt – mit -mt-px und z-10 gegen jede mögliche Subpixel-Trennlinie */}
          <div className="relative z-10 -mt-px p-4 sm:p-8 space-y-7 sm:space-y-8 bg-slate-900">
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
                    <div className="w-16 h-11 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                      <CarImage vehicle={predecessor} imageInfo={imageMap[predecessor.id]} quality="card" />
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
                    <div className="w-16 h-11 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                      <CarImage vehicle={successor} imageInfo={imageMap[successor.id]} quality="card" />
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
                        <div className="relative w-14 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                          <CarImage vehicle={member} imageInfo={imageMap[member.id]} quality="card" />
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
// KOMPONENTE: FAHRZEUGKARTE (SNAPPY BORDER-HOVER, OHNE BLUR-BREMSEN)
// ============================================================================

const VehicleCard = React.memo(function VehicleCard({
  vehicle,
  imageInfo,
  isInCompare,
  onOpenDetail,
  onOpenLightbox,
  onToggleCompare,
}) {
  return (
    <article
      onClick={() => onOpenDetail(vehicle)}
      className="group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800/80 hover:border-sky-400/60 active:scale-[0.99] transition-[border-color,transform,opacity] duration-150 ease-out cursor-pointer flex flex-col"
    >
      {/* Bildbereich – festes aspect-[16/10], 900px-Thumbnail, KEIN Hover-Scaling */}
      <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
        <CarImage
          vehicle={vehicle}
          imageInfo={imageInfo}
          quality="card"
        />
        {/* Nahtloser Gradient-Übergang direkt in slate-900 (ohne Subpixel-Spalt) */}
        <div className="absolute inset-x-0 -bottom-0.5 h-24 bg-gradient-to-t from-slate-900 via-slate-900/55 to-transparent pointer-events-none" />

        {/* Obere Badges – ohne backdrop-blur für butterweiches Scrollen */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 text-[11px] font-bold uppercase tracking-wider text-sky-400">
            {vehicle.brand}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/85 text-[11px] font-mono text-slate-200">
            {vehicle.years}
          </span>
        </div>

        {/* Schnell-Buttons (Zoom & Vergleich) – ohne backdrop-blur */}
        <div
          className="absolute top-2.5 right-2.5 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenLightbox(vehicle)}
            title="Bild in Lightbox vergrößern"
            aria-label={`${vehicle.fullName} vergrößern`}
            className="p-2.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 text-slate-200 hover:text-white transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.96] cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleCompare(vehicle.id)}
            title={isInCompare ? 'Aus Vergleich entfernen' : 'Zum Vergleich hinzufügen'}
            aria-label={isInCompare ? 'Aus Vergleich entfernen' : 'Zum Vergleich hinzufügen'}
            className={`p-2.5 rounded-xl transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.96] cursor-pointer ${
              isInCompare
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-slate-950/85 hover:bg-slate-900 text-slate-200 hover:text-white'
            }`}
          >
            {isInCompare ? <Check className="w-4 h-4" /> : <ArrowLeftRight className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Karteninhalt – -mt-px & relative z-10 garantieren nahtlosen Übergang ohne jede Linie */}
      <div className="relative z-10 -mt-px px-5 pb-5 pt-1 flex-1 flex flex-col justify-between bg-slate-900">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-white group-hover:text-sky-300 transition-colors duration-150 truncate">
              {vehicle.fullName}
            </h3>
            <span className="text-[11px] font-medium text-slate-400 shrink-0">
              {vehicle.epoch}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {vehicle.subtitle}
          </p>
        </div>

        {/* 4 kompakte Kennzahlen */}
        <div className="grid grid-cols-4 gap-2 mt-4 pt-3 bg-slate-950/60 rounded-xl p-2.5">
          <div className="text-center min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">PS</div>
            <div className="text-sm font-bold font-mono text-white">{vehicle.specs.hp}</div>
          </div>
          <div className="text-center min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">0–100</div>
            <div className="text-sm font-bold font-mono text-white">
              {vehicle.specs.zeroToHundred.toFixed(1).replace('.', ',')}s
            </div>
          </div>
          <div className="text-center min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Vmax</div>
            <div className="text-sm font-bold font-mono text-white">
              {vehicle.specs.topSpeedKmh}
            </div>
          </div>
          <div className="text-center min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Gewicht</div>
            <div className="text-sm font-bold font-mono text-white">
              {vehicle.specs.weightKg}
            </div>
          </div>
        </div>

        {/* Footer-Zeile mit schneller hellblauer Left-to-Right Underline Hover-Animation */}
        <div className="flex items-center justify-between mt-3.5 text-xs text-slate-400 gap-2">
          <span className="flex items-center gap-1.5 truncate">
            <GitBranch className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{vehicle.family}</span>
          </span>
          <span
            className={`${UNDERLINE_HOVER_CLASS} text-sky-400 font-semibold shrink-0 pb-0.5`}
          >
            Details <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150 ease-out" />
          </span>
        </div>
      </div>
    </article>
  );
});

// ============================================================================
// ANSICHT 1: HAUPTMENÜ (MAIN MENU)
// ============================================================================

function MainMenuView({ onNavigate, vehicleCount, familyCount, compareCount }) {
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
            <strong className="text-white">1972–2026</strong> Zeitspanne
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

        {/* Kachel 3: Silhouetten-Quiz (Coming Soon) */}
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
// ANSICHT 2: FAHRZEUG-LEXIKON (MIT 24ER-PAGINATION & SCROLL-TO-TOP)
// ============================================================================

function EncyclopediaView({
  vehicles,
  imageMap,
  compareIds,
  onOpenDetail,
  onOpenLightbox,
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

  const remainingCount = Math.max(0, filteredVehicles.length - visibleVehicles.length);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      {/* Titel & Vergleichs-Hinweis */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Fahrzeug-Lexikon</h1>
          <p className="text-sm text-slate-400 mt-1">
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
      <div className="bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-800/80 mb-8 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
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
              <option value="year-asc">Baujahr: Älteste</option>
              <option value="year-desc">Baujahr: Neueste</option>
              <option value="hp-desc">Leistung: Höchste PS</option>
              <option value="accel-asc">0–100 km/h: Schnellste</option>
              <option value="vmax-desc">Vmax: Höchste</option>
              <option value="weight-asc">Gewicht: Leichteste</option>
              <option value="name-asc">Name: A–Z</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Ergebniszähler & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1">
          <span>
            <strong className="text-white">{visibleVehicles.length}</strong> von{' '}
            <strong className="text-slate-200">{filteredVehicles.length}</strong> Treffern
            angezeigt (Archiv: {vehicles.length})
          </span>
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

      {/* Fahrzeug-Grid (max. 24 pro Batch) */}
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                imageInfo={imageMap[vehicle.id]}
                isInCompare={compareIds.includes(vehicle.id)}
                onOpenDetail={onOpenDetail}
                onOpenLightbox={onOpenLightbox}
                onToggleCompare={onToggleCompare}
              />
            ))}
          </div>

          {/* Pagination-Footer: „Mehr laden“ & „Nach oben“ */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            {remainingCount > 0 && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.98] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Mehr laden (+{Math.min(PAGE_SIZE, remainingCount)} von {remainingCount} weiteren)
              </button>
            )}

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

      {/* Fahrzeug-Auswahlkarten (Side-by-Side, schnelle 900px-Thumbnails & snappy Border-Hover) */}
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

            {/* Bild nahtlos in bg-slate-900 mit festem aspect-[16/10] */}
            <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
              <CarImage vehicle={car} imageInfo={imageMap[car.id]} quality="card" />
              <div className="absolute inset-x-0 -bottom-0.5 h-20 bg-gradient-to-t from-slate-900 via-slate-900/45 to-transparent pointer-events-none" />
              <button
                type="button"
                onClick={() => onOpenLightbox(car)}
                title="In Lightbox vergrößern"
                aria-label={`${car.fullName} vergrößern`}
                className="absolute top-3 right-3 p-2.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 text-slate-200 transition-[border-color,transform,opacity] duration-150 ease-out active:scale-[0.96] cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* Kurzinfo – -mt-px & z-10 gegen Subpixel-Linien */}
            <div className="relative z-10 -mt-px px-5 pb-5 pt-1 flex items-center justify-between gap-3 bg-slate-900">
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

  // Zustand für den Side-by-Side Vergleich (Standard: E30 M3 vs. 911 Carrera RS 2.7)
  const [compareIds, setCompareIds] = useState(['bmw-m3-e30', 'porsche-911-rs-27']);

  // Intelligente Bild-Aufteilung: 900px-Thumbnails für Karten, HD-Original für Detail/Lightbox
  const imageMap = useVehicleImages(VEHICLES);

  const familyCount = useMemo(
    () => new Set(VEHICLES.map((v) => v.family)).size,
    []
  );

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

  const leftCompareId = compareIds[0] || VEHICLES[0].id;
  const rightCompareId =
    compareIds[1] || (leftCompareId === VEHICLES[0].id ? VEHICLES[3].id : VEHICLES[0].id);

  const handleSetLeftCompare = useCallback(
    (id) => setCompareIds([id, rightCompareId]),
    [rightCompareId]
  );

  const handleSetRightCompare = useCallback(
    (id) => setCompareIds([leftCompareId, id]),
    [leftCompareId]
  );

  const handleSwapCompare = useCallback(
    () => setCompareIds([rightCompareId, leftCompareId]),
    [leftCompareId, rightCompareId]
  );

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
          onClose={handleCloseDetail}
          onSelectVehicle={setSelectedVehicle}
          onOpenLightbox={setLightboxVehicle}
          onToggleCompare={handleToggleCompare}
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
