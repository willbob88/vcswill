/* ==========================================================================
   VCS GEO ZONE — WORLD CARTOGRAPHY MAP DATA, SVG FLAGS & 8 EXPEDITION BANKS
   Self-contained vector world map (44 nations + Antarctica + 8 oceans/seas)
   projected mathematically from real lat/lon coordinates into 1000x500 SVG,
   plus razor-sharp inline SVG flag renderer (zero broken emoji flags on ChromeOS),
   Languages & Scripts, Physical Geography, Borders, Currencies & Passport Stamps.
   ========================================================================== */
window.VCS_GEO_DATA = (function () {
  "use strict";

  /* Clean Equirectangular-Tapered World Projection into viewBox 0 0 1000 500 */
  function project(lon, lat) {
    var rad = Math.abs(lat) * Math.PI / 180;
    var taper = 0.86 + 0.14 * Math.cos(rad);
    var x = 500 + (lon / 180) * 476 * taper;
    var y = 262 - (lat / 90) * 232;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  }

  function buildPathAndCentroid(rings) {
    var dParts = [];
    var sumX = 0, sumY = 0, cnt = 0;
    rings.forEach(function (pts, rIdx) {
      var segs = pts.map(function (ll, i) {
        var xy = project(ll[0], ll[1]);
        if (rIdx === 0) { sumX += xy[0]; sumY += xy[1]; cnt += 1; }
        return (i === 0 ? "M" : "L") + xy[0] + " " + xy[1];
      });
      dParts.push(segs.join(" ") + " Z");
    });
    return {
      d: dParts.join(" "),
      cx: cnt ? Math.round((sumX / cnt) * 10) / 10 : 500,
      cy: cnt ? Math.round((sumY / cnt) * 10) / 10 : 250
    };
  }

  var REGIONS = [
    { id: "world",    label: "World",    viewBox: "0 0 1000 500" },
    { id: "americas", label: "Americas", viewBox: "70 30 370 430" },
    { id: "europe",   label: "Europe",   viewBox: "430 48 220 175" },
    { id: "africa",   label: "Africa",   viewBox: "420 165 245 245" },
    { id: "asia",     label: "Asia",     viewBox: "560 55 370 280" },
    { id: "oceania",  label: "Oceania",  viewBox: "745 265 240 190" }
  ];

  /* 44 Iconic, Geographically Positioned Nations Across All 6 Inhabited Continents */
  var RAW_COUNTRIES = [
    /* --- NORTH AMERICA (Americas) --- */
    { id: "CA", name: "Canada", continent: "North America", region: "americas", capital: "Ottawa", language: "English & French", currency: "Canadian Dollar", landlocked: false,
      neighbors: ["US"], fact: "Canada has more natural lakes than all other countries in the world combined.",
      rings: [[[-140,69],[-126,70],[-102,71],[-82,66],[-64,60],[-56,52],[-60,46],[-67,45],[-75,45],[-83,42],[-95,49],[-123,49],[-131,55],[-140,60]]] },
    { id: "US", name: "United States", continent: "North America", region: "americas", capital: "Washington, D.C.", language: "English", currency: "U.S. Dollar", landlocked: false,
      neighbors: ["CA", "MX"], fact: "The U.S. spans six time zones and includes the world's first national park, Yellowstone.",
      rings: [[[-124,49],[-95,49],[-83,42],[-75,45],[-67,45],[-70,42],[-75,35],[-80,25],[-83,29],[-97,26],[-105,31],[-117,32],[-124,42]], [[-165,68],[-141,69],[-141,60],[-152,58],[-162,56],[-166,62]]] },
    { id: "MX", name: "Mexico", continent: "North America", region: "americas", capital: "Mexico City", language: "Spanish", currency: "Mexican Peso", landlocked: false,
      neighbors: ["US"], fact: "Mexico City was built atop the Aztec island capital of Tenochtitlan in Lake Texcoco.",
      rings: [[[-117,32],[-105,31],[-97,26],[-96,19],[-87,21],[-89,16],[-93,15],[-104,19],[-110,25],[-115,31]]] },
    { id: "CU", name: "Cuba", continent: "North America", region: "americas", capital: "Havana", language: "Spanish", currency: "Cuban Peso", landlocked: false,
      neighbors: [], fact: "Cuba is the largest island in the Caribbean Sea, sitting just 90 miles south of Florida.",
      rings: [[[-85,22],[-80,23],[-74,20],[-77,20],[-82,21.5]]] },

    /* --- SOUTH AMERICA (Americas) --- */
    { id: "CO", name: "Colombia", continent: "South America", region: "americas", capital: "Bogotá", language: "Spanish", currency: "Colombian Peso", landlocked: false,
      neighbors: ["BR", "PE"], fact: "Colombia is the only South American nation with coastlines on both the Pacific Ocean and Caribbean Sea.",
      rings: [[[-79,9],[-74,11],[-68,7],[-67,1],[-70,-3],[-75,-1],[-78,2],[-77,7]]] },
    { id: "PE", name: "Peru", continent: "South America", region: "americas", capital: "Lima", language: "Spanish & Quechua", currency: "Peruvian Sol", landlocked: false,
      neighbors: ["CO", "BR", "BO", "CL"], fact: "Peru was the heartland of the Inca Empire and home to the Andean citadel Machu Picchu.",
      rings: [[[-81,-4],[-75,-1],[-70,-4],[-70,-11],[-69,-17],[-71,-18],[-77,-12],[-80,-7]]] },
    { id: "BR", name: "Brazil", continent: "South America", region: "americas", capital: "Brasília", language: "Portuguese", currency: "Brazilian Real", landlocked: false,
      neighbors: ["CO", "PE", "BO", "AR"], fact: "Brazil is the largest Portuguese-speaking nation on Earth and holds roughly 60% of the Amazon Rainforest.",
      rings: [[[-70,1],[-60,4],[-50,1],[-42,-3],[-35,-6],[-38,-14],[-41,-22],[-48,-26],[-53,-33],[-57,-29],[-58,-20],[-65,-11],[-70,-4]]] },
    { id: "BO", name: "Bolivia", continent: "South America", region: "americas", capital: "Sucre / La Paz", language: "Spanish, Quechua & Aymara", currency: "Boliviano", landlocked: true,
      neighbors: ["BR", "PE", "CL", "AR"], fact: "Landlocked Bolivia sits high in the Andes and contains Salar de Uyuni, the world's largest salt flat.",
      rings: [[[-69,-11],[-65,-11],[-58,-18],[-59,-22],[-67,-22],[-69,-17]]] },
    { id: "CL", name: "Chile", continent: "South America", region: "americas", capital: "Santiago", language: "Spanish", currency: "Chilean Peso", landlocked: false,
      neighbors: ["PE", "BO", "AR"], fact: "Stretching over 2,600 miles north-to-south, Chile contains the driest non-polar desert on Earth, the Atacama.",
      rings: [[[-71,-18],[-68,-21],[-69,-30],[-71,-40],[-73,-52],[-69,-55],[-75,-51],[-74,-39],[-72,-28]]] },
    { id: "AR", name: "Argentina", continent: "South America", region: "americas", capital: "Buenos Aires", language: "Spanish", currency: "Argentine Peso", landlocked: false,
      neighbors: ["BR", "BO", "CL"], fact: "Argentina holds both the Western Hemisphere's highest peak (Aconcagua) and vast southern Patagonian steppes.",
      rings: [[[-67,-22],[-58,-22],[-54,-27],[-57,-34],[-62,-40],[-66,-48],[-68,-55],[-71,-51],[-70,-38],[-69,-29]]] },

    /* --- EUROPE --- */
    { id: "GB", name: "United Kingdom", continent: "Europe", region: "europe", capital: "London", language: "English", currency: "Pound Sterling", landlocked: false,
      neighbors: [], fact: "The Prime Meridian (0° longitude) runs directly through Greenwich in London.",
      rings: [[[-6,58],[-2,58],[1.8,52.5],[1.3,51],[-5.5,50],[-4.8,54.5],[-6,56.5]]] },
    { id: "ES", name: "Spain", continent: "Europe", region: "europe", capital: "Madrid", language: "Spanish", currency: "Euro", landlocked: false,
      neighbors: ["FR"], fact: "Spain sits on the Iberian Peninsula overlooking the narrow Strait of Gibraltar just 9 miles from Africa.",
      rings: [[[-9,43],[-2,43],[3,42],[0,38],[-5.5,36],[-9,37],[-9,41]]] },
    { id: "FR", name: "France", continent: "Europe", region: "europe", capital: "Paris", language: "French", currency: "Euro", landlocked: false,
      neighbors: ["ES", "DE", "IT"], fact: "France connects the Atlantic Ocean and Mediterranean Sea and is the most visited country in the world.",
      rings: [[[-4.5,48.5],[2,51],[8,49],[7,44],[3,42.5],[-1.5,43.5],[-2,47]]] },
    { id: "DE", name: "Germany", continent: "Europe", region: "europe", capital: "Berlin", language: "German", currency: "Euro", landlocked: false,
      neighbors: ["FR", "PL"], fact: "Germany borders nine European neighbors—more than almost any other country in Europe.",
      rings: [[[6.2,51],[9,54.8],[14.2,54],[14.8,51],[13,47.5],[7.5,47.6],[6,49.5]]] },
    { id: "IT", name: "Italy", continent: "Europe", region: "europe", capital: "Rome", language: "Italian", currency: "Euro", landlocked: false,
      neighbors: ["FR"], fact: "Boot-shaped Italy was the cradle of the Roman Empire and the European Renaissance.",
      rings: [[[7,45.5],[13.5,46.5],[14,44],[18.5,40.3],[16,38],[14,40.5],[11,43],[8,44.2]]] },
    { id: "PL", name: "Poland", continent: "Europe", region: "europe", capital: "Warsaw", language: "Polish", currency: "Polish Złoty", landlocked: false,
      neighbors: ["DE", "UA"], fact: "Sitting on the North European Plain along the Baltic Sea, Poland is home to Europe's last primeval bison forest.",
      rings: [[[14.2,54],[19.5,54.5],[23.8,53.5],[23.5,49.5],[19,49.2],[14.8,51]]] },
    { id: "UA", name: "Ukraine", continent: "Europe", region: "europe", capital: "Kyiv", language: "Ukrainian", currency: "Hryvnia", landlocked: false,
      neighbors: ["PL", "RU"], fact: "Known for fertile black chernozem soil, Ukraine is one of the world's largest grain breadbaskets.",
      rings: [[[23.5,51.8],[32,52.2],[40,49.5],[38,46.5],[31,46],[23.5,48.5]]] },
    { id: "GR", name: "Greece", continent: "Europe", region: "europe", capital: "Athens", language: "Greek", currency: "Euro", landlocked: false,
      neighbors: ["TR"], fact: "Ancient Athens pioneered civic democracy, and modern Greece spans thousands of Aegean and Ionian islands.",
      rings: [[[19.5,40.5],[26,41.2],[24.5,38],[22.5,36.5],[20.5,38.5]]] },
    { id: "NO", name: "Norway", continent: "Europe", region: "europe", capital: "Oslo", language: "Norwegian", currency: "Norwegian Krone", landlocked: false,
      neighbors: ["SE", "RU"], fact: "Glaciers carved Norway's dramatic coastal fjords, and northern Norway sees the Midnight Sun every summer.",
      rings: [[[5,60],[10,64],[16,69],[29,70.5],[25,68.5],[14,65],[11.5,59],[7,58]]] },
    { id: "SE", name: "Sweden", continent: "Europe", region: "europe", capital: "Stockholm", language: "Swedish", currency: "Swedish Krona", landlocked: false,
      neighbors: ["NO"], fact: "Sweden's capital Stockholm is built across 14 islands connected by more than 50 bridges.",
      rings: [[[11.5,59],[14,65],[22,68],[24,65.5],[19,60],[16,56],[12.5,56]]] },
    { id: "RU", name: "Russia", continent: "Europe", region: "europe", capital: "Moscow", language: "Russian", currency: "Russian Ruble", landlocked: false,
      neighbors: ["NO", "UA", "KZ", "MN", "CN"], fact: "Spanning 11 time zones across both Europe and Asia, Russia is the largest country on Earth by land area.",
      rings: [[[29,70],[50,69],[82,73],[125,73],[168,66],[160,55],[138,44],[130,48],[118,50],[90,51],[62,54],[48,47],[39,47],[34,53],[29,60]]] },

    /* --- AFRICA --- */
    { id: "MA", name: "Morocco", continent: "Africa", region: "africa", capital: "Rabat", language: "Arabic & Amazigh", currency: "Moroccan Dirham", landlocked: false,
      neighbors: ["DZ"], fact: "Morocco's Fez is home to the University of al-Qarawiyyin, founded in 859 CE by Fatima al-Fihri.",
      rings: [[[-10,30],[-5.5,35.8],[-2,35],[-2,30],[-8,28],[-12,26]]] },
    { id: "DZ", name: "Algeria", continent: "Africa", region: "africa", capital: "Algiers", language: "Arabic & Amazigh", currency: "Algerian Dinar", landlocked: false,
      neighbors: ["MA", "ML"], fact: "Algeria is the largest country in Africa, with over 80% of its land covered by the Sahara Desert.",
      rings: [[[-2,35.2],[8.5,36.8],[11.5,24],[4,19],[-5,25],[-8,28],[-2,30]]] },
    { id: "EG", name: "Egypt", continent: "Africa", region: "africa", capital: "Cairo", language: "Arabic", currency: "Egyptian Pound", landlocked: false,
      neighbors: [], fact: "Egypt's Suez Canal connects the Mediterranean and Red Seas, carrying roughly 12% of global shipping trade.",
      rings: [[[25,31.5],[33,31.2],[36.5,22],[25,22]]] },
    { id: "ML", name: "Mali", continent: "Africa", region: "africa", capital: "Bamako", language: "Bambara & French", currency: "West African CFA Franc", landlocked: true,
      neighbors: ["DZ"], fact: "Landlocked Mali was home to the medieval Mali Empire and Timbuktu's legendary manuscript libraries.",
      rings: [[[-11,15],[-5,24],[4,19],[3,15],[-5,11],[-11,12]]] },
    { id: "NG", name: "Nigeria", continent: "Africa", region: "africa", capital: "Abuja", language: "English, Hausa, Yoruba & Igbo", currency: "Nigerian Naira", landlocked: false,
      neighbors: [], fact: "Nigeria is Africa's most populous nation, with over 500 spoken languages and a powerhouse creative economy.",
      rings: [[[3,13.5],[13.5,13.5],[14,9],[9,4.5],[3,6.4]]] },
    { id: "ET", name: "Ethiopia", continent: "Africa", region: "africa", capital: "Addis Ababa", language: "Amharic & Oromo", currency: "Ethiopian Birr", landlocked: true,
      neighbors: ["KE"], fact: "Landlocked Ethiopia is the birthplace of Arabica coffee and the only African nation never formally colonized.",
      rings: [[[34,14],[41,14],[47.5,8],[42,4],[35,4.8],[33.5,9]]] },
    { id: "KE", name: "Kenya", continent: "Africa", region: "africa", capital: "Nairobi", language: "Swahili & English", currency: "Kenyan Shilling", landlocked: false,
      neighbors: ["ET"], fact: "The Equator slices right through Kenya, home to the Great Rift Valley and the Maasai Mara ecosystem.",
      rings: [[[34.5,4.8],[41.5,4],[41.2,-1.5],[39.5,-4.5],[34,-1]]] },
    { id: "CD", name: "DR Congo", continent: "Africa", region: "africa", capital: "Kinshasa", language: "French, Lingala & Swahili", currency: "Congolese Franc", landlocked: false,
      neighbors: [], fact: "The Democratic Republic of the Congo contains the world's second-largest tropical rainforest along the Congo River.",
      rings: [[[12.5,-5],[18,4],[29,4],[30.5,-8],[28,-13],[22,-11],[16,-7]]] },
    { id: "ZA", name: "South Africa", continent: "Africa", region: "africa", capital: "Pretoria / Cape Town", language: "Zulu, Xhosa, Afrikaans & English", currency: "South African Rand", landlocked: false,
      neighbors: [], fact: "South Africa sits where the Atlantic and Indian Oceans meet and has three national capitals.",
      rings: [[[17,-29],[22,-25],[31,-22.5],[32.8,-27],[28,-33],[18.5,-34.3]]] },
    { id: "MG", name: "Madagascar", continent: "Africa", region: "africa", capital: "Antananarivo", language: "Malagasy & French", currency: "Malagasy Ariary", landlocked: false,
      neighbors: [], fact: "Isolated for millions of years, over 80% of Madagascar's wildlife—including all wild lemurs—exists nowhere else.",
      rings: [[[49.5,-12.5],[50.2,-17],[47,-25],[43.5,-24.5],[44.5,-16.5]]] },

    /* --- ASIA --- */
    { id: "TR", name: "Turkey", continent: "Asia", region: "asia", capital: "Ankara", language: "Turkish", currency: "Turkish Lira", landlocked: false,
      neighbors: ["GR", "IR"], fact: "Istanbul straddles the Bosphorus Strait, making Turkey a historic bridge between Europe and Asia.",
      rings: [[[26.5,41.5],[42,41.5],[44.5,38],[36,36.5],[27,37]]] },
    { id: "SA", name: "Saudi Arabia", continent: "Asia", region: "asia", capital: "Riyadh", language: "Arabic", currency: "Saudi Riyal", landlocked: false,
      neighbors: [], fact: "Covering most of the Arabian Peninsula, Saudi Arabia contains the Rub' al Khali, the largest continuous sand desert.",
      rings: [[[35,29.5],[41,31.5],[49.5,28],[55,22],[51,16.5],[43,16.5],[39,21.5]]] },
    { id: "IR", name: "Iran", continent: "Asia", region: "asia", capital: "Tehran", language: "Persian (Farsi)", currency: "Iranian Rial", landlocked: false,
      neighbors: ["TR"], fact: "Ancient Persia pioneered royal postal roads and underground qanat aqueducts across arid plateaus.",
      rings: [[[44.5,39.5],[54,37.5],[61,35.5],[61.5,25.5],[56,26.5],[49,30],[45,34]]] },
    { id: "KZ", name: "Kazakhstan", continent: "Asia", region: "asia", capital: "Astana", language: "Kazakh & Russian", currency: "Kazakhstani Tenge", landlocked: true,
      neighbors: ["RU", "CN"], fact: "Kazakhstan is the largest landlocked country in the world and a core crossroads of the historic Silk Road.",
      rings: [[[47,49],[56,51.5],[72,54.5],[86,49.5],[80,43],[68,41.5],[53,43]]] },
    { id: "MN", name: "Mongolia", continent: "Asia", region: "asia", capital: "Ulaanbaatar", language: "Mongolian", currency: "Mongolian Tögrög", landlocked: true,
      neighbors: ["RU", "CN"], fact: "Landlocked between Russia and China, Mongolia encompasses vast steppe grasslands and the northern Gobi Desert.",
      rings: [[[88,49],[102,51.5],[119,48],[115,43],[100,42.5],[90,45]]] },
    { id: "IN", name: "India", continent: "Asia", region: "asia", capital: "New Delhi", language: "Hindi & English", currency: "Indian Rupee", landlocked: false,
      neighbors: ["CN"], fact: "India is the world's most populous democracy, bordered to the north by the soaring Himalayas.",
      rings: [[[68.5,23.5],[74,34],[79,34],[88,27.5],[95,28],[93,22],[86,20],[80,12.5],[77.5,8],[73,18],[69,21.5]]] },
    { id: "CN", name: "China", continent: "Asia", region: "asia", capital: "Beijing", language: "Mandarin Chinese", currency: "Chinese Yuan (Renminbi)", landlocked: false,
      neighbors: ["RU", "KZ", "MN", "IN", "VN"], fact: "Home to the Yangtze and Yellow Rivers, China invented paper, compasses, movable type, and gunpowder.",
      rings: [[[75,39.5],[86,48],[95,43],[116,43.5],[124,52.5],[134,48],[124,40],[122,31],[119,24],[109,20],[101,21.5],[95,28],[84,29],[75,35]]] },
    { id: "TH", name: "Thailand", continent: "Asia", region: "asia", capital: "Bangkok", language: "Thai", currency: "Thai Baht", landlocked: false,
      neighbors: [], fact: "Thailand is the only Southeast Asian nation that remained independent throughout the European colonial era.",
      rings: [[[98,19.5],[104.5,18],[105,14.5],[101,13],[100.5,6.5],[98.5,8],[98.5,14]]] },
    { id: "VN", name: "Vietnam", continent: "Asia", region: "asia", capital: "Hanoi", language: "Vietnamese", currency: "Vietnamese Đồng", landlocked: false,
      neighbors: ["CN"], fact: "Shaped like an 'S' along the South China Sea, Vietnam stretches from Red River terraced hills to the Mekong Delta.",
      rings: [[[103,22.5],[108,21.5],[109.2,13],[105.5,9],[104.5,10.5],[107,15.5],[104.5,19]]] },
    { id: "KR", name: "South Korea", continent: "Asia", region: "asia", capital: "Seoul", language: "Korean", currency: "South Korean Won", landlocked: false,
      neighbors: [], fact: "King Sejong commissioned Hangul in the 1440s as a scientific alphabet designed for everyone to read easily.",
      rings: [[[126.2,38],[129.3,38],[129.2,35],[126.3,34.5]]] },
    { id: "JP", name: "Japan", continent: "Asia", region: "asia", capital: "Tokyo", language: "Japanese", currency: "Japanese Yen", landlocked: false,
      neighbors: [], fact: "Japan is a volcanic Pacific archipelago along the Ring of Fire with over 6,800 islands.",
      rings: [[[140,44.5],[145.5,43.5],[141,41.5]], [[131,33.5],[136,34.5],[140.8,36],[141.5,40.5],[139.5,40.5],[136.5,36.5],[130.5,31.5]]] },
    { id: "ID", name: "Indonesia", continent: "Asia", region: "asia", capital: "Jakarta", language: "Indonesian (Bahasa)", currency: "Indonesian Rupiah", landlocked: false,
      neighbors: [], fact: "Indonesia is the world's largest archipelago nation, spanning over 17,000 equatorial islands.",
      rings: [[[95.5,5.5],[105,-5.5],[103,-6.2],[95,2]], [[106,-6.2],[115,-8.5],[114,-7],[106,-5.8]], [[109,1.5],[118,4],[117,-3.5],[110,-3]], [[131,-1],[141,-2.5],[141,-8],[133,-4]]] },

    /* --- OCEANIA --- */
    { id: "AU", name: "Australia", continent: "Oceania", region: "oceania", capital: "Canberra", language: "English", currency: "Australian Dollar", landlocked: false,
      neighbors: [], fact: "Australia is both a country and a continent, bordered off its northeast coast by the Great Barrier Reef.",
      rings: [[[114,-22],[129,-14],[136,-12.5],[142.5,-11],[153.5,-28],[150,-37.5],[138,-35.5],[129,-31.8],[115,-34.5]]] },
    { id: "NZ", name: "New Zealand", continent: "Oceania", region: "oceania", capital: "Wellington", language: "English & Māori", currency: "New Zealand Dollar", landlocked: false,
      neighbors: [], fact: "In 1893, New Zealand became the first self-governing nation to grant women the right to vote.",
      rings: [[[173,-35],[178,-37.8],[175.5,-41.5],[173.5,-38]], [[174,-41.5],[171,-45.5],[167,-46.2],[168,-43.5],[172,-41]]] }
  ];

  var COUNTRIES = RAW_COUNTRIES.map(function (c) {
    var geom = buildPathAndCentroid(c.rings);
    return {
      id: c.id, name: c.name, continent: c.continent, region: c.region,
      capital: c.capital, language: c.language, currency: c.currency,
      landlocked: c.landlocked, neighbors: c.neighbors, fact: c.fact,
      d: geom.d, cx: geom.cx, cy: geom.cy
    };
  });

  var countryById = {};
  COUNTRIES.forEach(function (c) { countryById[c.id] = c; });

  /* Antarctica decorative/clickable southern landmass */
  var ANTARCTICA_GEOM = buildPathAndCentroid([
    [[-175,-74],[-115,-72],[-62,-64],[-45,-72],[0,-70],[58,-68],[115,-67],[168,-72],[175,-85],[-175,-85]]
  ]);

  /* Mode 1 Targets: All 7 Continents + 5 Oceans + 3 Major Seas */
  var WATER_AND_CONTINENTS = [
    { id: "CONT_NA", name: "North America", kind: "continent", x: 225, y: 158, matchIds: ["CA", "US", "MX", "CU"], fact: "North America spans from the Arctic tundra of Canada to tropical Central America and the Caribbean." },
    { id: "CONT_SA", name: "South America", kind: "continent", x: 332, y: 315, matchIds: ["CO", "PE", "BR", "BO", "CL", "AR"], fact: "South America houses the world's longest mountain range (Andes) and largest rainforest (Amazon)." },
    { id: "CONT_EU", name: "Europe",        kind: "continent", x: 535, y: 124, matchIds: ["GB", "ES", "FR", "DE", "IT", "PL", "UA", "GR", "NO", "SE", "RU"], fact: "Europe is a peninsula of peninsulas bordered by the Arctic, Atlantic, and Mediterranean." },
    { id: "CONT_AF", name: "Africa",        kind: "continent", x: 552, y: 274, matchIds: ["MA", "DZ", "EG", "ML", "NG", "ET", "KE", "CD", "ZA", "MG"], fact: "Africa is the birthplace of humanity and crosses both the Equator and the Prime Meridian." },
    { id: "CONT_AS", name: "Asia",          kind: "continent", x: 748, y: 174, matchIds: ["TR", "SA", "IR", "KZ", "MN", "IN", "CN", "TH", "VN", "KR", "JP", "ID"], fact: "Asia is Earth's largest and most populous continent, home to roughly 60% of humanity." },
    { id: "CONT_OC", name: "Oceania",       kind: "continent", x: 855, y: 342, matchIds: ["AU", "NZ"], fact: "Oceania unites Australia, New Zealand, and thousands of vibrant Pacific island nations." },
    { id: "CONT_AN", name: "Antarctica",    kind: "continent", x: 500, y: 468, matchIds: ["ANTARCTICA"], fact: "Antarctica holds around 70% of Earth's fresh water locked in massive ice sheets." },
    { id: "OC_PAC",  name: "Pacific Ocean", kind: "ocean",     x: 108, y: 280, r: 44, fact: "The Pacific is Earth's largest and deepest ocean, covering more area than all continents combined." },
    { id: "OC_ATL",  name: "Atlantic Ocean",kind: "ocean",     x: 392, y: 215, r: 40, fact: "The Atlantic separates the Americas from Europe and Africa and carries the warm Gulf Stream." },
    { id: "OC_IND",  name: "Indian Ocean",  kind: "ocean",     x: 695, y: 318, r: 40, fact: "Seasonal Indian Ocean monsoon winds powered ancient maritime trade for over two millennia." },
    { id: "OC_ARC",  name: "Arctic Ocean",  kind: "ocean",     x: 500, y: 42,  r: 34, fact: "Surrounding the North Pole, the Arctic Ocean is Earth's smallest and shallowest ocean." },
    { id: "OC_SOU",  name: "Southern Ocean",kind: "ocean",     x: 390, y: 424, r: 34, fact: "The Southern Ocean encircles Antarctica with Earth's strongest wind-driven ocean current." },
    { id: "SEA_MED", name: "Mediterranean Sea", kind: "sea",   x: 540, y: 170, r: 22, fact: "Surrounded by Europe, Africa, and Asia, the Mediterranean was a vital crossroads of ancient trade." },
    { id: "SEA_CAR", name: "Caribbean Sea", kind: "sea",       x: 294, y: 224, r: 22, fact: "The warm Caribbean Sea borders Central America, South America, and the Greater & Lesser Antilles." },
    { id: "SEA_RED", name: "Red Sea",       kind: "sea",       x: 598, y: 212, r: 18, fact: "Linked to the Mediterranean by the Suez Canal, the Red Sea is one of the world's busiest shipping lanes." }
  ];

  /* Mode 5: World Languages & Scripts Bank */
  var LANGUAGE_SCRIPT_QS = [
    { q: "Which writing script is shown here:  مرحبا بالعالم  ?", choices: ["Arabic Script", "Cyrillic Script", "Devanagari Script", "Greek Script"], answer: 0, countryId: "EG", explain: "Arabic script is written right-to-left and used across North Africa and the Middle East (e.g., Egypt, Morocco, Saudi Arabia)." },
    { q: "Which writing script is shown here:  Привет мир  ?", choices: ["Cyrillic Script", "Greek Script", "Hangul Script", "Latin Script"], answer: 0, countryId: "RU", explain: "Cyrillic is used for Russian, Ukrainian, Bulgarian, and several Central Asian languages." },
    { q: "Which writing script is shown here:  안녕하세요  ?", choices: ["Korean Hangul", "Japanese Kana", "Chinese Hanzi", "Thai Script"], answer: 0, countryId: "KR", explain: "Hangul groups phonetic letters into crisp syllabic blocks, created under King Sejong in Korea." },
    { q: "Which writing script is shown here:  नमस्ते  ?", choices: ["Devanagari (Hindi/Sanskrit)", "Arabic Script", "Amharic Ge'ez", "Cyrillic Script"], answer: 0, countryId: "IN", explain: "Devanagari is recognized by its distinctive top horizontal bar (shirorekha) and is used for Hindi, Nepali, and Marathi." },
    { q: "Which writing system combines characters like  日本 / こんにちは  ?", choices: ["Japanese Kanji & Hiragana", "Korean Hangul", "Greek Alphabet", "Devanagari Script"], answer: 0, countryId: "JP", explain: "Japanese blends Kanji characters with curved phonetic Hiragana and angular Katakana." },
    { q: "Which alphabet is shown here:  Ελλάδα / Δημοκρατία  ?", choices: ["Greek Alphabet", "Cyrillic Script", "Arabic Script", "Hebrew Script"], answer: 0, countryId: "GR", explain: "The Greek alphabet gave rise to both Latin and Cyrillic scripts and words like 'demokratia' (democracy)." },
    { q: "Which writing script is shown here:  ኢትዮጵያ  ?", choices: ["Ge'ez (Amharic / Ethiopian)", "Devanagari Script", "Thai Script", "Cyrillic Script"], answer: 0, countryId: "ET", explain: "The ancient Ge'ez syllabary is used in Ethiopia for Amharic and Tigrinya." },
    { q: "What is the primary official language spoken across Brazil?", choices: ["Portuguese", "Spanish", "French", "Italian"], answer: 0, countryId: "BR", explain: "Following the 1494 Treaty of Tordesillas, Portugal colonized Brazil, making Portuguese its national language." },
    { q: "Swahili is a widely spoken lingua franca across which region?", choices: ["East Africa (Kenya, Tanzania, Uganda)", "Scandinavia", "Central Asia", "South America"], answer: 0, countryId: "KE", explain: "Swahili grew along the Indian Ocean coast blending Bantu grammar with Arabic maritime trade vocabulary." },
    { q: "Which language is the official national language of Iran?", choices: ["Persian (Farsi)", "Arabic", "Turkish", "Urdu"], answer: 0, countryId: "IR", explain: "Iran's official language is Persian (Farsi), an Indo-European language written in a modified Arabic script." },
    { q: "Which two official languages are recognized federally across Canada?", choices: ["English and French", "English and Spanish", "French and German", "English and Dutch"], answer: 0, countryId: "CA", explain: "Canada is officially bilingual in English and French, with Quebec as its French-speaking cultural center." },
    { q: "Quechua, the language of the Inca Empire, is still spoken by millions in which region?", choices: ["The Andes (Peru, Bolivia, Ecuador)", "West Africa", "Southeast Asia", "Eastern Europe"], answer: 0, countryId: "PE", explain: "Quechua remains an official language alongside Spanish in Peru and Bolivia." }
  ];

  /* Mode 6: Physical Geography & Iconic Landmarks Bank */
  var PHYSICAL_GEO_QS = [
    { q: "Which mountain range stretches over 4,300 miles down the western spine of South America?", choices: ["The Andes", "The Himalayas", "The Alps", "The Urals"], answer: 0, countryId: "PE", explain: "The Andes form the longest continental mountain range on Earth, running through Peru, Bolivia, Chile, and Argentina." },
    { q: "Which soaring mountain range forms a natural barrier along India's northern border with China?", choices: ["The Himalayas", "The Rockies", "The Pyrenees", "The Atlas Mountains"], answer: 0, countryId: "IN", explain: "Formed by the collision of the Indian and Eurasian tectonic plates, the Himalayas include Mount Everest." },
    { q: "Which historic river flows northward through Sudan and Egypt into the Mediterranean Sea?", choices: ["The Nile River", "The Amazon River", "The Danube River", "The Yangtze River"], answer: 0, countryId: "EG", explain: "The Nile's annual silt floods sustained ancient Egyptian agriculture for millennia." },
    { q: "Which waterway cuts across Egypt to connect the Mediterranean Sea directly to the Red Sea?", choices: ["Suez Canal", "Panama Canal", "Strait of Gibraltar", "Bosphorus Strait"], answer: 0, countryId: "EG", explain: "Opened in 1869, the Suez Canal lets ships sail between Europe and Asia without rounding southern Africa." },
    { q: "Which narrow strait separates southern Spain in Europe from northern Morocco in Africa?", choices: ["Strait of Gibraltar", "Strait of Hormuz", "Bering Strait", "Strait of Malacca"], answer: 0, countryId: "ES", explain: "The Strait of Gibraltar links the Atlantic Ocean to the Mediterranean Sea across just 9 miles of water." },
    { q: "Which engineered canal connects the Atlantic and Pacific Oceans across Central America?", choices: ["Panama Canal", "Suez Canal", "Erie Canal", "Kiel Canal"], answer: 0, countryId: "CO", explain: "Completed in 1914, the Panama Canal uses elevated water locks to lift ships across the Isthmus of Panama." },
    { q: "Which vast desert stretches across northern China and southern Mongolia?", choices: ["Gobi Desert", "Atacama Desert", "Kalahari Desert", "Mojave Desert"], answer: 0, countryId: "MN", explain: "The Gobi is a cold rain-shadow desert north of the Himalayas along historic Silk Road caravan paths." },
    { q: "Which South American river carries more fresh water by volume than any other river on Earth?", choices: ["Amazon River", "Nile River", "Mississippi River", "Congo River"], answer: 0, countryId: "BR", explain: "Flowing from the Peruvian Andes across Brazil into the Atlantic, the Amazon accounts for ~20% of river discharge to oceans." },
    { q: "Which major European river flows through 10 countries—more nations than any other river?", choices: ["Danube River", "Rhine River", "Thames River", "Seine River"], answer: 0, countryId: "DE", explain: "Rising in Germany's Black Forest, the Danube flows eastward through Vienna, Budapest, and Belgrade into the Black Sea." },
    { q: "Which desert in northern Chile is the driest non-polar desert on Earth?", choices: ["Atacama Desert", "Sahara Desert", "Arabian Desert", "Sonoran Desert"], answer: 0, countryId: "CL", explain: "Trapped between the Andes and cold Humboldt ocean currents, parts of the Atacama go decades without measurable rain." },
    { q: "Asia's longest river, the Yangtze, flows eastward into the East China Sea through which nation?", choices: ["China", "India", "Vietnam", "Thailand"], answer: 0, countryId: "CN", explain: "The 3,900-mile Yangtze River has anchored Chinese rice farming, inland trade, and major cities like Shanghai." },
    { q: "The Great Barrier Reef, Earth's largest coral reef system, lies off the northeast coast of which country?", choices: ["Australia", "Madagascar", "Japan", "Mexico"], answer: 0, countryId: "AU", explain: "Visible from space, the Great Barrier Reef stretches over 1,400 miles in Australia's Coral Sea." },
    { q: "Which high mountain system arcs across southern Europe through France, Italy, Switzerland, and Austria?", choices: ["The Alps", "The Andes", "The Appalachians", "The Zagros"], answer: 0, countryId: "IT", explain: "The Alps shape European river headwaters, alpine passes, and historic trade between Italy and northern Europe." }
  ];

  /* Mode 8: Global Culture, Currencies, Hemispheres & Climate Zones */
  var CULTURE_CURRENCY_QS = [
    { q: "Which currency is the official money of Japan?", choices: ["Yen (¥)", "Won (₩)", "Yuan (¥)", "Baht (฿)"], answer: 0, countryId: "JP", explain: "The Japanese Yen (JPY) is one of the world's most widely traded reserve currencies." },
    { q: "Which shared currency is used by France, Germany, Spain, Italy, and Greece?", choices: ["Euro (€)", "Pound Sterling (£)", "Swiss Franc", "Krona"], answer: 0, countryId: "FR", explain: "Over 20 European Union nations share the Euro (€) across the Eurozone." },
    { q: "Which currency is used across India?", choices: ["Indian Rupee (₹)", "Rand", "Dirham", "Rial"], answer: 0, countryId: "IN", explain: "India's currency is the Rupee, whose name traces back to the Sanskrit word 'rupya' (wrought silver)." },
    { q: "The Rand is the official currency of which African country?", choices: ["South Africa", "Egypt", "Nigeria", "Kenya"], answer: 0, countryId: "ZA", explain: "Named after the gold-rich Witwatersrand ridge near Johannesburg, the Rand is South Africa's currency." },
    { q: "Which imaginary line at 0° latitude divides Earth into the Northern and Southern Hemispheres?", choices: ["The Equator", "The Prime Meridian", "The Tropic of Cancer", "The Arctic Circle"], answer: 0, countryId: "KE", explain: "The Equator (0° latitude) passes through Ecuador, Colombia, Brazil, DR Congo, Kenya, and Indonesia." },
    { q: "Which imaginary line at 0° longitude divides Earth into the Eastern and Western Hemispheres?", choices: ["The Prime Meridian", "The Equator", "The Tropic of Capricorn", "The International Date Line"], answer: 0, countryId: "GB", explain: "The Prime Meridian runs through Greenwich, England, down through France, Spain, Algeria, and Mali." },
    { q: "Which currency is shared in name (though separate national notes) by Mexico, Colombia, Chile, and Argentina?", choices: ["Peso", "Real", "Sol", "Dollar"], answer: 0, countryId: "MX", explain: "'Peso' comes from historic Spanish colonial silver 'pieces of eight' weighed across the Americas." },
    { q: "Which climate zone features warm, dry summers and mild, rainy winters around Italy, Greece, and coastal California?", choices: ["Mediterranean Climate", "Arctic Tundra", "Subarctic Taiga", "Equatorial Rainforest"], answer: 0, countryId: "GR", explain: "Mediterranean climates support olive groves, citrus, and vineyards on western continental coasts around 30°–40° latitude." },
    { q: "Which country sits in ALL FOUR hemispheres (Northern, Southern, Eastern, and Western) or straddles the Equator in Africa?", choices: ["Kenya (Northern, Southern & Eastern)", "Norway (Northern only)", "Canada (Northern & Western)", "Chile (Southern & Western)"], answer: 0, countryId: "KE", explain: "Because the Equator crosses Kenya, its territory spans both the Northern and Southern Hemispheres in the East." },
    { q: "What is the official currency of the United Kingdom?", choices: ["Pound Sterling (£)", "Euro (€)", "Krone", "Dollar"], answer: 0, countryId: "GB", explain: "Even while formerly in the EU, the United Kingdom retained the Pound Sterling (£), the world's oldest currency still in use." },
    { q: "Which biome features permanently frozen subsoil (permafrost) across northern Canada and Siberia?", choices: ["Arctic Tundra", "Tropical Savanna", "Temperate Steppe", "Humid Subtropical"], answer: 0, countryId: "CA", explain: "Arctic tundra's short growing seasons and permafrost limit vegetation to mosses, lichens, and low shrubs." },
    { q: "What is the official currency of South Korea?", choices: ["Won (₩)", "Yen (¥)", "Baht (฿)", "Ringgit"], answer: 0, countryId: "KR", explain: "The South Korean Won (KRW) shares linguistic roots with the Chinese Yuan and Japanese Yen." }
  ];

  /* 8 Distinct Geography Expeditions Metadata */
  var MODES = [
    { id: "continents", title: "Continents & Oceans",    tag: "Map Tap · Foundations",  desc: "Tap continents, oceans, and major seas directly on the glowing world map.", mapInput: true },
    { id: "pinpoint",   title: "Nation Pinpoint",        tag: "Map Tap · Recognition",  desc: "Locate countries on the interactive world map with optional Region Zoom.", mapInput: true },
    { id: "flags",      title: "Flags of the World",     tag: "Visual + Reverse Mode",  desc: "Identify razor-sharp vector flags—plus reverse 'Pick the Flag' rounds!", mapInput: false },
    { id: "capitals",   title: "World Capitals",         tag: "Iconic to Deep Cuts",    desc: "Match nations to their capital cities across every region of the globe.", mapInput: false },
    { id: "languages",  title: "Languages & Scripts",    tag: "Polyglot + Scripts",     desc: "Identify official languages plus Arabic, Cyrillic, Hangul, Devanagari & Kana!", mapInput: false },
    { id: "physical",   title: "Physical Geography",     tag: "Ranges, Rivers & Straits", desc: "Master the Andes, Himalayas, Nile, Amazon, Suez, Panama & iconic landforms.", mapInput: false },
    { id: "borders",    title: "Borders & Neighbors",    tag: "Spatial Mental Maps",    desc: "Identify land neighbors and spot landlocked nations directly on the map.", mapInput: false },
    { id: "culture",    title: "Currencies & Hemispheres", tag: "Bonus Global Mode",    desc: "Test world currencies, Equator, Prime Meridian, and global climate zones.", mapInput: false }
  ];

  /* 5 Cartographer Rank Tiers */
  var RANKS = [
    { lv: 1, minPts: 0,   title: "Lost Traveler",       c1: "#38bdf8", c2: "#6366f1" },
    { lv: 2, minPts: 120, title: "Compass Scout",       c1: "#34d399", c2: "#0ea5e9" },
    { lv: 3, minPts: 300, title: "Horizon Navigator",   c1: "#a855f7", c2: "#38bdf8" },
    { lv: 4, minPts: 560, title: "Master Cartographer", c1: "#f59e0b", c2: "#ec4899" },
    { lv: 5, minPts: 900, title: "Atlas Sovereign",     c1: "#fde047", c2: "#a855f7" }
  ];

  /* Collectible Passport Stamps */
  var PASSPORT_STAMPS = [
    { id: "stamp-americas", title: "CONQUERED: AMERICAS",  sub: "Illuminate 6+ Nations in Americas",  color: "#10b981" },
    { id: "stamp-europe",   title: "CONQUERED: EUROPE",    sub: "Illuminate 6+ Nations in Europe",    color: "#38bdf8" },
    { id: "stamp-africa",   title: "CONQUERED: AFRICA",    sub: "Illuminate 6+ Nations in Africa",    color: "#f59e0b" },
    { id: "stamp-asia",     title: "CONQUERED: ASIA",      sub: "Illuminate 6+ Nations in Asia",      color: "#f43f5e" },
    { id: "stamp-oceania",  title: "CONQUERED: OCEANIA",   sub: "Illuminate Australia & New Zealand", color: "#a855f7" },
    { id: "stamp-oceans",   title: "OCEAN EXPLORER",       sub: "Master Continents & Oceans (80%+)",  color: "#0ea5e9" },
    { id: "stamp-flags",    title: "FLAG MASTER",          sub: "Master Flags of the World (80%+)",   color: "#eab308" },
    { id: "stamp-capitals", title: "CAPITAL NAVIGATOR",    sub: "Master World Capitals (80%+)",       color: "#8b5cf6" },
    { id: "stamp-polyglot", title: "POLYGLOT",             sub: "Master Languages & Scripts (80%+)",  color: "#ec4899" },
    { id: "stamp-physical", title: "LANDFORM ACE",         sub: "Master Physical Geography (80%+)",   color: "#14b8a6" },
    { id: "stamp-borders",  title: "BORDER ARCHITECT",     sub: "Master Borders & Neighbors (80%+)",  color: "#f97316" },
    { id: "stamp-atlas",    title: "ATLAS SOVEREIGN",      sub: "Illuminate 50%+ of the World Map",   color: "#fde047" }
  ];

  /* Razor-Sharp Inline SVG Flag Generator (100% ChromeOS/Linux Safe — Zero Missing Flag Emojis!) */
  function renderFlagSvg(code, w) {
    var width = w || 54;
    var height = Math.round(width * 0.66);
    var body = "";
    switch (code) {
      case "US":
        body = '<rect width="60" height="40" fill="#b91c1c"/>' +
          '<rect y="4.5" width="60" height="4.5" fill="#fff"/><rect y="13.5" width="60" height="4.5" fill="#fff"/>' +
          '<rect y="22.5" width="60" height="4.5" fill="#fff"/><rect y="31.5" width="60" height="4.5" fill="#fff"/>' +
          '<rect width="26" height="22" fill="#1d4ed8"/><circle cx="7" cy="6" r="1.4" fill="#fff"/><circle cx="13" cy="6" r="1.4" fill="#fff"/><circle cx="19" cy="6" r="1.4" fill="#fff"/>' +
          '<circle cx="10" cy="11" r="1.4" fill="#fff"/><circle cx="16" cy="11" r="1.4" fill="#fff"/><circle cx="7" cy="16" r="1.4" fill="#fff"/><circle cx="13" cy="16" r="1.4" fill="#fff"/><circle cx="19" cy="16" r="1.4" fill="#fff"/>';
        break;
      case "CA":
        body = '<rect width="60" height="40" fill="#dc2626"/><rect x="15" width="30" height="40" fill="#fff"/>' +
          '<path d="M30 10 L32 16 L37 15 L34 20 L38 22 L32 24 L31 29 L29 29 L28 24 L22 22 L26 20 L23 15 L28 16 Z" fill="#dc2626"/>';
        break;
      case "MX":
        body = '<rect width="20" height="40" fill="#15803d"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#dc2626"/><circle cx="30" cy="20" r="4.5" fill="#92400e"/>';
        break;
      case "CU":
        body = '<rect width="60" height="40" fill="#1d4ed8"/><rect y="8" width="60" height="8" fill="#fff"/><rect y="24" width="60" height="8" fill="#fff"/><polygon points="0,0 26,20 0,40" fill="#dc2626"/><circle cx="9" cy="20" r="3.2" fill="#fff"/>';
        break;
      case "BR":
        body = '<rect width="60" height="40" fill="#16a34a"/><polygon points="30,5 54,20 30,35 6,20" fill="#facc15"/><circle cx="30" cy="20" r="7.5" fill="#1d4ed8"/><path d="M23 18 Q30 15 37 21" stroke="#fff" stroke-width="1.6" fill="none"/>';
        break;
      case "AR":
        body = '<rect width="60" height="40" fill="#38bdf8"/><rect y="13.3" width="60" height="13.4" fill="#fff"/><circle cx="30" cy="20" r="4.2" fill="#f59e0b"/>';
        break;
      case "CO":
        body = '<rect width="60" height="20" fill="#facc15"/><rect y="20" width="60" height="10" fill="#1d4ed8"/><rect y="30" width="60" height="10" fill="#dc2626"/>';
        break;
      case "PE":
        body = '<rect width="20" height="40" fill="#dc2626"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#dc2626"/>';
        break;
      case "CL":
        body = '<rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#dc2626"/><rect width="20" height="20" fill="#1d4ed8"/><circle cx="10" cy="10" r="3.4" fill="#fff"/>';
        break;
      case "BO":
        body = '<rect width="60" height="13.3" fill="#dc2626"/><rect y="13.3" width="60" height="13.4" fill="#facc15"/><rect y="26.7" width="60" height="13.3" fill="#15803d"/>';
        break;
      case "GB":
        body = '<rect width="60" height="40" fill="#1e3a8a"/>' +
          '<path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" stroke-width="7"/><path d="M0 0 L60 40 M60 0 L0 40" stroke="#dc2626" stroke-width="3"/>' +
          '<path d="M30 0 V40 M0 20 H60" stroke="#fff" stroke-width="11"/><path d="M30 0 V40 M0 20 H60" stroke="#dc2626" stroke-width="6"/>';
        break;
      case "FR":
        body = '<rect width="20" height="40" fill="#1d4ed8"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#dc2626"/>';
        break;
      case "ES":
        body = '<rect width="60" height="40" fill="#dc2626"/><rect y="10" width="60" height="20" fill="#facc15"/><rect x="14" y="15" width="7" height="10" rx="1.5" fill="#b91c1c"/>';
        break;
      case "DE":
        body = '<rect width="60" height="13.3" fill="#111827"/><rect y="13.3" width="60" height="13.4" fill="#dc2626"/><rect y="26.7" width="60" height="13.3" fill="#facc15"/>';
        break;
      case "IT":
        body = '<rect width="20" height="40" fill="#16a34a"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#dc2626"/>';
        break;
      case "PL":
        body = '<rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#dc2626"/>';
        break;
      case "UA":
        body = '<rect width="60" height="20" fill="#2563eb"/><rect y="20" width="60" height="20" fill="#facc15"/>';
        break;
      case "GR":
        body = '<rect width="60" height="40" fill="#2563eb"/><rect y="5" width="60" height="4.5" fill="#fff"/><rect y="14" width="60" height="4.5" fill="#fff"/><rect y="23" width="60" height="4.5" fill="#fff"/><rect y="32" width="60" height="4.5" fill="#fff"/>' +
          '<rect width="22" height="22" fill="#2563eb"/><path d="M11 0 V22 M0 11 H22" stroke="#fff" stroke-width="4.5"/>';
        break;
      case "NO":
        body = '<rect width="60" height="40" fill="#dc2626"/><path d="M21 0 V40 M0 20 H60" stroke="#fff" stroke-width="9"/><path d="M21 0 V40 M0 20 H60" stroke="#1e3a8a" stroke-width="5"/>';
        break;
      case "SE":
        body = '<rect width="60" height="40" fill="#0284c7"/><path d="M21 0 V40 M0 20 H60" stroke="#facc15" stroke-width="7"/>';
        break;
      case "RU":
        body = '<rect width="60" height="13.3" fill="#fff"/><rect y="13.3" width="60" height="13.4" fill="#1d4ed8"/><rect y="26.7" width="60" height="13.3" fill="#dc2626"/>';
        break;
      case "MA":
        body = '<rect width="60" height="40" fill="#b91c1c"/><polygon points="30,11 33,20 42,20 35,25 37,33 30,28 23,33 25,25 18,20 27,20" fill="none" stroke="#15803d" stroke-width="2.2"/>';
        break;
      case "DZ":
        body = '<rect width="30" height="40" fill="#15803d"/><rect x="30" width="30" height="40" fill="#fff"/><circle cx="30" cy="20" r="8" fill="#dc2626"/><circle cx="33" cy="20" r="6.4" fill="#fff"/><circle cx="34" cy="20" r="2.2" fill="#dc2626"/>';
        break;
      case "EG":
        body = '<rect width="60" height="13.3" fill="#dc2626"/><rect y="13.3" width="60" height="13.4" fill="#fff"/><rect y="26.7" width="60" height="13.3" fill="#111827"/><polygon points="30,15 33,24 27,24" fill="#d97706"/>';
        break;
      case "ML":
        body = '<rect width="20" height="40" fill="#16a34a"/><rect x="20" width="20" height="40" fill="#facc15"/><rect x="40" width="20" height="40" fill="#dc2626"/>';
        break;
      case "NG":
        body = '<rect width="20" height="40" fill="#15803d"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#15803d"/>';
        break;
      case "ET":
        body = '<rect width="60" height="13.3" fill="#16a34a"/><rect y="13.3" width="60" height="13.4" fill="#facc15"/><rect y="26.7" width="60" height="13.3" fill="#dc2626"/><circle cx="30" cy="20" r="7" fill="#1d4ed8"/><circle cx="30" cy="20" r="3" fill="#facc15"/>';
        break;
      case "KE":
        body = '<rect width="60" height="12" fill="#111827"/><rect y="12" width="60" height="2" fill="#fff"/><rect y="14" width="60" height="12" fill="#b91c1c"/><rect y="26" width="60" height="2" fill="#fff"/><rect y="28" width="60" height="12" fill="#15803d"/><ellipse cx="30" cy="20" rx="5" ry="9" fill="#991b1b" stroke="#fff" stroke-width="1.4"/>';
        break;
      case "CD":
        body = '<rect width="60" height="40" fill="#0284c7"/><path d="M0 36 L56 0 L60 4 L4 40 Z" fill="#facc15"/><path d="M0 38 L58 0 L60 2 L2 40 Z" fill="#dc2626"/><circle cx="11" cy="10" r="4.2" fill="#facc15"/>';
        break;
      case "ZA":
        body = '<rect width="60" height="20" fill="#dc2626"/><rect y="20" width="60" height="20" fill="#1d4ed8"/><path d="M0 4 L22 20 L0 36 M22 20 H60" fill="none" stroke="#fff" stroke-width="10"/><path d="M0 4 L22 20 L0 36 M22 20 H60" fill="none" stroke="#15803d" stroke-width="6"/><polygon points="0,8 16,20 0,32" fill="#111827" stroke="#facc15" stroke-width="2"/>';
        break;
      case "MG":
        body = '<rect width="20" height="40" fill="#fff"/><rect x="20" width="40" height="20" fill="#dc2626"/><rect x="20" y="20" width="40" height="20" fill="#15803d"/>';
        break;
      case "TR":
        body = '<rect width="60" height="40" fill="#dc2626"/><circle cx="26" cy="20" r="9" fill="#fff"/><circle cx="29" cy="20" r="7.2" fill="#dc2626"/><circle cx="38" cy="20" r="2.8" fill="#fff"/>';
        break;
      case "SA":
        body = '<rect width="60" height="40" fill="#15803d"/><path d="M16 17 H44 M18 24 H42" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>';
        break;
      case "IR":
        body = '<rect width="60" height="13.3" fill="#16a34a"/><rect y="13.3" width="60" height="13.4" fill="#fff"/><rect y="26.7" width="60" height="13.3" fill="#dc2626"/><circle cx="30" cy="20" r="3.6" fill="#dc2626"/>';
        break;
      case "KZ":
        body = '<rect width="60" height="40" fill="#0ea5e9"/><circle cx="32" cy="18" r="6" fill="#facc15"/><path d="M22 28 Q32 23 42 28" stroke="#facc15" stroke-width="2.5" fill="none"/><rect x="4" y="4" width="3" height="32" fill="#facc15"/>';
        break;
      case "MN":
        body = '<rect width="20" height="40" fill="#dc2626"/><rect x="20" width="20" height="40" fill="#1d4ed8"/><rect x="40" width="20" height="40" fill="#dc2626"/><circle cx="10" cy="17" r="3.5" fill="#facc15"/><rect x="8" y="22" width="4" height="8" fill="#facc15"/>';
        break;
      case "IN":
        body = '<rect width="60" height="13.3" fill="#f97316"/><rect y="13.3" width="60" height="13.4" fill="#fff"/><rect y="26.7" width="60" height="13.3" fill="#15803d"/><circle cx="30" cy="20" r="4.5" fill="none" stroke="#1e3a8a" stroke-width="1.8"/>';
        break;
      case "CN":
        body = '<rect width="60" height="40" fill="#dc2626"/><circle cx="13" cy="12" r="4.5" fill="#facc15"/><circle cx="22" cy="7" r="1.6" fill="#facc15"/><circle cx="25" cy="11" r="1.6" fill="#facc15"/><circle cx="25" cy="16" r="1.6" fill="#facc15"/><circle cx="22" cy="20" r="1.6" fill="#facc15"/>';
        break;
      case "TH":
        body = '<rect width="60" height="40" fill="#dc2626"/><rect y="7" width="60" height="26" fill="#fff"/><rect y="13" width="60" height="14" fill="#1e3a8a"/>';
        break;
      case "VN":
        body = '<rect width="60" height="40" fill="#dc2626"/><polygon points="30,9 33,18 42,18 35,23 38,32 30,27 22,32 25,23 18,18 27,18" fill="#facc15"/>';
        break;
      case "KR":
        body = '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="9" fill="#dc2626"/><path d="M21 20 A9 9 0 0 0 39 20 A4.5 4.5 0 0 1 30 20 A4.5 4.5 0 0 0 21 20 Z" fill="#1d4ed8"/>' +
          '<path d="M10 10 L16 6 M44 6 L50 10 M10 30 L16 34 M44 34 L50 30" stroke="#111827" stroke-width="2.6"/>';
        break;
      case "JP":
        body = '<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="10.5" fill="#dc2626"/>';
        break;
      case "ID":
        body = '<rect width="60" height="20" fill="#dc2626"/><rect y="20" width="60" height="20" fill="#fff"/>';
        break;
      case "AU":
        body = '<rect width="60" height="40" fill="#1e3a8a"/><rect width="26" height="18" fill="#1d4ed8"/><path d="M13 0 V18 M0 9 H26" stroke="#fff" stroke-width="4"/><path d="M13 0 V18 M0 9 H26" stroke="#dc2626" stroke-width="2"/>' +
          '<circle cx="13" cy="29" r="3" fill="#fff"/><circle cx="44" cy="11" r="2" fill="#fff"/><circle cx="49" cy="19" r="2" fill="#fff"/><circle cx="44" cy="29" r="2.2" fill="#fff"/><circle cx="38" cy="20" r="1.8" fill="#fff"/>';
        break;
      case "NZ":
        body = '<rect width="60" height="40" fill="#1e3a8a"/><rect width="26" height="18" fill="#1d4ed8"/><path d="M13 0 V18 M0 9 H26" stroke="#fff" stroke-width="4"/><path d="M13 0 V18 M0 9 H26" stroke="#dc2626" stroke-width="2"/>' +
          '<circle cx="44" cy="10" r="2.4" fill="#dc2626" stroke="#fff" stroke-width="1"/><circle cx="49" cy="19" r="2.4" fill="#dc2626" stroke="#fff" stroke-width="1"/><circle cx="44" cy="30" r="2.6" fill="#dc2626" stroke="#fff" stroke-width="1"/><circle cx="38" cy="19" r="2.2" fill="#dc2626" stroke="#fff" stroke-width="1"/>';
        break;
      default:
        body = '<rect width="60" height="40" fill="#1e293b"/><text x="30" y="25" text-anchor="middle" fill="#fde047" font-size="14" font-weight="800">' + (code || "?") + '</text>';
    }
    return '<svg class="gz-flag-svg" viewBox="0 0 60 40" width="' + width + '" height="' + height + '" role="img" aria-label="Flag of ' + (countryById[code] ? countryById[code].name : code) + '">' +
      body +
      '<rect x="0.75" y="0.75" width="58.5" height="38.5" rx="2.5" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>' +
    '</svg>';
  }

  return {
    REGIONS: REGIONS,
    COUNTRIES: COUNTRIES,
    countryById: countryById,
    ANTARCTICA_D: ANTARCTICA_GEOM.d,
    WATER_AND_CONTINENTS: WATER_AND_CONTINENTS,
    LANGUAGE_SCRIPT_QS: LANGUAGE_SCRIPT_QS,
    PHYSICAL_GEO_QS: PHYSICAL_GEO_QS,
    CULTURE_CURRENCY_QS: CULTURE_CURRENCY_QS,
    MODES: MODES,
    RANKS: RANKS,
    PASSPORT_STAMPS: PASSPORT_STAMPS,
    renderFlagSvg: renderFlagSvg
  };
})();
