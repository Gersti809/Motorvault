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
// KONSTANTEN FÜR PERFORMANCE, PAGINATION & UI-ANIMATIONEN
// ============================================================================

const PAGE_SIZE = 24;
const WIKIMEDIA_BATCH_SIZE = 40;

// Wiederverwendbare Left-to-Right Underline Hover-Animation in Hellblau (Sky-400)
const UNDERLINE_HOVER_CLASS =
  "relative inline-flex items-center gap-1 after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[2px] after:w-full after:bg-sky-400 after:scale-x-0 after:origin-left after:transition-transform after:duration-300 group-hover:after:scale-x-100 hover:after:scale-x-100";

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
    predecessorId: null,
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
    successorId: null,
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
];

// Hilfsfunktion: Direkte Wikimedia Special:FilePath URL als sofortiger Fallback
const buildSpecialFilePathUrl = (fileTitle, width = 1600) => {
  const cleanName = fileTitle.replace(/^File:/i, '').replace(/ /g, '_');
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(cleanName)}?width=${width}`;
};

// ============================================================================
// CUSTOM HOOK: WIKIPEDIA REST SUMMARY API (originalimage.source) + COMMONS HD
// ============================================================================

function useVehicleImages(vehicles) {
  const [imageMap, setImageMap] = useState(() => {
    const initial = {};
    vehicles.forEach((v) => {
      initial[v.id] = {
        url: buildSpecialFilePathUrl(v.wikiFile, 1600),
        hdUrl: buildSpecialFilePathUrl(v.wikiFile, 2000),
        fallbackUrl: buildSpecialFilePathUrl(v.wikiFallbackFile, 1600),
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

      // 1) Bevorzugt: Offizielle Wikipedia REST Summary API -> originalimage.source (unkomprimiertes Hauptfoto)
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
              const thumbSrc = data?.thumbnail?.source;
              if (originalSrc || thumbSrc) {
                summaryResults[v.id] = {
                  original: originalSrc || thumbSrc,
                  thumb: thumbSrc || originalSrc,
                };
              }
            } catch (err) {
              console.warn(`Wikipedia Summary API Hinweis (${v.id}):`, err);
            }
          })
      );

      // 2) Parallel: Wikimedia Commons API für exakte Generationen-Originalbilder & robuste Fallbacks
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
            )}&prop=imageinfo&iiprop=url|size&iiurlwidth=1600&format=json&origin=*`;

            const response = await fetch(apiUrl);
            if (!response.ok) return;

            const data = await response.json();
            const pages = data?.query?.pages;
            if (!pages) return;

            Object.values(pages).forEach((page) => {
              if (page.imageinfo && page.imageinfo[0]) {
                const info = page.imageinfo[0];
                commonsTitleToUrl[page.title] = {
                  // Unkomprimiertes Original bevorzugen für maximale Schärfe
                  original: info.url || info.thumburl,
                  thumb: info.thumburl || info.url,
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
            // Priorität 1: Offizielles unkomprimiertes Wikipedia-Hauptfoto (originalimage.source)
            next[v.id] = {
              url: summaryImg.original,
              hdUrl: summaryImg.original,
              fallbackUrl:
                primaryCommons?.original ||
                fallbackCommons?.original ||
                summaryImg.thumb ||
                prev[v.id].fallbackUrl,
              loadedFromApi: true,
            };
          } else if (primaryCommons?.original) {
            // Priorität 2: Unkomprimiertes Wikimedia-Commons-Original der exakten Baureihe
            next[v.id] = {
              url: primaryCommons.original,
              hdUrl: primaryCommons.original,
              fallbackUrl:
                fallbackCommons?.original ||
                primaryCommons.thumb ||
                prev[v.id].fallbackUrl,
              loadedFromApi: true,
            };
          } else if (fallbackCommons?.original) {
            next[v.id] = {
              url: fallbackCommons.original,
              hdUrl: fallbackCommons.original,
              fallbackUrl: prev[v.id].fallbackUrl,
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
// KOMPONENTE: CARIMAGE (UNKOMPRIMIERTES HD-HAUPTFOTO, OHNE SCALING-FLACKERN)
// ============================================================================

const CarImage = React.memo(function CarImage({
  vehicle,
  imageInfo,
  className = '',
  alt,
}) {
  const [src, setSrc] = useState(imageInfo?.url || '');
  const [triedFallback, setTriedFallback] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (imageInfo?.url) {
      setSrc(imageInfo.url);
      setTriedFallback(false);
    }
  }, [imageInfo?.url, vehicle.id]);

  const handleError = () => {
    if (!triedFallback && imageInfo?.fallbackUrl) {
      setTriedFallback(true);
      setSrc(imageInfo.fallbackUrl);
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
        loading="lazy"
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        className={`block w-full h-full object-cover object-center contrast-[1.04] transition-opacity duration-500 ${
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
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-between p-3 sm:p-6"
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
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-800 transition-colors cursor-pointer flex items-center justify-center"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={scale > 1.05 ? resetZoom : toggleQuickZoom}
            className="min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-mono font-semibold transition-colors cursor-pointer"
            title="Zoom zurücksetzen oder umschalten"
          >
            {Math.round(scale * 100)}%
          </button>

          <button
            type="button"
            onClick={() => stepZoom(0.5)}
            disabled={scale >= 3.5}
            aria-label="Vergrößern"
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-800 transition-colors cursor-pointer flex items-center justify-center"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Lightbox schließen"
            className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors cursor-pointer flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Interaktive Touch- & Zoom-Bühne */}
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
          src={imageInfo?.hdUrl || imageInfo?.url}
          alt={vehicle.fullName}
          draggable={false}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: isDragging || pinchStartDistRef.current ? 'none' : 'transform 180ms ease-out',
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
          {/* Hero-Bild ohne helle Trennlinie – überlappender Gradient direkt in bg-slate-900 */}
          <div className="relative h-60 sm:h-80 md:h-96 w-full bg-slate-900 overflow-hidden">
            <CarImage
              vehicle={vehicle}
              imageInfo={imageMap[vehicle.id]}
            />
            <div className="absolute inset-x-0 top-0 -bottom-0.5 bg-gradient-to-t from-slate-900 via-slate-900/40 to-slate-950/35 pointer-events-none" />

            {/* Top Action Buttons */}
            <div className="absolute top-3.5 left-3.5 right-3.5 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="px-2.5 sm:px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] sm:text-xs font-bold uppercase tracking-wider text-sky-400 border border-slate-800/80 shrink-0">
                  {vehicle.brand}
                </span>
                <span className="px-2.5 sm:px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] sm:text-xs font-mono text-slate-200 border border-slate-800/80 truncate">
                  {vehicle.years}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(vehicle)}
                  className="flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md text-slate-100 text-xs font-medium border border-slate-800/80 transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span className="hidden sm:inline">HD-Zoom</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Details schließen"
                  className="min-w-[40px] min-h-[40px] p-2 rounded-xl bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md text-slate-100 border border-slate-800/80 transition-colors cursor-pointer flex items-center justify-center"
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
                className={`shrink-0 self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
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
                    className="group flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-500/40 transition-all text-left cursor-pointer min-w-0"
                  >
                    <div className="p-2 rounded-xl bg-slate-900 text-slate-400 group-hover:text-sky-400 transition-colors shrink-0">
                      <ArrowLeft className="w-4 h-4" />
                    </div>
                    <div className="w-16 h-11 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                      <CarImage vehicle={predecessor} imageInfo={imageMap[predecessor.id]} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Vorgänger
                      </div>
                      <div className="text-sm font-bold text-white truncate group-hover:text-sky-300 transition-colors">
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
                    className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-500/40 transition-all text-right cursor-pointer min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Nachfolger
                      </div>
                      <div className="text-sm font-bold text-white truncate group-hover:text-sky-300 transition-colors">
                        {successor.fullName}
                      </div>
                      <div className="text-xs font-mono text-slate-400">{successor.years}</div>
                    </div>
                    <div className="w-16 h-11 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                      <CarImage vehicle={successor} imageInfo={imageMap[successor.id]} />
                    </div>
                    <div className="p-2 rounded-xl bg-slate-900 text-slate-400 group-hover:text-sky-400 transition-colors shrink-0">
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
                        className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all text-left cursor-pointer min-w-0 ${
                          isCurrent
                            ? 'bg-sky-500/15 border-sky-500/50 text-white shadow-sm'
                            : 'bg-slate-900/90 border-slate-800 hover:border-slate-600 text-slate-300 hover:text-white'
                        }`}
                      >
                        <div className="relative w-14 h-10 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                          <CarImage vehicle={member} imageInfo={imageMap[member.id]} />
                          <span className="absolute top-0.5 left-0.5 px-1 rounded bg-slate-950/80 text-[9px] font-mono font-bold text-sky-400">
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
// KOMPONENTE: FAHRZEUGKARTE (RUHIGER SKY-GLOW + UNDERLINE-HOVER BEI DETAILS)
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
      className="group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800/80 hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/10 transition-all duration-300 shadow-lg shadow-slate-950/50 cursor-pointer flex flex-col"
    >
      {/* Bildbereich – festes aspect-[16/10], bg-slate-900, KEIN Hover-Scaling */}
      <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
        <CarImage
          vehicle={vehicle}
          imageInfo={imageInfo}
        />
        {/* Nahtloser Gradient-Übergang direkt in slate-900 (ohne Subpixel-Spalt) */}
        <div className="absolute inset-x-0 -bottom-0.5 h-24 bg-gradient-to-t from-slate-900 via-slate-900/55 to-transparent pointer-events-none" />

        {/* Obere Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider text-sky-400">
            {vehicle.brand}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/75 backdrop-blur-md text-[11px] font-mono text-slate-200">
            {vehicle.years}
          </span>
        </div>

        {/* Schnell-Buttons (Zoom & Vergleich) mit guter Touch-Größe */}
        <div
          className="absolute top-2.5 right-2.5 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenLightbox(vehicle)}
            title="Bild in Lightbox vergrößern"
            aria-label={`${vehicle.fullName} vergrößern`}
            className="p-2.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 backdrop-blur-md text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleCompare(vehicle.id)}
            title={isInCompare ? 'Aus Vergleich entfernen' : 'Zum Vergleich hinzufügen'}
            aria-label={isInCompare ? 'Aus Vergleich entfernen' : 'Zum Vergleich hinzufügen'}
            className={`p-2.5 rounded-xl backdrop-blur-md transition-colors cursor-pointer ${
              isInCompare
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-slate-950/75 hover:bg-slate-900 text-slate-200 hover:text-white'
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
            <h3 className="text-lg font-bold text-white group-hover:text-sky-300 transition-colors truncate">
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

        {/* Footer-Zeile mit hellblauer Left-to-Right Underline Hover-Animation */}
        <div className="flex items-center justify-between mt-3.5 text-xs text-slate-400 gap-2">
          <span className="flex items-center gap-1.5 truncate">
            <GitBranch className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{vehicle.family}</span>
          </span>
          <span
            className={`${UNDERLINE_HOVER_CLASS} text-sky-400 font-semibold shrink-0 pb-0.5`}
          >
            Details <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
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

      {/* 2x2 Hauptmenü-Kacheln */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Kachel 1: Fahrzeug-Lexikon */}
        <button
          type="button"
          onClick={() => onNavigate('encyclopedia')}
          className="group relative text-left bg-slate-900 rounded-3xl p-7 sm:p-8 border border-slate-800 hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/10 transition-all duration-300 hover:-translate-y-1 shadow-xl shadow-slate-950/60 overflow-hidden cursor-pointer"
        >
          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-sky-500/10 blur-3xl group-hover:bg-sky-500/20 transition-colors" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                <Car className="w-7 h-7" />
              </div>
              <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 text-xs font-bold">
                {vehicleCount} Fahrzeuge
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white group-hover:text-sky-300 transition-colors">
              Fahrzeug-Lexikon
            </h2>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Durchsuche und filtere alle Modelle nach Marke, Epoche oder Antrieb. Inklusive
              HD-Lightbox, Detaildaten und klickbarem Generationen-Stammbaum.
            </p>
            <div className={`mt-6 pb-0.5 text-sm font-semibold text-sky-400 ${UNDERLINE_HOVER_CLASS}`}>
              Lexikon öffnen <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>

        {/* Kachel 2: Direkter Vergleich */}
        <button
          type="button"
          onClick={() => onNavigate('compare')}
          className="group relative text-left bg-slate-900 rounded-3xl p-7 sm:p-8 border border-slate-800 hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/10 transition-all duration-300 hover:-translate-y-1 shadow-xl shadow-slate-950/60 overflow-hidden cursor-pointer"
        >
          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-cyan-500/10 blur-3xl group-hover:bg-cyan-500/20 transition-colors" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                <ArrowLeftRight className="w-7 h-7" />
              </div>
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold">
                Side-by-Side {compareCount > 0 ? `(${compareCount})` : ''}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors">
              Direkter Vergleich
            </h2>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Stelle zwei Legenden direkt nebeneinander: Leistung, Drehmoment, 0–100 km/h,
              Vmax, Leistungsgewicht und Sammlerwert im klaren Kopf-an-Kopf-Duell.
            </p>
            <div className={`mt-6 pb-0.5 text-sm font-semibold text-cyan-400 ${UNDERLINE_HOVER_CLASS}`}>
              Vergleich starten <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedBrand('Alle');
    setSelectedEpoch('Alle');
    setSelectedDrivetrain('Alle');
    setSortBy('year-asc');
    setVisibleCount(PAGE_SIZE);
  };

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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-sm font-semibold transition-colors cursor-pointer self-start md:self-auto"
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
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500/60 transition-colors"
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
              className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-500/60 cursor-pointer"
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
              className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-500/60 cursor-pointer"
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
              className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-500/60 cursor-pointer"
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
              className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-sky-500/60 cursor-pointer"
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
            className="mt-4 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition-colors shadow-lg shadow-sky-500/10 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Mehr laden (+{Math.min(PAGE_SIZE, remainingCount)} von {remainingCount} weiteren)
              </button>
            )}

            <button
              type="button"
              onClick={scrollToTop}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
            >
              <ArrowUp className="w-4 h-4 text-sky-400" />
              Nach oben
            </button>
          </div>
        </>
      )}

      {/* Schwebender „Nach oben“-Button für langes Scrollen auf Smartphones */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Nach oben scrollen"
          className="fixed bottom-5 right-5 z-30 p-3.5 rounded-2xl bg-slate-900/95 hover:bg-slate-800 text-sky-400 border border-slate-700/80 shadow-xl shadow-slate-950/70 backdrop-blur-md transition-all cursor-pointer"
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
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-sm font-medium transition-colors cursor-pointer self-start sm:self-auto"
        >
          <ArrowLeftRight className="w-4 h-4 text-sky-400" />
          Seiten tauschen
        </button>
      </div>

      {/* Fahrzeug-Auswahlkarten (Side-by-Side, nahtlose Bildübergänge ohne weiße Linien) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {[
          { side: 'Links', car: leftCar, onChange: onChangeLeft, accent: 'cyan' },
          { side: 'Rechts', car: rightCar, onChange: onChangeRight, accent: 'sky' },
        ].map(({ side, car, onChange, accent }) => (
          <div
            key={side}
            className="group bg-slate-900 rounded-2xl overflow-hidden border border-slate-800/80 hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/10 transition-all duration-300 shadow-lg"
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
                  className="w-full appearance-none px-3.5 py-2 pr-9 rounded-xl bg-slate-950 border border-slate-800 text-sm font-semibold text-white focus:outline-none focus:border-sky-500/60 cursor-pointer truncate"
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
              <CarImage vehicle={car} imageInfo={imageMap[car.id]} />
              <div className="absolute inset-x-0 -bottom-0.5 h-20 bg-gradient-to-t from-slate-900 via-slate-900/45 to-transparent pointer-events-none" />
              <button
                type="button"
                onClick={() => onOpenLightbox(car)}
                title="In Lightbox vergrößern"
                aria-label={`${car.fullName} vergrößern`}
                className="absolute top-3 right-3 p-2.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 text-slate-200 backdrop-blur-md transition-colors cursor-pointer"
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
                      className={`h-full rounded-full transition-all duration-500 ${
                        leftWins ? 'bg-emerald-400' : 'bg-cyan-500/70'
                      }`}
                      style={{ width: `${Math.max(12, leftPct)}%` }}
                    />
                  </div>
                  <div className="h-2 rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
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

  // HD-Originalbilder über Wikipedia REST Summary API (originalimage.source) + Wikimedia Commons
  const imageMap = useVehicleImages(VEHICLES);

  const familyCount = useMemo(
    () => new Set(VEHICLES.map((v) => v.family)).size,
    []
  );

  // Fahrzeug zum Vergleich hinzufügen / austauschen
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

  const leftCompareId = compareIds[0] || VEHICLES[0].id;
  const rightCompareId =
    compareIds[1] || (leftCompareId === VEHICLES[0].id ? VEHICLES[3].id : VEHICLES[0].id);

  const handleSetLeftCompare = (id) => {
    setCompareIds([id, rightCompareId]);
  };

  const handleSetRightCompare = (id) => {
    setCompareIds([leftCompareId, id]);
  };

  const handleSwapCompare = () => {
    setCompareIds([rightCompareId, leftCompareId]);
  };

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

      {/* Top Navigation (in Unteransichten) */}
      {view !== 'menu' && (
        <header className="sticky top-0 z-30 bg-slate-950/85 backdrop-blur-md border-b border-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setView('menu')}
                className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-sm font-medium transition-colors cursor-pointer shrink-0"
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
                className={`group px-3 sm:px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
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
                className={`group inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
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
            onGoToCompare={() => setView('compare')}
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
          onClose={() => setSelectedVehicle(null)}
          onSelectVehicle={(v) => setSelectedVehicle(v)}
          onOpenLightbox={(v) => setLightboxVehicle(v)}
          onToggleCompare={handleToggleCompare}
        />
      )}

      {/* Lightbox-Bildzoom */}
      {lightboxVehicle && (
        <LightboxModal
          vehicle={lightboxVehicle}
          imageInfo={imageMap[lightboxVehicle.id]}
          onClose={() => setLightboxVehicle(null)}
        />
      )}
    </div>
  );
}
