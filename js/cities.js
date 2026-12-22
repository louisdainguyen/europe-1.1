/* cities.js: hand-laid maps. Metres, x east, z south, origin at the main square.
   Landmarks sit at their true bearings from it, at about half true distance; streets keep walkable widths. */
'use strict';
// street: [name, kind, width, points, opts]   kinds: road lane ped path
// water : [name, [[x,z,w],...], quay?]
const CITIES = {
prague: {
  key: 'prague', name: 'Prague', local: 'Praha', lat: 50.09, lon: 14.42, tz: 1, lang: 'cs-CZ',
  org: [-1060, -600], size: 2048, bounds: [-1030, -545, 960, 1400], waterY: -4.2, rise: 1.6, spawn: [-2, 14, 2.3], fly: [-20, 60, 60],
  accent: '#b01f2e',
  water: [['Vltava', [[-318, 1560, 146], [-338, 650, 150], [-345, 345, 152], [-352, 60, 158], [-345, -80, 150], [-300, -205, 140], [-160, -310, 130], [30, -375, 125], [210, -405, 120], [480, -425, 120], [1240, -440, 120]]]],
  islands: [[[-352, 420], [-338, 400], [-326, 430], [-322, 520], [-332, 560], [-346, 545]], [[-392, 300], [-380, 270], [-366, 300], [-362, 345], [-372, 392], [-386, 380]]],
  banks: [['Rašínovo nábřeží', 0, 1, 0, 2, 17, 'road'], ['Smetanovo nábřeží', 0, 1, 2, 3, 17, 'road'], ['Křižovnická', 0, 1, 3, 4, 17, 'road'], ['Dvořákovo nábřeží', 0, 1, 4, 9.65, 16, 'road'], ['Janáčkovo nábřeží', 0, -1, 0, 2, 15, 'road'], ['Klárov', 0, -1, 3.75, 5, 15, 'road'], ['nábřeží Edvarda Beneše', 0, -1, 5, 9.65, 15, 'road']],
  streets: [
    ['Karlův most', 'ped', 11, [[-262, 70], [-350, 52], [-440, 35], [-512, 22]], { charles: 1 }],
    ['Jiráskův most', 'road', 16, [[-252, 652], [-430, 650]]], ['most Legií', 'road', 17, [[-261, 345], [-431, 345]]], ['Mánesův most', 'road', 16, [[-262, -95], [-428, -118]]],
    ['Čechův most', 'road', 16, [[-122, -243], [-199, -378]]], ['Štefánikův most', 'road', 17, [[212, -336], [203, -474]]],
    ['Celetná', 'ped', 10, [[44, 32], [120, 42], [228, 22]]], ['Železná', 'ped', 9, [[12, 44], [48, 130], [66, 192]]], ['Melantrichova', 'ped', 8, [[-26, 46], [4, 120], [40, 178], [88, 204]]],
    ['Karlova', 'ped', 9, [[-52, 38], [-110, 54], [-150, 42], [-205, 62], [-262, 70]]], ['Dlouhá', 'lane', 11, [[34, -44], [110, -110], [226, -168]]],
    ['Pařížská', 'road', 21, [[-22, -44], [-75, -150], [-122, -243]], { trees: 1 }], ['Kaprova', 'road', 14, [[-52, -40], [-140, -72], [-262, -95]]],
    ['Široká', 'lane', 11, [[-178, -80], [-120, -118], [-60, -118], [38, -112]]], ['17. listopadu', 'lane', 12, [[-178, -80], [-172, -165], [-150, -222]]],
    ['Husova', 'ped', 9, [[-150, 42], [-138, 160], [-130, 300]]], ['Konviktská', 'lane', 9, [[-261, 215], [-138, 195], [-60, 185], [22, 152]]], ['Bartolomějská', 'lane', 9, [[-60, 185], [-52, 278]]],
    ['Národní', 'road', 19, [[-261, 345], [-130, 300], [-5, 262], [88, 206]]], ['Na Příkopě', 'ped', 19, [[88, 206], [150, 112], [236, 20]], { trees: 1 }],
    ['Václavské náměstí', 'road', 50, [[88, 206], [218, 347], [345, 490]], { rw: 18, trees: 1, lamps: 14 }],
    ['Revoluční', 'road', 19, [[236, 20], [230, -130], [212, -336]]], ['Na Poříčí', 'road', 15, [[235, -20], [330, -60], [470, -90]]], ['Hybernská', 'road', 14, [[236, 20], [330, 60], [446, 90]]],
    ['Jindřišská', 'road', 15, [[218, 347], [300, 270], [330, 215], [446, 190]]], ['Vodičkova', 'road', 15, [[218, 347], [120, 425], [35, 520], [35, 562]]], ['Lazarská', 'road', 15, [[35, 520], [-75, 480]]],
    ['Spálená', 'road', 15, [[-130, 300], [-95, 420], [-75, 480], [-66, 562]]], ['Myslíkova', 'road', 13, [[-257, 520], [-66, 562]]], ['Karlovo náměstí', 'road', 14, [[-66, 562], [35, 562], [38, 706]]], ['Karlovo náměstí', 'road', 15, [[-66, 562], [-66, 706]]],
    ['Resslova', 'road', 16, [[-252, 652], [-150, 688], [-66, 706], [38, 706]]], ['Ječná', 'road', 16, [[38, 706], [180, 690], [300, 680]]], ['Žitná', 'road', 14, [[35, 562], [200, 562], [285, 556]]], ['Štěpánská', 'lane', 12, [[275, 411], [215, 480], [200, 562], [180, 690]]],
    ['Legerova', 'road', 20, [[345, 1560], [330, 1000], [300, 680]]], ['Wilsonova', 'road', 22, [[300, 680], [285, 556], [345, 490], [422, 425], [446, 190], [446, 90], [470, -90], [474, -350]]],
    ['Opletalova', 'lane', 12, [[275, 411], [350, 330], [436, 285]]], ['Politických vězňů', 'lane', 11, [[330, 215], [350, 330], [384, 457]]], ['Panská', 'lane', 11, [[150, 112], [225, 200], [300, 270]]], ['Senovážná', 'lane', 12, [[225, 200], [330, 60]]],
    ['Truhlářská', 'lane', 11, [[230, -130], [330, -160], [471, -180]]], ['Soukenická', 'lane', 11, [[222, -240], [350, -258], [472, -270]]], ['Petrská', 'lane', 10, [[330, -60], [330, -160], [350, -258], [350, -345]]],
    ['Haštalská', 'lane', 9, [[110, -110], [130, -200], [118, -308]]], ['Kozí', 'lane', 9, [[62, -68], [42, -180], [28, -293]]], ['Bílkova', 'lane', 10, [[-90, -180], [42, -180], [130, -200], [222, -240]]], ['Rybná', 'lane', 9, [[172, -141], [172, -40], [164, 34]]], ['Jakubská', 'ped', 8, [[232, -48], [172, -40], [104, -46], [46, -42]]],
    ['Havelská', 'ped', 11, [[-8, 92], [36, 102], [98, 118], [150, 112]], { market: 1 }],
    ['Opatovická', 'lane', 9, [[-200, 324], [-186, 430], [-180, 538]]], ['Ostrovní', 'lane', 10, [[-258, 430], [-186, 430], [-95, 420]]], ['Náplavní', 'lane', 10, [[-254, 590], [-160, 600], [-150, 688]]], ['Na Moráni', 'road', 13, [[-250, 775], [-60, 780], [120, 790], [310, 780]]], ['Na Slupi', 'lane', 11, [[-66, 706], [-60, 780], [-50, 1000], [-40, 1088]]], ['Kateřinská', 'lane', 11, [[180, 690], [120, 790], [110, 1000], [120, 1100]]], ['Jungmannova', 'lane', 12, [[-5, 262], [60, 340], [120, 425]]],
    ['Mostecká', 'lane', 12, [[-512, 22], [-588, -20]]], ['Letenská', 'road', 13, [[-588, -20], [-520, -75], [-428, -118]]], ['Karmelitská', 'road', 14, [[-588, -20], [-588, 110], [-562, 230], [-546, 345]]], ['Vítězná', 'road', 15, [[-431, 345], [-546, 345]]], ['Štefánikova', 'road', 15, [[-546, 345], [-550, 500], [-552, 650], [-556, 1000], [-565, 1560]]],
    ['V Botanice', 'road', 14, [[-430, 650], [-552, 650], [-700, 640]]], ['Lidická', 'lane', 11, [[-428, 500], [-550, 500], [-690, 490]]], ['Holečkova', 'lane', 11, [[-690, 490], [-700, 640], [-710, 1000], [-715, 1560]]], ['Na Bělidle', 'lane', 11, [[-428, 780], [-553, 780], [-704, 770]]],
    ['Nerudova', 'lane', 10, [[-664, -34], [-760, -50], [-862, -72]]], ['Úvoz', 'lane', 10, [[-862, -72], [-1000, -40], [-1080, -30]]], ['Ke Hradu', 'lane', 9, [[-862, -72], [-884, -106], [-862, -140]]], ['Loretánská', 'lane', 11, [[-926, -158], [-1080, -140]]], ['Staré zámecké schody', 'ped', 7, [[-566, -186], [-490, -168], [-446, -150]]],
    ['Chotkova', 'road', 14, [[-428, -118], [-446, -200], [-438, -290], [-500, -332], [-560, -318], [-640, -305], [-780, -300], [-900, -292], [-1080, -292]]],
    ['Na Kampě', 'ped', 9, [[-452, 34], [-456, 150], [-458, 250], [-452, 340]]], ['Maltézské náměstí', 'lane', 10, [[-512, 22], [-530, 100], [-588, 110]]], ['Vlašská', 'lane', 9, [[-640, 14], [-760, 30], [-860, 50]]], ['Tržiště', 'lane', 9, [[-588, 40], [-640, 14], [-664, -34]]],
    ['Petřínské sady', 'path', 5, [[-562, 230], [-660, 240], [-720, 170], [-800, 260], [-880, 180], [-935, 235]]], ['Petřínské sady', 'path', 5, [[-935, 235], [-960, 100], [-1000, -40]]],
    ['Letenské sady', 'path', 6, [[-438, -290], [-330, -400], [-190, -462], [-50, -520], [60, -544]]], ['Dukelských hrdinů', 'road', 15, [[203, -474], [200, -620]]], ['Strossmayerovo', 'road', 13, [[60, -544], [200, -545], [620, -535], [990, -530]]],
    // Vinohrady and Zizkov
    ['Jugoslávská', 'road', 17, [[300, 680], [430, 662], [560, 655]], { shops: 1 }], ['Bělehradská', 'road', 15, [[400, 548], [430, 662], [455, 800], [500, 960], [520, 1140]]], ['Rumunská', 'lane', 12, [[307, 752], [446, 737], [566, 742]]], ['Londýnská', 'lane', 12, [[368, 671], [382, 744], [397, 868], [476, 872]], { trees: 1 }], ['Sokolská', 'lane', 12, [[307, 752], [240, 760], [180, 690]]],
    ['Vinohradská', 'road', 18, [[422, 425], [525, 505], [700, 562], [860, 580], [990, 590]], { trees: 1 }], ['Italská', 'road', 14, [[560, 655], [566, 590], [585, 526], [600, 430], [628, 300], [650, 210], [655, 120]]], ['Francouzská', 'road', 16, [[560, 655], [640, 672], [760, 760], [860, 850]], { trees: 1 }], ['Korunní', 'road', 15, [[640, 672], [780, 652], [990, 662]]], ['Ruská', 'road', 15, [[860, 850], [990, 842]]], ['Krymská', 'lane', 11, [[860, 850], [905, 893]], { shops: 1 }], ['Blanická', 'lane', 11, [[640, 672], [700, 562]]], ['Šumavská', 'lane', 12, [[780, 652], [860, 580]]], ['Slezská', 'lane', 12, [[700, 716], [850, 720], [990, 722]]],
    ['Koperníkova', 'lane', 12, [[486, 910], [560, 880], [690, 905], [905, 893], [990, 905]]], ['Americká', 'lane', 12, [[455, 800], [560, 806], [640, 840], [690, 905]], { trees: 1 }], ['Moravská', 'lane', 12, [[566, 742], [660, 762], [760, 760], [752, 900]]], ['Máchova', 'lane', 11, [[566, 742], [560, 806]]], ['Vršovická', 'road', 15, [[520, 1140], [700, 1172], [990, 1165]]], ['Sámova', 'lane', 12, [[960, 903], [972, 1040], [960, 1165]]], ['Nuselská', 'road', 14, [[336, 1130], [520, 1140]]], ['Na Bojišti', 'lane', 11, [[110, 900], [326, 905], [486, 910]]], ['Oldřichova', 'lane', 11, [[333, 1020], [506, 1020]]], ['Mojmírova', 'lane', 11, [[520, 1140], [560, 1260], [700, 1300], [990, 1290]]], ['Táborská', 'lane', 12, [[342, 1390], [560, 1260]]],
    ['Seifertova', 'road', 17, [[470, -90], [560, 22], [655, 120], [800, 110], [990, 62]]], ['Husitská', 'road', 14, [[560, 22], [760, -20], [990, -60]]], ['Vlkova', 'lane', 11, [[745, 114], [752, -18]]], ['Chlumova', 'lane', 11, [[870, 92], [880, -40]]], ['Ondříčkova', 'lane', 12, [[800, 110], [830, 250], [905, 330], [990, 345]]], ['Slavíkova', 'lane', 12, [[905, 330], [915, 450], [860, 580]], { trees: 1 }], ['Křížkovského', 'lane', 11, [[830, 250], [990, 230]]], ['Sokolovská', 'road', 15, [[471, -180], [700, -210], [990, -225]]], ['Křižíkova', 'lane', 12, [[472, -270], [700, -300], [990, -315]]], ['Šaldova', 'lane', 11, [[700, -210], [700, -300]]], ['Thámova', 'lane', 11, [[860, -218], [858, -308]]],
    ['Opletalova', 'lane', 11, [[446, 90], [470, 60], [560, 22]]], ['Hlavní nádraží', 'ped', 10, [[447, 240], [492, 240]]],
    // Vysehrad and Albertov
    ['Svobodova', 'road', 15, [[-246, 1088], [-40, 1088], [120, 1100], [336, 1130]]], ['Apolinářská', 'lane', 11, [[-55, 900], [110, 900]]], ['Trojická', 'lane', 11, [[-247, 930], [-52, 930]]], ['Vratislavova', 'lane', 10, [[-150, 1088], [-142, 1140], [-104, 1190], [-60, 1226]]], ['V Pevnosti', 'lane', 11, [[-60, 1226], [10, 1262], [80, 1318], [200, 1370], [342, 1390]]], ['Štulcova', 'ped', 9, [[-60, 1226], [-84, 1262], [-150, 1272], [-196, 1300]]], ['K Rotundě', 'ped', 8, [[10, 1262], [-30, 1300], [-84, 1262]]], ['Vyšehradské sady', 'path', 6, [[-196, 1300], [-204, 1360], [-130, 1396], [-20, 1384], [40, 1340], [80, 1318]]],
    ['Riegrovy sady', 'path', 6, [[606, 400], [690, 392], [770, 420], [842, 470], [860, 580]]], ['Riegrovy sady', 'path', 5, [[690, 392], [720, 300], [830, 250]]], ['Riegrovy sady', 'path', 5, [[770, 420], [740, 500], [700, 562]]], ['Havlíčkovy sady', 'path', 6, [[752, 900], [748, 980], [800, 1040], [890, 1030], [905, 893]]], ['Havlíčkovy sady', 'path', 5, [[800, 1040], [770, 1110], [700, 1172]]], ['Na Zatlance', 'lane', 11, [[-428, 1120], [-560, 1120], [-711, 1110]]], ['Ostrovského', 'lane', 11, [[-428, 960], [-556, 960], [-709, 950]]]
  ],
  plazas: [['Staroměstské náměstí', [[-58, -46], [42, -50], [60, 18], [48, 46], [-34, 52], [-62, 50], [-66, 18]]], ['Malostranské náměstí', [[-668, -58], [-588, -52], [-580, 12], [-655, 18]]], ['Hradčanské náměstí', [[-936, -198], [-822, -198], [-822, -142], [-928, -124]]], ['Pražský hrad', [[-822, -236], [-562, -226], [-560, -150], [-822, -146]]], ['Křižovnické náměstí', [[-275, 48], [-236, 46], [-232, 92], [-272, 94]]], ['náměstí Republiky', [[218, -40], [262, -40], [262, 42], [214, 40]]], ['náměstí I. P. Pavlova', [[306, 688], [352, 684], [356, 712], [308, 716]]], ['Náměstí Míru', [[562, 664], [636, 680], [640, 740], [570, 746]]], ['náměstí Winstona Churchilla', [[664, 134], [742, 128], [744, 236], [660, 236]]], ['Hlavní nádraží', [[476, 150], [494, 150], [494, 330], [476, 330]]], ['Muzeum', [[319, 524], [382, 468], [392, 480], [330, 536]]], ['náměstí Jana Palacha', [[-262, -112], [-190, -100], [-186, -74], [-258, -76]]]],
  parks: [['Petřín', [[-604, 135], [-665, 60], [-860, 66], [-1080, -8], [-1080, 470], [-720, 462], [-585, 330]]], ['Letná', [[-410, -318], [-330, -372], [-190, -425], [40, -495], [50, -620], [-440, -620]]], ['Riegrovy sady', [[640, 270], [716, 262], [812, 266], [890, 350], [896, 460], [846, 560], [716, 548], [612, 512], [612, 420]]], ['Havlíčkovy sady', [[702, 916], [896, 906], [952, 960], [952, 1100], [860, 1150], [724, 1156], [700, 1060]]], ['Vyšehrad', [[-222, 1196], [-150, 1180], [-60, 1206], [20, 1250], [78, 1330], [60, 1440], [-190, 1440], [-228, 1340]]], ['Vrchlického sady', [[459, 140], [476, 140], [476, 350], [459, 350]]], ['Karlovo náměstí', [[-54, 574], [24, 574], [26, 692], [-54, 692]]], ['Kampa', [[-436, 96], [-505, 104], [-514, 322], [-434, 326]]], ['Královská zahrada', [[-815, -286], [-566, -298], [-566, -244], [-815, -250]]], ['Slovanský ostrov', [[-352, 420], [-338, 400], [-326, 430], [-322, 520], [-332, 560], [-346, 545]]], ['Střelecký ostrov', [[-392, 300], [-380, 270], [-366, 300], [-362, 345], [-372, 392], [-386, 380]]]],
  hill(x, z) {
    const a = lerp(-45, 45, clamp((-x - 640) / 260, 0, 1)), castle = 38 * sm((a - z) / 95) * sm((-x - 455) / 230), pet = 78 * Math.exp(-(((x + 945) / 190) ** 2) - ((z - 215) / 170) ** 2);
    const zl = -230 - (x + 430) * .45, let_ = 30 * sm((zl - 50 - z) / 60) * sm((90 - x) / 120) * sm((x + 520) / 100); const rg = 34 * Math.exp(-(((x - 768) / 118) ** 2) - ((z - 405) / 122) ** 2), gr = 21 * Math.exp(-(((x - 830) / 200) ** 2) - ((z - 935) / 105) ** 2), vy = 35 * sm((x + 238) / 60) * sm((110 - x) / 120) * sm((z - 1115) / 110); return Math.max(castle, let_, vy) + pet + rg + gr;
  },
  trams: [
    { n: '22', dest: ['Bílá Hora', 'Nádraží Hostivař'], way: [[-1080, -292], [-438, -290], [-428, -118], [-588, -20], [-546, 345], [-261, 345], [-130, 300], [-75, 480], [-66, 706], [38, 706], [300, 680], [560, 655], [640, 672], [860, 850], [990, 842]] },
    { n: '17', dest: ['Levského', 'Štefánikův most'], way: [[-240, 1560], [-252, 652], [-261, 345], [-262, 70], [-262, -95], [-122, -243], [212, -336], [470, -350]] },
    { n: '9', dest: ['Anděl', 'Hlavní nádraží'], way: [[-565, 1560], [-546, 345], [-261, 345], [-130, 300], [-75, 480], [35, 520], [218, 347], [330, 215], [446, 190]] },
    { n: '8', dest: ['Letná', 'Masarykovo nádraží'], way: [[200, -620], [212, -336], [230, -130], [236, 20], [446, 90]] },
    { n: '135', bus: 1, dest: ['Chodov', 'Florenc'], way: [[990, 1165], [520, 1140], [430, 662], [560, 655], [600, 430], [655, 120], [560, 22], [470, -90]] }
  ],
  stops: [['Malostranské náměstí', -588, 20], ['Malostranská', -440, -128], ['Pražský hrad', -780, -300], ['Újezd', -556, 262], ['Národní divadlo', -238, 337], ['Národní třída', -120, 330], ['Karlovo náměstí', -66, 630], ['Staroměstská', -262, -60], ['Karlovy lázně', -262, 110], ['Václavské náměstí', 190, 372], ['Vodičkova', 90, 460], ['Jindřišská', 330, 215], ['Náměstí Republiky', 233, -60], ['Dlouhá třída', 224, -200], ['Čechův most', -100, -254], ['Palackého náměstí', -253, 560], ['Štěpánská', 200, 688], ['Zborovská', -500, 345], ['Arbesovo náměstí', -551, 580], ['Královský letohrádek', -600, -311], ['I. P. Pavlova', 340, 674], ['Náměstí Míru', 540, 656, '22'], ['Jana Masaryka', 735, 742], ['Krymská', 845, 837], ['Ruská', 925, 846], ['Výtoň', -246, 1070], ['Náměstí Míru', 512, 658, '135'], ['Římská', 567, 585, '135'], ['Na Smetance', 597, 450, '135'], ['Náměstí Winstona Churchilla', 651, 190, '135'], ['Florenc', 480, -78, '135'], ['Bruselská', 449, 770, '135'], ['Nuselské schody', 480, 885, '135'], ['Otakarova', 560, 1147, '135']],
  docks: [['Vltava', -255, 455], ['Vltava', -440, 150], ['Vltava', -255, 1040], ['Vltava', -290, 780], ['Vltava', -300, -60]],
  pois: [
    ['home', 'homeP', 'Your flat', 352, 652, { min: 11, y: 11.1 }], ['vecerka', 'shop', 'Večerka Linh', 452, 720], ['bistro', 'rest', 'Bistro Linh', 395, 690, { menu: 'viet' }], ['super', 'super', 'Potraviny U Řeky', -442, 600, { min: 11 }], ['super2', 'super', 'Samoobsluha Korunní', 740, 650, { min: 11 }],
    ['pub', 'pub', 'Hospoda U Dvou klíčů', 540, 520, { min: 9 }], ['pub2', 'pub', 'Pivnice Pod Skálou', -100, 1090, { min: 9 }], ['rest', 'rest', 'Restaurace U Mostu', -548, -6, { min: 9 }], ['cafe', 'cafe', 'Kavárna Modrý pták', -170, 318, { min: 9 }], ['books', 'books', 'Antikvariát Karlova', -128, 48], ['bakery', 'cafe', 'Pekařství Vodičkova', 150, 398],
    ['vse', 'hall', 'VŠE, lecture hall', 0, 0, { room: [753.5, 188, -1.5708, 17, 13, 1.2], door: [742, 188] }], ['station', 'station', 'Hlavní nádraží', 0, 0, { room: [503, 240, -1.5708, 24, 17, 0], door: [493, 240] }], ['vitus', 'church', 'St. Vitus Cathedral', 0, 0, { room: [-716, -197, 0, 14, 25, 0], door: [-716, -174.6] }], ['ludmila', 'church', 'Church of St. Ludmila', 0, 0, { room: [604, 712, -1.5708, 12, 24, 0], door: [588, 712] }], ['museum', 'museum', 'National Museum', 0, 0, { room: [369.5, 517.6, -2.4156, 24, 14, 3], door: [358, 505] }], ['theatre', 'theatre', 'National Theatre', 0, 0, { room: [-232, 374, -1.5708, 22, 26, 0], door: [-250, 374] }]
  ],
  marks: [
    ['Old Town Square', 0, 0, 55, 'Eight hundred years of markets, coronations and gatherings under the Týn spires.'],
    ['Astronomical Clock', -44, 48, 22, 'The Orloj has been telling Prague the time, the sun and the moon since 1410.'],
    ['Charles Bridge', -350, 52, 60, 'Begun in 1357 under Charles IV. Thirty baroque statues line the way across.'],
    ['Prague Castle', -760, -172, 60, 'Among the largest ancient castle complexes in the world, seat of Czech rulers for over a thousand years.'],
    ['St. Vitus Cathedral', -716, -160, 32, 'Started in 1344 and finished in 1929. Its roofline is the crown of the city.'],
    ['Malá Strana', -625, 0, 40, 'The Lesser Town. The green dome of St. Nicholas rises above everything here.'],
    ['Petřín Tower', -935, 230, 45, 'A small cousin of the Eiffel Tower, built for the 1891 Jubilee Exhibition.'],
    ['Wenceslas Square', 218, 347, 60, 'Once the horse market, later the stage of the Velvet Revolution in 1989.'],
    ['National Museum', 335, 480, 42, 'The grand neo-Renaissance building that closes Wenceslas Square.'],
    ['Powder Tower', 228, 20, 25, 'A Gothic gate of 1475 where the royal coronation route began.'],
    ['National Theatre', -250, 368, 36, 'Paid for by public collection, burned in 1881 and reopened two years later.'],
    ['Dancing House', -246, 640, 34, 'Vlado Milunić and Frank Gehry, 1996. Locals called it Ginger and Fred.'],
    ['Josefov', -112, -130, 34, 'The old Jewish quarter. The Old-New Synagogue dates from about 1270.'],
    ['Letná Metronome', -190, -458, 34, 'It has kept time above the river since 1991, with the best view of the bridges.'],
    ['Kampa Island', -470, 210, 55, 'Quiet lawns by the water, a few steps below Charles Bridge.'],
    ['I. P. Pavlova', 326, 694, 30, 'IPák to everyone who lives here. Trams, night buses, kebabs and your own front door.'],
    ['Hlavní nádraží', 482, 240, 30, 'The main station, opened in 1909. Upstairs hides an Art Nouveau dome by Josef Fanta.'],
    ['Náměstí Míru', 578, 690, 30, 'Peace Square, with the twin spires of St. Ludmila and the deepest metro station in the EU.'],
    ['University of Economics', 700, 185, 40, 'VŠE, on Winston Churchill Square in Žižkov. You will be spending some time here.'],
    ['Riegrovy sady', 706, 396, 42, 'The lawn where half of Vinohrady comes to watch the sun set behind the Castle.'],
    ['Grébovka', 790, 1020, 60, 'Havlíčkovy sady: Moritz Gröbe’s villa, a grotto, and a working vineyard on the slope.'],
    ['Vyšehrad', -110, 1268, 55, 'The other castle. Legend says Princess Libuše foresaw Prague from this rock.']
  ]
},
amsterdam: {
  key: 'amsterdam', name: 'Amsterdam', local: 'Amsterdam', lat: 52.37, lon: 4.9, tz: 1, lang: 'nl-NL',
  org: [-800, -690], bounds: [-600, -400, 585, 880], waterY: -1.55, rise: 1.15, spawn: [-203, 78, 2.6], fly: [-210, 70, 45],
  accent: '#0b3f91',
  water: [
    ['Het IJ', [[-1000, -650, 180], [-200, -560, 170], [262, -487, 160], [1000, -420, 170]]],
    ['Open Havenfront', [[40, -290, 20], [180, -276, 28], [330, -262, 28], [450, -250, 26], [620, -300, 30], [700, -420, 40]]],
    ['Brouwersgracht', [[44, -290, 15], [-60, -300, 15], [-165, -330, 15], [-300, -400, 15], [-482, -424, 15]], 1],
    ['Singel', [[45, -290, 16], [-75, -180, 16], [-135, -20, 16], [-142, 225, 16], [-95, 325, 16], [40, 350, 16]], 1],
    ['Herengracht', [[-62, -300, 17], [-145, -205, 17], [-203, -35, 17], [-210, 240, 17], [-150, 368, 17], [-40, 422, 17], [150, 432, 17], [290, 420, 17]], 1],
    ['Keizersgracht', [[-120, -316, 18], [-212, -225, 18], [-271, -50, 18], [-278, 255, 18], [-205, 412, 18], [-65, 489, 18], [150, 500, 18], [322, 482, 18]], 1],
    ['Prinsengracht', [[-190, -343, 17], [-285, -245, 17], [-346, -65, 17], [-353, 275, 17], [-265, 462, 17], [-95, 562, 17], [150, 575, 17], [378, 556, 17]], 1],
    ['Singelgracht', [[-482, -520, 20], [-485, -60, 20], [-490, 320, 20], [-425, 562, 20], [-250, 674, 20], [150, 692, 20], [440, 667, 20]], 1],
    ['Amstel', [[34, 350, 18], [120, 335, 36], [200, 350, 38], [290, 420, 48], [370, 520, 55], [430, 650, 60], [470, 1000, 62]], 1],
    ['Damrak', [[188, -228, 20], [128, -146, 20]]],
    ['Rokin', [[50, 215, 13], [47, 338, 13]]],
    ['Oudezijds Voorburgwal', [[228, -170, 14], [172, -80, 14], [110, 30, 14], [88, 190, 14]], 1],
    ['Oudezijds Achterburgwal', [[268, -108, 13], [178, 48, 13], [150, 205, 13]], 1],
    ['Kloveniersburgwal', [[256, 66, 15], [226, 180, 15], [190, 345, 15]], 1],
    ['Geldersekade', [[342, -262, 15], [303, -52, 15]], 1],
    ['Oudeschans', [[450, -250, 20], [405, -10, 20], [332, 190, 18], [264, 402, 17]], 1],
    ['Leidsegracht', [[-210, 292, 12], [-350, 306, 12], [-489, 322, 12]], 1],
    ['Reguliersgracht', [[96, 430, 11], [100, 570, 11], [104, 690, 11]], 1],
    ['Egelantiersgracht', [[-342, -112, 11], [-484, -104, 11]], 1]
  ],
  islands: [],
  streets: [
    ['Damrak', 'road', 18, [[190, -306], [168, -254], [95, -135], [14, -34], [12, 36]]], ['Rokin', 'road', 17, [[12, 36], [20, 150], [28, 300], [16, 372]]], ['Kalverstraat', 'ped', 9, [[-14, 38], [-20, 160], [-16, 290], [24, 312]], { shops: 1 }],
    ['Nieuwendijk', 'ped', 9, [[108, -261], [46, -130], [-6, -44]], { shops: 1 }], ['Warmoesstraat', 'ped', 8, [[214, -249], [160, -130], [96, -34], [50, 4]], { shops: 1 }],
    ['Prins Hendrikkade', 'road', 17, [[60, -268], [166, -254], [330, -238.5], [440, -227], [560, -236]]], ['Nieuwezijds Voorburgwal', 'road', 17, [[120, -260], [20, -150], [-66, -30], [-74, 120], [-62, 290]]],
    ['Raadhuisstraat', 'road', 17, [[-68, 0], [-135, 0], [-203, 0], [-271, 0], [-346, 0]]], ['Rozengracht', 'road', 17, [[-346, 0], [-485, 10], [-620, 20], [-800, 30]]],
    ['Koningsplein', 'road', 15, [[-62, 290], [-108, 334]]], ['Leidsestraat', 'road', 14, [[-108, 334], [-156, 378], [-206, 426], [-268, 480], [-335, 548], [-398, 622]], { shops: 1, nocar: 1 }],
    ['Vijzelstraat', 'road', 18, [[16, 372], [26, 432], [32, 500], [38, 575], [44, 692], [48, 860], [50, 1000]]], ['Reguliersbreestraat', 'lane', 13, [[16, 372], [120, 384], [184, 388]], { shops: 1 }], ['Utrechtsestraat', 'road', 14, [[184, 388], [188, 432], [192, 500], [198, 575], [204, 692], [208, 860], [210, 1000]], { shops: 1 }],
    ['Nieuwe Spiegelstraat', 'lane', 10, [[-118, 392], [-142, 455], [-156, 530], [-166, 640], [-170, 712]]],
    ['Prinsenstraat', 'lane', 9, [[-88, -154], [-166, -158], [-240, -154], [-312, -170]]], ['Hartenstraat', 'lane', 9, [[-137, 62], [-206, 62], [-274, 62], [-350, 62]], { shops: 1 }], ['Berenstraat', 'lane', 9, [[-139, 140], [-208, 140], [-276, 140], [-352, 140]], { shops: 1 }], ['Runstraat', 'lane', 9, [[-142, 214], [-210, 214], [-278, 214], [-353, 214]], { shops: 1 }],
    ['Westerstraat', 'road', 15, [[-322, -188], [-485, -198]], { market: 1 }], ['Lindengracht', 'lane', 11, [[-264, -286], [-484, -300]]], ['Lauriergracht', 'lane', 10, [[-351, 90], [-487, 96]]], ['Elandsgracht', 'lane', 12, [[-353, 170], [-488, 180]]], ['Tweede Egelantiersdwarsstraat', 'lane', 8, [[-410, -412], [-415, -198], [-418, -106], [-420, 6], [-420, 94], [-422, 175], [-424, 312]]],
    ['Dam', 'ped', 10, [[-52, 40], [50, 4]]], ['Damstraat', 'ped', 9, [[50, 4], [110, 30], [186, 32], [262, 34]], { shops: 1 }], ['Langebrugsteeg', 'lane', 9, [[22, 170], [90, 172], [152, 176], [226, 180], [332, 188]]], ['Oudekerksplein', 'ped', 8, [[160, -130], [196, -118], [266, -104]]],
    ['Sint Antoniesbreestraat', 'road', 14, [[296, 40], [334, 100], [364, 110], [440, 150], [600, 200]]], ['Zeedijk', 'ped', 9, [[330, -238], [276, -122], [272, -40]], { shops: 1 }], ['Nieuwe Herengracht', 'road', 13, [[300, 392], [420, 330], [600, 290]]], ['Rapenburg', 'lane', 11, [[425, -110], [600, -100]]], ['Valkenburgerstraat', 'lane', 11, [[386, 50], [600, 50]]], ['Kattenburg', 'road', 14, [[560, -236], [600, -100], [600, 50], [600, 290], [600, 420]]], ['Uilenburg', 'lane', 10, [[500, -230], [505, -106], [500, 50], [508, 172], [500, 308]]],
    ['Magere Brug', 'ped', 7, [[330, 552], [348, 542], [418, 504], [440, 490]], { magere: 1 }], ['Nieuwe Kerkstraat', 'lane', 11, [[440, 490], [520, 446], [600, 420]]], ['Weesperstraat', 'road', 16, [[420, 330], [476, 470], [520, 640], [540, 1000]]], ['Sarphatistraat', 'road', 15, [[440, 640], [520, 640], [800, 600]]],
    ['Albert Cuypstraat', 'ped', 14, [[46, 780], [206, 780], [430, 770]], { market: 1 }], ['Ceintuurbaan', 'road', 15, [[-90, 868], [48, 860], [208, 860], [440, 850]]], ['Frans Halsstraat', 'lane', 10, [[122, 704], [124, 780], [126, 860]]], ['Van Woustraat', 'lane', 11, [[318, 692], [320, 775], [322, 855]]], ['Hobbemakade', 'lane', 11, [[-88, 698], [-84, 780], [-90, 868], [-96, 1000]]], ['Van Baerlestraat', 'road', 15, [[-398, 622], [-340, 760], [-272, 880], [-230, 1000]]], ['Paulus Potterstraat', 'lane', 11, [[-250, 700], [-300, 836]]],
    ['Nassaukade', 'road', 14, [[-570, -424], [-566, -200], [-565, 20], [-570, 330], [-560, 560], [-398, 622]]], ['Kinkerstraat', 'lane', 12, [[-488, 180], [-568, 184], [-800, 200]]], ['Hugo de Grootkade', 'lane', 11, [[-484, -198], [-566, -200], [-800, -200]]],
    ['Vondelpark', 'path', 7, [[-398, 640], [-470, 726], [-560, 780], [-640, 850], [-740, 870]]], ['Vondelpark', 'path', 5, [[-560, 780], [-500, 850], [-420, 860], [-352, 780]]], ['Museumplein', 'path', 7, [[-170, 790], [-178, 940]]]
  ],
  plazas: [['Dam', [[-26, -44], [52, -46], [62, 34], [-52, 42], [-52, 34], [-26, 33]]], ['Stationsplein', [[105, -332], [420, -324], [420, -268], [330, -278], [180, -292], [105, -298]]], ['Leidseplein', [[-378, 512], [-312, 500], [-302, 560], [-352, 592]]], ['Rembrandtplein', [[116, 366], [196, 368], [196, 404], [116, 402]]], ['Nieuwmarkt', [[244, -38], [298, -34], [312, 54], [240, 50]]], ['Museumplein', [[-246, 692], [-90, 697], [-96, 790], [-240, 790]]], ['Westermarkt', [[-336, -34], [-292, -34], [-292, 10], [-336, 10]]]],
  parks: [['Vondelpark', [[-408, 650], [-372, 700], [-330, 800], [-290, 1000], [-800, 1000], [-620, 720], [-500, 640]]], ['Museumplein', [[-240, 790], [-96, 790], [-108, 960], [-226, 960]]], ['Rembrandtplein', [[134, 374], [176, 375], [176, 382], [134, 381]]]],
  hill: () => 0,
  trams: [
    { n: '2', dest: ['Centraal Station', 'Museumplein'], way: [[190, -300], [168, -254], [120, -260], [-66, -30], [-62, 290], [-108, 334], [-335, 548], [-398, 622], [-340, 760], [-230, 990]] },
    { n: '13', dest: ['Centraal Station', 'Westermarkt'], way: [[190, -300], [168, -254], [120, -260], [-66, -30], [-68, 0], [-346, 0], [-485, 10], [-790, 30]] },
    { n: '24', dest: ['Centraal Station', 'Ceintuurbaan'], way: [[190, -300], [168, -254], [14, -34], [12, 36], [20, 150], [16, 372], [44, 692], [50, 990]] },
    { n: '4', dest: ['Centraal Station', 'Frederiksplein'], way: [[190, -300], [168, -254], [14, -34], [12, 36], [16, 372], [184, 388], [204, 692], [210, 990]] }
  ],
  stops: [['Centraal Station', 186, -296], ['Nieuwezijds Kolk', 20, -150], ['Dam', 13, 14], ['Raadhuisstraat', -66, 34], ['Westermarkt', -312, 0], ['Rozengracht', -440, 6], ['Rokin', 21, 170], ['Muntplein', 20, 350], ['Koningsplein', -84, 311], ['Keizersgracht', -182, 402], ['Leidseplein', -322, 535], ['Rembrandtplein', 150, 386], ['Vijzelgracht', 40, 620], ['Keizersgracht', 29, 465], ['Prinsengracht', 196, 540], ['Museumplein', -330, 780], ['Spui', -70, 200], ['Marie Heinekenplein', 47, 760], ['Stadhouderskade', 207, 740], ['Beurs', 100, -142]],
  docks: [['Prinsengracht', -335, 22], ['Amstel', 300, 480], ['Singelgracht', -440, 590], ['Open Havenfront', 240, -300], ['Keizersgracht', -260, 300], ['Prinsengracht', -20, 610]],
  pois: [
    ['home', 'homeA', 'Your flat', -331, 24, { min: 5.2, y: 6.65, water: 1 }], ['office', 'office', 'Lantaarn, third floor', -258, 118, { min: 5.2, y: 6.65, water: 1 }], ['super', 'super', 'Buurtmarkt Jordaan', -420, -40, { min: 6 }], ['super2', 'super', 'Buurtmarkt Voorburgwal', -66, 150, { min: 6 }], ['pub', 'pub', 'Café De Blauwe Reiger', -368, -100, { min: 5.5 }], ['bikes', 'shop', 'Fietsenmaker Daan', -420, 50], ['rest', 'rest', 'Eetcafé Het Anker', -300, 498, { min: 5.5 }], ['warung', 'rest', 'Warung Melati', 196, 540, { min: 5.5, menu: 'indo' }], ['pancake', 'rest', 'Pannenkoekenhuis Runstraat', -240, 214, { min: 5, menu: 'pancake' }], ['cafe', 'cafe', 'Koffiehuis Westerstraat', -380, -190, { min: 5.5 }], ['flowers', 'shop', 'Bloemen Riet', 206, 780], ['books', 'books', 'Boekhandel Spui', -62, 230],
    ['museum', 'museum', 'Rijksmuseum', 0, 0, { room: [-137, 735, 3.14159, 30, 14, 0], door: [-146, 725.6] }], ['wester', 'church', 'Westerkerk', 0, 0, { room: [-306, -22, -1.5708, 15, 24, 0], door: [-335.6, -22] }], ['station', 'station', 'Amsterdam Centraal', 0, 0, { room: [262, -343, 0.06, 26, 18, 0], door: [262, -326] }]
  ],
  marks: [
    ['Dam Square', 18, 0, 44, 'The city began here, at a dam in the river Amstel around 1270.'],
    ['Royal Palace', -14, 0, 24, 'Built as the city hall in the Golden Age, resting on 13,659 wooden piles.'],
    ['Centraal Station', 250, -306, 55, 'Pierre Cuypers, 1889. It stands on artificial islands in the IJ.'],
    ['Westerkerk', -318, -14, 34, 'At 85 metres the Westertoren wears the blue imperial crown. Rembrandt is buried here.'],
    ['Anne Frank House', -336, -58, 20, 'Prinsengracht 263, where Anne Frank wrote her diary in hiding.'],
    ['Nine Streets', -240, 100, 60, 'Small shops and cafés strung across the canal belt.'],
    ['Oude Kerk', 206, -92, 34, 'The oldest building in the city, consecrated in 1306.'],
    ['De Waag', 278, 8, 38, 'A city gate from 1488 that became the weigh house on Nieuwmarkt.'],
    ['Munttoren', 2, 346, 28, 'Part of the medieval wall. Its carillon still rings every quarter of an hour.'],
    ['Rijksmuseum', -170, 720, 50, 'Home of The Night Watch, with a bicycle passage straight through the middle.'],
    ['Magere Brug', 382, 524, 40, 'The Skinny Bridge, a white wooden drawbridge lit by hundreds of bulbs at night.'],
    ['Reguliersgracht', 100, 500, 40, 'Line yourself up here to see seven bridges in a row.'],
    ['Leidseplein', -338, 545, 40, 'Theatres, terraces and street performers until late.'],
    ['Albert Cuyp Market', 160, 780, 60, 'The busiest street market in the Netherlands, held since 1905.'],
    ['Vondelpark', -480, 735, 60, 'The city park since 1865: lawns, ponds and a great many bicycles.'],
    ['Jordaan', -418, -106, 60, 'Once a working-class quarter, now narrow lanes full of plants and brown cafés.']
  ]
}
};
