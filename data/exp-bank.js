/* ==========================================================================
   VCS EXP ZONE & BOSS QUESTION BANK (128 Questions · 32 per Grade Band)
   Balanced 8 Civics · 8 Economics · 8 Geography · 8 History per Grade Band!
   Heavy Critical Thinking & Logical Fallacy coverage (>=50%) in Grades 8, 9, 11/12.
   All choices balanced in length; every item includes a crisp 1-sentence "Why?".
   ========================================================================== */
window.VCS_EXP_BANK = (function () {
  "use strict";

  var QUESTIONS = [
    /* ====================================================================
       GRADE 6 (32 Items: 8 Civics · 8 Economics · 8 Geography · 8 History)
       ==================================================================== */
    /* --- G6 Civics (8) --- */
    { id: "e6-c1", grade: "6", ssDomain: "civics", criticalThinking: false, area: "Civics · Town Meeting Day",
      q: "Why is Vermont's traditional Town Meeting Day described as an example of direct democracy?",
      choices: [
        "Local residents gather to debate budgets and vote directly on town rules themselves.",
        "Only federal senators from Washington travel north to pass town school budgets.",
        "Town clerks pick every municipal ordinance randomly from sealed envelopes each March.",
        "State governors appoint every local road commissioner without holding any public elections."
      ], answer: 0, explain: "Direct democracy lets citizens debate and vote on local policies face-to-face rather than only through distant representatives." },
    { id: "e6-c2", grade: "6", ssDomain: "civics", criticalThinking: false, area: "Civics · Branches of Government",
      q: "What is the main reason the U.S. Constitution divides power among Legislative, Executive, and Judicial branches?",
      choices: [
        "Checks and balances stop any single branch from accumulating unchecked authority over citizens.",
        "Dividing branches makes passing routine road budgets take three times longer every autumn.",
        "Each branch governs a separate geographic time zone across the fifty American states.",
        "Three branches ensure the military decides every courtroom dispute before judges hear evidence."
      ], answer: 0, explain: "Separating powers allows each branch to check the others and protect constitutional rights." },
    { id: "e6-c3", grade: "6", ssDomain: "civics", criticalThinking: true, area: "Civics · Fact vs. Claim",
      q: "Which statement is an evidence-ready Civics Claim rather than a verifiable Fact or Personal Opinion?",
      choices: [
        "Our school should add crosswalk signals because afternoon traffic volume rose 30% this fall.",
        "The crosswalk in front of the school library was repainted white last August.",
        "Bright neon yellow crosswalk signs look much prettier than plain silver metal poles.",
        "Every student walks out the main front doors at exactly three-fifteen each weekday."
      ], answer: 0, explain: "A civics claim makes a debatable public proposal backed by concrete, testable community reasoning." },
    { id: "e6-c4", grade: "6", ssDomain: "civics", criticalThinking: true, area: "Civics · Stakeholder Inquiry",
      q: "Before voting to close a downtown street for a summer pedestrian mall, which stakeholder group is easiest to overlook?",
      choices: [
        "Delivery drivers, older residents with mobility needs, and upstairs apartment renters.",
        "Shopkeepers who already placed big posters inside their main front storefront windows.",
        "City council members who wrote the original proposal and spoke first at the hearing.",
        "Event organizers who already designed colorful flyers announcing the weekend street fair."
      ], answer: 0, explain: "Strong civic analysis deliberately asks who bears daily access costs even if they didn't speak loudest." },
    { id: "e6-c5", grade: "6", ssDomain: "civics", criticalThinking: false, area: "Civics · Rights & Responsibilities",
      q: "Which pairing correctly matches a constitutional right with a related civic responsibility?",
      choices: [
        "Freedom of speech paired with listening respectfully and checking facts before sharing claims.",
        "Right to a fair jury trial paired with skipping jury notices whenever weekdays feel busy.",
        "Freedom of the press paired with banning local newspapers that criticize town budgets.",
        "Right to petition leaders paired with refusing to learn which officials oversee local roads."
      ], answer: 0, explain: "Democratic freedoms thrive when citizens pair personal rights with informed, responsible participation." },
    { id: "e6-c6", grade: "6", ssDomain: "civics", criticalThinking: false, area: "Civics · Costa's Questions",
      q: "Which question about a town library curfew is a Costa's Level 3 discussion question?",
      choices: [
        "When should communities prioritize teen gathering spaces over quiet evening neighborhood curfews?",
        "What exact evening hour does the public library currently lock its front entrance doors?",
        "How many reading tables sit inside the second-floor teen room on weekday afternoons?",
        "Which town official signed the library operating schedule back in September 2021?"
      ], answer: 0, explain: "Level 3 questions ask citizens to weigh values, fairness, and real community trade-offs beyond the page." },
    { id: "e6-c7", grade: "6", ssDomain: "civics", criticalThinking: true, area: "Civics · Visual Cartoons (OPTIC)",
      q: "A political cartoon draws a tiny ballot box dwarfed by giant sacks labeled 'Lobbyist Cash.' What is the creator's likely conclusion?",
      choices: [
        "Heavy outside spending threatens to overshadow ordinary voters' influence in local elections.",
        "Town clerks need larger wooden ballot boxes so paper ballots stop spilling onto desks.",
        "Citizens should stop casting ballots because scale drawings prove voting is illegal.",
        "Lobbyists are donating free canvas bags to help polling sites carry extra pencils."
      ], answer: 0, explain: "In OPTIC, extreme scale contrast between labeled symbols expresses the cartoonist's civic critique." },
    { id: "e6-c8", grade: "6", ssDomain: "civics", criticalThinking: false, area: "Civics · Public Goods",
      q: "Why do towns fund services like fire departments, bridges, and public libraries through shared local taxes?",
      choices: [
        "Shared public goods protect everyone in the community more reliably than individual pay-per-use fees.",
        "Private households are legally forbidden from buying books, ladders, or garden hoses themselves.",
        "Local taxes are collected strictly to pay for interstate highways located in other countries.",
        "Fire trucks only respond to homes owned by members of the elected selectboard."
      ], answer: 0, explain: "Public goods benefit the whole community together, making shared civic funding fairer and more dependable." },

    /* --- G6 Economics (8) --- */
    { id: "e6-e1", grade: "6", ssDomain: "economics", criticalThinking: false, area: "Economics · Scarcity & Opportunity Cost",
      q: "A town has $50,000 left in its budget and chooses to repave a bike path instead of upgrading park lights. What is the opportunity cost?",
      choices: [
        "The park lighting upgrade that the town gave up by choosing the bike path.",
        "The total dollar price of gravel, asphalt, and yellow paint used on the trail.",
        "The exact number of cyclists who will ride along the repaved path next summer.",
        "Zero cost, because taxpayers already approved spending the leftover budget funds."
      ], answer: 0, explain: "Opportunity cost is the value of the next-best alternative you give up whenever scarce resources force a choice." },
    { id: "e6-e2", grade: "6", ssDomain: "economics", criticalThinking: false, area: "Economics · Supply & Demand",
      q: "After an unusually warm winter cuts Vermont's maple sap harvest in half while customer demand stays steady, what usually happens to syrup prices?",
      choices: [
        "Prices tend to rise because fewer gallons are available for eager buyers.",
        "Prices drop to zero because stores want to clear empty shelves faster.",
        "Prices stay permanently frozen because weather never influences agricultural supply.",
        "Demand disappears overnight because consumers stop eating pancakes during winter months."
      ], answer: 0, explain: "When supply falls sharply while demand stays high, scarcity pushes market prices upward." },
    { id: "e6-e3", grade: "6", ssDomain: "economics", criticalThinking: true, area: "Economics · Chart Literacy",
      q: "A bakery flyer shows a bar chart where sales rose from 100 to 105 pies, yet Bar 2 looks five times taller because the y-axis starts at 99. What is misleading?",
      choices: [
        "The truncated y-axis visually exaggerates a modest 5% sales bump to look huge.",
        "Bar charts should never display food items sold during weekend farmers' markets.",
        "A five-pie increase is mathematically impossible to calculate without a timeline.",
        "The x-axis is broken because every sales chart must start at the year 1900."
      ], answer: 0, explain: "Always check the vertical baseline: cutting off zero exaggerates tiny differences visually." },
    { id: "e6-e4", grade: "6", ssDomain: "economics", criticalThinking: false, area: "Economics · Trade & Specialization",
      q: "Why did ancient river towns specialize into weavers, potters, and scribes once grain harvests grew large surpluses?",
      choices: [
        "Food surpluses freed workers from farming full-time so they could trade specialized crafts.",
        "Ancient laws banned more than ten families per village from planting wheat or barley.",
        "Pottery clay only existed inside cities that had completely abandoned agricultural farming.",
        "Specialization lowered overall skill quality by forcing one person to make every item."
      ], answer: 0, explain: "Agricultural surplus makes division of labor possible, boosting craft skill and voluntary trade." },
    { id: "e6-e5", grade: "6", ssDomain: "economics", criticalThinking: false, area: "Economics · CER Reasoning",
      q: "Claim: Farmers' markets boost local towns. Evidence: 75% of market dollars stay inside the county. Which Reasoning best connects them?",
      choices: [
        "Because local growers spend those earnings at nearby hardware stores and bakeries, money circulates locally.",
        "Farmers' markets open early every Saturday morning from May through late October.",
        "Therefore, the 75% figure clearly proves that my initial claim sentence is completely correct.",
        "Fresh heirloom tomatoes and sweet corn taste noticeably better than long-shipped supermarket produce."
      ], answer: 0, explain: "Strong CER reasoning explains the economic mechanism—local recirculation—linking evidence to the claim." },
    { id: "e6-e6", grade: "6", ssDomain: "economics", criticalThinking: false, area: "Economics · Incentives",
      q: "Vermont pays a 5-cent refundable deposit on returned cans and bottles. How does this economic incentive work?",
      choices: [
        "Rewarding returns financially motivates residents to recycle containers instead of tossing them as litter.",
        "It punishes beverage makers by banning aluminum cans from grocery store shelves statewide.",
        "It raises trash volume by encouraging shoppers to throw empty containers into roadside ditches.",
        "It eliminates the need for municipal recycling centers or glass sorting trucks."
      ], answer: 0, explain: "Deposit refunds align personal financial incentives with cleaner public spaces and higher recycling rates." },
    { id: "e6-e7", grade: "6", ssDomain: "economics", criticalThinking: true, area: "Economics · Needs vs. Wants & Trade-Offs",
      q: "A town adds a 1% local sales tax to fund summer youth camps. Which analysis fairly weighs economic trade-offs?",
      choices: [
        "Families gain affordable childcare and recreation, while everyday shoppers pay slightly more at registers.",
        "A 1% local tax has zero financial impact on any shopper, business owner, or visitor.",
        "Youth camps provide no community value because children can play at home for free.",
        "Raising sales tax by 1% will force every downtown shop in Vermont to close within a week."
      ], answer: 0, explain: "Balanced economic thinking weighs both concrete public benefits and real household costs without exaggeration." },
    { id: "e6-e8", grade: "6", ssDomain: "economics", criticalThinking: false, area: "Economics · Resource Interdependence",
      q: "Why did West African kingdoms like Ghana and Mali trade abundant gold for Saharan rock salt?",
      choices: [
        "Salt was scarce in humid southern regions yet vital for health and preserving food.",
        "Saharan salt mines contained hidden diamonds inside every gray crystal block.",
        "Gold was completely worthless in West Africa until nineteenth-century railroads arrived.",
        "Northern desert traders refused to carry anything lighter than solid marble statues."
      ], answer: 0, explain: "Trade thrives on complementary scarcity—each region traded an abundant resource for a vital scarce one." },

    /* --- G6 Geography (8) --- */
    { id: "e6-g1", grade: "6", ssDomain: "geography", criticalThinking: true, area: "Geography · Map Projections",
      q: "Why does Africa appear far smaller relative to Greenland on a Mercator map than it truly is on a 3D globe?",
      choices: [
        "Mercator stretches high-latitude land near the poles to keep ocean compass angles straight.",
        "Africa lost half its coastline area during twentieth-century map updates.",
        "Greenland sits along the equator where flat paper maps expand warm landmasses.",
        "Equal-area globes intentionally shrink northern islands so tropical nations look wider."
      ], answer: 0, explain: "Every flat projection makes trade-offs; Mercator keeps navigation angles true by inflating polar land areas." },
    { id: "e6-g2", grade: "6", ssDomain: "geography", criticalThinking: false, area: "Geography · Watersheds & Settlement",
      q: "Why did early Vermont mill towns like Winooski and Bellows Falls grow directly beside river waterfalls?",
      choices: [
        "Falling river water powered waterwheels to saw lumber and grind local grain cheaply.",
        "Steep waterfalls allowed wooden steamships to sail straight uphill without locks.",
        "Waterfalls kept winter temperatures warm enough to grow citrus fruit outdoors.",
        "Mountain cliffs prevented towns from ever building wooden bridges across narrow creeks."
      ], answer: 0, explain: "Physical geography directly shaped settlement—waterfalls supplied reliable mechanical energy before electricity." },
    { id: "e6-g3", grade: "6", ssDomain: "geography", criticalThinking: false, area: "Geography · Map Scale & Legend",
      q: "On a trail map with a scale of 1 inch = 2 miles, how far is a hike measuring 3.5 inches along the trail?",
      choices: [
        "7 miles, found by multiplying 3.5 map inches by 2 real-world miles per inch.",
        "1.75 miles, found by dividing the measured map length in half automatically.",
        "5.5 miles, found by adding the inch measurement and scale number together.",
        "14 miles, because mountain map scales always double distances on steep trails."
      ], answer: 0, explain: "Scale bars convert measured map distance directly into real-world ground distance (3.5 × 2 = 7 miles)." },
    { id: "e6-g4", grade: "6", ssDomain: "geography", criticalThinking: false, area: "Geography · Human-Environment Interaction",
      q: "How do restored riverside floodplains protect downstream Vermont towns during heavy summer rainstorms?",
      choices: [
        "Broad grassy floodplains absorb and slow excess water before it surges into downtown streets.",
        "Floodplains act like concrete walls that push river water downstream twice as fast.",
        "Wetland plants evaporate entire storm rivers within five minutes of heavy rain.",
        "Clearing all trees beside riverbanks strengthens soil roots and stops riverbank erosion."
      ], answer: 0, explain: "Natural floodplains store flood energy and slow water velocity, lowering damage downstream." },
    { id: "e6-g5", grade: "6", ssDomain: "geography", criticalThinking: false, area: "Geography · Latitude & Climate",
      q: "Why does Quito, Ecuador stay cool year-round despite sitting right on the tropical Equator?",
      choices: [
        "Its high elevation above 9,000 feet in the Andes keeps air thinner and cooler.",
        "Antarctic ocean icebergs drift straight through Ecuador's inland mountain valleys.",
        "The Equator receives fewer hours of annual sunlight than Vermont's northern border.",
        "Latitude never influences climate unless a city sits beside the Atlantic Ocean."
      ], answer: 0, explain: "Elevation strongly modifies climate: temperature drops noticeably as altitude climbs, even at the Equator." },
    { id: "e6-g6", grade: "6", ssDomain: "geography", criticalThinking: true, area: "Geography · Spatial Bias",
      q: "If a city transit map highlights suburban commuter rail lines in thick gold while shrinking local bus routes into faint gray lines, what bias might viewers absorb?",
      choices: [
        "Suburban rail looks like the city's primary lifeline while everyday neighborhood bus transit seems minor.",
        "Viewers will assume buses travel twice as fast as electric commuter trains across town.",
        "Color and line thickness never influence how readers judge importance on public maps.",
        "Local buses must carry zero daily riders whenever mapmakers draw them in thin gray."
      ], answer: 0, explain: "Visual hierarchy (line weight and color) embeds priorities into maps—always ask what a mapmaker emphasized." },
    { id: "e6-g7", grade: "6", ssDomain: "geography", criticalThinking: false, area: "Geography · Push & Pull Migration",
      q: "Which pair correctly distinguishes a 'push factor' from a 'pull factor' in human migration?",
      choices: [
        "Prolonged drought destroying harvests (push) versus steady factory jobs and safe schools (pull).",
        "Warm coastal beaches (push) versus sudden earthquakes collapsing town bridges (pull).",
        "Higher family wages (push) versus reuniting with relatives in a new city (pull).",
        "Peaceful local elections (push) versus fertile valley farmland along a calm river (pull)."
      ], answer: 0, explain: "Push factors drive people away from hardship; pull factors attract people toward opportunity or safety." },
    { id: "e6-g8", grade: "6", ssDomain: "geography", criticalThinking: false, area: "Geography · Regions & Boundaries",
      q: "Why do geographers classify the Champlain Valley as a distinct region from Vermont's high Green Mountain spine?",
      choices: [
        "Its flatter fertile soil, milder lake-moderated climate, and dairy-farming land use differ sharply.",
        "State laws require travelers to show international passports when crossing county lines.",
        "The Green Mountains sit inside a completely different continent and time zone from Burlington.",
        "Geographers only draw region borders along straight north-south highway interstates."
      ], answer: 0, explain: "Regions group areas sharing physical terrain, climate, and human land-use patterns." },

    /* --- G6 History (8) --- */
    { id: "e6-h1", grade: "6", ssDomain: "history", criticalThinking: false, area: "History · Primary vs. Secondary",
      q: "Which source is a PRIMARY source for studying Vermont's 1927 flood?",
      choices: [
        "A handwritten diary entry written by a Montpelier shopkeeper on November 4, 1927.",
        "A 2024 documentary film summarizing flood recovery using historians' interviews.",
        "A middle-school textbook chapter printed in 2019 describing New England weather disasters.",
        "An encyclopedia article comparing the 1927 flood with Tropical Storm Irene in 2011."
      ], answer: 0, explain: "Primary sources are created firsthand during the time period being studied; textbooks and documentaries are secondary." },
    { id: "e6-h2", grade: "6", ssDomain: "history", criticalThinking: false, area: "History · Timelines (BCE/CE)",
      q: "How many years separate the founding of Rome's Republic (509 BCE) from the building of the Great Pyramid (2560 BCE)?",
      choices: [
        "2,051 years—subtract the smaller BCE year from the larger BCE year.",
        "3,069 years—add both BCE dates together because they precede the Common Era.",
        "2,051 years, with Rome's Republic occurring two millennia earlier than the Great Pyramid.",
        "509 years, because ancient BCE timelines reset every thousand years automatically."
      ], answer: 0, explain: "When both dates are BCE, subtract to find the span (2560 − 509 = 2,051 years), with the larger BCE number earlier." },
    { id: "e6-h3", grade: "6", ssDomain: "history", criticalThinking: true, area: "History · Oral History Ethics",
      q: "Which interview question avoids leading the narrator during a Vermont History Day oral history?",
      choices: [
        "How did your neighborhood adapt during the week without power in the 1998 Ice Storm?",
        "Wasn't the 1998 Ice Storm the scariest and worst week you ever experienced?",
        "Did your family own a wood-burning stove during January of 1998?",
        "Don't you agree that utility crews worked far too slowly during that winter storm?"
      ], answer: 0, explain: "Open, neutral questions let the narrator share authentic lived details instead of steering their emotion." },
    { id: "e6-h4", grade: "6", ssDomain: "history", criticalThinking: false, area: "History · Chicago Footnotes I",
      q: "Where does the superscript number belong in a Chicago-style sentence citing a historical fact?",
      choices: [
        "Immediately AFTER the ending period or closing quotation mark (e.g., ...by 1777.¹).",
        "Directly BEFORE the ending period so the number sits inside the sentence (...1777¹.).",
        "At the very beginning of the sentence before the capitalized first word.",
        "Typed manually inside parentheses right next to the author's last name."
      ], answer: 0, explain: "Chicago footnotes place Google Docs' auto-numbered superscript right after ending punctuation." },
    { id: "e6-h5", grade: "6", ssDomain: "history", criticalThinking: false, area: "History · See-Think-Wonder",
      q: "Inspecting an old bronze fishhook from Lake Champlain, which statement belongs strictly in 'SEE' (Observation)?",
      choices: [
        "The curved metal hook has a notched eye at the top and greenish surface oxidation.",
        "A skilled canoe builder definitely traded deer hides for this hook during autumn.",
        "How deep were the winter fishing holes where local families dropped this line?",
        "This artifact proves fishing mattered far more than corn farming along the shoreline."
      ], answer: 0, explain: "SEE captures purely observable physical evidence before interpreting (THINK) or asking (WONDER)." },
    { id: "e6-h6", grade: "6", ssDomain: "history", criticalThinking: false, area: "History · Ancient Agriculture",
      q: "Why did early farming communities arise independently along the Nile, Tigris-Euphrates, Indus, and Yellow rivers?",
      choices: [
        "Seasonal river silt renewed fertile soils while freshwater supported irrigation and boat transport.",
        "River valleys had zero floods, droughts, or insects anywhere in the ancient world.",
        "Every ancient river flowed directly into the same inland Mediterranean sea basin.",
        "Early hunters could only craft stone tools near sandy river beaches."
      ], answer: 0, explain: "Alluvial silt, irrigation water, and water transport made major river valleys natural cradles of early agriculture." },
    { id: "e6-h7", grade: "6", ssDomain: "history", criticalThinking: true, area: "History · Reading Main Idea",
      q: "A biography of Abenaki basketmaker Jeanne Brink explains how ash-splint weaving preserves language, ecology, and community memory. What is the Main Idea?",
      choices: [
        "Traditional Abenaki basketry sustains ecological knowledge, cultural memory, and community identity across generations.",
        "Black ash trees grow in damp Vermont wetlands near slow-moving woodland streams.",
        "Traditional Native American art forms and natural woodworking skills in New England.",
        "Jeanne Brink taught many basketmaking workshops at Vermont museums and schools."
      ], answer: 0, explain: "The main idea unifies all key details into one complete claim rather than naming a single fact or topic." },
    { id: "e6-h8", grade: "6", ssDomain: "history", criticalThinking: false, area: "History · RACE Evidence",
      q: "In a RACE response about why ancient Mesopotamians invented cuneiform writing, which element is missing if a student writes only a topic sentence and a quote?",
      choices: [
        "The 'E' (Explain)—unpacking in your own words how the quote proves accounting needs sparked writing.",
        "The 'R' (Restate)—since quotes always count as restating the question automatically.",
        "A Bibliography page, because every short paragraph requires five separate reference books.",
        "Personal opinions stating whether clay tablets looked cooler than Egyptian papyrus scrolls."
      ], answer: 0, explain: "Without 'E' (Explain), your citation floats unanalyzed—always explain HOW your proof answers the prompt." },

    /* ====================================================================
       GRADE 8 (32 Items: 8 Civics · 8 Economics · 8 Geography · 8 History)
       ==================================================================== */
    /* --- G8 Civics (8) --- */
    { id: "e8-c1", grade: "8", ssDomain: "civics", criticalThinking: true, fallacyTag: "Straw Man", area: "Civics · Logical Fallacies",
      q: "A student proposes shorter homework loads on concert nights, and a critic replies, 'You want to cancel all learning forever!' Which fallacy is that?",
      choices: [
        "Straw Man—twisting a moderate proposal into an absurd extreme to knock it down easily.",
        "Post Hoc—assuming concert nights directly caused lower homework scores last spring.",
        "Bandwagon—arguing the rule must pass solely because most middle-schoolers voted for it.",
        "Ad Hominem—mocking the student's musical instrument instead of answering the proposal."
      ], answer: 0, explain: "Distorting a nuanced proposal ('lighter load on concert nights') into an extreme caricature is a Straw Man." },
    { id: "e8-c2", grade: "8", ssDomain: "civics", criticalThinking: true, fallacyTag: "Ad Hominem", area: "Civics · Logical Fallacies",
      q: "During a city zoning hearing, a speaker says, 'Ignore Sam's housing affordability study—he rents an apartment and rides a bike!' Which fallacy is this?",
      choices: [
        "Ad Hominem—attacking the researcher's personal traits instead of testing the study's data.",
        "False Dilemma—insisting the city must either build skyscrapers or tear down every park.",
        "Slippery Slope—predicting one zoning change will destroy every suburban street nationwide.",
        "Appeal to Emotion—sharing sad stories about families facing winter heating bills."
      ], answer: 0, explain: "Ad Hominem dodges verifiable evidence by attacking who the messenger is." },
    { id: "e8-c3", grade: "8", ssDomain: "civics", criticalThinking: false, area: "Civics · Magna Carta (1215)",
      q: "What enduring constitutional principle did England's 1215 Magna Carta establish even though it initially protected elite barons?",
      choices: [
        "Rule of law—even the monarch is bound by written legal limits and cannot tax arbitrarily.",
        "Universal adult voting rights for every peasant, woman, and merchant in medieval England.",
        "Abolition of hereditary monarchy in favor of an elected parliament every two years.",
        "Complete separation of medieval parish churches from all village land disputes."
      ], answer: 0, explain: "Magna Carta planted the core seed of constitutionalism: rulers themselves must obey established law." },
    { id: "e8-c4", grade: "8", ssDomain: "civics", criticalThinking: true, fallacyTag: "Lateral Reading", area: "Civics · Source Verification",
      q: "An unfamiliar website with slick graphs claims a local ballot measure will bankrupt schools. What should you do FIRST?",
      choices: [
        "Leave the site and open a new tab to check who funds it and what nonpartisan audits report.",
        "Read the site's own 'Mission & Values' page carefully to see if it sounds trustworthy.",
        "Accept the graphs automatically if the web address ends in '.org' instead of '.com.'",
        "Share the graph on class chat first and ask classmates whether it feels alarming."
      ], answer: 0, explain: "Lateral reading checks outside funding and independent reporting right away instead of trusting self-descriptions." },
    { id: "e8-c5", grade: "8", ssDomain: "civics", criticalThinking: false, area: "Civics · Comparative Systems",
      q: "How did Tang and Song Dynasty China's civil service exam system differ from hereditary European feudal nobility?",
      choices: [
        "Merit exams recruited trained scholar-officials by mastery of texts rather than solely noble birth.",
        "Tang exams let every peasant woman and foreign sailor vote directly for the emperor.",
        "European feudal knights had to pass annual written calligraphy tests before holding land.",
        "Song Dynasty emperors abolished all written laws and let village councils set national taxes."
      ], answer: 0, explain: "While wealthy families still had study advantages, civil service exams built a merit-oriented state bureaucracy." },
    { id: "e8-c6", grade: "8", ssDomain: "civics", criticalThinking: true, fallacyTag: "Bandwagon", area: "Civics · Logical Fallacies",
      q: "An influencer tells viewers, 'Two million followers already signed this petition—so it has to be right!' Which fallacy is being used?",
      choices: [
        "Bandwagon—treating popularity alone as proof of truth or sound public policy.",
        "Straw Man—exaggerating rival lawmakers' statements about petition signature deadlines.",
        "Post Hoc—claiming the petition went viral right after an unrelated weather alert.",
        "Hasty Generalization—surveying only two students inside one single eighth-grade hallway."
      ], answer: 0, explain: "Bandwagon confuses crowd size with factual accuracy; huge groups can still share flawed claims." },
    { id: "e8-c7", grade: "8", ssDomain: "civics", criticalThinking: false, area: "Civics · Roman Republic Checks",
      q: "Why did the Roman Republic elect TWO consuls for one-year terms with mutual veto power?",
      choices: [
        "Short shared authority prevented any single executive leader from seizing permanent royal power.",
        "One consul oversaw winter weather forecasts while the other directed theater festivals.",
        "Roman citizens preferred doubling government salaries whenever frontier trade expanded.",
        "Having two consuls guaranteed enslaved workers and women could cast Senate ballots."
      ], answer: 0, explain: "Dual consuls, short terms, and veto powers were early institutional checks against one-person tyranny." },
    { id: "e8-c8", grade: "8", ssDomain: "civics", criticalThinking: true, fallacyTag: "Cherry-Picking", area: "Civics · Corroboration",
      q: "A flyer arguing against teen library hours cites one noisy Friday evening while ignoring 180 quiet, productive afternoons. What bias is this?",
      choices: [
        "Cherry-picking—selecting one dramatic outlier while hiding broader representative evidence.",
        "Historical empathy—stepping inside librarians' shoes to map competing community needs.",
        "Corroboration—comparing three independent attendance records to test a claim fairly.",
        "Active recall—quizzing voters from memory before reading the annual library report."
      ], answer: 0, explain: "Cherry-picking distorts reality by spotlighting a single exception while concealing the overall trend." },

    /* --- G8 Economics (8) --- */
    { id: "e8-e1", grade: "8", ssDomain: "economics", criticalThinking: false, area: "Economics · EMPIRES Lens",
      q: "How did Song China's invention of paper money ('jiaozi') and standardized copper coins reshape regional commerce?",
      choices: [
        "Lighter portable currency reduced transport friction and sped up long-distance merchant transactions.",
        "Paper notes replaced all agricultural farming so villagers no longer needed rice harvests.",
        "Paper money eliminated inflation permanently because merchants could print unlimited bills freely.",
        "Merchants stopped sailing overseas once paper notes could only buy local bamboo baskets."
      ], answer: 0, explain: "Portable paper credit slashed the weight and robbery risk of hauling heavy metal strings across provinces." },
    { id: "e8-e2", grade: "8", ssDomain: "economics", criticalThinking: true, fallacyTag: "Post Hoc", area: "Economics · Causation",
      q: "A town installs new park benches in May, and summer tourist cafe sales jump in July. Claiming 'the benches caused the tourist boom' commits which error?",
      choices: [
        "Post Hoc / correlation-vs-causation—ignoring seasonal summer tourism that naturally peaks in July.",
        "Ad Hominem—insulting local cafe owners instead of checking summer sales receipts.",
        "Straw Man—twisting the town's park budget into an extreme proposal to ban chairs.",
        "Bandwagon—arguing benches boost coffee sales solely because neighboring towns bought them."
      ], answer: 0, explain: "Sequence alone isn't cause; a third factor (warm summer vacation season) naturally drives July cafe traffic." },
    { id: "e8-e3", grade: "8", ssDomain: "economics", criticalThinking: false, area: "Economics · Black Death Labor Shock",
      q: "Why did surviving peasant wages rise sharply across Western Europe in the decades after the 1347–1351 Black Death?",
      choices: [
        "Severe labor scarcity gave surviving workers greater leverage to demand higher pay or lower rents.",
        "Kings voluntarily doubled every village wage out of pure sympathy without economic pressure.",
        "Crop prices fell to zero because nobody needed grain after city guilds disbanded.",
        "Massive gold mines suddenly opened beneath London and Paris during the winter of 1350."
      ], answer: 0, explain: "Basic supply and demand shifted bargaining power: far fewer workers meant surviving labor became much more valuable." },
    { id: "e8-e4", grade: "8", ssDomain: "economics", criticalThinking: true, fallacyTag: "Single-Cause Fallacy", area: "Economics · EMPIRES Interaction",
      q: "Why is claiming 'Rome fell purely because silver coins lost purity' an incomplete economic explanation?",
      choices: [
        "It commits a single-cause fallacy—ignoring how frontier wars, tax flight, and political civil wars drove coin debasement.",
        "Silver purity never affects prices, soldier pay, or merchant confidence inside ancient empires.",
        "Roman emperors minted exclusively paper bills rather than gold or silver metal coinage.",
        "Historians have zero archaeological coins surviving from the third or fourth centuries CE."
      ], answer: 0, explain: "Coin debasement was intertwined with military overstretch and fiscal breakdown—not an isolated solo cause." },
    { id: "e8-e5", grade: "8", ssDomain: "economics", criticalThinking: false, area: "Economics · Silk Road Credit",
      q: "What economic problem did medieval caravanserais (fortified roadside inns spaced a day's march apart) solve along the Silk Road?",
      choices: [
        "They lowered trade friction by offering safe water, storage, and trustworthy broker hubs for merchants.",
        "They forced every caravan to surrender 90% of its silk before crossing desert oases.",
        "They replaced camels with horse-drawn canal barges across mountainous Central Asia.",
        "They banned merchants from different faiths from speaking or trading under the same roof."
      ], answer: 0, explain: "Caravanserais cut robbery risk and connected distant buyers, dramatically boosting overland trade flow." },
    { id: "e8-e6", grade: "8", ssDomain: "economics", criticalThinking: true, fallacyTag: "Hidden Premise", area: "Economics · Material Culture",
      q: "A museum label reads: 'Gold jewelry found in this royal tomb proves the whole kingdom lived in luxury.' What hidden premise is flawed?",
      choices: [
        "It assumes elite royal grave goods represent ordinary farmers' and laborers' daily living standards.",
        "It assumes ancient artisans knew how to melt and hammer gold ore into decorative bracelets.",
        "It relies on archaeology even though physical artifacts never provide clues about wealth.",
        "It overlooks that gold was completely useless for making royal crowns or jewelry."
      ], answer: 0, explain: "Elite tombs reflect top-tier wealth, not average household prosperity—always check class distribution!" },
    { id: "e8-e7", grade: "8", ssDomain: "economics", criticalThinking: false, area: "Economics · Inca Mita System",
      q: "How did the Inca Empire collect public 'taxes' across the Andes without using minted coins?",
      choices: [
        "Through mita—organized rotational labor building roads, terraces, and state storehouses.",
        "By printing standardized silver paper notes backed by European maritime banks.",
        "By seizing all private family homes permanently every winter harvest season.",
        "Through voluntary merchant donations collected exclusively inside Pacific harbor ports."
      ], answer: 0, explain: "Mita mobilized seasonal labor to build roads and storehouses that also provided famine relief in bad harvest years." },
    { id: "e8-e8", grade: "8", ssDomain: "economics", criticalThinking: true, fallacyTag: "False Dilemma", area: "Economics · Trade Policy",
      q: "A merchant guild declares, 'Either the city blocks all outside cloth completely, or every local weaver starves.' Which fallacy is this?",
      choices: [
        "False Dilemma—erasing middle options like quality labels, modest duties, or shared apprenticeships.",
        "Ad Hominem—insulting foreign weavers' families instead of discussing textile prices.",
        "Post Hoc—claiming outside cloth caused last winter's severe sheep disease automatically.",
        "Appeal to Emotion—citing exact municipal wool output ledgers from the past decade."
      ], answer: 0, explain: "Presenting only two extreme outcomes hides practical middle-ground economic policies." },

    /* --- G8 Geography (8) --- */
    { id: "e8-g1", grade: "8", ssDomain: "geography", criticalThinking: false, area: "Geography · Indian Ocean Monsoons",
      q: "How did predictable Indian Ocean monsoon winds shape pre-1500 maritime commerce between East Africa and India?",
      choices: [
        "Reliable seasonal wind reversals let sailors time round-trip voyages and build cosmopolitan port hubs.",
        "Constant hurricane gales prevented any ships from crossing the Arabian Sea before 1500.",
        "Monsoons blew strictly in one direction all year, trapping merchants permanently in India.",
        "Wind patterns only affected overland silk caravans crossing northern Mongolian plains."
      ], answer: 0, explain: "Predictable wind shifts lowered sea-lane friction and created seasonal layovers where Swahili, Arab, and Indian cultures blended." },
    { id: "e8-g2", grade: "8", ssDomain: "geography", criticalThinking: true, fallacyTag: "Geographic Determinism", area: "Geography · Friction & Flow",
      q: "Why does the Inca highway and terrace network disprove the oversimplified claim that 'steep mountains make large empires impossible'?",
      choices: [
        "Engineered stone stairways, suspension bridges, and micro-climate terraces overcame extreme Andean friction.",
        "The Andes Mountains were actually flat coastal prairies until earthquakes lifted them in 1700.",
        "Inca rulers governed strictly by ocean warships rather than crossing inland mountain valleys.",
        "Geography never slows communication or army supply lines inside highland civilizations."
      ], answer: 0, explain: "Terrain creates real friction, yet human engineering and social organization can build thriving highland systems." },
    { id: "e8-g3", grade: "8", ssDomain: "geography", criticalThinking: false, area: "Geography · Grand Canal",
      q: "What geographic barrier did China's north-south Grand Canal overcome starting in the Sui and Tang dynasties?",
      choices: [
        "China's major rivers flowed west-to-east, so the canal linked fertile southern rice deltas to northern capitals.",
        "The canal tunneled directly through the Himalayas to reach ports along the Mediterranean Sea.",
        "It drained the Pacific Ocean inland to turn northern deserts into tropical spice forests.",
        "It separated northern cities completely from southern merchants to stop grain trade."
      ], answer: 0, explain: "Connecting east-flowing rivers along a north-south axis integrated China's agrarian south with its political north." },
    { id: "e8-g4", grade: "8", ssDomain: "geography", criticalThinking: true, fallacyTag: "Hasty Generalization", area: "Geography · Material Evidence",
      q: "Finding one Chinese porcelain bowl in a 1300 CE East African town proves which careful claim—avoiding Hasty Generalization?",
      choices: [
        "Indian Ocean trade networks connected East African ports directly or indirectly with East Asian goods.",
        "Chinese emperors militarily conquered every inland kingdom across East Africa in 1300.",
        "Every Swahili household ate all daily meals exclusively out of imported blue porcelain.",
        "Local East African potters had completely forgotten how to fire clay cooking vessels."
      ], answer: 0, explain: "Trade artifacts prove commercial connectivity without leaping to unsupported claims of conquest or universal ownership." },
    { id: "e8-g5", grade: "8", ssDomain: "geography", criticalThinking: false, area: "Geography · Trans-Saharan Nodes",
      q: "Why did cities like Timbuktu and Gao flourish right along the Sahel border where the Niger River meets the Sahara?",
      choices: [
        "They acted as 'shoreline' exchange ports linking desert camel caravans with river canoes and southern forests.",
        "The Sahel border sat beside the Atlantic Ocean where massive European galleons docked daily.",
        "Thick year-round glaciers along the Niger River made overland travel impossible everywhere else.",
        "Gold mines were dug directly underneath downtown Timbuktu's central university courtyards."
      ], answer: 0, explain: "Transition zones between ecological biomes naturally become high-value trade and intellectual crossroads." },
    { id: "e8-g6", grade: "8", ssDomain: "geography", criticalThinking: false, area: "Geography · Tenochtitlan Chinampas",
      q: "How did Aztec engineers turn marshy Lake Texcoco into an agricultural powerhouse capable of feeding 200,000 people?",
      choices: [
        "They anchored woven 'chinampa' garden islands packed with rich lake mud for multiple yearly harvests.",
        "They drained the entire lake basin completely dry using steam-powered iron pumps.",
        "They imported 100% of their maize by ocean ships sailing from southern Chile.",
        "They abandoned lake living every spring to hunt buffalo across northern plains."
      ], answer: 0, explain: "Chinampas harnessed nutrient-rich lake silt and constant moisture to yield intensive, resilient urban harvests." },
    { id: "e8-g7", grade: "8", ssDomain: "geography", criticalThinking: true, fallacyTag: "Source Omission", area: "Geography · Map Perspective",
      q: "Medieval European 'T-O' world maps placed Jerusalem at the exact center and East at the top. What does this teach historians?",
      choices: [
        "Maps mirror a culture's worldview and spiritual priorities, not purely neutral satellite geometry.",
        "Medieval sailors had zero knowledge that Europe, Asia, and Africa touched the Mediterranean.",
        "North must always sit at the top of every map because of Earth's magnetic gravity.",
        "Historical maps hold zero evidentiary value unless drawn with modern GPS coordinates."
      ], answer: 0, explain: "Orientation and centering choices reveal a society's cultural cosmology and geographic purpose." },
    { id: "e8-g8", grade: "8", ssDomain: "geography", criticalThinking: false, area: "Geography · Mediterranean vs. Silk Road",
      q: "How did the Mediterranean Sea reduce political and commercial friction for Rome compared to landlocked empires?",
      choices: [
        "Relatively calm inland sea lanes let Rome ship heavy Egyptian grain cheaply to Italy's cities.",
        "The Mediterranean was narrow enough for Roman soldiers to walk across stone bridges anywhere.",
        "Sea shipping carried zero storm risk and required no harbor lighthouses or port taxes.",
        "Landlocked empires never built roads, postal relays, or river barges before 1500."
      ], answer: 0, explain: "Low-friction maritime bulk transport knitted coastal provinces into one integrated imperial grain market." },

    /* --- G8 History (8) --- */
    { id: "e8-h1", grade: "8", ssDomain: "history", criticalThinking: true, fallacyTag: "Sourcing Bias", area: "History · SOAPSTone",
      q: "Why should a historian read a conqueror's victory stele alongside a conquered city's tax records or letters?",
      choices: [
        "Corroborating competing vantage points corrects royal propaganda and exposes lived civilian realities.",
        "Conquerors' stone inscriptions are always 100% fictional and never list real dates or kings.",
        "Combining two sources eliminates the need to check who wrote each document or why.",
        "Tax records were written exclusively by foreign travelers who never entered conquered cities."
      ], answer: 0, explain: "Pairing official propaganda with everyday administrative records catches spin and fills out the human picture." },
    { id: "e8-h2", grade: "8", ssDomain: "history", criticalThinking: false, area: "History · Chicago Format II",
      q: "Which Chicago Style footnote is formatted accurately for a published history book?",
      choices: [
        "Peter Frankopan, *The Silk Roads* (New York: Vintage, 2017), 92.",
        "Frankopan, Peter. \"The Silk Roads.\" New York, Vintage, 2017, p. 92.",
        "Peter Frankopan. *The Silk Roads* (Vintage: New York, 2017) page 92.",
        "(Frankopan, *The Silk Roads*, 2017, p. 92)"
      ], answer: 0, explain: "Chicago footnotes use First Last, commas, italicized book title, (City: Publisher, Year), and a bare page number." },
    { id: "e8-h3", grade: "8", ssDomain: "history", criticalThinking: true, fallacyTag: "Patchwriting", area: "History · Paraphrasing Integrity",
      q: "Why is changing five words with a thesaurus while keeping an author's exact sentence structure still plagiarism?",
      choices: [
        "Patchwriting borrows the author's syntax and phrasing; true paraphrasing builds fresh structure plus a footnote.",
        "Thesaurus words are usually longer than the original textbook words and hurt readability.",
        "Changing fewer than ten words is fine as long as you delete the author's name.",
        "History essays forbid paraphrasing completely and require direct quotes in every sentence."
      ], answer: 0, explain: "Read–Cover–Write–Check builds genuinely original sentence structure—and still cites the source via footnote." },
    { id: "e8-h4", grade: "8", ssDomain: "history", criticalThinking: false, area: "History · C-E-A-B-E-A-S",
      q: "In VCS's comparative formula C-E-A-B-E-A-S, what exact job does the 'B' (Bridge) perform?",
      choices: [
        "It pivots explicitly from Subject A to Subject B by naming a concrete similarity or contrast.",
        "It lists all bibliography books alphabetically before introducing the second society.",
        "It gives background biographical dates for whichever ruler was born earlier.",
        "It wraps up the entire essay without mentioning Subject B's specific evidence."
      ], answer: 0, explain: "The Bridge links Subject A directly into Subject B so the paragraph compares instead of listing two isolated summaries." },
    { id: "e8-h5", grade: "8", ssDomain: "history", criticalThinking: true, fallacyTag: "Presentism", area: "History · Historical Lens",
      q: "What mistake does a student make when writing, 'Medieval Venice's 40-day ship quarantine was silly because they didn't test sailors for bacteria'?",
      choices: [
        "Presentism—judging 14th-century actors by modern germ theory discovered five centuries later.",
        "Corroboration—cross-checking Venetian harbor laws against medieval medical notebooks.",
        "Ad Hominem—insulting modern physicians who study infectious maritime diseases.",
        "Bandwagon—claiming quarantines worked solely because neighboring ports copied Venice."
      ], answer: 0, explain: "Historical context evaluates decisions within the era's actual knowledge—Venice spotted contagion patterns centuries before microscopes." },
    { id: "e8-h6", grade: "8", ssDomain: "history", criticalThinking: false, area: "History · House of Wisdom",
      q: "Why was Baghdad's Abbasid House of Wisdom (9th–13th centuries) a pivotal turning point in global knowledge?",
      choices: [
        "Scholars translated, tested, and advanced Greek, Persian, and Indian math, medicine, and astronomy.",
        "It locked ancient scrolls inside secret vaults so European and Asian readers could never study them.",
        "It replaced written Arabic mathematics with oral poetry across all imperial tax bureaus.",
        "It survived completely undamaged after the 1258 Mongol siege without losing any manuscripts."
      ], answer: 0, explain: "Cross-cultural translation and original breakthroughs like algebra preserved and expanded Eurasian science." },
    { id: "e8-h7", grade: "8", ssDomain: "history", criticalThinking: true, fallacyTag: "Turning Point Test", area: "History · Causation & Turning Points",
      q: "Why do historians classify the 1450s European movable-type printing press as a structural turning point?",
      choices: [
        "Slashing book costs permanently reshaped literacy, scientific peer review, and religious reform movements.",
        "Every single European villager learned to read Latin fluently within twelve months of 1455.",
        "Movable type had never existed anywhere in East Asia prior to Gutenberg's Mainz workshop.",
        "Printed pamphlets immediately ended all royal censorship and warfare across Europe."
      ], answer: 0, explain: "Turning points redirect long-term trajectories—while honoring earlier East Asian woodblock and ceramic movable type!" },
    { id: "e8-h8", grade: "8", ssDomain: "history", criticalThinking: false, area: "History · Evidence Weaving",
      q: "How do you transform a 'quote bomb' into smoothly woven historical evidence?",
      choices: [
        "Introduce the speaker/context and blend a crisp 3–12 word phrase directly into your own sentence.",
        "Drop a five-line block quote by itself and move straight to your next body paragraph.",
        "Remove the quotation marks around borrowed phrases so the sentence looks smoother.",
        "Add the phrase 'Here is a great quote:' immediately before every quoted sentence."
      ], answer: 0, explain: "Micro-quotes anchored with speaker context keep your grammatical voice and analytical argument in command." },

    /* ====================================================================
       GRADE 9 (32 Items: 8 Civics · 8 Economics · 8 Geography · 8 History)
       ==================================================================== */
    /* --- G9 Civics (8) --- */
    { id: "e9-c1", grade: "9", ssDomain: "civics", criticalThinking: true, fallacyTag: "SIFT / AI Hallucination", area: "Civics · Digital Literacy & AI",
      q: "An AI assistant writes a crisp quote attributed to Locke's *Second Treatise*, page 88. Before citing it, what must SIFT's 'T' (Trace) step do?",
      choices: [
        "Check the genuine published text directly—AI models routinely invent plausible-looking quotes and page numbers.",
        "Ask the same chatbot if it is certain, and trust the citation if it replies confidently.",
        "Cite the AI tool's real-looking book title anyway since digital assistants check library catalogs automatically.",
        "Keep the quote without quotation marks so any small wording errors go unnoticed."
      ], answer: 0, explain: "Tracing back to the actual primary text catches fabricated AI quotes and protects scholarly integrity." },
    { id: "e9-c2", grade: "9", ssDomain: "civics", criticalThinking: true, fallacyTag: "False Dilemma", area: "Civics · Logical Fallacies II",
      q: "A 17th-century royalist pamphleteer argues: 'Either subjects obey an absolute monarch unquestioningly, or society collapses into bloody anarchy.' Which fallacy is this?",
      choices: [
        "False Dilemma—ignoring constitutional limits, parliaments, and federated checks between those two extremes.",
        "Slippery Slope—showing step-by-step historical proof of how taxes triggered civil riots.",
        "Red Herring—changing the topic from royal authority to foreign spice tariffs abruptly.",
        "Post Hoc—blaming printed pamphlets for starting a fire in London's royal dockyards."
      ], answer: 0, explain: "Forcing an extreme binary ('absolute monarchy or total anarchy') erases viable constitutional systems." },
    { id: "e9-c3", grade: "9", ssDomain: "civics", criticalThinking: true, fallacyTag: "Gender Lens", area: "Civics · Enlightenment Contradictions",
      q: "What tension did Olympe de Gouges (1791) and Mary Wollstonecraft (1792) expose inside Enlightenment natural-rights declarations?",
      choices: [
        "Documents proclaiming 'universal' rights systematically excluded women from legal property, education, and citizenship.",
        "Enlightenment writers opposed printed books and argued literacy belonged exclusively to hereditary kings.",
        "Eighteenth-century women demanded absolute monarchy rather than constitutional rights or fair schooling.",
        "Natural-rights philosophy already guaranteed equal voting ballots to every adult in 1789 France."
      ], answer: 0, explain: "Applying a Gender Lens reveals how 'universal' civic language carried hidden exclusions challenged from day one." },
    { id: "e9-c4", grade: "9", ssDomain: "civics", criticalThinking: true, fallacyTag: "Red Herring", area: "Civics · Debate Cross-Ex",
      q: "Asked why a proposed law cuts transit funding for rural towns, a speaker replies, 'Why aren't we celebrating our state's maple syrup exports?' Which fallacy is this?",
      choices: [
        "Red Herring—introducing an unrelated upbeat topic to divert attention from the tough question.",
        "Steel-Manning—fairly summarizing rural commuters' strongest transit concern before answering it.",
        "Hasty Generalization—citing statistics from one small Vermont village to judge the entire country.",
        "Post Hoc—arguing that maple syrup exports directly caused rural bus routes to shrink."
      ], answer: 0, explain: "A Red Herring throws an irrelevant distraction onto the trail so listeners forget the unanswered question." },
    { id: "e9-c5", grade: "9", ssDomain: "civics", criticalThinking: false, area: "Civics · Ottoman Millet & Mughal Sulh-i-Kul",
      q: "How did both the Ottoman millet system and Mughal Emperor Akbar's *sulh-i-kul* policy address governing multi-religious empires?",
      choices: [
        "Both granted regulated autonomy or tolerance to diverse religious communities to strengthen imperial stability.",
        "Both forced immediate uniform conversion of every subject within one year of conquest.",
        "Both abolished central taxation entirely and let merchant guilds appoint provincial governors.",
        "Both copied the 1787 U.S. Constitution's separation of powers word-for-word in 1575."
      ], answer: 0, explain: "Managing religious diversity pragmatically lowered rebellion friction and sustained vast multi-ethnic empires." },
    { id: "e9-c6", grade: "9", ssDomain: "civics", criticalThinking: true, fallacyTag: "Rhetorical Manipulation", area: "Civics · Ethos, Pathos, Logos",
      q: "In a debate speech, when does citing a moving personal story strengthen Logos + Pathos ethically rather than committing Appeal to Emotion?",
      choices: [
        "When the story illustrates a documented trend backed by representative data and fair counter-evidence.",
        "When the speaker invents an extreme fictional tale to stop listeners from checking actual statistics.",
        "Whenever the story makes the audience cry loudly enough to skip cross-examination questions.",
        "Personal stories are always fallacious and never belong in persuasive civic speeches."
      ], answer: 0, explain: "Ethical rhetoric anchors human empathy in verified representative proof rather than using emotion to hide missing data." },
    { id: "e9-c7", grade: "9", ssDomain: "civics", criticalThinking: true, fallacyTag: "Slippery Slope", area: "Civics · Logical Fallacies II",
      q: "'If the town requires compost bins at restaurants, within two years officials will outlaw backyard barbecues!' Why is this a Slippery Slope?",
      choices: [
        "It leaps from a modest waste rule to an extreme ban with zero causal proof linking the intermediate steps.",
        "It backs every predicted stage of regulatory expansion with three historical Vermont case studies.",
        "It attacks restaurant owners' personal character rather than debating municipal waste costs.",
        "It cites a tiny sample of two backyard cookouts to generalize about statewide air quality."
      ], answer: 0, explain: "A Slippery Slope asserts inevitable catastrophe while omitting any credible mechanism connecting Step A to Disaster Z." },
    { id: "e9-c8", grade: "9", ssDomain: "civics", criticalThinking: true, fallacyTag: "Race & Power Lens", area: "Civics · Haitian Revolution",
      q: "Why was the 1791–1804 Haitian Revolution a radical turning point in Atlantic civic history?",
      choices: [
        "Formerly enslaved people overthrew plantation slavery and founded the first independent Black republic, testing Enlightenment ideals.",
        "French royalists peacefully handed Saint-Domingue independence in 1789 without any plantation conflict.",
        "Haitian leaders rejected written constitutions and refused to engage Atlantic diplomatic networks.",
        "Neighboring empires immediately rewarded Haiti with zero-interest trade loans and open recognition."
      ], answer: 0, explain: "Haiti pushed 'universal human rights' past European hypocrisy, inspiring liberation movements while facing imperial retaliation." },

    /* --- G9 Economics (8) --- */
    { id: "e9-e1", grade: "9", ssDomain: "economics", criticalThinking: false, area: "Economics · Global Silver Flow",
      q: "Why did massive quantities of silver mined at Potosi (Bolivia) and Zacatecas (Mexico) end up flowing across the Pacific to Ming China?",
      choices: [
        "Ming China's silver tax reforms and unmatched silk/porcelain exports created immense Asian demand for silver.",
        "Spanish kings ordered galleons to dump surplus silver into Manila harbors to lighten ships.",
        "Ming China possessed no silk, tea, or porcelain workshops capable of exporting overseas goods.",
        "European consumers refused to accept silver coins for domestic taxes between 1550 and 1750."
      ], answer: 0, explain: "Asian economic gravity—not European dominance alone—pulled American silver into a truly global currency circuit." },
    { id: "e9-e2", grade: "9", ssDomain: "economics", criticalThinking: false, area: "Economics · Joint-Stock Companies",
      q: "How did joint-stock companies like the Dutch VOC transform risk in 17th-century long-distance trade?",
      choices: [
        "Selling shares pooled vast capital while limiting individual investors' loss if a voyage sank.",
        "Joint-stock charters guaranteed every single spice ship arrived safely without storms or pirates.",
        "They distributed equal company ownership shares to enslaved plantation workers across Banda.",
        "They banned European governments from granting armed naval monopolies in Asia."
      ], answer: 0, explain: "Pooling capital and spreading risk funded huge armed fleets—fueling both commercial scale and colonial coercion." },
    { id: "e9-e3", grade: "9", ssDomain: "economics", criticalThinking: true, fallacyTag: "Economic Lens / Hidden Premise", area: "Economics · Mercantilism Critique",
      q: "Mercantilist theorists argued global wealth was a fixed pie—so one nation's gain always meant a rival's loss. What economic premise did Adam Smith challenge in 1776?",
      choices: [
        "That voluntary specialization and productive labor can expand total wealth rather than zero-sum bullion hoarding.",
        "That gold and silver coins were physically too heavy to carry across Atlantic trading ships.",
        "That nations should eliminate all courts, contracts, and public roads to maximize royal monopolies.",
        "That colonial monopolies never affected consumer prices inside European port cities."
      ], answer: 0, explain: "Challenging the zero-sum hidden premise shifted economics from bullion hoarding toward productivity and exchange." },
    { id: "e9-e4", grade: "9", ssDomain: "economics", criticalThinking: true, fallacyTag: "Contextomy / Quote-Mining", area: "Economics · Source Integrity",
      q: "An author writes: 'While tariffs boosted one steel mill, they raised costs for twenty factories.' Quoting only '...tariffs boosted one steel mill...' commits which error?",
      choices: [
        "Contextomy / quote-mining—trimming a source with ellipses to invert the author's actual conclusion.",
        "Steel-manning—fairly presenting the strongest economic case for industrial tariff policy.",
        "Lateral reading—checking independent manufacturing statistics in a second browser tab.",
        "Paraphrasing—putting the economist's data cleanly into fresh original sentence structure."
      ], answer: 0, explain: "Selective ellipsis trimming that flips a writer's real point violates scholarly honesty and misleads readers." },
    { id: "e9-e5", grade: "9", ssDomain: "economics", criticalThinking: false, area: "Economics · Atlantic Plantation Complex",
      q: "How did the 1600–1800 Atlantic sugar plantation system link Europe, West Africa, and the Americas economically?",
      choices: [
        "European capital, kidnapped enslaved African labor, and American land formed an integrated coercive commodity system.",
        "Caribbean plantations relied purely on voluntary seasonal European migrant farmers paid high hourly wages.",
        "Sugar crops remained minor local snacks with negligible impact on European shipping or finance.",
        "West African kingdoms exported finished refined cane sugar directly to Caribbean islands."
      ], answer: 0, explain: "The plantation complex fused racialized chattel slavery with emerging Atlantic finance, shipping, and consumer markets." },
    { id: "e9-e6", grade: "9", ssDomain: "economics", criticalThinking: true, fallacyTag: "Post Hoc / Correlation", area: "Economics · Data Reasoning",
      q: "Between 1550 and 1600, both Spanish silver imports and European wool prices rose sharply. Why must historians check economic mechanism—not just correlation?",
      choices: [
        "Confirming money-supply inflation plus population growth proves causation instead of relying on mere coincidence.",
        "Whenever two historical graphs slope upward during the same century, one automatically caused the other.",
        "Economic historians ignore price ledgers completely because inflation cannot be measured before 1900.",
        "Wool prices fell to historic lows across Europe throughout the entire sixteenth century."
      ], answer: 0, explain: "Pairing correlation with concrete causal mechanisms (more silver chasing scarce goods + population rebound) proves causation." },
    { id: "e9-e7", grade: "9", ssDomain: "economics", criticalThinking: true, fallacyTag: "Hasty Generalization", area: "Economics · Sample Bias",
      q: "A debate team quotes two thriving colonial Boston shipyards to claim 'every 1760 New England household enjoyed booming prosperity.' What flaw is present?",
      choices: [
        "Hasty Generalization—generalizing from two wealthy maritime businesses while omitting indebted farmers and enslaved laborers.",
        "Ad Hominem—attacking Boston shipyard owners instead of reading their shipping ledgers.",
        "Slippery Slope—predicting shipyard wages will inevitably cause colonial revolutions.",
        "Red Herring—bringing up Boston fishing boats during a debate about Asian silver."
      ], answer: 0, explain: "Two elite firms are a biased, tiny sample that masks rural debt, tenant poverty, and unfree labor." },
    { id: "e9-e8", grade: "9", ssDomain: "economics", criticalThinking: false, area: "Economics · Mughal & Asian Scale",
      q: "Why did European trading companies eagerly seek Indian calicoes and Chinese porcelain between 1500 and 1750?",
      choices: [
        "South and East Asian workshops led the world in textile dyeing, kiln mastery, and manufacturing scale.",
        "Asian workshops gave goods away for free because rulers placed zero value on silver currency.",
        "Europe lacked sheep wool, linen flax, or clay deposits anywhere north of the Alps.",
        "Indian textile weavers already operated coal-powered steam looms by the year 1520."
      ], answer: 0, explain: "Recognizing Asian manufacturing leadership corrects Eurocentric myths about early modern global trade." },

    /* --- G9 Geography (8) --- */
    { id: "e9-g1", grade: "9", ssDomain: "geography", criticalThinking: false, area: "Geography · Columbian Exchange",
      q: "How did American crops like potatoes, maize, and cassava reshape Afro-Eurasian geography and demographics after 1500?",
      choices: [
        "High-calorie crops thrived in poor or dry soils, fueling major population growth across Europe, Africa, and China.",
        "New World crops refused to grow outside the Andes and had negligible effect on global diets.",
        "Potatoes caused immediate global population decline by replacing nutritious wheat fields overnight.",
        "The Columbian Exchange moved crops strictly from Europe to the Americas with zero return flow."
      ], answer: 0, explain: "American staples unlocked previously marginal farmland, reshaping global population curves while ecosystems collided." },
    { id: "e9-g2", grade: "9", ssDomain: "geography", criticalThinking: true, fallacyTag: "Eurocentrism Check", area: "Geography · Counter-Narratives",
      q: "Why do global geographers avoid describing the pre-1492 Americas as 'untouched wilderness' or 'discovered empty lands'?",
      choices: [
        "Tens of millions of Indigenous people actively managed forests, terraces, cities, and trade networks across both continents.",
        "North and South America contained no forests, rivers, or wild animals before European settlers arrived.",
        "European cartographers drew accurate satellite maps of the Amazon basin in 1450.",
        "Indigenous nations never built roads, irrigation canals, or permanent agricultural towns."
      ], answer: 0, explain: "Calling densely populated, actively managed landscapes 'empty' is Eurocentric erasure that contradicts archaeology." },
    { id: "e9-g3", grade: "9", ssDomain: "geography", criticalThinking: false, area: "Geography · Atlantic Wind Gyres",
      q: "How did Atlantic ocean currents and trade winds shape the triangular maritime routes of 1500–1800?",
      choices: [
        "Clockwise wind gyres carried ships south along West Africa, west to the Caribbean, and northeast back to Europe.",
        "Atlantic sailing ships relied on coal engines that ignored wind direction completely from 1500 onward.",
        "Prevailing winds blew straight from New York to Lisbon in every season without detouring.",
        "Ocean currents forced all ships to sail around Antarctica before reaching Caribbean sugar ports."
      ], answer: 0, explain: "Physical wind belts channeled sailing routes, making coastal hubs like Goree, Havana, and Lisbon strategic nodes." },
    { id: "e9-g4", grade: "9", ssDomain: "geography", criticalThinking: false, area: "Geography · Manila Crossroads",
      q: "Why did Manila (founded as a Spanish port in 1571) become the geographic linchpin of the first truly global trade circuit?",
      choices: [
        "It connected Pacific silver galleons from Acapulco directly with Chinese silk and porcelain junks.",
        "It sat along the Mediterranean Strait of Gibraltar controlling Ottoman naval lanes.",
        "Its inland deserts produced the world's largest silver mines during the sixteenth century.",
        "It served strictly as a local fishing village isolated from Asian and American shipping."
      ], answer: 0, explain: "Manila bridged the Americas and East Asia across the Pacific, closing the first worldwide commercial loop." },
    { id: "e9-g5", grade: "9", ssDomain: "geography", criticalThinking: true, fallacyTag: "CCOT Geography", area: "Geography · Environmental CCOT",
      q: "What environmental Change vs. Continuity occurred in colonial Caribbean islands between 1500 and 1750?",
      choices: [
        "Massive deforestation for sugar plantations transformed island ecosystems, while tropical climate still shaped seasonal crop cycles.",
        "Caribbean islands experienced zero ecological change because sugar grew naturally inside untouched rainforests.",
        "Hurricanes disappeared permanently after plantation owners cleared coastal mangrove swamps.",
        "Colonial planters shifted away from export cash crops to restore diverse native woodlands by 1700."
      ], answer: 0, explain: "Strong CCOT tracks intense ecological transformation (monoculture deforestation) alongside enduring climate constraints." },
    { id: "e9-g6", grade: "9", ssDomain: "geography", criticalThinking: false, area: "Geography · Little Ice Age",
      q: "How did 17th-century Little Ice Age cooling interact with political crises across Eurasia (Ming China, Ottoman Empire, Europe)?",
      choices: [
        "Shorter growing seasons cut grain harvests, amplifying famine, tax unrest, and state instability.",
        "Global cooling froze the entire Equator solid and stopped all Indian Ocean sailing permanently.",
        "Climate shifts had zero measurable impact on agrarian taxes or peasant revolts before 1900.",
        "Colder winters automatically doubled rice and wheat harvests across every northern province."
      ], answer: 0, explain: "Environmental shocks acted as stress multipliers—turning existing fiscal and political strains into crises." },
    { id: "e9-g7", grade: "9", ssDomain: "geography", criticalThinking: true, fallacyTag: "False Analogy", area: "Geography · Comparative Synthesis",
      q: "Why is equating Tokugawa Japan's island maritime policy with landlocked Mughal India's frontier policy a weak comparative analogy?",
      choices: [
        "Japan's compact archipelago let the shogunate funnel foreign ships to Nagasaki, whereas vast continental borders faced constant overland migration.",
        "Mughal India had zero seaports along the Arabian Sea or Bay of Bengal between 1526 and 1707.",
        "Tokugawa Japan forbade all domestic coastal shipping between Osaka and Edo for two centuries.",
        "Geographic terrain never influences how states regulate borders, tariffs, or foreign visitors."
      ], answer: 0, explain: "Sound geographic comparison respects how island vs. continental boundaries shape state control options." },
    { id: "e9-g8", grade: "9", ssDomain: "geography", criticalThinking: false, area: "Geography · Russian & Qing Land Empires",
      q: "How did both the Qing and Russian empires expand economically across northern Eurasia between 1600 and 1800?",
      choices: [
        "By extending overland administrative posts, tribute fur/grain networks, and river frontiers deep into interior Asia.",
        "By abandoning continental territory completely to focus solely on Caribbean sugar islands.",
        "By building transcontinental railroads across Siberia before the year 1700.",
        "By dissolving central armies and letting independent steppe khanates collect imperial taxes."
      ], answer: 0, explain: "While Western Europeans built maritime empires, Qing and Russian states consolidated massive contiguous land empires." },

    /* --- G9 History (8) --- */
    { id: "e9-h1", grade: "9", ssDomain: "history", criticalThinking: true, fallacyTag: "Thesis Nuance", area: "History · 'Although X, Y' Thesis",
      q: "Which thesis on the Printing Press & Reformation (1517–1600) best demonstrates 'Although X, Y because Z' nuance?",
      choices: [
        "Although printing spread reform pamphlets rapidly, political rivalries among German princes proved equally decisive in sheltering Protestantism.",
        "The printing press had many good and bad effects across Europe throughout the sixteenth century.",
        "Martin Luther posted his Ninety-Five Theses in Wittenberg in 1517, and printers copied them quickly.",
        "Either the printing press caused the entire Reformation alone, or books played zero role at all."
      ], answer: 0, explain: "Weighing printing technology ('Although X') alongside princely protection ('Y because Z') produces a sharp, arguable thesis." },
    { id: "e9-h2", grade: "9", ssDomain: "history", criticalThinking: false, area: "History · Commentary Ladder",
      q: "After citing a 1581 Ming silver tax edict, which sentence hits Rung 3 (Significance) of the 3-Step Commentary Ladder?",
      choices: [
        "Ultimately, this domestic Chinese fiscal reform anchored global trade, disproving Eurocentric claims that Europe alone drove globalization.",
        "The Single Whip Law consolidated multiple household labor and grain taxes into silver payments.",
        "This quotation comes directly from chapter four of our Global Studies primary source reader.",
        "Next, we will read a different document written by a Spanish silver inspector in Lima."
      ], answer: 0, explain: "Rung 3 connects decoded evidence and mechanism directly upward to your essay's overarching thesis." },
    { id: "e9-h3", grade: "9", ssDomain: "history", criticalThinking: true, fallacyTag: "All-or-Nothing CCOT", area: "History · Tokugawa 'Seclusion'",
      q: "Why do historians today criticize calling Tokugawa Japan (1639–1853) 'completely closed to the outside world'?",
      choices: [
        "Japan maintained regulated diplomatic and trade links with Korea, China, Ryukyu, Ainu, and Dutch merchants at Nagasaki.",
        "Tokugawa shoguns actually welcomed unrestricted Portuguese military bases across every Japanese harbor.",
        "Japan colonized South America directly during the seventeenth century using massive treasure fleets.",
        "Historical trade logs from Nagasaki were completely lost, leaving zero evidence either way."
      ], answer: 0, explain: "Regulated selective trade—not total isolation—captures the real CCOT nuance of Tokugawa foreign policy." },
    { id: "e9-h4", grade: "9", ssDomain: "history", criticalThinking: false, area: "History · Chicago Quoted Punctuation",
      q: "Which sentence follows exact American Chicago Style punctuation with a woven quote and footnote?",
      choices: [
        "Bartolomé de las Casas protested that forced labor left towns \"utterly desolate.\"¹",
        "Bartolomé de las Casas protested that forced labor left towns \"utterly desolate\"¹.",
        "Bartolomé de las Casas protested that forced labor left towns \"utterly desolate.¹\"",
        "Bartolomé de las Casas protested that forced labor left towns \"utterly desolate\". (1)"
      ], answer: 0, explain: "Period goes inside the closing quotation mark, and the Chicago superscript footnote sits right outside both." },
    { id: "e9-h5", grade: "9", ssDomain: "history", criticalThinking: true, fallacyTag: "Steel-Manning", area: "History · Counterarguments",
      q: "In an essay arguing Enlightenment ideas spread unevenly, how should you open your counterargument paragraph?",
      choices: [
        "Acknowledge compellingly how salon print networks and coffeehouses did expand middle-class literacy before weighing persistent exclusions.",
        "Mock historians who study Enlightenment coffeehouses for wasting time on trivial European beverages.",
        "Skip mentioning literacy or print networks entirely so your essay sounds completely one-sided.",
        "Declare that Enlightenment ideas had zero measurable influence on any constitution anywhere."
      ], answer: 0, explain: "Fairly steel-manning the best counter-evidence before weighing its limits makes your argument far stronger." },
    { id: "e9-h6", grade: "9", ssDomain: "history", criticalThinking: false, area: "History · Scientific Revolution Diffusion",
      q: "How did earlier Islamic, Indian, and Chinese scholarship feed directly into Europe's 16th–17th century Scientific Revolution?",
      choices: [
        "Algebra, optics, astronomical tables, and papermaking transmitted via Iberia and trade routes underpinned later breakthroughs.",
        "European astronomers ignored all prior mathematics and invented decimals and telescopes from scratch.",
        "Scientific societies banned translated Arabic and Sanskrit treatises from university libraries after 1500.",
        "Printed books never circulated across national borders in Europe until the nineteenth century."
      ], answer: 0, explain: "Global knowledge diffusion—not isolated invention—powered early modern scientific breakthroughs." },
    { id: "e9-h7", grade: "9", ssDomain: "history", criticalThinking: true, fallacyTag: "Planning Fallacy", area: "History · Research Strategy",
      q: "Why does Backward Planning build a 1-day Buffer Day before a major Global Studies research paper deadline?",
      choices: [
        "To absorb Planning Fallacy underestimates—like slow Chicago citation audits or unexpected tech snags—without sacrificing revision.",
        "So students can skip writing a rough draft and compose the entire paper during the final evening.",
        "Because Google Docs requires twenty-four hours to process inserted footnotes before printing.",
        "To let students delete their counterargument paragraph if time runs low on Thursday."
      ], answer: 0, explain: "Humans systematically underestimate how long citing and revising take; a buffer day protects quality." },
    { id: "e9-h8", grade: "9", ssDomain: "history", criticalThinking: false, area: "History · Comparative Bridge",
      q: "Which sentence best bridges Ottoman devshirme bureaucracy and Qing banner administration into genuine comparative synthesis?",
      choices: [
        "Both Ottoman devshirme and Qing Manchu-Han balancing curbed rival elites to steady diverse rule.",
        "The Ottoman Empire governed from Istanbul while the Qing Dynasty ruled from Beijing after 1644.",
        "Both early modern empires lasted several centuries and employed thousands of clerks and tax collectors.",
        "Next, this essay will summarize how Qing civil service exams operated across northern Chinese provinces."
      ], answer: 0, explain: "Naming each distinct mechanism and connecting both to a shared imperial strategy creates authentic synthesis." },

    /* ====================================================================
       GRADES 11/12 (32 Items: 8 Civics · 8 Economics · 8 Geography · 8 History)
       ==================================================================== */
    /* --- G11/12 Civics (8) --- */
    { id: "e12-c1", grade: "11-12", ssDomain: "civics", criticalThinking: true, fallacyTag: "Tu Quoque", area: "Civics · Logical Fallacies III",
      q: "Pressed on violating press-freedom rules, an official snaps, 'The previous administration leaked memos too!' Which fallacy is this?",
      choices: [
        "Tu Quoque ('Whataboutism')—deflecting scrutiny by pointing at a rival's flaws instead of answering the charge.",
        "Circular Reasoning—proving press rules are fair because the press rules follow fair procedures.",
        "False Authority—quoting a retired baseball coach as an expert on First Amendment case law.",
        "Sunk-Cost Fallacy—refusing to repeal an outdated law because drafting it took ten months."
      ], answer: 0, explain: "Tu Quoque ('you too') tries to dodge accountability via hypocrisy accusations without refuting the actual evidence." },
    { id: "e12-c2", grade: "11-12", ssDomain: "civics", criticalThinking: true, fallacyTag: "Media Framing", area: "Civics · Persuasion Loops",
      q: "Headline A: 'Protesters Block Bridge Over Wage Bill.' Headline B: 'Chaos Traps Drivers as Activists Seize Bridge.' What analytical point holds?",
      choices: [
        "Action verbs ('seize') and crisis nouns ('chaos') pre-frame public blame before readers learn any policy context.",
        "Headline B must be factually invented because news outlets never frame verified events differently.",
        "Headline A proves journalists should avoid reporting any traffic delays during public demonstrations.",
        "Word choice has negligible impact on readers once both headlines mention the same bridge."
      ], answer: 0, explain: "Lexical framing steers audience sympathy immediately; comparing multiple headlines exposes framing choices." },
    { id: "e12-c3", grade: "11-12", ssDomain: "civics", criticalThinking: true, fallacyTag: "Fallacy Fallacy", area: "Civics · Logic Precision",
      q: "During seminar, a student spots a weak Slippery Slope in an editorial opposing surveillance drones and declares, 'That proves surveillance drones are totally safe!' What error did the student commit?",
      choices: [
        "The Fallacy Fallacy—assuming a conclusion must be false purely because one writer defended it poorly.",
        "Tu Quoque—accusing the editorial author of owning a personal camera drone at home.",
        "False Analogy—comparing municipal police drones directly to nineteenth-century weather balloons.",
        "Steel-Manning—reconstructing the strongest privacy argument before evaluating civic safeguards."
      ], answer: 0, explain: "Spotting a bad argument invalidates that specific proof, NOT the conclusion—you still must evaluate real evidence." },
    { id: "e12-c4", grade: "11-12", ssDomain: "civics", criticalThinking: true, fallacyTag: "Circular Reasoning", area: "Civics · Logical Fallacies III",
      q: "Identify the flaw in: 'Emergency detention without trial is constitutional whenever national security requires suspending constitutional limits.'",
      choices: [
        "Circular Reasoning—assuming the very legal authority it is supposed to prove without independent justification.",
        "False Authority—citing a constitutional law professor's peer-reviewed Supreme Court treatise.",
        "Bandwagon—claiming emergency detention works because citizens voted unanimously in a referendum.",
        "Ad Hominem—mocking defense attorneys' clothing inside a federal appellate courtroom."
      ], answer: 0, explain: "Circular reasoning loops its conclusion back into its premise, proving nothing." },
    { id: "e12-c5", grade: "11-12", ssDomain: "civics", criticalThinking: true, fallacyTag: "Propaganda Audit", area: "Civics · Visual Rhetoric",
      q: "A wartime poster pairs a shadowed enemy silhouette with the slogan 'Silence Means Safety—Ask No Questions!' Which techniques combine here?",
      choices: [
        "Fearmongering and Glittering Generality ('safety') engineered to shut down democratic questioning.",
        "Balanced Steel-Manning paired with transparent congressional oversight statistics.",
        "Historiographical synthesis comparing competing academic explanations of military alliances.",
        "Active recall and metacognitive rubric checking for wartime news editors."
      ], answer: 0, explain: "Propaganda pairs fear with undefined virtue slogans specifically to short-circuit critical scrutiny." },
    { id: "e12-c6", grade: "11-12", ssDomain: "civics", criticalThinking: false, area: "Civics · Early U.S. Constitutional Debates",
      q: "What central concern united Anti-Federalists opposing ratification of the 1787 U.S. Constitution prior to the Bill of Rights?",
      choices: [
        "Fear that a distant, strong central government lacked explicit written protections for individual and state liberties.",
        "Desire to crown a hereditary American monarch to command a permanent standing peacetime army.",
        "Insistence that the federal government abolish all state courts and municipal town meetings.",
        "Belief that written constitutions were unnecessary once Parliament governed from London."
      ], answer: 0, explain: "Anti-Federalist pressure directly drove ratification of the first ten amendments—the Bill of Rights." },
    { id: "e12-c7", grade: "11-12", ssDomain: "civics", criticalThinking: true, fallacyTag: "Passive Evasion", area: "Civics · Reading Against the Grain",
      q: "Why do media analysts flag official phrasing like 'regrettable civilian impacts occurred during operations'?",
      choices: [
        "Actor-less passive voice and euphemism obscure who made the decision and soften concrete human harm.",
        "Passive voice is grammatically impossible to understand inside twentieth-century English newspapers.",
        "Official briefings always use euphemisms solely to keep sentences under twelve words long.",
        "Replacing active verbs with passive verbs makes casualty audits more transparent for voters."
      ], answer: 0, explain: "Asking 'WHO did what to WHOM?' strips away bureaucratic framing and restores causal accountability." },
    { id: "e12-c8", grade: "11-12", ssDomain: "civics", criticalThinking: true, fallacyTag: "Systems Feedback", area: "Civics · Institutional Checks",
      q: "In Systems Thinking, why do independent journalism, open courts, and competitive elections act as 'balancing feedback loops' in a republic?",
      choices: [
        "They surface policy failures and abuses early, pushing power back toward accountability before crises compound.",
        "They reinforce executive power exponentially until every rival branch dissolves automatically.",
        "They guarantee zero political disagreement or messy public compromise ever happens.",
        "They create perverse incentives that reward hiding municipal budget errors from voters."
      ], answer: 0, explain: "Balancing feedback loops detect drift and supply corrective pressure—the engine of self-correcting democracy." },

    /* --- G11/12 Economics (8) --- */
    { id: "e12-e1", grade: "11-12", ssDomain: "economics", criticalThinking: true, fallacyTag: "False Analogy", area: "Economics · Fiscal Policy",
      q: "Why do macroeconomists flag comparing the U.S. federal treasury directly to a family kitchen credit card as a False Analogy?",
      choices: [
        "Sovereign states levy taxes, issue currency, and invest in multi-decade growth—traits households completely lack.",
        "Federal treasuries never pay interest on bonds and never face inflation trade-offs.",
        "Families can legally print dollars whenever grocery bills exceed their monthly paychecks.",
        "Economic analogies are always invalid because fiscal policy never involves borrowing or budgets."
      ], answer: 0, explain: "Sound fiscal debate tests real limits like inflation and debt-to-GDP rather than misleading household analogies." },
    { id: "e12-e2", grade: "11-12", ssDomain: "economics", criticalThinking: true, fallacyTag: "Perverse Incentive", area: "Economics · Systems Thinking",
      q: "When colonial officials paid cash bounties for dead cobras, residents began breeding cobras for profit—worsening the infestation. What principle does this illustrate?",
      choices: [
        "Perverse incentives ('Cobra Effect')—poorly designed rewards accidentally incentivize the exact harm they target.",
        "Sunk-cost persistence—officials continued paying bounties solely out of pride after cobras vanished.",
        "Survivorship bias—only healthy cobras survived inside colonial agricultural census ledgers.",
        "False authority—asking snake charmers instead of economists to draft municipal tax codes."
      ], answer: 0, explain: "Always ask 'How could rational actors game this metric?' to anticipate unintended second-order outcomes." },
    { id: "e12-e3", grade: "11-12", ssDomain: "economics", criticalThinking: false, area: "Economics · Costs of War",
      q: "Why do Costs of War economists emphasize borrowing interest and multi-decade veteran healthcare alongside immediate Pentagon appropriations?",
      choices: [
        "Debt-financed wars and lifelong medical obligations often double total fiscal costs long after combat ends.",
        "Immediate military equipment purchases never appear in federal congressional budgets during wartime.",
        "Postwar veteran care costs decline to zero within two years of signing a peace treaty.",
        "Borrowing to finance wars eliminates opportunity costs for roads, schools, and clinics."
      ], answer: 0, explain: "Full-cost accounting captures deferred debt interest, veteran care, and foregone civilian investments." },
    { id: "e12-e4", grade: "11-12", ssDomain: "economics", criticalThinking: true, fallacyTag: "False Authority", area: "Economics · Logical Fallacies III",
      q: "A podcast cites a famous tech-gadget influencer—with zero trade-economics training—to declare tariffs 'mathematically risk-free.' Which fallacy is committed?",
      choices: [
        "False Authority—treating fame or skill in an unrelated arena as authoritative economic proof.",
        "Tu Quoque—accusing trade economists of buying imported electronics for their own offices.",
        "Circular Reasoning—defining import tariffs as taxes imposed on imported consumer goods.",
        "Straw Man—exaggerating rival tariff opponents as wanting to close all domestic ports."
      ], answer: 0, explain: "Authority only carries weight inside the speaker's actual field of verified expertise and transparent data." },
    { id: "e12-e5", grade: "11-12", ssDomain: "economics", criticalThinking: true, fallacyTag: "Sunk-Cost Bias", area: "Economics · Policy Escalation",
      q: "A state keeps pouring millions into a failing software contract strictly 'so the $40 million already spent isn't wasted.' Which bias is active?",
      choices: [
        "Sunk-cost fallacy—letting unrecoverable past spending dictate throwing good money after bad.",
        "Opportunity-cost discipline—comparing future return per dollar against alternative public needs.",
        "Balancing feedback—automatically cutting failed programs once independent audits flag delays.",
        "Steel-manning—giving the software vendor's critics a fair hearing before canceling."
      ], answer: 0, explain: "Past sunk costs are already gone; rational policy weighs only future marginal costs against future benefits." },
    { id: "e12-e6", grade: "11-12", ssDomain: "economics", criticalThinking: true, fallacyTag: "Persuasion Loop", area: "Economics · Attention Economy",
      q: "How do ad-funded social platforms' business incentives directly fuel political polarization?",
      choices: [
        "Algorithms optimize for watch-time and clicks, disproportionately amplifying moral outrage over nuanced policy reporting.",
        "Platforms earn higher ad revenue whenever users log off quickly to read long print books.",
        "Engagement metrics reward calm, uncontroversial municipal zoning memos above viral clips.",
        "Ad incentives have zero relationship to which posts appear atop users' algorithmic feeds."
      ], answer: 0, explain: "Connecting platform revenue incentives to outrage amplification explains media framing loops systematically." },
    { id: "e12-e7", grade: "11-12", ssDomain: "economics", criticalThinking: false, area: "Economics · Early U.S. Debt Plan",
      q: "Why did Alexander Hamilton's 1790 plan to assume state Revolutionary War debts spark fierce sectional debate?",
      choices: [
        "States like Virginia that had already paid most debts resented subsidizing heavily indebted northern states and speculators.",
        "Hamilton proposed refusing to pay any foreign or domestic creditors so the new nation started debt-free.",
        "Northern port merchants opposed national credit because they preferred trading strictly in barter furs.",
        "The U.S. Constitution explicitly outlawed issuing federal treasury bonds or customs tariffs."
      ], answer: 0, explain: "Hamilton's credit plan stabilized national finance while fueling sharp regional, class, and constitutional conflict." },
    { id: "e12-e8", grade: "11-12", ssDomain: "economics", criticalThinking: true, fallacyTag: "Card-Stacking", area: "Economics · Data Framing",
      q: "A company ad boasts 'Wages jumped 12% since 2020!' while hiding that local inflation rose 22% over the exact same period. What flaw is this?",
      choices: [
        "Card-stacking / omitting real-wage context—nominal gains actually masked a drop in household purchasing power.",
        "Circular reasoning—using hourly pay figures to calculate total annual worker compensation.",
        "Post hoc error—blaming wage increases on unrelated international shipping weather.",
        "False analogy—comparing factory salaries directly to volunteer neighborhood sports coaches."
      ], answer: 0, explain: "Separating nominal dollars from inflation-adjusted real purchasing power catches economic card-stacking." },

    /* --- G11/12 Geography (8) --- */
    { id: "e12-g1", grade: "11-12", ssDomain: "geography", criticalThinking: true, fallacyTag: "Postcolonial Cartography", area: "Geography · Imperial Borders",
      q: "How did colonial partition lines drawn across Africa and the Middle East (1884–1920) create long-term postcolonial instability?",
      choices: [
        "Imperial lines cut through historic ethnic and trade corridors while bundling rivals inside extraction-oriented states.",
        "Colonial mapmakers consulted local town assemblies carefully to align every border with river watersheds.",
        "Straight borders dissolved automatically the day newly independent nations joined the United Nations.",
        "Colonial railroads connected inland African capitals horizontally rather than running straight to export ports."
      ], answer: 0, explain: "Extraction-first cartography and export-only rail lines left structural spatial legacies lasting decades." },
    { id: "e12-g2", grade: "11-12", ssDomain: "geography", criticalThinking: true, fallacyTag: "Systems Watershed", area: "Geography · Unintended Consequences",
      q: "Why did concreting riverbanks and draining upstream wetlands sometimes increase catastrophic flooding in downstream cities?",
      choices: [
        "Eliminating natural sponge absorption accelerates floodwater volume and speed straight into downstream bottlenecks.",
        "Wetland soil normally generates extra storm clouds that double rainfall over nearby cities.",
        "Concrete walls absorb river water permanently until downstream harbors run completely dry.",
        "Hydrological engineering choices upstream never affect river heights ten miles downstream."
      ], answer: 0, explain: "Watersheds behave as coupled systems—hardening one stretch often transfers amplified flood energy downstream." },
    { id: "e12-g3", grade: "11-12", ssDomain: "geography", criticalThinking: false, area: "Geography · Early U.S. Western Land",
      q: "How did the 1785 Land Ordinance's rectangular grid reshape the physical and legal geography of the U.S. Northwest Territory?",
      choices: [
        "It divided Indigenous homelands into uniform square townships for rapid federal sale, ignoring natural terrain and prior claims.",
        "It preserved Haudenosaunee and Shawnee treaty boundaries permanently west of the Appalachian Mountains.",
        "It prohibited building roads, public school lots, or private farms west of the Ohio River.",
        "It followed winding traditional river contours rather than geometric north-south survey squares."
      ], answer: 0, explain: "Imposing an abstract geometric grid turned lived Indigenous territory into standardized commodities for settler sale." },
    { id: "e12-g4", grade: "11-12", ssDomain: "geography", criticalThinking: true, fallacyTag: "Environmental Costs of War", area: "Geography · Ecological War Costs",
      q: "Why do Costs of War scholars analyze defoliants, unexploded ordnance, and damaged water systems alongside battlefield maps?",
      choices: [
        "Ecological devastation and contaminated land continue injuring rural livelihoods and public health generations after ceasefires.",
        "Modern wars confine all physical destruction strictly inside uninhabited desert training zones.",
        "Farmland and groundwater aquifers always recover 100% naturally within six months of an armistice.",
        "Geographic terrain holds zero relevance once military historians count official treaty dates."
      ], answer: 0, explain: "Spatial and ecological scars extend war's human and economic costs decades beyond formal peace treaties." },
    { id: "e12-g5", grade: "11-12", ssDomain: "geography", criticalThinking: true, fallacyTag: "Spatial Bias / Redlining", area: "Geography · Structural Legacy",
      q: "Why do urban geographers find that historically redlined 1930s U.S. neighborhoods still average noticeably hotter summer temperatures today?",
      choices: [
        "Decades of disinvestment left fewer shade trees and more heat-trapping asphalt—showing durable spatial policy feedback.",
        "Neighborhoods shaded red on 1930s maps sat closer to the Equator than neighboring blue-shaded streets.",
        "Modern city planners forbid planting oak or maple trees inside historic urban zip codes.",
        "Urban heat islands occur randomly with zero correlation to tree canopy or pavement coverage."
      ], answer: 0, explain: "Past housing maps shaped green-space investment for decades, creating persistent urban heat inequalities." },
    { id: "e12-g6", grade: "11-12", ssDomain: "geography", criticalThinking: false, area: "Geography · Resource Choke Points",
      q: "Why do maritime choke points like the Strait of Hormuz, Suez Canal, and Strait of Malacca shape global security policy?",
      choices: [
        "High shares of global energy, grain, and container shipping pass through narrow straits vulnerable to disruption.",
        "They are the only ocean stretches deep enough for modern cargo vessels to float safely.",
        "International trade treaties require every merchant ship to visit all three straits on every voyage.",
        "Air freight already carries 95% of heavy global oil, grain, and steel shipments cheaply."
      ], answer: 0, explain: "Geographic bottlenecks turn local regional conflicts into immediate worldwide supply and price shocks." },
    { id: "e12-g7", grade: "11-12", ssDomain: "geography", criticalThinking: true, fallacyTag: "Compass Points Trade-Off", area: "Geography · Energy Siting",
      q: "Evaluating a proposed mountain-ridge wind farm via Compass Points, what belongs in 'N' (Need to Know) before taking a Stance?",
      choices: [
        "Migratory bird studies, local grid transmission losses, and comparison against solar-plus-storage sites on brownfields.",
        "Declaring automatically that anyone questioning mountain turbines opposes clean climate action.",
        "Assuming ridgeline wind farms produce zero electricity because Vermont experiences cloudy winter days.",
        "Skipping environmental data entirely and voting strictly on whether turbines look scenic from highways."
      ], answer: 0, explain: "Asking empirical 'Need to Know' questions turns geographic siting conflicts into evidence-based trade-off analysis." },
    { id: "e12-g8", grade: "11-12", ssDomain: "geography", criticalThinking: false, area: "Geography · Displacement & Refugees",
      q: "How do large-scale wartime refugee flows reshape BOTH conflict zones and neighboring host countries spatially?",
      choices: [
        "Conflict zones lose skilled labor while border cities face acute housing, school, and water pressure.",
        "Refugees relocate directly across distant oceans without affecting nearby rural towns or border cities.",
        "Host cities feel zero infrastructure strain because aid covers every housing and school cost immediately.",
        "Forced regional displacement always reverses cleanly within thirty days once temporary ceasefire talks begin."
      ], answer: 0, explain: "Mapping displacement shows how war's human geography spills far beyond formal front lines." },

    /* --- G11/12 History (8) --- */
    { id: "e12-h1", grade: "11-12", ssDomain: "history", criticalThinking: true, fallacyTag: "Historiography", area: "History · Competing Schools",
      q: "How did W. E. B. Du Bois's *Black Reconstruction* (1935) challenge the then-dominant Dunning School of Reconstruction history?",
      choices: [
        "Du Bois centered Black agency, labor, and public-school building using primary evidence the Dunning School had ignored.",
        "Du Bois argued Reconstruction never occurred and relied solely on fictional novels for proof.",
        "The Dunning School already celebrated Black lawmakers' public-education achievements across the South.",
        "Both schools agreed completely on every cause and outcome of Reconstruction's end in 1877."
      ], answer: 0, explain: "Historiography shows how challenging racist source omissions reshaped American historical understanding." },
    { id: "e12-h2", grade: "11-12", ssDomain: "history", criticalThinking: true, fallacyTag: "Survivorship Bias", area: "History · Archival Silences",
      q: "Why does relying solely on elite presidential papers create 'survivorship bias' when writing Early U.S. History?",
      choices: [
        "Well-funded institutions preserved elite correspondence while poor, enslaved, and Indigenous voices require counter-archives to recover.",
        "Presidential papers were written in secret ciphers that modern historians cannot translate accurately.",
        "Ordinary citizens never participated in petitions, newspapers, court cases, or oral traditions.",
        "Elite archives always contain fabricated calendar dates that contradict newspapers."
      ], answer: 0, explain: "Power governs what gets archived; counter-researching court dockets, petitions, and oral histories rebalances the record." },
    { id: "e12-h3", grade: "11-12", ssDomain: "history", criticalThinking: false, area: "History · Chicago Format III",
      q: "After citing Jill Lepore's *These Truths* in full in Note 1, what is the exact Chicago shortened repeat note for page 214?",
      choices: [
        "Lepore, *These Truths*, 214. (Last, *Short Title*, page)",
        "Jill Lepore, *These Truths*, p. 214. (First Last + p.)",
        "Lepore (2018), page 214. (Author-Year + word page)",
        "Lepore, \"These Truths,\" 214. (Quotes around book title)"
      ], answer: 0, explain: "Shortened Chicago repeat notes use Last Name, *Short Title*, bare page number, and a closing period." },
    { id: "e12-h4", grade: "11-12", ssDomain: "history", criticalThinking: true, fallacyTag: "Annotated Bibliography", area: "History · Source Evaluation",
      q: "What makes an upper-school Chicago Annotated Bibliography entry stand out from a basic summary list?",
      choices: [
        "It combines brief summary with an honest method/limit audit and its exact role in your paper.",
        "It copies the book's back-cover publisher blurb verbatim directly underneath an alphabetized Chicago citation entry.",
        "It avoids noting any methodological limitations or perspective biases inside peer-reviewed university history books.",
        "It omits publication cities and years so readers focus strictly on your personal writing reactions."
      ], answer: 0, explain: "Summary + Credibility/Limits Audit + Research Role turns an annotated bibliography into active research planning." },
    { id: "e12-h5", grade: "11-12", ssDomain: "history", criticalThinking: true, fallacyTag: "Multi-Source Synthesis", area: "History · Synthesis Structure",
      q: "Which outline structure achieves genuine multi-source synthesis on 'Why U.S. Wars Outlast Official Timelines'?",
      choices: [
        "Thematic sections (Fiscal Debt, Veteran Health, Regional Blowback) putting 3+ sources in direct conversation inside each section.",
        "Three isolated sections titled 'Summary of Book A,' 'Summary of Article B,' and 'Summary of Speech C.'",
        "Relying on a single favorite documentary while adding four unused books to the final bibliography.",
        "Listing chronological battle dates from 1775 to 2020 without advancing a unifying thesis."
      ], answer: 0, explain: "Thematic grouping puts competing archives and scholars into dialogue to prove your original claim." },
    { id: "e12-h6", grade: "11-12", ssDomain: "history", criticalThinking: true, fallacyTag: "Reinforcing Loop", area: "History · Pre-1914 Escalation",
      q: "How did rigid mobilization timetables and alliance treaties act as a 'reinforcing feedback loop' during July 1914?",
      choices: [
        "Each nation's partial mobilization pressured rivals to mobilize faster, shrinking diplomatic space until war became self-fulfilling.",
        "Alliance treaties acted as balancing loops that automatically delayed military call-ups by six months.",
        "European capitals lacked telegraph lines in 1914, preventing diplomats from speaking before August.",
        "Every European leader eagerly desired a four-year global trench war from the very first day."
      ], answer: 0, explain: "Systems analysis reveals how tight coupling and mutual fear can trap states inside an accelerating spiral." },
    { id: "e12-h7", grade: "11-12", ssDomain: "history", criticalThinking: false, area: "History · Reverse Outlining",
      q: "When you reverse-outline a finished 6-page paper and notice Paragraphs 2 and 5 prove the exact same point, what should you do?",
      choices: [
        "Merge their strongest evidence into one tighter section and use the freed space to deepen analysis or counterclaims.",
        "Leave both paragraphs intact so the paper keeps a higher total page count before submission.",
        "Swap their order randomly so readers might not notice the repeated argument.",
        "Delete all Chicago footnotes from Paragraph 5 so it looks distinct from Paragraph 2."
      ], answer: 0, explain: "Reverse outlining surfaces structural repetition so every paragraph advances your thesis distinctly." },
    { id: "e12-h8", grade: "11-12", ssDomain: "history", criticalThinking: true, fallacyTag: "Psychological Lens", area: "History · Wartime Memory",
      q: "Why do historians compare soldiers' immediate frontline letters against public memoirs written 30 years later?",
      choices: [
        "Comparing raw contemporaneous shock with later retrospective framing reveals how memory and postwar politics reshape storytelling.",
        "Frontline letters are always completely objective while later memoirs are always deliberate lies.",
        "Postwar memoirs eliminate any need to read wartime letters, unit logs, or casualty rolls.",
        "Soldiers' perceptions never shift between active combat and peacetime decades later."
      ], answer: 0, explain: "Reading immediate accounts beside later memoirs unpacks both lived experience and how memory evolves over time." }
  ];

  return {
    questions: QUESTIONS
  };
})();
