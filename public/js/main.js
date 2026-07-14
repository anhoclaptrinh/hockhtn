/**
 * KHTN Learning Platform v3.0 - Ultimate Edition
 * Tích hợp: Quiz, Dashboard, Periodic Table, Human Body, 8 Experiments, Study Mode, Achievements
 */

const App = (() => {
  'use strict';

  // ==================== STATE ====================
  const state = {
    user: null,
    currentPage: 'home',
    currentSubject: null,
    questions: [],
    currentQuestionIndex: 0,
    userAnswers: {},
    quizSubmitted: false,
    results: null,
    quizTimer: 0,
    quizTimerInterval: null,
    leaderboard: [],
    history: [],
    darkMode: localStorage.getItem('khtn-dark-mode') === 'true',
    studyModeActive: false,
    studyCards: [],
    studyCardIndex: 0,
    subjects: [
      { id: 'hoa-hoc', name: 'Hóa Học', icon: '🧪', color: '#0984e3', desc: 'Khám phá thế giới nguyên tử, phân tử và các phản ứng hóa học kỳ thú!', questions: 50 },
      { id: 'vat-ly', name: 'Vật Lý', icon: '⚡', color: '#e17055', desc: 'Tìm hiểu về lực, chuyển động, năng lượng và các định luật vật lý!', questions: 50 },
      { id: 'sinh-hoc', name: 'Sinh Học', icon: '🧬', color: '#00b894', desc: 'Khám phá cơ thể sống, tế bào, di truyền và đa dạng sinh học!', questions: 50 }
    ],
    // Experiment state
    pendulumInterval: null,
    pendulumAngle: 0,
    pendulumVelocity: 0,
    pendulumAmplitude: 30,
    circuitOn: false,
    objectDropped: false,
    newtonInterval: null,
    newtonPosition: 10,
    newtonVelocity: 0,
    projectileInterval: null,
    projTrailDots: [],
    collisionInterval: null,
    collisionRunning: false,
    collisionPhase: ''
  };

  // ==================== ELEMENTS DATA (118 elements) ====================
  function getElements() {
    return [
      {z:1,s:'H',n:'Hydrogen',c:'nonmetal',g:1,p:1,gr:1,pr:'s',m:1.008,el:'1s¹',ek:'-259',eb:'-253',dn:0.0899,y:1766,n1:'Henry Cavendish'},
      {z:2,s:'He',n:'Helium',c:'noble-gas',g:18,p:1,gr:1,pr:'s',m:4.003,el:'1s²',ek:'-272',eb:'-269',dn:0.178,y:1868,n1:'Pierre Janssen'},
      {z:3,s:'Li',n:'Lithium',c:'alkali-metal',g:1,p:2,gr:1,pr:'s',m:6.941,el:'[He]2s¹',ek:'180',eb:'1342',dn:0.534,y:1817,n1:'Johan August Arfwedson'},
      {z:4,s:'Be',n:'Beryllium',c:'alkaline-earth',g:2,p:2,gr:2,pr:'s',m:9.012,el:'[He]2s²',ek:'1278',eb:'2970',dn:1.85,y:1797,n1:'Nicholas Louis Vauquelin'},
      {z:5,s:'B',n:'Boron',c:'metalloid',g:13,p:2,gr:13,pr:'p',m:10.811,el:'[He]2s²2p¹',ek:'2075',eb:'4000',dn:2.34,y:1808,n1:'Louis Joseph Gay-Lussac'},
      {z:6,s:'C',n:'Carbon',c:'nonmetal',g:14,p:2,gr:14,pr:'p',m:12.011,el:'[He]2s²2p²',ek:'3550',eb:'4827',dn:2.26,y:3750,n1:'Prehistoric'},
      {z:7,s:'N',n:'Nitrogen',c:'nonmetal',g:15,p:2,gr:15,pr:'p',m:14.007,el:'[He]2s²2p³',ek:'-210',eb:'-196',dn:1.251,y:1772,n1:'Daniel Rutherford'},
      {z:8,s:'O',n:'Oxygen',c:'nonmetal',g:16,p:2,gr:16,pr:'p',m:15.999,el:'[He]2s²2p⁴',ek:'-218',eb:'-183',dn:1.429,y:1774,n1:'Joseph Priestley'},
      {z:9,s:'F',n:'Fluorine',c:'halogen',g:17,p:2,gr:17,pr:'p',m:18.998,el:'[He]2s²2p⁵',ek:'-220',eb:'-188',dn:1.696,y:1886,n1:'Henri Moissan'},
      {z:10,s:'Ne',n:'Neon',c:'noble-gas',g:18,p:2,gr:2,pr:'p',m:20.180,el:'[He]2s²2p⁶',ek:'-249',eb:'-246',dn:0.9,y:1898,n1:'William Ramsay'},
      {z:11,s:'Na',n:'Sodium',c:'alkali-metal',g:1,p:3,gr:3,pr:'s',m:22.990,el:'[Ne]3s¹',ek:'98',eb:'883',dn:0.97,y:1807,n1:'Humphry Davy'},
      {z:12,s:'Mg',n:'Magnesium',c:'alkaline-earth',g:2,p:3,gr:4,pr:'s',m:24.305,el:'[Ne]3s²',ek:'650',eb:'1090',dn:1.74,y:1755,n1:'Humphry Davy'},
      {z:13,s:'Al',n:'Aluminium',c:'post-transition',g:13,p:3,gr:13,pr:'p',m:26.982,el:'[Ne]3s²3p¹',ek:'660',eb:'2467',dn:2.70,y:1825,n1:'Hans Christian Ørsted'},
      {z:14,s:'Si',n:'Silicon',c:'metalloid',g:14,p:3,gr:14,pr:'p',m:28.086,el:'[Ne]3s²3p²',ek:'1410',eb:'2355',dn:2.33,y:1824,n1:'Jöns Jacob Berzelius'},
      {z:15,s:'P',n:'Phosphorus',c:'nonmetal',g:15,p:3,gr:15,pr:'p',m:30.974,el:'[Ne]3s²3p³',ek:'44',eb:'280',dn:1.82,y:1669,n1:'Hennig Brand'},
      {z:16,s:'S',n:'Sulfur',c:'nonmetal',g:16,p:3,gr:16,pr:'p',m:32.065,el:'[Ne]3s²3p⁴',ek:'113',eb:'445',dn:2.07,y:1777,n1:'Antoine Lavoisier'},
      {z:17,s:'Cl',n:'Chlorine',c:'halogen',g:17,p:3,gr:17,pr:'p',m:35.453,el:'[Ne]3s²3p⁵',ek:'-102',eb:'-35',dn:3.214,y:1774,n1:'Carl Wilhelm Scheele'},
      {z:18,s:'Ar',n:'Argon',c:'noble-gas',g:18,p:3,gr:3,pr:'p',m:39.948,el:'[Ne]3s²3p⁶',ek:'-189',eb:'-186',dn:1.784,y:1894,n1:'William Ramsay'},
      {z:19,s:'K',n:'Potassium',c:'alkali-metal',g:1,p:4,gr:4,pr:'s',m:39.098,el:'[Ar]4s¹',ek:'64',eb:'774',dn:0.86,y:1807,n1:'Humphry Davy'},
      {z:20,s:'Ca',n:'Calcium',c:'alkaline-earth',g:2,p:4,gr:4,pr:'s',m:40.078,el:'[Ar]4s²',ek:'839',eb:'1484',dn:1.55,y:1808,n1:'Humphry Davy'},
      {z:21,s:'Sc',n:'Scandium',c:'transition',g:3,p:4,gr:3,pr:'d',m:44.956,el:'[Ar]3d¹4s²',ek:'1541',eb:'2831',dn:2.99,y:1879,n1:'Lars Fredrik Nilson'},
      {z:22,s:'Ti',n:'Titanium',c:'transition',g:4,p:4,gr:4,pr:'d',m:47.867,el:'[Ar]3d²4s²',ek:'1660',eb:'3287',dn:4.54,y:1791,n1:'William Gregor'},
      {z:23,s:'V',n:'Vanadium',c:'transition',g:5,p:4,gr:5,pr:'d',m:50.942,el:'[Ar]3d³4s²',ek:'1890',eb:'3380',dn:6.11,y:1801,n1:'Andrés Manuel del Río'},
      {z:24,s:'Cr',n:'Chromium',c:'transition',g:6,p:4,gr:6,pr:'d',m:51.996,el:'[Ar]3d⁵4s¹',ek:'1857',eb:'2672',dn:7.14,y:1797,n1:'Nicholas Louis Vauquelin'},
      {z:25,s:'Mn',n:'Manganese',c:'transition',g:7,p:4,gr:7,pr:'d',m:54.938,el:'[Ar]3d⁵4s²',ek:'1244',eb:'1962',dn:7.47,y:1774,n1:'Carl Wilhelm Scheele'},
      {z:26,s:'Fe',n:'Iron',c:'transition',g:8,p:4,gr:8,pr:'d',m:55.845,el:'[Ar]3d⁶4s²',ek:'1535',eb:'2750',dn:7.87,y:3000,n1:'Prehistoric'},
      {z:27,s:'Co',n:'Cobalt',c:'transition',g:9,p:4,gr:9,pr:'d',m:58.933,el:'[Ar]3d⁷4s²',ek:'1495',eb:'2870',dn:8.90,y:1735,n1:'Georg Brandt'},
      {z:28,s:'Ni',n:'Nickel',c:'transition',g:10,p:4,gr:10,pr:'d',m:58.693,el:'[Ar]3d⁸4s²',ek:'1453',eb:'2732',dn:8.91,y:1751,n1:'Axel Fredrik Cronstedt'},
      {z:29,s:'Cu',n:'Copper',c:'transition',g:11,p:4,gr:11,pr:'d',m:63.546,el:'[Ar]3d¹⁰4s¹',ek:'1083',eb:'2567',dn:8.96,y:9000,n1:'Prehistoric'},
      {z:30,s:'Zn',n:'Zinc',c:'transition',g:12,p:4,gr:12,pr:'d',m:65.39,el:'[Ar]3d¹⁰4s²',ek:'420',eb:'907',dn:7.14,y:1746,n1:'Andreas Marggraf'},
      {z:31,s:'Ga',n:'Gallium',c:'post-transition',g:13,p:4,gr:13,pr:'p',m:69.723,el:'[Ar]3d¹⁰4s²4p¹',ek:'30',eb:'2403',dn:5.91,y:1875,n1:'Paul-Émile Lecoq de Boisbaudran'},
      {z:32,s:'Ge',n:'Germanium',c:'metalloid',g:14,p:4,gr:14,pr:'p',m:72.64,el:'[Ar]3d¹⁰4s²4p²',ek:'937',eb:'2830',dn:5.32,y:1886,n1:'Clemens Winkler'},
      {z:33,s:'As',n:'Arsenic',c:'metalloid',g:15,p:4,gr:15,pr:'p',m:74.922,el:'[Ar]3d¹⁰4s²4p³',ek:'613',eb:'613',dn:5.73,y:1250,n1:'Albertus Magnus'},
      {z:34,s:'Se',n:'Selenium',c:'nonmetal',g:16,p:4,gr:16,pr:'p',m:78.96,el:'[Ar]3d¹⁰4s²4p⁴',ek:'217',eb:'685',dn:4.79,y:1817,n1:'Jöns Jacob Berzelius'},
      {z:35,s:'Br',n:'Bromine',c:'halogen',g:17,p:4,gr:17,pr:'p',m:79.904,el:'[Ar]3d¹⁰4s²4p⁵',ek:'-7',eb:'59',dn:3.12,y:1826,n1:'Antoine Balard'},
      {z:36,s:'Kr',n:'Krypton',c:'noble-gas',g:18,p:4,gr:4,pr:'p',m:83.798,el:'[Ar]3d¹⁰4s²4p⁶',ek:'-157',eb:'-152',dn:3.75,y:1898,n1:'William Ramsay'},
      {z:37,s:'Rb',n:'Rubidium',c:'alkali-metal',g:1,p:5,gr:5,pr:'s',m:85.468,el:'[Kr]5s¹',ek:'39',eb:'688',dn:1.53,y:1861,n1:'Robert Bunsen'},
      {z:38,s:'Sr',n:'Strontium',c:'alkaline-earth',g:2,p:5,gr:5,pr:'s',m:87.62,el:'[Kr]5s²',ek:'769',eb:'1384',dn:2.54,y:1790,n1:'Adair Crawford'},
      {z:39,s:'Y',n:'Yttrium',c:'transition',g:3,p:5,gr:3,pr:'d',m:88.906,el:'[Kr]4d¹5s²',ek:'1523',eb:'3337',dn:4.47,y:1794,n1:'Johan Gadolin'},
      {z:40,s:'Zr',n:'Zirconium',c:'transition',g:4,p:5,gr:4,pr:'d',m:91.224,el:'[Kr]4d²5s²',ek:'1852',eb:'4377',dn:6.51,y:1789,n1:'Martin Heinrich Klaproth'},
      {z:41,s:'Nb',n:'Niobium',c:'transition',g:5,p:5,gr:5,pr:'d',m:92.906,el:'[Kr]4d⁴5s¹',ek:'2468',eb:'4927',dn:8.57,y:1801,n1:'Charles Hatchett'},
      {z:42,s:'Mo',n:'Molybdenum',c:'transition',g:6,p:5,gr:6,pr:'d',m:95.94,el:'[Kr]4d⁵5s¹',ek:'2617',eb:'4612',dn:10.22,y:1778,n1:'Carl Wilhelm Scheele'},
      {z:43,s:'Tc',n:'Technetium',c:'transition',g:7,p:5,gr:7,pr:'d',m:98,el:'[Kr]4d⁵5s²',ek:'2172',eb:'4265',dn:11.5,y:1937,n1:'Emilio Segrè'},
      {z:44,s:'Ru',n:'Ruthenium',c:'transition',g:8,p:5,gr:8,pr:'d',m:101.07,el:'[Kr]4d⁷5s¹',ek:'2310',eb:'3900',dn:12.37,y:1844,n1:'Karl Ernst Claus'},
      {z:45,s:'Rh',n:'Rhodium',c:'transition',g:9,p:5,gr:9,pr:'d',m:102.906,el:'[Kr]4d⁸5s¹',ek:'1966',eb:'3727',dn:12.41,y:1803,n1:'William Hyde Wollaston'},
      {z:46,s:'Pd',n:'Palladium',c:'transition',g:10,p:5,gr:10,pr:'d',m:106.42,el:'[Kr]4d¹⁰',ek:'1552',eb:'3140',dn:12.02,y:1803,n1:'William Hyde Wollaston'},
      {z:47,s:'Ag',n:'Silver',c:'transition',g:11,p:5,gr:11,pr:'d',m:107.868,el:'[Kr]4d¹⁰5s¹',ek:'962',eb:'2162',dn:10.5,y:3000,n1:'Prehistoric'},
      {z:48,s:'Cd',n:'Cadmium',c:'transition',g:12,p:5,gr:12,pr:'d',m:112.411,el:'[Kr]4d¹⁰5s²',ek:'321',eb:'765',dn:8.65,y:1817,n1:'Friedrich Stromeyer'},
      {z:49,s:'In',n:'Indium',c:'post-transition',g:13,p:5,gr:13,pr:'p',m:114.818,el:'[Kr]4d¹⁰5s²5p¹',ek:'157',eb:'2072',dn:7.31,y:1863,n1:'Ferdinand Reich'},
      {z:50,s:'Sn',n:'Tin',c:'post-transition',g:14,p:5,gr:14,pr:'p',m:118.71,el:'[Kr]4d¹⁰5s²5p²',ek:'232',eb:'2270',dn:7.31,y:3000,n1:'Prehistoric'},
      {z:51,s:'Sb',n:'Antimony',c:'metalloid',g:15,p:5,gr:15,pr:'p',m:121.76,el:'[Kr]4d¹⁰5s²5p³',ek:'631',eb:'1750',dn:6.68,y:3000,n1:'Prehistoric'},
      {z:52,s:'Te',n:'Tellurium',c:'metalloid',g:16,p:5,gr:16,pr:'p',m:127.6,el:'[Kr]4d¹⁰5s²5p⁴',ek:'449',eb:'990',dn:6.24,y:1782,n1:'Franz-Joseph Müller'},
      {z:53,s:'I',n:'Iodine',c:'halogen',g:17,p:5,gr:17,pr:'p',m:126.904,el:'[Kr]4d¹⁰5s²5p⁵',ek:'114',eb:'184',dn:4.93,y:1811,n1:'Bernard Courtois'},
      {z:54,s:'Xe',n:'Xenon',c:'noble-gas',g:18,p:5,gr:5,pr:'p',m:131.293,el:'[Kr]4d¹⁰5s²5p⁶',ek:'-112',eb:'-107',dn:5.9,y:1898,n1:'William Ramsay'},
      {z:55,s:'Cs',n:'Caesium',c:'alkali-metal',g:1,p:6,gr:6,pr:'s',m:132.905,el:'[Xe]6s¹',ek:'29',eb:'678',dn:1.88,y:1860,n1:'Robert Bunsen'},
      {z:56,s:'Ba',n:'Barium',c:'alkaline-earth',g:2,p:6,gr:6,pr:'s',m:137.327,el:'[Xe]6s²',ek:'725',eb:'1140',dn:3.59,y:1808,n1:'Humphry Davy'},
      {z:57,s:'La',n:'Lanthanum',c:'lanthanide',g:3,p:6,gr:3,pr:'f',m:138.905,el:'[Xe]5d¹6s²',ek:'920',eb:'3454',dn:6.15,y:1839,n1:'Carl Gustaf Mosander'},
      {z:58,s:'Ce',n:'Cerium',c:'lanthanide',g:4,p:6,gr:4,pr:'f',m:140.116,el:'[Xe]4f¹5d¹6s²',ek:'795',eb:'3443',dn:6.77,y:1803,n1:'Jöns Jacob Berzelius'},
      {z:59,s:'Pr',n:'Praseodymium',c:'lanthanide',g:5,p:6,gr:5,pr:'f',m:140.908,el:'[Xe]4f³6s²',ek:'935',eb:'3127',dn:6.77,y:1885,n1:'Carl Auer von Welsbach'},
      {z:60,s:'Nd',n:'Neodymium',c:'lanthanide',g:6,p:6,gr:6,pr:'f',m:144.243,el:'[Xe]4f⁴6s²',ek:'1010',eb:'3127',dn:7.01,y:1885,n1:'Carl Auer von Welsbach'},
      {z:61,s:'Pm',n:'Promethium',c:'lanthanide',g:7,p:6,gr:7,pr:'f',m:145,el:'[Xe]4f⁵6s²',ek:'1042',eb:'2300',dn:7.26,y:1945,n1:'Jacob A. Marinsky'},
      {z:62,s:'Sm',n:'Samarium',c:'lanthanide',g:8,p:6,gr:8,pr:'f',m:150.36,el:'[Xe]4f⁶6s²',ek:'1072',eb:'1900',dn:7.52,y:1879,n1:'Paul-Émile Lecoq'},
      {z:63,s:'Eu',n:'Europium',c:'lanthanide',g:9,p:6,gr:9,pr:'f',m:151.964,el:'[Xe]4f⁷6s²',ek:'822',eb:'1597',dn:5.24,y:1901,n1:'Eugène-Anatole Demarçay'},
      {z:64,s:'Gd',n:'Gadolinium',c:'lanthanide',g:10,p:6,gr:10,pr:'f',m:157.25,el:'[Xe]4f⁷5d¹6s²',ek:'1312',eb:'3273',dn:7.9,y:1880,n1:'Jean Charles Galissard'},
      {z:65,s:'Tb',n:'Terbium',c:'lanthanide',g:11,p:6,gr:11,pr:'f',m:158.925,el:'[Xe]4f⁹6s²',ek:'1356',eb:'3230',dn:8.23,y:1843,n1:'Carl Gustaf Mosander'},
      {z:66,s:'Dy',n:'Dysprosium',c:'lanthanide',g:12,p:6,gr:12,pr:'f',m:162.5,el:'[Xe]4f¹⁰6s²',ek:'1407',eb:'2567',dn:8.55,y:1886,n1:'Paul-Émile Lecoq'},
      {z:67,s:'Ho',n:'Holmium',c:'lanthanide',g:13,p:6,gr:13,pr:'f',m:164.93,el:'[Xe]4f¹¹6s²',ek:'1461',eb:'2720',dn:8.8,y:1878,n1:'Marc Delafontaine'},
      {z:68,s:'Er',n:'Erbium',c:'lanthanide',g:14,p:6,gr:14,pr:'f',m:167.259,el:'[Xe]4f¹²6s²',ek:'1497',eb:'2868',dn:9.07,y:1842,n1:'Carl Gustaf Mosander'},
      {z:69,s:'Tm',n:'Thulium',c:'lanthanide',g:15,p:6,gr:15,pr:'f',m:168.934,el:'[Xe]4f¹³6s²',ek:'1545',eb:'1947',dn:9.32,y:1879,n1:'Per Teodor Cleve'},
      {z:70,s:'Yb',n:'Ytterbium',c:'lanthanide',g:16,p:6,gr:16,pr:'f',m:173.04,el:'[Xe]4f¹⁴6s²',ek:'819',eb:'1196',dn:6.9,y:1878,n1:'Jean Charles Galissard'},
      {z:71,s:'Lu',n:'Lutetium',c:'lanthanide',g:17,p:6,gr:17,pr:'f',m:174.967,el:'[Xe]4f¹⁴5d¹6s²',ek:'1652',eb:'3402',dn:9.84,y:1907,n1:'Georges Urbain'},
      {z:72,s:'Hf',n:'Hafnium',c:'transition',g:4,p:6,gr:4,pr:'d',m:178.49,el:'[Xe]4f¹⁴5d²6s²',ek:'2227',eb:'4602',dn:13.31,y:1923,n1:'Dirk Coster'},
      {z:73,s:'Ta',n:'Tantalum',c:'transition',g:5,p:6,gr:5,pr:'d',m:180.948,el:'[Xe]4f¹⁴5d³6s²',ek:'2996',eb:'5425',dn:16.65,y:1802,n1:'Anders Gustaf Ekeberg'},
      {z:74,s:'W',n:'Tungsten',c:'transition',g:6,p:6,gr:6,pr:'d',m:183.84,el:'[Xe]4f¹⁴5d⁴6s²',ek:'3410',eb:'5660',dn:19.35,y:1783,n1:'Juan José Elhuyar'},
      {z:75,s:'Re',n:'Rhenium',c:'transition',g:7,p:6,gr:7,pr:'d',m:186.207,el:'[Xe]4f¹⁴5d⁵6s²',ek:'3180',eb:'5627',dn:21.02,y:1925,n1:'Walter Noddack'},
      {z:76,s:'Os',n:'Osmium',c:'transition',g:8,p:6,gr:8,pr:'d',m:190.23,el:'[Xe]4f¹⁴5d⁶6s²',ek:'3045',eb:'5027',dn:22.59,y:1803,n1:'Smithson Tennant'},
      {z:77,s:'Ir',n:'Iridium',c:'transition',g:9,p:6,gr:9,pr:'d',m:192.217,el:'[Xe]4f¹⁴5d⁷6s²',ek:'2410',eb:'4130',dn:22.56,y:1803,n1:'Smithson Tennant'},
      {z:78,s:'Pt',n:'Platinum',c:'transition',g:10,p:6,gr:10,pr:'d',m:195.078,el:'[Xe]4f¹⁴5d⁹6s¹',ek:'1772',eb:'3827',dn:21.45,y:1735,n1:'Antonio de Ulloa'},
      {z:79,s:'Au',n:'Gold',c:'transition',g:11,p:6,gr:11,pr:'d',m:196.967,el:'[Xe]4f¹⁴5d¹⁰6s¹',ek:'1064',eb:'2807',dn:19.3,y:3000,n1:'Prehistoric'},
      {z:80,s:'Hg',n:'Mercury',c:'transition',g:12,p:6,gr:12,pr:'d',m:200.59,el:'[Xe]4f¹⁴5d¹⁰6s²',ek:'-39',eb:'357',dn:13.53,y:1500,n1:'Prehistoric'},
      {z:81,s:'Tl',n:'Thallium',c:'post-transition',g:13,p:6,gr:13,pr:'p',m:204.383,el:'[Xe]4f¹⁴5d¹⁰6s²6p¹',ek:'303',eb:'1457',dn:11.85,y:1861,n1:'William Crookes'},
      {z:82,s:'Pb',n:'Lead',c:'post-transition',g:14,p:6,gr:14,pr:'p',m:207.2,el:'[Xe]4f¹⁴5d¹⁰6s²6p²',ek:'328',eb:'1740',dn:11.35,y:3000,n1:'Prehistoric'},
      {z:83,s:'Bi',n:'Bismuth',c:'post-transition',g:15,p:6,gr:15,pr:'p',m:208.98,el:'[Xe]4f¹⁴5d¹⁰6s²6p³',ek:'271',eb:'1560',dn:9.78,y:1753,n1:'Claude Geoffroy'},
      {z:84,s:'Po',n:'Polonium',c:'post-transition',g:16,p:6,gr:16,pr:'p',m:209,el:'[Xe]4f¹⁴5d¹⁰6s²6p⁴',ek:'254',eb:'962',dn:9.32,y:1898,n1:'Marie Curie'},
      {z:85,s:'At',n:'Astatine',c:'halogen',g:17,p:6,gr:17,pr:'p',m:210,el:'[Xe]4f¹⁴5d¹⁰6s²6p⁵',ek:'302',eb:'337',dn:7,y:1940,n1:'Dale R. Corson'},
      {z:86,s:'Rn',n:'Radon',c:'noble-gas',g:18,p:6,gr:6,pr:'p',m:222,el:'[Xe]4f¹⁴5d¹⁰6s²6p⁶',ek:'-71',eb:'-62',dn:9.73,y:1900,n1:'Ernst Dorn'},
      {z:87,s:'Fr',n:'Francium',c:'alkali-metal',g:1,p:7,gr:7,pr:'s',m:223,el:'[Rn]7s¹',ek:'27',eb:'677',dn:1.87,y:1939,n1:'Marguerite Perey'},
      {z:88,s:'Ra',n:'Radium',c:'alkaline-earth',g:2,p:7,gr:7,pr:'s',m:226,el:'[Rn]7s²',ek:'700',eb:'1140',dn:5,y:1898,n1:'Marie Curie'},
      {z:89,s:'Ac',n:'Actinium',c:'actinide',g:3,p:7,gr:3,pr:'f',m:227,el:'[Rn]6d¹7s²',ek:'1050',eb:'3200',dn:10.07,y:1899,n1:'André-Louis Debierne'},
      {z:90,s:'Th',n:'Thorium',c:'actinide',g:4,p:7,gr:4,pr:'f',m:232.038,el:'[Rn]6d²7s²',ek:'1750',eb:'4790',dn:11.72,y:1828,n1:'Jöns Jacob Berzelius'},
      {z:91,s:'Pa',n:'Protactinium',c:'actinide',g:5,p:7,gr:5,pr:'f',m:231.036,el:'[Rn]5f²6d¹7s²',ek:'1568',eb:'4027',dn:15.37,y:1917,n1:'Otto Hahn'},
      {z:92,s:'U',n:'Uranium',c:'actinide',g:6,p:7,gr:6,pr:'f',m:238.029,el:'[Rn]5f³6d¹7s²',ek:'1132',eb:'3818',dn:18.95,y:1789,n1:'Martin Heinrich Klaproth'},
      {z:93,s:'Np',n:'Neptunium',c:'actinide',g:7,p:7,gr:7,pr:'f',m:237,el:'[Rn]5f⁴6d¹7s²',ek:'640',eb:'3902',dn:20.45,y:1940,n1:'Edwin McMillan'},
      {z:94,s:'Pu',n:'Plutonium',c:'actinide',g:8,p:7,gr:8,pr:'f',m:244,el:'[Rn]5f⁶7s²',ek:'640',eb:'3235',dn:19.84,y:1940,n1:'Glenn T. Seaborg'},
      {z:95,s:'Am',n:'Americium',c:'actinide',g:9,p:7,gr:9,pr:'f',m:243,el:'[Rn]5f⁷7s²',ek:'994',eb:'2610',dn:13.67,y:1944,n1:'Glenn T. Seaborg'},
      {z:96,s:'Cm',n:'Curium',c:'actinide',g:10,p:7,gr:10,pr:'f',m:247,el:'[Rn]5f⁷6d¹7s²',ek:'1340',eb:'3110',dn:13.51,y:1944,n1:'Glenn T. Seaborg'},
      {z:97,s:'Bk',n:'Berkelium',c:'actinide',g:11,p:7,gr:11,pr:'f',m:247,el:'[Rn]5f⁹7s²',ek:'986',eb:'2627',dn:14.78,y:1949,n1:'Glenn T. Seaborg'},
      {z:98,s:'Cf',n:'Californium',c:'actinide',g:12,p:7,gr:12,pr:'f',m:251,el:'[Rn]5f¹⁰7s²',ek:'900',eb:'1470',dn:15.1,y:1950,n1:'Glenn T. Seaborg'},
      {z:99,s:'Es',n:'Einsteinium',c:'actinide',g:13,p:7,gr:13,pr:'f',m:252,el:'[Rn]5f¹¹7s²',ek:'860',eb:'996',dn:13.5,y:1952,n1:'Albert Ghiorso'},
      {z:100,s:'Fm',n:'Fermium',c:'actinide',g:14,p:7,gr:14,pr:'f',m:257,el:'[Rn]5f¹²7s²',ek:'1527',eb:'N/A',dn:9.7,y:1952,n1:'Albert Ghiorso'},
      {z:101,s:'Md',n:'Mendelevium',c:'actinide',g:15,p:7,gr:15,pr:'f',m:258,el:'[Rn]5f¹³7s²',ek:'827',eb:'N/A',dn:10.3,y:1955,n1:'Albert Ghiorso'},
      {z:102,s:'No',n:'Nobelium',c:'actinide',g:16,p:7,gr:16,pr:'f',m:259,el:'[Rn]5f¹⁴7s²',ek:'827',eb:'N/A',dn:9.9,y:1958,n1:'Albert Ghiorso'},
      {z:103,s:'Lr',n:'Lawrencium',c:'actinide',g:17,p:7,gr:17,pr:'f',m:262,el:'[Rn]5f¹⁴7s²7p¹',ek:'1627',eb:'N/A',dn:9.84,y:1961,n1:'Albert Ghiorso'},
      {z:104,s:'Rf',n:'Rutherfordium',c:'transition',g:4,p:7,gr:4,pr:'d',m:261,el:'[Rn]5f¹⁴6d²7s²',ek:'2100',eb:'5500',dn:12.1,y:1964,n1:'Georgy Flyorov'},
      {z:105,s:'Db',n:'Dubnium',c:'transition',g:5,p:7,gr:5,pr:'d',m:262,el:'[Rn]5f¹⁴6d³7s²',ek:'N/A',eb:'N/A',dn:12.4,y:1967,n1:'Georgy Flyorov'},
      {z:106,s:'Sg',n:'Seaborgium',c:'transition',g:6,p:7,gr:6,pr:'d',m:263,el:'[Rn]5f¹⁴6d⁴7s²',ek:'N/A',eb:'N/A',dn:13.6,y:1974,n1:'Albert Ghiorso'},
      {z:107,s:'Bh',n:'Bohrium',c:'transition',g:7,p:7,gr:7,pr:'d',m:262,el:'[Rn]5f¹⁴6d⁵7s²',ek:'N/A',eb:'N/A',dn:13.6,y:1976,n1:'Georgy Flyorov'},
      {z:108,s:'Hs',n:'Hassium',c:'transition',g:8,p:7,gr:8,pr:'d',m:265,el:'[Rn]5f¹⁴6d⁶7s²',ek:'N/A',eb:'N/A',dn:13.6,y:1984,n1:'Peter Armbruster'},
      {z:109,s:'Mt',n:'Meitnerium',c:'transition',g:9,p:7,gr:9,pr:'d',m:266,el:'[Rn]5f¹⁴6d⁷7s²',ek:'N/A',eb:'N/A',dn:13.6,y:1982,n1:'Peter Armbruster'},
      {z:110,s:'Ds',n:'Darmstadtium',c:'transition',g:10,p:7,gr:10,pr:'d',m:269,el:'[Rn]5f¹⁴6d⁸7s²',ek:'N/A',eb:'N/A',dn:13.6,y:1994,n1:'Peter Armbruster'},
      {z:111,s:'Rg',n:'Roentgenium',c:'transition',g:11,p:7,gr:11,pr:'d',m:272,el:'[Rn]5f¹⁴6d⁹7s²',ek:'N/A',eb:'N/A',dn:13.6,y:1994,n1:'Peter Armbruster'},
      {z:112,s:'Cn',n:'Copernicium',c:'transition',g:12,p:7,gr:12,pr:'d',m:285,el:'[Rn]5f¹⁴6d¹⁰7s²',ek:'N/A',eb:'N/A',dn:13.6,y:1996,n1:'Peter Armbruster'},
      {z:113,s:'Nh',n:'Nihonium',c:'post-transition',g:13,p:7,gr:13,pr:'p',m:284,el:'[Rn]5f¹⁴6d¹⁰7s²7p¹',ek:'N/A',eb:'N/A',dn:13.6,y:2003,n1:'Kosuke Morita'},
      {z:114,s:'Fl',n:'Flerovium',c:'post-transition',g:14,p:7,gr:14,pr:'p',m:289,el:'[Rn]5f¹⁴6d¹⁰7s²7p²',ek:'N/A',eb:'N/A',dn:13.6,y:1998,n1:'Georgy Flyorov'},
      {z:115,s:'Mc',n:'Moscovium',c:'post-transition',g:15,p:7,gr:15,pr:'p',m:288,el:'[Rn]5f¹⁴6d¹⁰7s²7p³',ek:'N/A',eb:'N/A',dn:13.6,y:2003,n1:'Kosuke Morita'},
      {z:116,s:'Lv',n:'Livermorium',c:'post-transition',g:16,p:7,gr:16,pr:'p',m:293,el:'[Rn]5f¹⁴6d¹⁰7s²7p⁴',ek:'N/A',eb:'N/A',dn:13.6,y:2000,n1:'Georgy Flyorov'},
      {z:117,s:'Ts',n:'Tennessine',c:'halogen',g:17,p:7,gr:17,pr:'p',m:294,el:'[Rn]5f¹⁴6d¹⁰7s²7p⁵',ek:'N/A',eb:'N/A',dn:13.6,y:2010,n1:'Yuri Oganessian'},
      {z:118,s:'Og',n:'Oganesson',c:'noble-gas',g:18,p:7,gr:7,pr:'p',m:294,el:'[Rn]5f¹⁴6d¹⁰7s²7p⁶',ek:'N/A',eb:'N/A',dn:13.6,y:2006,n1:'Yuri Oganessian'}
    ];
  }

  function getElementPositions() {
    return {
      1:[0,0], 2:[0,17], 3:[1,0], 4:[1,1], 5:[1,12], 6:[1,13], 7:[1,14], 8:[1,15], 9:[1,16], 10:[1,17],
      11:[2,0], 12:[2,1], 13:[2,12], 14:[2,13], 15:[2,14], 16:[2,15], 17:[2,16], 18:[2,17],
      19:[3,0], 20:[3,1], 21:[3,2], 22:[3,3], 23:[3,4], 24:[3,5], 25:[3,6], 26:[3,7], 27:[3,8], 28:[3,9], 29:[3,10], 30:[3,11], 31:[3,12], 32:[3,13], 33:[3,14], 34:[3,15], 35:[3,16], 36:[3,17],
      37:[4,0], 38:[4,1], 39:[4,2], 40:[4,3], 41:[4,4], 42:[4,5], 43:[4,6], 44:[4,7], 45:[4,8], 46:[4,9], 47:[4,10], 48:[4,11], 49:[4,12], 50:[4,13], 51:[4,14], 52:[4,15], 53:[4,16], 54:[4,17],
      55:[5,0], 56:[5,1], 57:[5,2], 72:[5,3], 73:[5,4], 74:[5,5], 75:[5,6], 76:[5,7], 77:[5,8], 78:[5,9], 79:[5,10], 80:[5,11], 81:[5,12], 82:[5,13], 83:[5,14], 84:[5,15], 85:[5,16], 86:[5,17],
      87:[6,0], 88:[6,1], 89:[6,2], 104:[6,3], 105:[6,4], 106:[6,5], 107:[6,6], 108:[6,7], 109:[6,8], 110:[6,9], 111:[6,10], 112:[6,11], 113:[6,12], 114:[6,13], 115:[6,14], 116:[6,15], 117:[6,16], 118:[6,17],
      58:[8,2], 59:[8,3], 60:[8,4], 61:[8,5], 62:[8,6], 63:[8,7], 64:[8,8], 65:[8,9], 66:[8,10], 67:[8,11], 68:[8,12], 69:[8,13], 70:[8,14], 71:[8,15],
      90:[9,2], 91:[9,3], 92:[9,4], 93:[9,5], 94:[9,6], 95:[9,7], 96:[9,8], 97:[9,9], 98:[9,10], 99:[9,11], 100:[9,12], 101:[9,13], 102:[9,14], 103:[9,15]
    };
  }

  // ==================== DOM REFS ====================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);
  const $id = (id) => document.getElementById(id);

  // ==================== TOAST SYSTEM ====================
  const Toast = {
    container: null,
    init() {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    },
    show(message, type = 'info', duration = 4000) {
      const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
      const toast = document.createElement('div');
      toast.className = `toast ${type}`;
      toast.innerHTML = `
        <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.classList.add('removing');setTimeout(()=>this.parentElement.remove(),400)">✕</button>
      `;
      this.container.appendChild(toast);
      setTimeout(() => {
        if (toast.parentElement) {
          toast.classList.add('removing');
          setTimeout(() => toast.remove(), 400);
        }
      }, duration);
    },
    success(msg) { this.show(msg, 'success'); },
    error(msg) { this.show(msg, 'error'); },
    info(msg) { this.show(msg, 'info'); },
    warning(msg) { this.show(msg, 'warning'); }
  };

  // ==================== PARTICLES ====================
  function setupParticles() {
    const canvas = document.createElement('canvas');
    canvas.id = 'particlesCanvas';
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function createParticles(count = 60) {
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 3 + 1,
          speedX: (Math.random() - 0.5) * 0.5,
          speedY: (Math.random() - 0.5) * 0.5,
          opacity: Math.random() * 0.5 + 0.2,
          color: ['#6c5ce7', '#fd79a8', '#00cec9', '#a29bfe'][Math.floor(Math.random() * 4)]
        });
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();
        ctx.globalAlpha = 1;
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[j].x - p.x;
          const dy = particles[j].y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = 0.08 * (1 - dist / 120);
            ctx.lineWidth = 0.5;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      });
      animId = requestAnimationFrame(animate);
    }

    resize();
    createParticles();
    animate();
    window.addEventListener('resize', () => { resize(); createParticles(); });
    return () => { cancelAnimationFrame(animId); };
  }

  // ==================== ROUTER ====================
  function getRoute() {
    return window.location.hash.replace('#', '') || '/';
  }

  function navigate(path) {
    window.location.hash = path;
  }

  function handleRoute() {
    const path = getRoute();
    state.currentPage = path.split('/')[1] || 'home';
    render(path);
    updateActiveNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateActiveNav() {
    $$('.nav-link').forEach(link => {
      const href = link.getAttribute('data-route');
      link.classList.toggle('active', href === getRoute());
    });
  }

  // ==================== RENDER ENGINE ====================
  function render(path) {
    const app = $id('app');
    const parts = path.split('/').filter(Boolean);

    if (!state.user && path !== '/login' && path !== '/register' && path !== '/') {
      navigate('/login');
      return;
    }

    switch (parts[0] || 'home') {
      case '': case 'home': renderHome(app); break;
      case 'login': renderAuth(app, 'login'); break;
      case 'register': renderAuth(app, 'register'); break;
      case 'dashboard': renderDashboard(app); break;
      case 'quiz': renderQuiz(app, parts[1]); break;
      case 'leaderboard': renderLeaderboard(app); break;
      case 'study': renderStudyMode(app); break;
      case 'achievements': renderAchievements(app); break;
      case 'periodic-table': renderPeriodicTable(app); break;
      case 'human-body': renderHumanBody(app); break;
      case 'experiments': renderExperiments(app); break;
      default: renderHome(app);
    }
  }

  // ==================== HOME PAGE ====================
  function renderHome(container) {
    container.innerHTML = `
      <section class="hero-section">
        <div class="hero-shapes">
          <div class="hero-shape"></div>
          <div class="hero-shape"></div>
          <div class="hero-shape"></div>
          <div class="hero-shape"></div>
        </div>
        <div class="hero-content">
          <div class="hero-badge animate-fade-up">📚 Nền tảng học tập KHTN hàng đầu</div>
          <h1 class="hero-title animate-fade-up stagger-1">Khám Phá Khoa Học<br>Tự Nhiên THCS</h1>
          <p class="hero-subtitle animate-fade-up stagger-2">Học Hóa Học, Vật Lý và Sinh Học qua các bài trắc nghiệm, mô phỏng tương tác,<br>bảng tuần hoàn 118 nguyên tố và giải phẫu cơ thể người!</p>
          <div class="hero-cta animate-fade-up stagger-3">
            ${state.user
              ? `<button class="btn btn-primary btn-lg" onclick="App.navigate('/dashboard')">📊 Vào học ngay</button>
                 <button class="btn btn-outline btn-lg" onclick="App.navigate('/study')">📖 Học bài</button>
                 <button class="btn btn-ghost btn-lg" onclick="App.navigate('/leaderboard')">🏆 Xếp hạng</button>`
              : `<button class="btn btn-primary btn-lg" onclick="App.navigate('/register')">🚀 Bắt đầu ngay</button>
                 <button class="btn btn-ghost btn-lg" onclick="App.navigate('/login')">🔑 Đăng nhập</button>`
            }
          </div>
          <div class="hero-stats animate-fade-up stagger-4">
            <div class="hero-stat">
              <div class="hero-stat-number">150+</div>
              <div class="hero-stat-label">Câu hỏi trắc nghiệm</div>
            </div>
            <div class="hero-stat">
              <div class="hero-stat-number">3</div>
              <div class="hero-stat-label">Môn học</div>
            </div>
            <div class="hero-stat">
              <div class="hero-stat-number">118</div>
              <div class="hero-stat-label">Nguyên tố hóa học</div>
            </div>
            <div class="hero-stat">
              <div class="hero-stat-number">8</div>
              <div class="hero-stat-label">Thí nghiệm tương tác</div>
            </div>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="section-header">
          <h2 class="section-title animate-fade-up">Chọn Môn Học</h2>
          <p class="section-subtitle animate-fade-up stagger-1">Bắt đầu hành trình khám phá thế giới khoa học tự nhiên</p>
        </div>
        <div class="subject-grid">
          ${state.subjects.map((s, i) => `
            <a class="subject-card animate-fade-up stagger-${i + 1}" onclick="event.preventDefault();App.startQuiz('${s.id}')" href="#/quiz/${s.id}">
              <div class="subject-card-icon">${s.icon}</div>
              <h3 class="subject-card-title">${s.name}</h3>
              <p class="subject-card-desc">${s.desc}</p>
              <div class="subject-card-meta">
                <span>📝 <strong>${s.questions}</strong> câu hỏi</span>
                <span>⏱️ <strong>15</strong> phút</span>
                <span>${state.user ? '▶️ Bắt đầu' : '🔑 Đăng nhập để học'}</span>
              </div>
            </a>
          `).join('')}
        </div>
        <div class="feature-grid">
          <div class="feature-card" onclick="App.navigate('/periodic-table')">
            <div class="feature-icon">🧪</div>
            <h3>Bảng Tuần Hoàn</h3>
            <p>118 nguyên tố hóa học với thông tin chi tiết</p>
          </div>
          <div class="feature-card" onclick="App.navigate('/human-body')">
            <div class="feature-icon">🧬</div>
            <h3>Giải Phẫu Người</h3>
            <p>Khám phá 11 hệ cơ quan trong cơ thể</p>
          </div>
          <div class="feature-card" onclick="App.navigate('/experiments')">
            <div class="feature-icon">🔬</div>
            <h3>Thí Nghiệm Ảo</h3>
            <p>8 thí nghiệm vật lý tương tác trực quan</p>
          </div>
          <div class="feature-card" onclick="App.navigate('/study')">
            <div class="feature-icon">📖</div>
            <h3>Học Bài</h3>
            <p>Flashcard thông minh với câu hỏi có đáp án</p>
          </div>
        </div>
      </section>
    `;
  }

  // ==================== AUTH ====================
  function renderAuth(container, mode) {
    const isLogin = mode === 'login';
    container.innerHTML = `
      <div class="auth-container">
        <div class="auth-card animate-scale-in">
          <div class="auth-header">
            <div class="auth-logo">🔬</div>
            <h2 class="auth-title">${isLogin ? 'Chào mừng trở lại!' : 'Tạo tài khoản'}</h2>
            <p class="auth-subtitle">${isLogin ? 'Đăng nhập để tiếp tục học tập' : 'Tham gia học tập cùng chúng tôi'}</p>
          </div>
          <form id="authForm" onsubmit="return false">
            ${!isLogin ? `
              <div class="form-group">
                <label class="form-label" for="fullName">Họ và tên</label>
                <input class="form-input" id="fullName" type="text" placeholder="Nhập họ và tên của bạn" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="regEmail">Email</label>
                <input class="form-input" id="regEmail" type="email" placeholder="Nhập email (không bắt buộc)">
              </div>
            ` : ''}
            <div class="form-group">
              <label class="form-label" for="username">Tên đăng nhập</label>
              <input class="form-input" id="username" type="text" placeholder="Nhập tên đăng nhập" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="password">Mật khẩu</label>
              <div class="input-wrapper">
                <input class="form-input" id="password" type="password" placeholder="Nhập mật khẩu" required>
              </div>
            </div>
            ${!isLogin ? `
              <div class="form-group">
                <label class="form-label" for="confirmPassword">Xác nhận mật khẩu</label>
                <div class="input-wrapper">
                  <input class="form-input" id="confirmPassword" type="password" placeholder="Nhập lại mật khẩu" required>
                </div>
              </div>
            ` : ''}
            <button type="submit" class="btn btn-primary btn-lg" style="width:100%">
              ${isLogin ? '🔑 Đăng nhập' : '🚀 Đăng ký'}
            </button>
          </form>
          <div class="form-footer">
            ${isLogin
              ? `Chưa có tài khoản? <a onclick="App.navigate('/register')">Đăng ký ngay</a>`
              : `Đã có tài khoản? <a onclick="App.navigate('/login')">Đăng nhập</a>`
            }
          </div>
        </div>
      </div>
    `;

    const form = $id('authForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = $id('username').value.trim();
      const password = $id('password').value;

      if (!username || !password) {
        Toast.error('Vui lòng điền đầy đủ thông tin');
        return;
      }

      if (!isLogin) {
        const fullName = $id('fullName').value.trim();
        const confirmPassword = $id('confirmPassword').value;
        if (!fullName) { Toast.error('Vui lòng nhập họ tên'); return; }
        if (password !== confirmPassword) { Toast.error('Mật khẩu xác nhận không khớp'); return; }
        if (password.length < 6) { Toast.error('Mật khẩu phải có ít nhất 6 ký tự'); return; }

        try {
          const res = await API.register({ username, password, fullname: fullName });
          if (res.success) {
            Toast.success('Đăng ký thành công! Hãy đăng nhập');
            navigate('/login');
          } else {
            Toast.error(res.message || 'Đăng ký thất bại');
          }
        } catch (e) {
          Toast.error('Lỗi kết nối đến máy chủ');
        }
      } else {
        try {
          const res = await API.login({ username, password });
          if (res.success) {
            state.user = res.user;
            localStorage.setItem('khtn-user', JSON.stringify(res.user));
            Toast.success(`Chào mừng ${res.user.fullName || res.user.username}!`);
            navigate('/dashboard');
          } else {
            Toast.error(res.message || 'Sai tên đăng nhập hoặc mật khẩu');
          }
        } catch (e) {
          Toast.error('Lỗi kết nối đến máy chủ');
        }
      }
    });
  }

  // ==================== DASHBOARD ====================
  async function renderDashboard(container) {
    container.innerHTML = `
      <div class="dashboard-container">
        <div class="dashboard-header">
          <div class="dashboard-welcome">
            <h1 class="animate-fade-up">📊 Dashboard</h1>
            <p class="animate-fade-up stagger-1">Chào mừng ${state.user?.fullName || state.user?.username || 'bạn'}! Tiếp tục học tập nhé!</p>
          </div>
          <div class="dashboard-actions">
            <button class="btn btn-secondary" onclick="App.startQuiz('hoa-hoc')">📝 Làm bài ngay</button>
            <button class="btn btn-ghost" onclick="App.navigate('/achievements')">🎯 Thành tích</button>
          </div>
        </div>
        <div class="dashboard-grid" id="statsGrid">
          <div class="dashboard-card animate-fade-up stagger-1">
            <div class="dashboard-card-icon" style="background:rgba(108,92,231,0.15);color:var(--primary)">📝</div>
            <div class="dashboard-card-value">0</div>
            <div class="dashboard-card-label">Bài đã làm</div>
          </div>
          <div class="dashboard-card animate-fade-up stagger-2">
            <div class="dashboard-card-icon" style="background:rgba(0,184,148,0.15);color:var(--success)">✅</div>
            <div class="dashboard-card-value">0%</div>
            <div class="dashboard-card-label">Điểm trung bình</div>
          </div>
          <div class="dashboard-card animate-fade-up stagger-3">
            <div class="dashboard-card-icon" style="background:rgba(253,121,168,0.15);color:var(--secondary)">🏆</div>
            <div class="dashboard-card-value">0</div>
            <div class="dashboard-card-label">Điểm cao nhất</div>
          </div>
          <div class="dashboard-card animate-fade-up stagger-4">
            <div class="dashboard-card-icon" style="background:rgba(0,206,201,0.15);color:var(--accent)">📈</div>
            <div class="dashboard-card-value">0</div>
            <div class="dashboard-card-label">Câu đã làm</div>
          </div>
        </div>
        <!-- Subject Progress Bars -->
        <div class="dashboard-section animate-fade-up stagger-2">
          <h3>📚 Tiến độ từng môn</h3>
          <div class="subject-progress" id="subjectProgress">
            ${state.subjects.map(s => `
              <div class="subject-progress-item">
                <div class="subject-progress-header">
                  <span>${s.icon} ${s.name}</span>
                  <span class="subject-progress-pct">0%</span>
                </div>
                <div class="progress-bar-track">
                  <div class="progress-bar-fill" data-subject="${s.id}" style="width:0%;background:${s.color}"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="dashboard-history animate-fade-up stagger-3">
          <div class="dashboard-history-header">📋 Lịch sử bài làm</div>
          <div class="history-list" id="historyList">
            <div style="text-align:center;padding:40px;color:var(--text-light)">⏳ Đang tải lịch sử...</div>
          </div>
        </div>
      </div>
    `;

    try {
      const [statsRes, historyRes] = await Promise.all([
        API.getStats(),
        API.getHistory()
      ]);

      if (statsRes.success) {
        const s = statsRes.data;
        const cards = $$('.dashboard-card-value');
        if (cards[0]) cards[0].textContent = s.totalQuizzes || 0;
        if (cards[1]) cards[1].textContent = (s.averageScore || 0) + '%';
        if (cards[2]) cards[2].textContent = (s.highestScore || 0) + '%';
        if (cards[3]) cards[3].textContent = s.totalQuestions || 0;

        // Update subject progress
        if (s.subjectProgress) {
          Object.entries(s.subjectProgress).forEach(([subjectId, data]) => {
            const bar = $(`.progress-bar-fill[data-subject="${subjectId}"]`);
            const pct = $(`.subject-progress-item:has([data-subject="${subjectId}"]) .subject-progress-pct`);
            if (bar) bar.style.width = Math.min(data.accuracy || 0, 100) + '%';
            if (pct) pct.textContent = (data.accuracy || 0) + '%';
          });
        }
      }

      if (historyRes.success && historyRes.data) {
        const list = $id('historyList');
        if (historyRes.data.length === 0) {
          list.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-light)">📭 Chưa có bài làm nào. Hãy bắt đầu học ngay!</div>';
        } else {
          const subjectIcons = { 'hoa-hoc': { icon: '🧪', bg: 'rgba(9,132,227,0.15)' }, 'vat-ly': { icon: '⚡', bg: 'rgba(225,112,85,0.15)' }, 'sinh-hoc': { icon: '🧬', bg: 'rgba(0,184,148,0.15)' } };
          list.innerHTML = historyRes.data.map(h => {
            const sub = subjectIcons[h.subject] || { icon: '📚', bg: 'var(--bg-glass)' };
            const scoreClass = h.score >= 80 ? 'good' : h.score >= 50 ? 'ok' : 'bad';
            const subjectName = state.subjects.find(s => s.id === h.subject)?.name || h.subject;
            return `
              <div class="history-item">
                <div class="history-item-left">
                  <div class="history-subject-icon" style="background:${sub.bg}">${sub.icon}</div>
                  <div class="history-item-info">
                    <h4>${subjectName}</h4>
                    <p>${new Date(h.date).toLocaleDateString('vi-VN')} • ${h.correctAnswers}/${h.totalQuestions} câu đúng</p>
                  </div>
                </div>
                <div class="history-item-score">
                  <div class="history-item-score-value ${scoreClass}">${h.score}%</div>
                  <div class="history-item-score-label">${h.score >= 80 ? 'Xuất sắc' : h.score >= 50 ? 'Khá' : 'Cần cố gắng'}</div>
                </div>
              </div>
            `;
          }).join('');
        }
      }
    } catch (e) {
      Toast.error('Không thể tải dữ liệu. Đảm bảo máy chủ đang chạy.');
    }
  }

  // ==================== QUIZ ====================
  async function startQuiz(subjectId) {
    if (!state.user) {
      Toast.info('Vui lòng đăng nhập để làm bài');
      navigate('/login');
      return;
    }
    navigate(`/quiz/${subjectId}`);
  }

  async function renderQuiz(container, subjectId) {
    if (!subjectId || !['hoa-hoc', 'vat-ly', 'sinh-hoc'].includes(subjectId)) {
      navigate('/');
      return;
    }

    state.currentSubject = subjectId;
    state.currentQuestionIndex = 0;
    state.userAnswers = {};
    state.quizSubmitted = false;
    state.results = null;
    state.quizTimer = 0;

    const subject = state.subjects.find(s => s.id === subjectId);
    container.innerHTML = `
      <div class="quiz-container">
        <div class="quiz-header animate-fade-up">
          <div class="quiz-header-left">
            <button class="quiz-back-btn" onclick="App.navigate('/dashboard')">←</button>
            <h2 class="quiz-title">${subject?.icon || '📚'} ${subject?.name || 'Môn học'}</h2>
          </div>
          <div class="quiz-timer" id="quizTimer">⏱️ 00:00</div>
          <div class="quiz-progress">
            <span class="quiz-progress-text">0 / 0</span>
            <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:0%"></div></div>
          </div>
        </div>
        <div id="quizContent">
          <div style="text-align:center;padding:80px 0;color:var(--text-light)">
            <div style="font-size:3rem;margin-bottom:16px">⏳</div>
            <p>Đang tải câu hỏi...</p>
          </div>
        </div>
      </div>
    `;

    try {
      const res = await API.getQuestions(subjectId);
      if (res.success && res.questions && res.questions.length > 0) {
        state.questions = res.questions;
        startTimer();
        updateQuizProgress();
        renderQuestion();
      } else {
        $id('quizContent').innerHTML = `
          <div style="text-align:center;padding:80px 20px;background:var(--bg-card);border-radius:var(--radius-xl)">
            <div style="font-size:4rem;margin-bottom:16px">😅</div>
            <h3 style="margin-bottom:8px">Chưa có câu hỏi nào!</h3>
            <p style="color:var(--text-secondary);margin-bottom:24px">Bộ câu hỏi cho môn này đang được cập nhật.</p>
            <button class="btn btn-primary" onclick="App.navigate('/dashboard')">Quay lại</button>
          </div>
        `;
      }
    } catch (e) {
      Toast.error('Không thể tải câu hỏi. Kiểm tra kết nối máy chủ.');
      $id('quizContent').innerHTML = quizErrorHTML();
    }
  }

  function quizErrorHTML() {
    return `
      <div style="text-align:center;padding:80px 20px;background:var(--bg-card);border-radius:var(--radius-xl)">
        <div style="font-size:4rem;margin-bottom:16px">⚠️</div>
        <h3 style="margin-bottom:8px">Lỗi kết nối</h3>
        <p style="color:var(--text-secondary);margin-bottom:24px">Không thể kết nối đến máy chủ.</p>
        <button class="btn btn-primary" onclick="App.navigate('/dashboard')">Quay lại</button>
      </div>
    `;
  }

  function startTimer() {
    if (state.quizTimerInterval) clearInterval(state.quizTimerInterval);
    state.quizTimer = 0;
    state.quizTimerInterval = setInterval(() => {
      state.quizTimer++;
      const min = Math.floor(state.quizTimer / 60);
      const sec = state.quizTimer % 60;
      const el = $id('quizTimer');
      if (el) el.textContent = `⏱️ ${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
    }, 1000);
  }

  function stopTimer() {
    if (state.quizTimerInterval) {
      clearInterval(state.quizTimerInterval);
      state.quizTimerInterval = null;
    }
  }

  function updateQuizProgress() {
    const total = state.questions.length;
    const current = state.quizSubmitted ? total : state.currentQuestionIndex + 1;
    const pct = total > 0 ? Math.round((current / total) * 100) : 0;
    const text = document.querySelector('.quiz-progress-text');
    const fill = document.querySelector('.quiz-progress-fill');
    if (text) text.textContent = `${state.quizSubmitted ? total : state.currentQuestionIndex + 1} / ${total}`;
    if (fill) fill.style.width = `${Math.min(pct, 100)}%`;
  }

  function renderQuestion() {
    const content = $id('quizContent');
    const q = state.questions[state.currentQuestionIndex];
    if (!q) return;
    const letters = ['A', 'B', 'C', 'D'];
    const currentAnswer = state.userAnswers[q.id];
    const showResults = state.quizSubmitted;

    content.innerHTML = `
      <div class="quiz-question animate-fade-up">
        <div class="quiz-question-number">Câu ${state.currentQuestionIndex + 1}</div>
        <div class="quiz-question-text">${q.question}</div>
        <div class="quiz-options">
          ${q.options.map((opt, idx) => {
            const isSelected = currentAnswer === idx;
            const isCorrect = showResults && idx === q.correct;
            const isWrong = showResults && isSelected && idx !== q.correct;
            let cls = 'quiz-option';
            if (isSelected && !showResults) cls += ' selected';
            if (isCorrect && showResults) cls += ' correct';
            if (isWrong && showResults) cls += ' incorrect';
            return `
              <div class="${cls}" data-question-id="${q.id}" data-option-index="${idx}" onclick="App.selectAnswer('${q.id}', ${idx})">
                <div class="quiz-option-letter">${letters[idx]}</div>
                <div class="quiz-option-text">${opt}</div>
                ${showResults && isCorrect ? '<span style="margin-left:auto;font-size:1.2rem">✅</span>' : ''}
                ${showResults && isWrong ? '<span style="margin-left:auto;font-size:1.2rem">❌</span>' : ''}
              </div>
            `;
          }).join('')}
        </div>
        ${showResults && q.explain ? `<div class="quiz-explain">💡 ${q.explain}</div>` : ''}
      </div>
      ${showResults ? renderResult() : renderNavButtons()}
    `;
    updateQuizProgress();
  }

  function renderNavButtons() {
    const isFirst = state.currentQuestionIndex === 0;
    const isLast = state.currentQuestionIndex === state.questions.length - 1;
    const hasAnswered = state.userAnswers[state.questions[state.currentQuestionIndex]?.id] !== undefined;

    return `
      <div class="quiz-nav">
        <button class="btn btn-ghost" onclick="App.prevQuestion()" ${isFirst ? 'disabled' : ''}>
          ← Câu trước
        </button>
        <div style="display:flex;gap:8px;align-items:center">
          <span style="font-size:12px;color:var(--text-light)">
            Phím: <kbd>←</kbd> <kbd>→</kbd> để chuyển, <kbd>1</kbd>-<kbd>4</kbd> chọn đáp án
          </span>
          <button class="btn btn-outline ${hasAnswered ? 'btn-primary' : 'btn-ghost'}" onclick="App.submitQuiz()">
            📨 Nộp bài
          </button>
          <button class="btn btn-primary" onclick="App.nextQuestion()" ${isLast ? 'style=display:none' : ''}>
            Câu tiếp →
          </button>
        </div>
      </div>
    `;
  }

  function renderResult() {
    const total = state.questions.length;
    let correct = 0;
    state.questions.forEach(q => {
      if (state.userAnswers[q.id] === q.correct) correct++;
    });
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    const timeSpent = state.quizTimer;
    const min = Math.floor(timeSpent / 60);
    const sec = timeSpent % 60;
    const emoji = score >= 80 ? '🌟' : score >= 50 ? '💪' : '📚';
    const label = score >= 80 ? 'Xuất sắc!' : score >= 50 ? 'Khá tốt!' : 'Cố gắng thêm nhé!';

    // Show confetti for high scores
    if (score >= 80 && typeof launchConfettiFireworks === 'function') {
      setTimeout(() => {
        launchConfettiFireworks(60, window.innerWidth / 2, window.innerHeight / 3);
      }, 300);
    }

    return `
      <div class="quiz-result animate-scale-in">
        <span class="quiz-result-icon">${emoji}</span>
        <div class="quiz-result-score">${score}%</div>
        <div class="quiz-result-label">${label}</div>
        <div class="quiz-result-stats">
          <div class="quiz-result-stat">
            <div class="quiz-result-stat-value">${correct}/${total}</div>
            <div class="quiz-result-stat-label">Câu đúng</div>
          </div>
          <div class="quiz-result-stat">
            <div class="quiz-result-stat-value">${total - correct}</div>
            <div class="quiz-result-stat-label">Câu sai</div>
          </div>
          <div class="quiz-result-stat">
            <div class="quiz-result-stat-value">${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}</div>
            <div class="quiz-result-stat-label">Thời gian</div>
          </div>
          <div class="quiz-result-stat">
            <div class="quiz-result-stat-value">${Math.round((correct / Math.max(total, 1)) * 100)}%</div>
            <div class="quiz-result-stat-label">Tỉ lệ đúng</div>
          </div>
        </div>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="App.startQuiz('${state.currentSubject}')">🔄 Làm lại</button>
          <button class="btn btn-ghost" onclick="App.navigate('/dashboard')">📊 Về Dashboard</button>
          <button class="btn btn-outline" onclick="App.navigate('/study')">📖 Học bài</button>
          <button class="btn btn-outline" onclick="App.navigate('/leaderboard')">🏆 Xếp hạng</button>
        </div>
      </div>
    `;
  }

  function selectAnswer(questionId, optionIndex) {
    if (state.quizSubmitted) return;
    state.userAnswers[questionId] = optionIndex;
    const parent = document.querySelector(`.quiz-option[data-question-id="${questionId}"]`)?.closest('.quiz-options');
    if (parent) {
      parent.querySelectorAll('.quiz-option').forEach(el => el.classList.remove('selected'));
      parent.querySelector(`[data-option-index="${optionIndex}"]`)?.classList.add('selected');
    }
    const nav = document.querySelector('.quiz-nav');
    if (nav) {
      const submitBtn = nav.querySelector('.btn-outline');
      if (submitBtn) submitBtn.className = 'btn btn-primary';
    }
  }

  function nextQuestion() {
    if (state.currentQuestionIndex < state.questions.length - 1) {
      state.currentQuestionIndex++;
      renderQuestion();
    }
  }

  function prevQuestion() {
    if (state.currentQuestionIndex > 0) {
      state.currentQuestionIndex--;
      renderQuestion();
    }
  }

  async function submitQuiz() {
    if (state.quizSubmitted) return;
    const answered = Object.keys(state.userAnswers).length;
    const total = state.questions.length;

    if (answered < total) {
      const confirmed = confirm(`Bạn mới trả lời ${answered}/${total} câu. Bạn có muốn nộp bài không?`);
      if (!confirmed) return;
    }

    state.quizSubmitted = true;
    stopTimer();

    let correct = 0;
    state.questions.forEach(q => {
      if (state.userAnswers[q.id] === q.correct) correct++;
    });
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;

    try {
      await API.submitQuiz({
        subject: state.currentSubject,
        answers: state.userAnswers,
        score,
        totalQuestions: total,
        correctAnswers: correct,
        time_spent: state.quizTimer
      });
    } catch (e) {}

    renderQuestion();
    updateQuizProgress();
    Toast.success(`Hoàn thành! Điểm: ${score}%`);
  }

  // ==================== STUDY MODE ====================
  async function startStudyMode(subjectId) {
    if (!state.user) { Toast.info('Vui lòng đăng nhập'); navigate('/login'); return; }
    state.studyModeActive = true;
    navigate(`/study/${subjectId}`);
  }

  async function renderStudyMode(container) {
    const parts = window.location.hash.replace('#', '').split('/');
    const subjectId = parts[1];

    container.innerHTML = `
      <div class="dashboard-container">
        <div class="dashboard-header">
          <div class="dashboard-welcome">
            <h1 class="animate-fade-up">📖 Chế độ Học tập</h1>
            <p class="animate-fade-up stagger-1">Học với câu hỏi có đáp án và giải thích chi tiết</p>
          </div>
          <button class="btn btn-ghost" onclick="App.navigate('/study')">← Danh sách</button>
        </div>
        ${!subjectId ? renderStudySubjects() : renderStudyCards(container, subjectId)}
      </div>
    `;
  }

  function renderStudySubjects() {
    return `
      <div class="study-subjects-grid">
        ${state.subjects.map(s => `
          <div class="study-subject-card" onclick="App.startStudyMode('${s.id}')">
            <div class="study-subject-icon" style="background:${s.color}22;color:${s.color};font-size:3rem">${s.icon}</div>
            <h3>${s.name}</h3>
            <p>Học với flashcards thông minh</p>
            <button class="btn btn-primary btn-sm">Bắt đầu →</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  async function renderStudyCards(container, subjectId) {
    const studyContent = $id('study-content') || container.querySelector('.dashboard-container');
    if (!studyContent) return;

    try {
      const res = await API.getStudyQuestions(subjectId, { limit: 20 });
      if (!res.success || !res.questions || res.questions.length === 0) {
        container.innerHTML += '<div style="text-align:center;padding:40px;color:var(--text-light)">📭 Chưa có câu hỏi học tập cho môn này.</div>';
        return;
      }

      state.studyCards = res.questions.map(q => ({
        ...q,
        flipped: false,
        showAnswer: false
      }));
      state.studyCardIndex = 0;

      container.innerHTML += `
        <div class="study-card-container">
          <div class="study-card-progress">Thẻ ${state.studyCardIndex + 1} / ${state.studyCards.length}</div>
          <div class="study-card" id="studyCard" onclick="App.flipStudyCard()">
            <div class="study-card-inner">
              <div class="study-card-front">
                <div class="study-card-number">❓ Câu hỏi</div>
                <div class="study-card-text">${state.studyCards[0].question}</div>
                <div class="study-card-hint">👆 Bấm để xem đáp án</div>
              </div>
              <div class="study-card-back">
                <div class="study-card-number">✅ Đáp án</div>
                <div class="study-card-options">
                  ${state.studyCards[0].options.map((opt, i) => {
                    const isCorrect = i === state.studyCards[0].correct;
                    return `<div class="study-card-option ${isCorrect ? 'correct-answer' : ''}">${String.fromCharCode(65 + i)}. ${opt} ${isCorrect ? '✅' : ''}</div>`;
                  }).join('')}
                </div>
                ${state.studyCards[0].explain ? `<div class="study-card-explain">💡 ${state.studyCards[0].explain}</div>` : ''}
                <div class="study-card-hint">👆 Bấm để ẩn đáp án</div>
              </div>
            </div>
          </div>
          <div class="study-card-nav">
            <button class="btn btn-ghost" onclick="App.prevStudyCard()" ${state.studyCardIndex === 0 ? 'disabled' : ''}>← Trước</button>
            <button class="btn btn-primary" onclick="App.nextStudyCard()">Sau →</button>
          </div>
        </div>
      `;
    } catch (e) {
      Toast.error('Không thể tải câu hỏi học tập');
    }
  }

  function flipStudyCard() {
    const card = $id('studyCard');
    if (card) card.classList.toggle('flipped');
  }

  function nextStudyCard() {
    if (state.studyCardIndex < state.studyCards.length - 1) {
      state.studyCardIndex++;
      const card = $id('studyCard');
      if (card) card.classList.remove('flipped');
      updateStudyCard();
    }
  }

  function prevStudyCard() {
    if (state.studyCardIndex > 0) {
      state.studyCardIndex--;
      const card = $id('studyCard');
      if (card) card.classList.remove('flipped');
      updateStudyCard();
    }
  }

  function updateStudyCard() {
    const card = state.studyCards[state.studyCardIndex];
    if (!card) return;
    const progress = document.querySelector('.study-card-progress');
    const front = document.querySelector('.study-card-front .study-card-text');
    const backOptions = document.querySelector('.study-card-back .study-card-options');
    const backExplain = document.querySelector('.study-card-back .study-card-explain');
    if (progress) progress.textContent = `Thẻ ${state.studyCardIndex + 1} / ${state.studyCards.length}`;
    if (front) front.textContent = card.question;
    if (backOptions) {
      backOptions.innerHTML = card.options.map((opt, i) => {
        const isCorrect = i === card.correct;
        return `<div class="study-card-option ${isCorrect ? 'correct-answer' : ''}">${String.fromCharCode(65 + i)}. ${opt} ${isCorrect ? '✅' : ''}</div>`;
      }).join('');
    }
    if (backExplain) {
      if (card.explain) {
        backExplain.textContent = '💡 ' + card.explain;
        backExplain.style.display = 'block';
      } else {
        backExplain.style.display = 'none';
      }
    }
  }

  // ==================== LEADERBOARD ====================
  async function renderLeaderboard(container) {
    container.innerHTML = `
      <div class="dashboard-container">
        <div class="dashboard-header">
          <div class="dashboard-welcome">
            <h1 class="animate-fade-up">🏆 Bảng Xếp Hạng</h1>
            <p class="animate-fade-up stagger-1">Xem thành tích của bạn và bạn bè</p>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-ghost" onclick="App.navigate('/dashboard')">← Quay lại</button>
          </div>
        </div>
        <div class="leaderboard-tabs">
          <button class="leaderboard-tab active" data-subject="all" onclick="App.loadLeaderboard('all')">🌐 Tổng</button>
          <button class="leaderboard-tab" data-subject="hoa-hoc" onclick="App.loadLeaderboard('hoa-hoc')">🧪 Hóa</button>
          <button class="leaderboard-tab" data-subject="vat-ly" onclick="App.loadLeaderboard('vat-ly')">⚡ Lý</button>
          <button class="leaderboard-tab" data-subject="sinh-hoc" onclick="App.loadLeaderboard('sinh-hoc')">🧬 Sinh</button>
        </div>
        <div class="leaderboard animate-fade-up" id="leaderboardContent">
          <div class="leaderboard-header">👥 Người dùng hàng đầu</div>
          <div id="leaderboardList">
            <div style="text-align:center;padding:40px;color:var(--text-light)">⏳ Đang tải...</div>
          </div>
        </div>
      </div>
    `;
    loadLeaderboard('all');
  }

  async function loadLeaderboard(subject) {
    $$('.leaderboard-tab').forEach(t => t.classList.toggle('active', t.dataset.subject === subject));
    const list = $id('leaderboardList');
    if (!list) return;
    list.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-light)">⏳ Đang tải...</div>';

    try {
      const res = await API.getLeaderboard(subject !== 'all' ? subject : undefined);
      if (res.success && res.leaderboard) {
        if (res.leaderboard.length === 0) {
          list.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-light)">📭 Chưa có dữ liệu xếp hạng.</div>';
        } else {
          list.innerHTML = res.leaderboard.map((u, i) => {
            const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : 'other';
            const initials = (u.fullName || u.username || '??').charAt(0).toUpperCase();
            const isMe = state.user?.username === u.username;
            return `
              <div class="leaderboard-item" style="${isMe ? 'background:var(--bg-glass);border:1px solid var(--primary);border-radius:var(--radius-lg);margin-top:8px' : ''}">
                <div class="leaderboard-rank ${rankClass}">${i + 1}</div>
                <div class="leaderboard-avatar" style="background:linear-gradient(135deg,${['#6c5ce7','#fd79a8','#00b894','#fdcb6e','#e17055','#0984e3'][i % 6]},#6c5ce7)">${initials}</div>
                <div class="leaderboard-name">${u.fullName || u.username} ${isMe ? '⭐' : ''}</div>
                <div class="leaderboard-score">
                  <span>${u.bestScore || 0} điểm</span>
                  <span style="font-size:11px;color:var(--text-light)">${u.accuracy || 0}% đúng</span>
                </div>
              </div>
            `;
          }).join('');
        }
      }
    } catch (e) {
      list.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-light)">⚠️ Không thể tải dữ liệu.</div>';
    }
  }

  // ==================== ACHIEVEMENTS ====================
  async function renderAchievements(container) {
    container.innerHTML = `
      <div class="dashboard-container">
        <div class="dashboard-header">
          <div class="dashboard-welcome">
            <h1 class="animate-fade-up">🎯 Thành Tích</h1>
            <p class="animate-fade-up stagger-1">Hoàn thành thử thách để mở khóa huy hiệu</p>
          </div>
          <button class="btn btn-ghost" onclick="App.navigate('/dashboard')">← Quay lại</button>
        </div>
        <div class="achievements-grid" id="achievementsGrid">
          <div style="text-align:center;padding:40px;color:var(--text-light)">⏳ Đang tải thành tích...</div>
        </div>
      </div>
    `;

    try {
      const res = await API.getAchievements();
      if (res.success && res.achievements) {
        const grid = $id('achievementsGrid');
        grid.innerHTML = res.achievements.map(a => `
          <div class="achievement-card ${a.earned ? 'earned' : 'locked'}">
            <div class="achievement-icon">${a.earned ? a.icon : '🔒'}</div>
            <div class="achievement-info">
              <h4>${a.name}</h4>
              <p>${a.description}</p>
            </div>
            <div class="achievement-status">${a.earned ? '✅ Đã đạt' : '🔒 Chưa đạt'}</div>
          </div>
        `).join('');
      }
    } catch (e) {
      Toast.error('Không thể tải thành tích');
    }
  }

  // ==================== PERIODIC TABLE ====================
  const elements = getElements();
  const elementCategoryClass = {
    'noble-gas': 'el-noble-gas', 'alkali-metal': 'el-alkali-metal', 'alkaline-earth': 'el-alkaline-earth',
    'transition': 'el-transition', 'post-transition': 'el-post-transition',
    'metalloid': 'el-metalloid', 'nonmetal': 'el-nonmetal', 'halogen': 'el-halogen',
    'lanthanide': 'el-lanthanide', 'actinide': 'el-actinide'
  };
  const elementPositions = getElementPositions();
  const elementCatNames = {
    'noble-gas': 'Khí hiếm', 'alkali-metal': 'Kim loại kiềm', 'alkaline-earth': 'Kiềm thổ',
    'transition': 'Kim loại chuyển tiếp', 'post-transition': 'Kim loại yếu',
    'metalloid': 'Á kim', 'nonmetal': 'Phi kim', 'halogen': 'Halogen',
    'lanthanide': 'Lanthanide', 'actinide': 'Actinide'
  };

  function renderPeriodicTable(container) {
    container.innerHTML = `
      <div class="dashboard-container pt-full">
        <div class="dashboard-header">
          <div class="dashboard-welcome">
            <h1 class="animate-fade-up">🧪 Bảng Tuần Hoàn 118 Nguyên Tố</h1>
            <p class="animate-fade-up stagger-1">Bấm vào nguyên tố để xem thông tin chi tiết</p>
          </div>
          <button class="btn btn-ghost" onclick="App.navigate('/')">← Quay lại</button>
        </div>
        <div class="pt-search-bar">
          <input type="text" id="ptSearchInput" class="form-input" placeholder="🔍 Tìm nguyên tố (tên/ký hiệu)..." oninput="App.filterPTElements(this.value)">
        </div>
        <div class="periodic-table-wrapper">
          <div class="periodic-table-grid" id="ptGrid"></div>
          <div class="pt-legend" id="ptLegend"></div>
        </div>
        <div class="element-detail-overlay" id="elemOverlay" onclick="App.closeElementDetail()"></div>
        <div class="element-detail-panel" id="elemPanel">
          <button class="element-detail-close" onclick="App.closeElementDetail()">✕</button>
          <div id="elemDetailContent"></div>
        </div>
      </div>
    `;

    buildPTGrid();
    buildPTLegend();
  }

  function buildPTGrid() {
    const grid = $id('ptGrid');
    if (!grid) return;
    let html = '';

    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 18; c++) {
        let elem = null;
        for (const [z, [pr, pc]] of Object.entries(elementPositions)) {
          if (pr === r && pc === c) {
            elem = elements.find(e => e.z === parseInt(z));
            break;
          }
        }
        if (elem) {
          const catClass = elementCategoryClass[elem.c] || 'el-unknown';
          html += `<div class="element-cell ${catClass}" onclick="App.showElementDetail(${elem.z})" data-z="${elem.z}" data-category="${elem.c}" data-symbol="${elem.s}" data-name="${elem.n.toLowerCase()}">
            <span class="el-number">${elem.z}</span>
            <span class="el-symbol">${elem.s}</span>
            <span class="el-name">${elem.n}</span>
          </div>`;
        } else if (r === 8 && c === 0) {
          html += `<div class="element-cell empty pt-label">*</div>`;
        } else if (r === 9 && c === 0) {
          html += `<div class="element-cell empty pt-label">**</div>`;
        } else if (r === 8 && c === 1) {
          html += `<div class="element-cell empty pt-label" style="font-size:8px">Lanthanide</div>`;
        } else if (r === 9 && c === 1) {
          html += `<div class="element-cell empty pt-label" style="font-size:8px">Actinide</div>`;
        } else {
          html += `<div class="element-cell empty"></div>`;
        }
      }
    }
    grid.innerHTML = html;
  }

  function buildPTLegend() {
    const legend = $id('ptLegend');
    if (!legend) return;
    const cats = [
      { key: 'noble-gas', label: 'Khí hiếm', cls: 'el-noble-gas' },
      { key: 'alkali-metal', label: 'Kim loại kiềm', cls: 'el-alkali-metal' },
      { key: 'alkaline-earth', label: 'Kiềm thổ', cls: 'el-alkaline-earth' },
      { key: 'transition', label: 'Chuyển tiếp', cls: 'el-transition' },
      { key: 'post-transition', label: 'Kim loại yếu', cls: 'el-post-transition' },
      { key: 'metalloid', label: 'Á kim', cls: 'el-metalloid' },
      { key: 'nonmetal', label: 'Phi kim', cls: 'el-nonmetal' },
      { key: 'halogen', label: 'Halogen', cls: 'el-halogen' },
      { key: 'lanthanide', label: 'Lanthanide', cls: 'el-lanthanide' },
      { key: 'actinide', label: 'Actinide', cls: 'el-actinide' }
    ];
    legend.innerHTML = cats.map(c => `<div class="pt-legend-item"><div class="pt-legend-color ${c.cls}"></div><span>${c.label}</span></div>`).join('');
  }

  function filterPTElements(query) {
    const q = query.toLowerCase().trim();
    $$('.element-cell:not(.empty)').forEach(el => {
      const symbol = el.dataset.symbol.toLowerCase();
      const name = el.dataset.name;
      const z = el.dataset.z;
      el.style.display = (!q || symbol.includes(q) || name.includes(q) || z === q) ? 'flex' : 'none';
    });
  }

  function showElementDetail(z) {
    const elem = elements.find(e => e.z === z);
    if (!elem) return;
    const catClass = elementCategoryClass[elem.c] || 'el-unknown';
    const content = $id('elemDetailContent');
    if (content) {
      content.innerHTML = `
        <div class="element-detail-header">
          <div class="element-detail-symbol ${catClass}">
            <span class="detail-el-num">${elem.z}</span>${elem.s}
          </div>
          <div class="element-detail-info">
            <h3>${elem.n}</h3>
            <div class="detail-subtitle">${elementCatNames[elem.c] || elem.c} | Chu kỳ ${elem.p} | Nhóm ${elem.gr}</div>
          </div>
        </div>
        <div class="element-detail-body">
          <div class="element-detail-item"><div class="detail-label">Ký hiệu</div><div class="detail-value">${elem.s}</div></div>
          <div class="element-detail-item"><div class="detail-label">Nguyên tử khối</div><div class="detail-value">${elem.m}</div></div>
          <div class="element-detail-item"><div class="detail-label">Cấu hình e</div><div class="detail-value" style="font-size:12px">${elem.el}</div></div>
          <div class="element-detail-item"><div class="detail-label">Phân loại</div><div class="detail-value">${elementCatNames[elem.c] || elem.c}</div></div>
          <div class="element-detail-item"><div class="detail-label">Nhiệt độ nóng chảy</div><div class="detail-value">${elem.ek}°C</div></div>
          <div class="element-detail-item"><div class="detail-label">Nhiệt độ sôi</div><div class="detail-value">${elem.eb}°C</div></div>
          <div class="element-detail-item"><div class="detail-label">Khối lượng riêng</div><div class="detail-value">${elem.dn} g/cm³</div></div>
          <div class="element-detail-item"><div class="detail-label">Năm phát hiện</div><div class="detail-value">${elem.y}</div></div>
          <div class="element-detail-item" style="grid-column:1/-1"><div class="detail-label">Người phát hiện</div><div class="detail-value">${elem.n1}</div></div>
        </div>
      `;
    }
    $id('elemPanel')?.classList.add('show');
    $id('elemOverlay')?.classList.add('show');
  }

  function closeElementDetail() {
    $id('elemPanel')?.classList.remove('show');
    $id('elemOverlay')?.classList.remove('show');
  }

  // ==================== HUMAN BODY ====================
  const bodySystemInfo = {
    'tổng quan': { desc: 'Cơ thể người gồm nhiều hệ cơ quan phối hợp với nhau để duy trì sự sống và hoạt động.' },
    'xương': { desc: 'Hệ xương gồm 206 chiếc xương, nâng đỡ cơ thể, bảo vệ nội tạng và tạo khung cho hệ cơ bám vào.' },
    'cơ': { desc: 'Hệ cơ gồm hơn 600 cơ, giúp cơ thể vận động, duy trì tư thế và sinh nhiệt.' },
    'tuần hoàn': { desc: 'Tim bơm máu qua mạch máu, vận chuyển oxy và chất dinh dưỡng đến các tế bào và mang chất thải đi.' },
    'hô hấp': { desc: 'Phổi trao đổi oxy từ không khí với carbon dioxide từ máu. Gồm mũi, khí quản, phế quản và phổi.' },
    'tiêu hóa': { desc: 'Biến thức ăn thành chất dinh dưỡng. Gồm miệng, thực quản, dạ dày, gan, tụy, ruột non và ruột già.' },
    'thần kinh': { desc: 'Não và tủy sống điều khiển mọi hoạt động của cơ thể. Dây thần kinh truyền tín hiệu đến các cơ quan.' },
    'bài tiết': { desc: 'Thận lọc máu, tạo nước tiểu. Bàng quang chứa nước tiểu trước khi thải ra ngoài.' },
    'nội tiết': { desc: 'Tuyến nội tiết sản xuất hormone điều khiển tăng trưởng, trao đổi chất, sinh sản và cảm xúc.' },
    'sinh dục': { desc: 'Cơ quan sinh sản chịu trách nhiệm duy trì nòi giống và sản xuất hormone sinh dục.' },
    'bạch huyết': { desc: 'Hệ bạch huyết giúp bảo vệ cơ thể khỏi bệnh tật, sản xuất tế bào miễn dịch và dẫn lưu dịch.' }
  };
  const bodySystemNames = {
    'tổng quan': '👤 Tổng quan', 'xương': '🦴 Hệ xương', 'cơ': '💪 Hệ cơ',
    'tuần hoàn': '❤️ Hệ tuần hoàn', 'hô hấp': '🫁 Hệ hô hấp', 'tiêu hóa': '🍽️ Hệ tiêu hóa',
    'thần kinh': '🧠 Hệ thần kinh', 'bài tiết': '🔬 Hệ bài tiết', 'nội tiết': '🧪 Hệ nội tiết',
    'sinh dục': '👶 Hệ sinh dục', 'bạch huyết': '🛡️ Hệ bạch huyết'
  };

  let currentBodySystem = 'tổng quan';

  function renderHumanBody(container) {
    currentBodySystem = 'tổng quan';
    container.innerHTML = `
      <div class="dashboard-container">
        <div class="dashboard-header">
          <div class="dashboard-welcome">
            <h1 class="animate-fade-up">🧬 Giải Phẫu Cơ Thể Người</h1>
            <p class="animate-fade-up stagger-1">Khám phá 11 hệ cơ quan trong cơ thể người</p>
          </div>
          <button class="btn btn-ghost" onclick="App.navigate('/')">← Quay lại</button>
        </div>
        <div class="hb-layout">
          <div class="hb-svg-container">
            ${getBodySVG()}
            <div class="hb-info-box" id="hbInfoBox"><strong>👤 Tổng quan</strong><br>Cơ thể người gồm nhiều hệ cơ quan phối hợp với nhau để duy trì sự sống và hoạt động.</div>
          </div>
          <div class="hb-controls">
            ${Object.keys(bodySystemInfo).map(sys => `
              <button class="hb-btn ${sys === 'tổng quan' ? 'active' : ''}" data-system="${sys}" onclick="App.selectBodySystem('${sys}')">${bodySystemNames[sys]}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    setTimeout(() => selectBodySystem('tổng quan'), 100);
  }

  function selectBodySystem(system) {
    currentBodySystem = system;
    $$('.hb-btn').forEach(b => b.classList.toggle('active', b.dataset.system === system));
    const info = bodySystemInfo[system];
    const infoBox = $id('hbInfoBox');
    if (infoBox && info) {
      infoBox.innerHTML = `<strong>${bodySystemNames[system] || system}</strong><br>${info.desc}`;
    }
    const svg = document.querySelector('.human-body-svg');
    if (!svg) return;
    svg.querySelectorAll('.organ').forEach(el => {
      const sys = el.getAttribute('data-system');
      el.classList.remove('highlighted');
      el.style.opacity = '';
      el.style.filter = '';
    });
    if (system === 'tổng quan') {
      svg.querySelectorAll('.organ').forEach(el => { el.style.opacity = '1'; });
      return;
    }
    svg.querySelectorAll('.organ').forEach(el => {
      const sys = el.getAttribute('data-system');
      if (sys === system) {
        el.classList.add('highlighted');
        el.style.opacity = '1';
      } else {
        el.style.opacity = '0.15';
      }
    });
  }

  function getBodySVG() {
    return `<svg viewBox="0 0 280 500" class="human-body-svg" xmlns="http://www.w3.org/2000/svg">
      <g class="organ" data-system="thần kinh" data-organ="não">
        <ellipse cx="140" cy="45" rx="35" ry="40" fill="#FFE0B2" stroke="#8D6E63" stroke-width="1.5"/>
        <path d="M120 35 Q140 20 160 35 Q155 45 140 48 Q125 45 120 35Z" fill="#FF8A80" stroke="#C62828" stroke-width="1" opacity="0.7"/>
        <path d="M125 48 Q140 42 155 48 Q150 58 140 60 Q130 58 125 48Z" fill="#FF8A80" stroke="#C62828" stroke-width="1" opacity="0.5"/>
      </g>
      <g class="organ" data-system="thần kinh"><circle cx="125" cy="40" r="5" fill="white" stroke="#333" stroke-width="1"/><circle cx="155" cy="40" r="5" fill="white" stroke="#333" stroke-width="1"/><circle cx="125" cy="40" r="2.5" fill="#333"/><circle cx="155" cy="40" r="2.5" fill="#333"/></g>
      <rect x="130" y="82" width="20" height="15" rx="5" fill="#FFE0B2" stroke="#8D6E63" stroke-width="1"/>
      <g class="organ" data-system="hô hấp" data-organ="phổi">
        <ellipse cx="115" cy="130" rx="25" ry="30" fill="#FFF3E0" stroke="#BF360C" stroke-width="1.5"/>
        <ellipse cx="165" cy="130" rx="25" ry="30" fill="#FFF3E0" stroke="#BF360C" stroke-width="1.5"/>
      </g>
      <path class="organ" data-system="hô hấp" d="M140 97 L140 115" stroke="#8D6E63" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="organ" data-system="tuần hoàn" data-organ="tim">
        <path d="M135 118 C135 108 145 105 150 112 C155 105 165 108 165 118 C165 128 150 138 150 138 C150 138 135 128 135 118Z" fill="#FF8A80" stroke="#C62828" stroke-width="1.5"/>
      </g>
      <g class="organ" data-system="tiêu hóa" data-organ="dạ dày">
        <ellipse cx="140" cy="170" rx="20" ry="14" fill="#FFCCBC" stroke="#BF360C" stroke-width="1.5"/>
      </g>
      <g class="organ" data-system="tiêu hóa" data-organ="gan">
        <path d="M148 152 Q165 148 170 158 Q165 168 148 162Z" fill="#C8E6C9" stroke="#2E7D32" stroke-width="1.2"/>
      </g>
      <g class="organ" data-system="tiêu hóa">
        <path d="M125 180 Q140 175 155 180 Q158 195 145 200 Q132 195 135 185 Q140 190 145 187" fill="none" stroke="#8D6E63" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M128 195 Q155 210 152 220 Q140 225 130 218" fill="none" stroke="#8D6E63" stroke-width="2" stroke-linecap="round"/>
      </g>
      <g class="organ" data-system="bài tiết" data-organ="thận">
        <ellipse cx="118" cy="185" rx="10" ry="7" fill="#BBDEFB" stroke="#1565C0" stroke-width="1" transform="rotate(-15 118 185)"/>
        <ellipse cx="162" cy="185" rx="10" ry="7" fill="#BBDEFB" stroke="#1565C0" stroke-width="1" transform="rotate(15 162 185)"/>
      </g>
      <g class="organ" data-system="bài tiết"><ellipse cx="140" cy="230" rx="12" ry="8" fill="#BBDEFB" stroke="#1565C0" stroke-width="1"/></g>
      <path class="organ" data-system="xương" data-organ="cột sống" d="M140 95 L140 245" stroke="#A1887F" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>
      <path class="organ" data-system="xương" d="M140 245 L140 380" stroke="#A1887F" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.4"/>
      <g class="organ" data-system="xương" data-organ="xương sườn">
        <path d="M115 120 Q110 130 108 145" fill="none" stroke="#A1887F" stroke-width="2.5" opacity="0.6"/>
        <path d="M165 120 Q170 130 172 145" fill="none" stroke="#A1887F" stroke-width="2.5" opacity="0.6"/>
        <path d="M115 135 Q110 145 108 155" fill="none" stroke="#A1887F" stroke-width="2" opacity="0.5"/>
        <path d="M165 135 Q170 145 172 155" fill="none" stroke="#A1887F" stroke-width="2" opacity="0.5"/>
      </g>
      <g class="organ" data-system="xương">
        <path d="M105 100 Q85 130 80 170" fill="none" stroke="#A1887F" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M175 100 Q195 130 200 170" fill="none" stroke="#A1887F" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M125 245 Q120 300 125 360 Q128 390 130 420" fill="none" stroke="#A1887F" stroke-width="4" stroke-linecap="round"/>
        <path d="M155 245 Q160 300 155 360 Q152 390 150 420" fill="none" stroke="#A1887F" stroke-width="4" stroke-linecap="round"/>
      </g>
      <g class="organ" data-system="cơ">
        <path d="M105 100 Q92 125 88 145" fill="none" stroke="#FF8A80" stroke-width="5" stroke-linecap="round" opacity="0.4"/>
        <path d="M175 100 Q188 125 192 145" fill="none" stroke="#FF8A80" stroke-width="5" stroke-linecap="round" opacity="0.4"/>
        <path d="M125 245 Q118 290 122 340" fill="none" stroke="#FF8A80" stroke-width="6" stroke-linecap="round" opacity="0.35"/>
        <path d="M155 245 Q162 290 158 340" fill="none" stroke="#FF8A80" stroke-width="6" stroke-linecap="round" opacity="0.35"/>
      </g>
      <g class="organ" data-system="tuần hoàn">
        <path d="M150 125 Q155 135 150 150" fill="none" stroke="#EF5350" stroke-width="1.5" opacity="0.4"/>
        <path d="M115 130 Q100 145 105 165" fill="none" stroke="#EF5350" stroke-width="1.5" opacity="0.4"/>
        <path d="M165 130 Q180 145 175 165" fill="none" stroke="#42A5F5" stroke-width="1.5" opacity="0.4"/>
      </g>
      <g class="organ" data-system="nội tiết" data-organ="tụy"><ellipse cx="140" cy="158" rx="15" ry="4" fill="#FFF9C4" stroke="#F9A825" stroke-width="1"/></g>
      <g class="organ" data-system="nội tiết" data-organ="tuyến giáp"><ellipse cx="140" cy="100" rx="8" ry="5" fill="#FFF9C4" stroke="#F9A825" stroke-width="1"/></g>
      <g class="organ" data-system="bạch huyết">
        <circle cx="108" cy="140" r="2.5" fill="#CE93D8" opacity="0.6"/>
        <circle cx="172" cy="140" r="2.5" fill="#CE93D8" opacity="0.6"/>
        <circle cx="110" cy="160" r="2" fill="#CE93D8" opacity="0.5"/>
        <circle cx="170" cy="160" r="2" fill="#CE93D8" opacity="0.5"/>
      </g>
    </svg>`;
  }

  // ==================== EXPERIMENTS ====================
  function renderExperiments(container) {
    container.innerHTML = `
      <div class="dashboard-container">
        <div class="dashboard-header">
          <div class="dashboard-welcome">
            <h1 class="animate-fade-up">🔬 8 Thí Nghiệm Vật Lý Tương Tác</h1>
            <p class="animate-fade-up stagger-1">Trải nghiệm các hiện tượng vật lý qua mô phỏng trực quan</p>
          </div>
          <button class="btn btn-ghost" onclick="App.navigate('/')">← Quay lại</button>
        </div>
        <div class="exp-grid" id="experimentsContainer"></div>
      </div>
    `;
    buildExperiments();
  }

  function buildExperiments() {
    // Will be implemented in the experiments section below
    Experiments.init();
  }

  // ==================== KEYBOARD SHORTCUTS ====================
  function setupKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (state.currentPage === 'quiz' && !state.quizSubmitted) {
        if (e.key === 'ArrowRight') nextQuestion();
        if (e.key === 'ArrowLeft') prevQuestion();
        if (e.key === '1') { const q = state.questions[state.currentQuestionIndex]; if (q) selectAnswer(q.id, 0); }
        if (e.key === '2') { const q = state.questions[state.currentQuestionIndex]; if (q) selectAnswer(q.id, 1); }
        if (e.key === '3') { const q = state.questions[state.currentQuestionIndex]; if (q) selectAnswer(q.id, 2); }
        if (e.key === '4') { const q = state.questions[state.currentQuestionIndex]; if (q) selectAnswer(q.id, 3); }
      }
    });
  }

  // ==================== INIT ====================
  async function init() {
    const savedUser = localStorage.getItem('khtn-user');
    if (savedUser) {
      try { state.user = JSON.parse(savedUser); } catch (e) { localStorage.removeItem('khtn-user'); }
    }

    if (state.darkMode) { document.body.classList.add('dark-mode'); }

    Toast.init();
    const cleanupParticles = setupParticles();
    setupKeyboard();

    try {
      const countRes = await API.getSubjectCounts();
      if (countRes.success && countRes.data) {
        state.subjects.forEach(s => { if (countRes.data[s.id]) s.questions = countRes.data[s.id]; });
      }
    } catch (e) {}

    setupHeader();
    handleRoute();
    window.addEventListener('hashchange', handleRoute);

    setTimeout(() => {
      const loading = $id('loadingScreen');
      if (loading) loading.classList.add('hidden');
    }, 400);

    document.addEventListener('click', (e) => {
      const themeBtn = e.target.closest('.theme-toggle');
      if (themeBtn) {
        state.darkMode = !state.darkMode;
        document.body.classList.toggle('dark-mode', state.darkMode);
        localStorage.setItem('khtn-dark-mode', state.darkMode);
        themeBtn.textContent = state.darkMode ? '☀️' : '🌙';
      }
    });
  }

  function setupHeader() {
    const navActions = document.querySelector('.nav-actions');
    if (!navActions) return;
    if (state.user) {
      navActions.innerHTML = `
        <button class="theme-toggle">${state.darkMode ? '☀️' : '🌙'}</button>
        <span style="font-weight:600;font-size:0.9rem;color:var(--text-primary)">${state.user.fullName || state.user.username}</span>
        <button class="btn btn-ghost btn-sm" onclick="App.logout()">Đăng xuất</button>
      `;
    } else {
      navActions.innerHTML = `<button class="theme-toggle">${state.darkMode ? '☀️' : '🌙'}</button>`;
    }
    window.addEventListener('scroll', () => {
      document.querySelector('header')?.classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  function logout() {
    state.user = null;
    localStorage.removeItem('khtn-user');
    Toast.info('Đã đăng xuất');
    navigate('/');
  }

  // ==================== PUBLIC API ====================
  return {
    Toast,
    showToast(msg, type, duration) { Toast.show(msg, type, duration); },
    showConfetti(count) { 
      if (typeof window.showConfettiEffect === 'function') {
        window.showConfettiEffect(count || 60);
      }
    },
    init, navigate, startQuiz,
    selectAnswer, nextQuestion, prevQuestion, submitQuiz,
    logout, loadLeaderboard,
    startStudyMode, flipStudyCard, nextStudyCard, prevStudyCard,
    renderPeriodicTable, showElementDetail, closeElementDetail, filterPTElements,
    renderHumanBody, selectBodySystem,
    renderExperiments,
    // Experiment methods exposed
    setPendulumAmplitude: (v) => Experiments.setPendulumAmplitude(v),
    startPendulum: () => Experiments.startPendulum(),
    stopPendulum: () => Experiments.stopPendulum(),
    updateReflection: (v) => Experiments.updateReflection(v),
    toggleCircuit: () => Experiments.toggleCircuit(),
    dropObject: () => Experiments.dropObject(),
    resetObject: () => Experiments.resetObject(),
    updatePressure: (v) => Experiments.updatePressure(v),
    updateNewton: () => Experiments.updateNewton(),
    startNewton: () => Experiments.startNewton(),
    resetNewton: () => Experiments.resetNewton(),
    updateProjectileInfo: () => Experiments.updateProjectileInfo(),
    fireProjectile: () => Experiments.fireProjectile(),
    resetProjectile: () => Experiments.resetProjectile(),
    updateCollisionInfo: () => Experiments.updateCollisionInfo(),
    startCollision: () => Experiments.startCollision(),
    resetCollision: () => Experiments.resetCollision(),
  };
})();

// Make App globally accessible for onclick handlers and window checks
window.App = App;

// Initialize when DOM ready
document.addEventListener('DOMContentLoaded', () => App.init());
