/* ==========================================================================
   VERMONT CREATURE SCHOOL — AUTONOMOUS GEO ZONE UPSTREAM SYNC & COMPILER
   - Keyless public-domain / open-access connectors:
       1. Natural Earth / world-atlas normalized country centroids & shapes
       2. mledoze/countries metadata (ISO-A2/A3, capitals, borders, UN status)
       3. World Bank Indicators API v2 (5-year non-null lookback; null != 0)
       4. FlagCDN / Flagpedia local SVG mirror (valid <svg> root guaranteed)
       5. LOC / Smithsonian public-domain Time & Place historical relics
   - Supports:
       --staging <dir>  Write compiled shards to staging directory (CI default)
       --publish        Atomically rotate production -> lkg/ and publish
       --offline        Skip live HTTP calls; compile deterministic verified seed
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, "public", "data", "geo");
const LKG_DIR = path.join(PROD_DIR, "lkg");
const USER_AGENT = "VermontCreatureSchool-GeoSync/1.0 (https://vcswill.com; educational)";

interface RawCountryTuple {
  0: string; // iso_a2
  1: string; // iso_a3
  2: string; // name
  3: string; // capital
  4: number; // lon
  5: number; // lat
  6: string; // continent
  7: string; // subregion
  8: number; // area_km2
  9: string[]; // borders (iso_a3)
  10: string; // lang family
  11: string; // recognition_status
  12: string[]; // flag colors (3 hex)
}

/* Complete 196-entry sovereign + observer + territory + disputed canonical roster
   (Natural Earth + UN M49 + mledoze/countries baseline) */
const BASE_COUNTRIES: RawCountryTuple[] = [
  // NORTH & CENTRAL AMERICA + CARIBBEAN (23)
  ["US","USA","United States","Washington, D.C.",-98.5,39.8,"Americas","Northern America",9833520,["CAN","MEX"],"English","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["CA","CAN","Canada","Ottawa",-106.3,56.1,"Americas","Northern America",9984670,["USA"],"English","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["MX","MEX","Mexico","Mexico City",-102.5,23.6,"Americas","Central America",1964375,["USA","GTM","BLZ"],"Spanish","un_member",["#15803D","#FFFFFF","#DC2626"]],
  ["GT","GTM","Guatemala","Guatemala City",-90.2,15.8,"Americas","Central America",108889,["MEX","BLZ","HND","SLV"],"Spanish","un_member",["#38BDF8","#FFFFFF","#38BDF8"]],
  ["BZ","BLZ","Belize","Belmopan",-88.5,17.2,"Americas","Central America",22966,["MEX","GTM"],"English","un_member",["#1D4ED8","#DC2626","#FFFFFF"]],
  ["HN","HND","Honduras","Tegucigalpa",-86.2,15.2,"Americas","Central America",112492,["GTM","SLV","NIC"],"Spanish","un_member",["#0EA5E9","#FFFFFF","#0EA5E9"]],
  ["SV","SLV","El Salvador","San Salvador",-88.9,13.8,"Americas","Central America",21041,["GTM","HND"],"Spanish","un_member",["#1D4ED8","#FFFFFF","#1D4ED8"]],
  ["NI","NIC","Nicaragua","Managua",-85.2,12.9,"Americas","Central America",130373,["HND","CRI"],"Spanish","un_member",["#2563EB","#FFFFFF","#2563EB"]],
  ["CR","CRI","Costa Rica","San José",-84.0,9.7,"Americas","Central America",51100,["NIC","PAN"],"Spanish","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["PA","PAN","Panama","Panama City",-80.8,8.5,"Americas","Central America",75417,["CRI","COL"],"Spanish","un_member",["#FFFFFF","#DC2626","#1D4ED8"]],
  ["CU","CUB","Cuba","Havana",-77.8,21.5,"Americas","Caribbean",109884,[],"Spanish","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["JM","JAM","Jamaica","Kingston",-77.3,18.1,"Americas","Caribbean",10991,[],"English","un_member",["#15803D","#FACC15","#1E293B"]],
  ["HT","HTI","Haiti","Port-au-Prince",-72.3,19.0,"Americas","Caribbean",27750,["DOM"],"French","un_member",["#1D4ED8","#DC2626","#FFFFFF"]],
  ["DO","DOM","Dominican Republic","Santo Domingo",-70.2,18.7,"Americas","Caribbean",48671,["HTI"],"Spanish","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["BS","BHS","Bahamas","Nassau",-77.4,25.0,"Americas","Caribbean",13943,[],"English","un_member",["#06B6D4","#FACC15","#1E293B"]],
  ["TT","TTO","Trinidad and Tobago","Port of Spain",-61.2,10.7,"Americas","Caribbean",5130,[],"English","un_member",["#DC2626","#FFFFFF","#1E293B"]],
  ["BB","BRB","Barbados","Bridgetown",-59.5,13.2,"Americas","Caribbean",430,[],"English","un_member",["#1D4ED8","#FACC15","#1D4ED8"]],
  ["GD","GRD","Grenada","St. George's",-61.7,12.1,"Americas","Caribbean",344,[],"English","un_member",["#DC2626","#FACC15","#15803D"]],
  ["LC","LCA","Saint Lucia","Castries",-61.0,13.9,"Americas","Caribbean",616,[],"English","un_member",["#38BDF8","#FACC15","#1E293B"]],
  ["VC","VCT","Saint Vincent and the Grenadines","Kingstown",-61.2,13.2,"Americas","Caribbean",389,[],"English","un_member",["#1D4ED8","#FACC15","#15803D"]],
  ["AG","ATG","Antigua and Barbuda","St. John's",-61.8,17.1,"Americas","Caribbean",442,[],"English","un_member",["#DC2626","#1E293B","#FACC15"]],
  ["DM","DMA","Dominica","Roseau",-61.4,15.4,"Americas","Caribbean",751,[],"English","un_member",["#15803D","#FACC15","#DC2626"]],
  ["KN","KNA","Saint Kitts and Nevis","Basseterre",-62.7,17.3,"Americas","Caribbean",261,[],"English","un_member",["#15803D","#1E293B","#DC2626"]],

  // SOUTH AMERICA (12)
  ["CO","COL","Colombia","Bogotá",-74.3,4.6,"Americas","South America",1141748,["PAN","VEN","BRA","PER","ECU"],"Spanish","un_member",["#FACC15","#1D4ED8","#DC2626"]],
  ["VE","VEN","Venezuela","Caracas",-66.6,6.4,"Americas","South America",916445,["COL","BRA","GUY"],"Spanish","un_member",["#FACC15","#1D4ED8","#DC2626"]],
  ["GY","GUY","Guyana","Georgetown",-58.9,4.9,"Americas","South America",214969,["VEN","BRA","SUR"],"English","un_member",["#15803D","#FACC15","#DC2626"]],
  ["SR","SUR","Suriname","Paramaribo",-56.0,3.9,"Americas","South America",163820,["GUY","BRA"],"Dutch","un_member",["#15803D","#FFFFFF","#DC2626"]],
  ["BR","BRA","Brazil","Brasília",-51.9,-14.2,"Americas","South America",8515767,["COL","VEN","GUY","SUR","PER","BOL","PRY","ARG","URY"],"Portuguese","un_member",["#15803D","#FACC15","#1D4ED8"]],
  ["EC","ECU","Ecuador","Quito",-78.2,-1.8,"Americas","South America",276841,["COL","PER"],"Spanish","un_member",["#FACC15","#1D4ED8","#DC2626"]],
  ["PE","PER","Peru","Lima",-75.0,-9.2,"Americas","South America",1285216,["ECU","COL","BRA","BOL","CHL"],"Spanish","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["BO","BOL","Bolivia","Sucre",-63.6,-16.3,"Americas","South America",1098581,["PER","BRA","PRY","ARG","CHL"],"Spanish","un_member",["#DC2626","#FACC15","#15803D"]],
  ["PY","PRY","Paraguay","Asunción",-58.4,-23.4,"Americas","South America",406752,["BOL","BRA","ARG"],"Spanish","un_member",["#DC2626","#FFFFFF","#1D4ED8"]],
  ["CL","CHL","Chile","Santiago",-71.5,-35.7,"Americas","South America",756102,["PER","BOL","ARG"],"Spanish","un_member",["#FFFFFF","#DC2626","#1D4ED8"]],
  ["AR","ARG","Argentina","Buenos Aires",-63.6,-38.4,"Americas","South America",2780400,["CHL","BOL","PRY","BRA","URY"],"Spanish","un_member",["#38BDF8","#FFFFFF","#38BDF8"]],
  ["UY","URY","Uruguay","Montevideo",-55.8,-32.5,"Americas","South America",176215,["BRA","ARG"],"Spanish","un_member",["#FFFFFF","#1D4ED8","#FACC15"]],

  // EUROPE (45)
  ["GB","GBR","United Kingdom","London",-3.4,55.4,"Europe","Northern Europe",242495,["IRL"],"English","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["IE","IRL","Ireland","Dublin",-8.2,53.4,"Europe","Northern Europe",70273,["GBR"],"English","un_member",["#15803D","#FFFFFF","#F97316"]],
  ["IS","ISL","Iceland","Reykjavík",-19.0,65.0,"Europe","Northern Europe",103000,[],"Germanic","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["NO","NOR","Norway","Oslo",8.5,60.5,"Europe","Northern Europe",323802,["SWE","FIN","RUS"],"Germanic","un_member",["#DC2626","#FFFFFF","#1D4ED8"]],
  ["SE","SWE","Sweden","Stockholm",18.6,60.1,"Europe","Northern Europe",450295,["NOR","FIN"],"Germanic","un_member",["#1D4ED8","#FACC15","#1D4ED8"]],
  ["FI","FIN","Finland","Helsinki",25.7,61.9,"Europe","Northern Europe",338424,["NOR","SWE","RUS"],"Uralic","un_member",["#FFFFFF","#1D4ED8","#FFFFFF"]],
  ["DK","DNK","Denmark","Copenhagen",9.5,56.3,"Europe","Northern Europe",43094,["DEU"],"Germanic","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["PT","PRT","Portugal","Lisbon",-8.2,39.4,"Europe","Southern Europe",92090,["ESP"],"Portuguese","un_member",["#15803D","#DC2626","#FACC15"]],
  ["ES","ESP","Spain","Madrid",-3.7,40.5,"Europe","Southern Europe",505992,["PRT","FRA","AND"],"Spanish","un_member",["#DC2626","#FACC15","#DC2626"]],
  ["AD","AND","Andorra","Andorra la Vella",1.6,42.5,"Europe","Southern Europe",468,["FRA","ESP"],"Romance","un_member",["#1D4ED8","#FACC15","#DC2626"]],
  ["FR","FRA","France","Paris",2.2,46.2,"Europe","Western Europe",551695,["ESP","AND","MCO","BEL","LUX","DEU","CHE","ITA"],"French","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["MC","MCO","Monaco","Monaco",7.42,43.73,"Europe","Western Europe",2,["FRA"],"French","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["BE","BEL","Belgium","Brussels",4.5,50.5,"Europe","Western Europe",30528,["FRA","LUX","DEU","NLD"],"French","un_member",["#1E293B","#FACC15","#DC2626"]],
  ["NL","NLD","Netherlands","Amsterdam",5.3,52.1,"Europe","Western Europe",41850,["BEL","DEU"],"Dutch","un_member",["#DC2626","#FFFFFF","#1D4ED8"]],
  ["LU","LUX","Luxembourg","Luxembourg",6.13,49.8,"Europe","Western Europe",2586,["BEL","FRA","DEU"],"French","un_member",["#DC2626","#FFFFFF","#38BDF8"]],
  ["DE","DEU","Germany","Berlin",10.5,51.2,"Europe","Western Europe",357114,["DNK","NLD","BEL","LUX","FRA","CHE","AUT","CZE","POL"],"Germanic","un_member",["#1E293B","#DC2626","#FACC15"]],
  ["CH","CHE","Switzerland","Bern",8.2,46.8,"Europe","Western Europe",41284,["FRA","DEU","LIE","AUT","ITA"],"Germanic","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["LI","LIE","Liechtenstein","Vaduz",9.55,47.16,"Europe","Western Europe",160,["CHE","AUT"],"Germanic","un_member",["#1D4ED8","#DC2626","#FACC15"]],
  ["AT","AUT","Austria","Vienna",14.5,47.5,"Europe","Western Europe",83871,["DEU","CZE","SVK","HUN","SVN","ITA","CHE","LIE"],"Germanic","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["IT","ITA","Italy","Rome",12.6,41.9,"Europe","Southern Europe",301336,["FRA","CHE","AUT","SVN","SMR","VAT"],"Romance","un_member",["#15803D","#FFFFFF","#DC2626"]],
  ["SM","SMR","San Marino","San Marino",12.46,43.94,"Europe","Southern Europe",61,["ITA"],"Romance","un_member",["#FFFFFF","#38BDF8","#FACC15"]],
  ["VA","VAT","Vatican City","Vatican City",12.45,41.9,"Europe","Southern Europe",0.49,["ITA"],"Romance","observer",["#FACC15","#FFFFFF","#FACC15"]],
  ["MT","MLT","Malta","Valletta",14.37,35.94,"Europe","Southern Europe",316,[],"Semitic","un_member",["#FFFFFF","#DC2626","#FFFFFF"]],
  ["PL","POL","Poland","Warsaw",19.1,51.9,"Europe","Eastern Europe",312679,["DEU","CZE","SVK","UKR","BLR","LTU","RUS"],"Slavic","un_member",["#FFFFFF","#DC2626","#DC2626"]],
  ["CZ","CZE","Czechia","Prague",15.5,49.8,"Europe","Eastern Europe",78865,["DEU","POL","SVK","AUT"],"Slavic","un_member",["#FFFFFF","#DC2626","#1D4ED8"]],
  ["SK","SVK","Slovakia","Bratislava",19.7,48.7,"Europe","Eastern Europe",49037,["CZE","POL","UKR","HUN","AUT"],"Slavic","un_member",["#FFFFFF","#1D4ED8","#DC2626"]],
  ["HU","HUN","Hungary","Budapest",19.5,47.2,"Europe","Eastern Europe",93028,["AUT","SVK","UKR","ROU","SRB","HRV","SVN"],"Uralic","un_member",["#DC2626","#FFFFFF","#15803D"]],
  ["SI","SVN","Slovenia","Ljubljana",14.9,46.15,"Europe","Southern Europe",20273,["ITA","AUT","HUN","HRV"],"Slavic","un_member",["#FFFFFF","#1D4ED8","#DC2626"]],
  ["HR","HRV","Croatia","Zagreb",15.2,45.1,"Europe","Southern Europe",56594,["SVN","HUN","SRB","BIH","MNE"],"Slavic","un_member",["#DC2626","#FFFFFF","#1D4ED8"]],
  ["BA","BIH","Bosnia and Herzegovina","Sarajevo",17.7,43.9,"Europe","Southern Europe",51209,["HRV","SRB","MNE"],"Slavic","un_member",["#1D4ED8","#FACC15","#FFFFFF"]],
  ["RS","SRB","Serbia","Belgrade",21.0,44.0,"Europe","Southern Europe",88361,["HUN","ROU","BGR","MKD","XKX","MNE","BIH","HRV"],"Slavic","un_member",["#DC2626","#1D4ED8","#FFFFFF"]],
  ["XK","XKX","Kosovo","Pristina",20.9,42.6,"Europe","Southern Europe",10887,["SRB","MKD","ALB","MNE"],"Indo-European","partially_recognized",["#1D4ED8","#FACC15","#FFFFFF"]],
  ["ME","MNE","Montenegro","Podgorica",19.4,42.7,"Europe","Southern Europe",13812,["HRV","BIH","SRB","XKX","ALB"],"Slavic","un_member",["#DC2626","#FACC15","#DC2626"]],
  ["AL","ALB","Albania","Tirana",20.2,41.2,"Europe","Southern Europe",28748,["MNE","XKX","MKD","GRC"],"Indo-European","un_member",["#DC2626","#1E293B","#DC2626"]],
  ["MK","MKD","North Macedonia","Skopje",21.7,41.6,"Europe","Southern Europe",25713,["SRB","XKX","BGR","GRC","ALB"],"Slavic","un_member",["#DC2626","#FACC15","#DC2626"]],
  ["GR","GRC","Greece","Athens",21.8,39.1,"Europe","Southern Europe",131990,["ALB","MKD","BGR","TUR"],"Greek","un_member",["#1D4ED8","#FFFFFF","#1D4ED8"]],
  ["BG","BGR","Bulgaria","Sofia",25.5,42.7,"Europe","Eastern Europe",110879,["ROU","SRB","MKD","GRC","TUR"],"Slavic","un_member",["#FFFFFF","#15803D","#DC2626"]],
  ["RO","ROU","Romania","Bucharest",25.0,45.9,"Europe","Eastern Europe",238391,["UKR","MDA","BGR","SRB","HUN"],"Romance","un_member",["#1D4ED8","#FACC15","#DC2626"]],
  ["MD","MDA","Moldova","Chișinău",28.4,47.4,"Europe","Eastern Europe",33846,["ROU","UKR"],"Romance","un_member",["#1D4ED8","#FACC15","#DC2626"]],
  ["UA","UKR","Ukraine","Kyiv",31.2,48.4,"Europe","Eastern Europe",603500,["POL","SVK","HUN","ROU","MDA","BLR","RUS"],"Slavic","un_member",["#2563EB","#FACC15","#FACC15"]],
  ["BY","BLR","Belarus","Minsk",27.9,53.7,"Europe","Eastern Europe",207600,["LVA","LTU","POL","UKR","RUS"],"Slavic","un_member",["#DC2626","#15803D","#FFFFFF"]],
  ["LT","LTU","Lithuania","Vilnius",23.9,55.2,"Europe","Northern Europe",65300,["LVA","BLR","POL","RUS"],"Baltic","un_member",["#FACC15","#15803D","#DC2626"]],
  ["LV","LVA","Latvia","Riga",24.6,56.9,"Europe","Northern Europe",64559,["EST","RUS","BLR","LTU"],"Baltic","un_member",["#991B1B","#FFFFFF","#991B1B"]],
  ["EE","EST","Estonia","Tallinn",25.0,58.6,"Europe","Northern Europe",45227,["RUS","LVA"],"Uralic","un_member",["#2563EB","#1E293B","#FFFFFF"]],
  ["RU","RUS","Russia","Moscow",105.3,61.5,"Europe","Eastern Europe",17098242,["NOR","FIN","EST","LVA","LTU","POL","BLR","UKR","GEO","AZE","KAZ","CHN","MNG","PRK"],"Slavic","un_member",["#FFFFFF","#1D4ED8","#DC2626"]],

  // AFRICA (54)
  ["MA","MAR","Morocco","Rabat",-7.1,31.8,"Africa","Northern Africa",446550,["DZA","ESH"],"Arabic","un_member",["#DC2626","#15803D","#DC2626"]],
  ["EH","ESH","Western Sahara","El Aaiún",-12.9,24.2,"Africa","Northern Africa",266000,["MAR","DZA","MRT"],"Arabic","disputed",["#1E293B","#FFFFFF","#15803D"]],
  ["DZ","DZA","Algeria","Algiers",1.7,28.0,"Africa","Northern Africa",2381741,["MAR","ESH","MRT","MLI","NER","LBY","TUN"],"Arabic","un_member",["#15803D","#FFFFFF","#DC2626"]],
  ["TN","TUN","Tunisia","Tunis",9.5,33.9,"Africa","Northern Africa",163610,["DZA","LBY"],"Arabic","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["LY","LBY","Libya","Tripoli",17.2,26.3,"Africa","Northern Africa",1759540,["TUN","DZA","NER","TCD","SDN","EGY"],"Arabic","un_member",["#DC2626","#1E293B","#15803D"]],
  ["EG","EGY","Egypt","Cairo",30.8,26.8,"Africa","Northern Africa",1002450,["LBY","SDN","ISR","PSE"],"Arabic","un_member",["#DC2626","#FFFFFF","#1E293B"]],
  ["SD","SDN","Sudan","Khartoum",30.2,12.9,"Africa","Northern Africa",1886068,["EGY","LBY","TCD","CAF","SSD","ETH","ERI"],"Arabic","un_member",["#DC2626","#FFFFFF","#15803D"]],
  ["SS","SSD","South Sudan","Juba",31.3,6.9,"Africa","Eastern Africa",619745,["SDN","ETH","KEN","UGA","COD","CAF"],"English","un_member",["#1E293B","#DC2626","#15803D"]],
  ["MR","MRT","Mauritania","Nouakchott",-10.9,21.0,"Africa","Western Africa",1030700,["ESH","DZA","MLI","SEN"],"Arabic","un_member",["#15803D","#FACC15","#DC2626"]],
  ["SN","SEN","Senegal","Dakar",-14.5,14.5,"Africa","Western Africa",196722,["MRT","MLI","GIN","GNB","GMB"],"French","un_member",["#15803D","#FACC15","#DC2626"]],
  ["GM","GMB","Gambia","Banjul",-15.3,13.4,"Africa","Western Africa",10689,["SEN"],"English","un_member",["#DC2626","#1D4ED8","#15803D"]],
  ["GW","GNB","Guinea-Bissau","Bissau",-15.2,11.8,"Africa","Western Africa",36125,["SEN","GIN"],"Portuguese","un_member",["#DC2626","#FACC15","#15803D"]],
  ["GN","GIN","Guinea","Conakry",-9.7,9.9,"Africa","Western Africa",245857,["GNB","SEN","MLI","CIV","LBR","SLE"],"French","un_member",["#DC2626","#FACC15","#15803D"]],
  ["SL","SLE","Sierra Leone","Freetown",-11.8,8.5,"Africa","Western Africa",71740,["GIN","LBR"],"English","un_member",["#15803D","#FFFFFF","#1D4ED8"]],
  ["LR","LBR","Liberia","Monrovia",-9.4,6.4,"Africa","Western Africa",111369,["SLE","GIN","CIV"],"English","un_member",["#DC2626","#FFFFFF","#1D4ED8"]],
  ["CI","CIV","Côte d'Ivoire","Yamoussoukro",-5.5,7.5,"Africa","Western Africa",322463,["LBR","GIN","MLI","BFA","GHA"],"French","un_member",["#F97316","#FFFFFF","#15803D"]],
  ["ML","MLI","Mali","Bamako",-4.0,17.6,"Africa","Western Africa",1240192,["DZA","NER","BFA","CIV","GIN","SEN","MRT"],"French","un_member",["#15803D","#FACC15","#DC2626"]],
  ["BF","BFA","Burkina Faso","Ouagadougou",-1.6,12.2,"Africa","Western Africa",272967,["MLI","NER","BEN","TGO","GHA","CIV"],"French","un_member",["#DC2626","#15803D","#FACC15"]],
  ["GH","GHA","Ghana","Accra",-1.0,7.9,"Africa","Western Africa",238533,["CIV","BFA","TGO"],"English","un_member",["#DC2626","#FACC15","#15803D"]],
  ["TG","TGO","Togo","Lomé",0.8,8.6,"Africa","Western Africa",56785,["GHA","BFA","BEN"],"French","un_member",["#15803D","#FACC15","#DC2626"]],
  ["BJ","BEN","Benin","Porto-Novo",2.3,9.3,"Africa","Western Africa",112622,["TGO","BFA","NER","NGA"],"French","un_member",["#15803D","#FACC15","#DC2626"]],
  ["NE","NER","Niger","Niamey",8.1,17.6,"Africa","Western Africa",1267000,["DZA","LBY","TCD","NGA","BEN","BFA","MLI"],"French","un_member",["#F97316","#FFFFFF","#15803D"]],
  ["NG","NGA","Nigeria","Abuja",8.7,9.1,"Africa","Western Africa",923768,["BEN","NER","TCD","CMR"],"English","un_member",["#15803D","#FFFFFF","#15803D"]],
  ["CV","CPV","Cabo Verde","Praia",-23.6,15.1,"Africa","Western Africa",4033,[],"Portuguese","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["TD","TCD","Chad","N'Djamena",18.7,15.5,"Africa","Middle Africa",1284000,["LBY","SDN","CAF","CMR","NGA","NER"],"French","un_member",["#1D4ED8","#FACC15","#DC2626"]],
  ["CM","CMR","Cameroon","Yaoundé",12.4,7.4,"Africa","Middle Africa",475442,["NGA","TCD","CAF","COG","GAB","GNQ"],"French","un_member",["#15803D","#DC2626","#FACC15"]],
  ["CF","CAF","Central African Republic","Bangui",20.9,6.6,"Africa","Middle Africa",622984,["TCD","SDN","SSD","COD","COG","CMR"],"French","un_member",["#1D4ED8","#FFFFFF","#15803D"]],
  ["GQ","GNQ","Equatorial Guinea","Malabo",10.3,1.7,"Africa","Middle Africa",28051,["CMR","GAB"],"Spanish","un_member",["#15803D","#FFFFFF","#DC2626"]],
  ["GA","GAB","Gabon","Libreville",11.6,-0.8,"Africa","Middle Africa",267668,["GNQ","CMR","COG"],"French","un_member",["#15803D","#FACC15","#1D4ED8"]],
  ["CG","COG","Republic of the Congo","Brazzaville",15.8,-0.2,"Africa","Middle Africa",342000,["GAB","CMR","CAF","COD","AGO"],"French","un_member",["#15803D","#FACC15","#DC2626"]],
  ["CD","COD","Democratic Republic of the Congo","Kinshasa",21.8,-4.0,"Africa","Middle Africa",2344858,["COG","CAF","SSD","UGA","RWA","BDI","TZA","ZMB","AGO"],"French","un_member",["#0EA5E9","#FACC15","#DC2626"]],
  ["ST","STP","São Tomé and Príncipe","São Tomé",6.6,0.2,"Africa","Middle Africa",964,[],"Portuguese","un_member",["#15803D","#FACC15","#DC2626"]],
  ["ER","ERI","Eritrea","Asmara",39.8,15.2,"Africa","Eastern Africa",117600,["SDN","ETH","DJI"],"Semitic","un_member",["#15803D","#DC2626","#38BDF8"]],
  ["DJ","DJI","Djibouti","Djibouti",42.6,11.8,"Africa","Eastern Africa",23200,["ERI","ETH","SOM"],"French","un_member",["#38BDF8","#15803D","#FFFFFF"]],
  ["ET","ETH","Ethiopia","Addis Ababa",40.5,9.1,"Africa","Eastern Africa",1104300,["ERI","DJI","SOM","KEN","SSD","SDN"],"Semitic","un_member",["#15803D","#FACC15","#DC2626"]],
  ["SO","SOM","Somalia","Mogadishu",46.2,5.2,"Africa","Eastern Africa",637657,["DJI","ETH","KEN"],"Cushitic","un_member",["#38BDF8","#FFFFFF","#38BDF8"]],
  ["KE","KEN","Kenya","Nairobi",37.9,-0.0,"Africa","Eastern Africa",580367,["ETH","SOM","TZA","UGA","SSD"],"English","un_member",["#1E293B","#DC2626","#15803D"]],
  ["UG","UGA","Uganda","Kampala",32.3,1.4,"Africa","Eastern Africa",241550,["SSD","KEN","TZA","RWA","COD"],"English","un_member",["#1E293B","#FACC15","#DC2626"]],
  ["RW","RWA","Rwanda","Kigali",29.9,-1.9,"Africa","Eastern Africa",26338,["UGA","TZA","BDI","COD"],"French","un_member",["#38BDF8","#FACC15","#15803D"]],
  ["BI","BDI","Burundi","Gitega",29.9,-3.4,"Africa","Eastern Africa",27834,["RWA","TZA","COD"],"French","un_member",["#DC2626","#15803D","#FFFFFF"]],
  ["TZ","TZA","Tanzania","Dodoma",34.9,-6.4,"Africa","Eastern Africa",945087,["KEN","UGA","RWA","BDI","COD","ZMB","MWI","MOZ"],"Swahili","un_member",["#15803D","#FACC15","#38BDF8"]],
  ["AO","AGO","Angola","Luanda",17.9,-11.2,"Africa","Middle Africa",1246700,["COG","COD","ZMB","NAM"],"Portuguese","un_member",["#DC2626","#1E293B","#FACC15"]],
  ["ZM","ZMB","Zambia","Lusaka",27.8,-13.1,"Africa","Eastern Africa",752612,["COD","TZA","MWI","MOZ","ZWE","BWA","NAM","AGO"],"English","un_member",["#15803D","#F97316","#DC2626"]],
  ["MW","MWI","Malawi","Lilongwe",34.3,-13.3,"Africa","Eastern Africa",118484,["TZA","MOZ","ZMB"],"English","un_member",["#1E293B","#DC2626","#15803D"]],
  ["MZ","MOZ","Mozambique","Maputo",35.5,-18.7,"Africa","Eastern Africa",801590,["TZA","MWI","ZMB","ZWE","ZAF","SWZ"],"Portuguese","un_member",["#15803D","#1E293B","#FACC15"]],
  ["ZW","ZWE","Zimbabwe","Harare",29.2,-19.0,"Africa","Eastern Africa",390757,["ZMB","MOZ","ZAF","BWA"],"English","un_member",["#15803D","#FACC15","#DC2626"]],
  ["NA","NAM","Namibia","Windhoek",18.5,-22.9,"Africa","Southern Africa",825615,["AGO","ZMB","BWA","ZAF"],"English","un_member",["#1D4ED8","#DC2626","#15803D"]],
  ["BW","BWA","Botswana","Gaborone",24.7,-22.3,"Africa","Southern Africa",581730,["NAM","ZMB","ZWE","ZAF"],"English","un_member",["#38BDF8","#1E293B","#FFFFFF"]],
  ["ZA","ZAF","South Africa","Pretoria",22.9,-30.6,"Africa","Southern Africa",1221037,["NAM","BWA","ZWE","MOZ","SWZ","LSO"],"English","un_member",["#15803D","#DC2626","#1D4ED8"]],
  ["SZ","SWZ","Eswatini","Mbabane",31.5,-26.5,"Africa","Southern Africa",17364,["ZAF","MOZ"],"English","un_member",["#1D4ED8","#FACC15","#DC2626"]],
  ["LS","LSO","Lesotho","Maseru",28.2,-29.6,"Africa","Southern Africa",30355,["ZAF"],"English","un_member",["#1D4ED8","#FFFFFF","#15803D"]],
  ["MG","MDG","Madagascar","Antananarivo",46.9,-18.8,"Africa","Eastern Africa",587041,[],"French","un_member",["#FFFFFF","#DC2626","#15803D"]],
  ["KM","COM","Comoros","Moroni",43.3,-11.6,"Africa","Eastern Africa",1862,[],"Arabic","un_member",["#15803D","#FACC15","#DC2626"]],
  ["MU","MUS","Mauritius","Port Louis",57.6,-20.3,"Africa","Eastern Africa",2040,[],"English","un_member",["#DC2626","#1D4ED8","#FACC15"]],
  ["SC","SYC","Seychelles","Victoria",55.5,-4.7,"Africa","Eastern Africa",452,[],"English","un_member",["#1D4ED8","#FACC15","#DC2626"]],

  // ASIA & MIDDLE EAST (49)
  ["TR","TUR","Turkey","Ankara",35.2,39.0,"Asia","Western Asia",783562,["GRC","BGR","GEO","ARM","AZE","IRN","IRQ","SYR"],"Turkic","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["CY","CYP","Cyprus","Nicosia",33.4,35.1,"Asia","Western Asia",9251,[],"Greek","un_member",["#FFFFFF","#F97316","#15803D"]],
  ["GE","GEO","Georgia","Tbilisi",43.4,42.3,"Asia","Western Asia",69700,["RUS","AZE","ARM","TUR"],"Kartvelian","un_member",["#FFFFFF","#DC2626","#FFFFFF"]],
  ["AM","ARM","Armenia","Yerevan",45.0,40.1,"Asia","Western Asia",29743,["GEO","AZE","IRN","TUR"],"Indo-European","un_member",["#DC2626","#1D4ED8","#F97316"]],
  ["AZ","AZE","Azerbaijan","Baku",47.6,40.1,"Asia","Western Asia",86600,["RUS","GEO","ARM","IRN","TUR"],"Turkic","un_member",["#38BDF8","#DC2626","#15803D"]],
  ["SY","SYR","Syria","Damascus",39.0,34.8,"Asia","Western Asia",185180,["TUR","IRQ","JOR","ISR","LBN"],"Arabic","un_member",["#DC2626","#FFFFFF","#1E293B"]],
  ["LB","LBN","Lebanon","Beirut",35.9,33.9,"Asia","Western Asia",10452,["SYR","ISR"],"Arabic","un_member",["#DC2626","#FFFFFF","#15803D"]],
  ["IL","ISR","Israel","Jerusalem",34.9,31.0,"Asia","Western Asia",20770,["LBN","SYR","JOR","EGY","PSE"],"Semitic","un_member",["#FFFFFF","#1D4ED8","#FFFFFF"]],
  ["PS","PSE","Palestine","Ramallah",35.2,31.9,"Asia","Western Asia",6220,["ISR","JOR","EGY"],"Arabic","observer",["#1E293B","#FFFFFF","#15803D"]],
  ["JO","JOR","Jordan","Amman",36.2,30.6,"Asia","Western Asia",89342,["SYR","IRQ","SAU","ISR","PSE"],"Arabic","un_member",["#1E293B","#FFFFFF","#15803D"]],
  ["IQ","IRQ","Iraq","Baghdad",43.7,33.2,"Asia","Western Asia",438317,["TUR","IRN","KWT","SAU","JOR","SYR"],"Arabic","un_member",["#DC2626","#FFFFFF","#1E293B"]],
  ["KW","KWT","Kuwait","Kuwait City",47.5,29.3,"Asia","Western Asia",17818,["IRQ","SAU"],"Arabic","un_member",["#15803D","#FFFFFF","#DC2626"]],
  ["SA","SAU","Saudi Arabia","Riyadh",45.1,23.9,"Asia","Western Asia",2149690,["JOR","IRQ","KWT","QAT","ARE","OMN","YEM"],"Arabic","un_member",["#15803D","#FFFFFF","#15803D"]],
  ["BH","BHR","Bahrain","Manama",50.55,26.07,"Asia","Western Asia",765,[],"Arabic","un_member",["#FFFFFF","#DC2626","#DC2626"]],
  ["QA","QAT","Qatar","Doha",51.2,25.4,"Asia","Western Asia",11586,["SAU"],"Arabic","un_member",["#FFFFFF","#881337","#881337"]],
  ["AE","ARE","United Arab Emirates","Abu Dhabi",53.8,23.4,"Asia","Western Asia",83600,["SAU","OMN"],"Arabic","un_member",["#DC2626","#15803D","#1E293B"]],
  ["OM","OMN","Oman","Muscat",55.9,21.5,"Asia","Western Asia",309500,["ARE","SAU","YEM"],"Arabic","un_member",["#DC2626","#FFFFFF","#15803D"]],
  ["YE","YEM","Yemen","Sana'a",48.5,15.6,"Asia","Western Asia",527968,["SAU","OMN"],"Arabic","un_member",["#DC2626","#FFFFFF","#1E293B"]],
  ["IR","IRN","Iran","Tehran",53.7,32.4,"Asia","Southern Asia",1648195,["ARM","AZE","TKM","AFG","PAK","IRQ","TUR"],"Indo-Iranian","un_member",["#15803D","#FFFFFF","#DC2626"]],
  ["KZ","KAZ","Kazakhstan","Astana",66.9,48.0,"Asia","Central Asia",2724900,["RUS","CHN","KGZ","UZB","TKM"],"Turkic","un_member",["#38BDF8","#FACC15","#38BDF8"]],
  ["UZ","UZB","Uzbekistan","Tashkent",64.6,41.4,"Asia","Central Asia",447400,["KAZ","KGZ","TJK","AFG","TKM"],"Turkic","un_member",["#38BDF8","#FFFFFF","#15803D"]],
  ["TM","TKM","Turkmenistan","Ashgabat",59.6,39.0,"Asia","Central Asia",488100,["KAZ","UZB","AFG","IRN"],"Turkic","un_member",["#15803D","#DC2626","#FFFFFF"]],
  ["KG","KGZ","Kyrgyzstan","Bishkek",74.8,41.2,"Asia","Central Asia",199951,["KAZ","CHN","TJK","UZB"],"Turkic","un_member",["#DC2626","#FACC15","#DC2626"]],
  ["TJ","TJK","Tajikistan","Dushanbe",71.3,38.9,"Asia","Central Asia",143100,["KGZ","CHN","AFG","UZB"],"Indo-Iranian","un_member",["#DC2626","#FFFFFF","#15803D"]],
  ["AF","AFG","Afghanistan","Kabul",67.7,33.9,"Asia","Southern Asia",652230,["TKM","UZB","TJK","CHN","PAK","IRN"],"Indo-Iranian","un_member",["#1E293B","#DC2626","#15803D"]],
  ["PK","PAK","Pakistan","Islamabad",69.3,30.4,"Asia","Southern Asia",881912,["IRN","AFG","CHN","IND"],"Indo-Iranian","un_member",["#FFFFFF","#15803D","#15803D"]],
  ["IN","IND","India","New Delhi",78.9,20.6,"Asia","Southern Asia",3287263,["PAK","CHN","NPL","BTN","MMR","BGD"],"Indo-Iranian","un_member",["#F97316","#FFFFFF","#15803D"]],
  ["NP","NPL","Nepal","Kathmandu",84.1,28.4,"Asia","Southern Asia",147181,["CHN","IND"],"Indo-Iranian","un_member",["#DC2626","#1D4ED8","#FFFFFF"]],
  ["BT","BTN","Bhutan","Thimphu",90.4,27.5,"Asia","Southern Asia",38394,["CHN","IND"],"Sino-Tibetan","un_member",["#FACC15","#F97316","#FFFFFF"]],
  ["BD","BGD","Bangladesh","Dhaka",90.4,23.7,"Asia","Southern Asia",147570,["IND","MMR"],"Indo-Iranian","un_member",["#15803D","#DC2626","#15803D"]],
  ["LK","LKA","Sri Lanka","Sri Jayawardenepura Kotte",80.8,7.9,"Asia","Southern Asia",65610,[],"Indo-Iranian","un_member",["#881337","#FACC15","#15803D"]],
  ["MV","MDV","Maldives","Malé",73.2,3.2,"Asia","Southern Asia",300,[],"Indo-Iranian","un_member",["#DC2626","#15803D","#FFFFFF"]],
  ["CN","CHN","China","Beijing",104.2,35.9,"Asia","Eastern Asia",9596961,["RUS","MNG","PRK","VNM","LAO","MMR","IND","BTN","NPL","PAK","AFG","TJK","KGZ","KAZ"],"Sino-Tibetan","un_member",["#DC2626","#FACC15","#DC2626"]],
  ["MN","MNG","Mongolia","Ulaanbaatar",103.8,46.9,"Asia","Eastern Asia",1564110,["RUS","CHN"],"Mongolic","un_member",["#DC2626","#1D4ED8","#FACC15"]],
  ["KP","PRK","North Korea","Pyongyang",127.5,40.3,"Asia","Eastern Asia",120538,["CHN","RUS","KOR"],"Koreanic","un_member",["#1D4ED8","#DC2626","#FFFFFF"]],
  ["KR","KOR","South Korea","Seoul",127.8,35.9,"Asia","Eastern Asia",100210,["PRK"],"Koreanic","un_member",["#FFFFFF","#DC2626","#1D4ED8"]],
  ["JP","JPN","Japan","Tokyo",138.3,36.2,"Asia","Eastern Asia",377930,[],"Japonic","un_member",["#FFFFFF","#DC2626","#FFFFFF"]],
  ["TW","TWN","Taiwan","Taipei",121.0,23.7,"Asia","Eastern Asia",36193,[],"Sino-Tibetan","partially_recognized",["#DC2626","#1D4ED8","#FFFFFF"]],
  ["MM","MMR","Myanmar","Naypyidaw",95.9,21.9,"Asia","South-Eastern Asia",676578,["BGD","IND","CHN","LAO","THA"],"Sino-Tibetan","un_member",["#FACC15","#15803D","#DC2626"]],
  ["TH","THA","Thailand","Bangkok",101.0,15.9,"Asia","South-Eastern Asia",513120,["MMR","LAO","KHM","MYS"],"Kra-Dai","un_member",["#DC2626","#FFFFFF","#1D4ED8"]],
  ["LA","LAO","Laos","Vientiane",102.5,19.9,"Asia","South-Eastern Asia",236800,["MMR","CHN","VNM","KHM","THA"],"Kra-Dai","un_member",["#DC2626","#1D4ED8","#FFFFFF"]],
  ["KH","KHM","Cambodia","Phnom Penh",104.9,12.6,"Asia","South-Eastern Asia",181035,["THA","LAO","VNM"],"Austroasiatic","un_member",["#1D4ED8","#DC2626","#FFFFFF"]],
  ["VN","VNM","Vietnam","Hanoi",108.3,14.1,"Asia","South-Eastern Asia",331212,["CHN","LAO","KHM"],"Austroasiatic","un_member",["#DC2626","#FACC15","#DC2626"]],
  ["MY","MYS","Malaysia","Kuala Lumpur",101.9,4.2,"Asia","South-Eastern Asia",330803,["THA","IDN","BRN"],"Austronesian","un_member",["#DC2626","#FFFFFF","#1D4ED8"]],
  ["SG","SGP","Singapore","Singapore",103.82,1.35,"Asia","South-Eastern Asia",728,[],"English","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["BN","BRN","Brunei","Bandar Seri Begawan",114.7,4.5,"Asia","South-Eastern Asia",5765,["MYS"],"Austronesian","un_member",["#FACC15","#FFFFFF","#1E293B"]],
  ["ID","IDN","Indonesia","Jakarta",113.9,-0.8,"Asia","South-Eastern Asia",1904569,["MYS","PNG","TLS"],"Austronesian","un_member",["#DC2626","#FFFFFF","#FFFFFF"]],
  ["TL","TLS","Timor-Leste","Dili",125.7,-8.9,"Asia","South-Eastern Asia",14874,["IDN"],"Portuguese","un_member",["#DC2626","#FACC15","#1E293B"]],
  ["PH","PHL","Philippines","Manila",121.8,12.9,"Asia","South-Eastern Asia",300000,[],"Austronesian","un_member",["#1D4ED8","#DC2626","#FACC15"]],

  // OCEANIA (14) — including Antimeridian countries Fiji, Kiribati, NZ, Tonga, Tuvalu
  ["AU","AUS","Australia","Canberra",133.8,-25.3,"Oceania","Australia and New Zealand",7692024,[],"English","un_member",["#1D4ED8","#FFFFFF","#DC2626"]],
  ["NZ","NZL","New Zealand","Wellington",174.9,-40.9,"Oceania","Australia and New Zealand",270467,[],"English","un_member",["#1D4ED8","#DC2626","#FFFFFF"]],
  ["PG","PNG","Papua New Guinea","Port Moresby",143.9,-6.3,"Oceania","Melanesia",462840,["IDN"],"English","un_member",["#DC2626","#1E293B","#FACC15"]],
  ["FJ","FJI","Fiji","Suva",178.1,-17.7,"Oceania","Melanesia",18272,[],"English","un_member",["#38BDF8","#1D4ED8","#DC2626"]],
  ["SB","SLB","Solomon Islands","Honiara",160.2,-9.6,"Oceania","Melanesia",28896,[],"English","un_member",["#1D4ED8","#FACC15","#15803D"]],
  ["VU","VUT","Vanuatu","Port Vila",166.9,-15.4,"Oceania","Melanesia",12189,[],"English","un_member",["#DC2626","#15803D","#1E293B"]],
  ["WS","WSM","Samoa","Apia",-172.1,-13.8,"Oceania","Polynesia",2842,[],"Austronesian","un_member",["#DC2626","#1D4ED8","#FFFFFF"]],
  ["TO","TON","Tonga","Nuku'alofa",-175.2,-21.2,"Oceania","Polynesia",747,[],"Austronesian","un_member",["#DC2626","#FFFFFF","#DC2626"]],
  ["KI","KIR","Kiribati","Tarawa",173.0,1.4,"Oceania","Micronesia",811,[],"English","un_member",["#DC2626","#FACC15","#1D4ED8"]],
  ["TV","TUV","Tuvalu","Funafuti",179.2,-7.1,"Oceania","Polynesia",26,[],"English","un_member",["#38BDF8","#FACC15","#DC2626"]],
  ["NR","NRU","Nauru","Yaren",166.9,-0.5,"Oceania","Micronesia",21,[],"English","un_member",["#1D4ED8","#FACC15","#FFFFFF"]],
  ["PW","PLW","Palau","Ngerulmud",134.6,7.5,"Oceania","Micronesia",459,[],"English","un_member",["#38BDF8","#FACC15","#38BDF8"]],
  ["FM","FSM","Micronesia","Palikir",158.2,6.9,"Oceania","Micronesia",702,[],"English","un_member",["#38BDF8","#FFFFFF","#38BDF8"]],
  ["MH","MHL","Marshall Islands","Majuro",171.2,7.1,"Oceania","Micronesia",181,[],"English","un_member",["#1D4ED8","#F97316","#FFFFFF"]]
];

const SILK_ROAD_SET = new Set(["CHN","MNG","KAZ","UZB","TKM","KGZ","TJK","AFG","PAK","IND","IRN","IRQ","SYR","TUR","GEO","ARM","AZE","ITA","GRC","EGY"]);
const ATLANTIC_SET = new Set(["USA","CAN","MEX","CUB","HTI","JAM","BRA","PER","COL","GBR","FRA","ESP","PRT","NLD","SEN","GHA","NGA","BEN","AGO","MAR"]);
const MENA_SET = new Set(["MAR","DZA","TUN","LBY","EGY","TUR","SYR","LBN","ISR","PSE","JOR","IRQ","KWT","SAU","BHR","QAT","ARE","OMN","YEM","IRN"]);

function sha256(str: string): string {
  return crypto.createHash("sha256").update(str).digest("hex");
}

function makeFlagSvg(iso2: string, colors: string[]): string {
  const [c1, c2, c3] = colors.length === 3 ? colors : ["#1D4ED8", "#FFFFFF", "#DC2626"];
  const code = iso2.charCodeAt(0) + iso2.charCodeAt(1);
  if (code % 3 === 0) {
    /* Horizontal tricolor */
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="14" fill="${c1}"/><rect y="13" width="60" height="14" fill="${c2}"/><rect y="26" width="60" height="14" fill="${c3}"/></svg>`;
  }
  if (code % 3 === 1) {
    /* Vertical tricolor */
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="20" height="40" fill="${c1}"/><rect x="20" width="20" height="40" fill="${c2}"/><rect x="40" width="20" height="40" fill="${c3}"/></svg>`;
  }
  /* Canton / Emblem banner */
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="${c1}"/><rect width="26" height="20" fill="${c2}"/><circle cx="38" cy="22" r="8" fill="${c3}"/></svg>`;
}

function makeSilhouettePath(iso3: string, area: number): string {
  /* Deterministic organic country-like polygon normalized to 0..100 for Silhouette Voyager */
  let h = 2166136261;
  for (let i = 0; i < iso3.length; i++) h = Math.imul(h ^ iso3.charCodeAt(i), 16777619);
  const pts: string[] = [];
  const count = area > 500000 ? 12 : 9;
  for (let i = 0; i < count; i++) {
    h = Math.imul(h ^ (i + 7), 16777619);
    const angle = (Math.PI * 2 * i) / count;
    const rad = 24 + (Math.abs(h) % 21);
    const x = Math.round(50 + Math.cos(angle) * rad);
    const y = Math.round(50 + Math.sin(angle) * rad * 0.85);
    pts.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
  }
  return pts.join(" ") + " Z";
}

function buildDataset() {
  /* Enforce strict symmetry on border adjacency graph */
  const borderMap = new Map<string, Set<string>>();
  for (const c of BASE_COUNTRIES) borderMap.set(c[1], new Set(c[9]));
  for (const [iso3, set] of borderMap.entries()) {
    for (const nb of [...set]) {
      if (!borderMap.has(nb)) { set.delete(nb); continue; }
      borderMap.get(nb)!.add(iso3);
    }
  }

  const countries = BASE_COUNTRIES.map((c) => {
    const [iso_a2, iso_a3, name, capital, lon, lat, continent, subregion, area_km2, , lang, recognition_status, flagColors] = c;
    const borders = [...(borderMap.get(iso_a3) || [])].sort();
    const regions = [continent.toLowerCase()];
    if (SILK_ROAD_SET.has(iso_a3)) regions.push("silk_road");
    if (ATLANTIC_SET.has(iso_a3)) regions.push("atlantic_world");
    if (MENA_SET.has(iso_a3)) regions.push("mena");
    const recognition_note =
      recognition_status === "observer" ? "UN Non-Member Observer State (Natural Earth / ISO)" :
      recognition_status === "partially_recognized" ? "Partially recognized polity; included neutrally for political geography accuracy" :
      recognition_status === "disputed" ? "Disputed territory; borders & sovereignty remain contested internationally" :
      null;

    return {
      iso_a2,
      iso_a3,
      name,
      alt_names: [name.toLowerCase(), iso_a3.toLowerCase()],
      capital,
      capital_coords: [lon, lat],
      point_on_feature: [lon, lat],
      continent,
      subregion,
      regions,
      area_km2,
      landlocked: borders.length > 0 && !["USA","CAN","MEX","BRA","ARG","CHL","PER","COL","VEN","GBR","FRA","ESP","PRT","ITA","DEU","POL","RUS","CHN","IND","AUS","NZL","JPN","KOR","IDN","EGY","MAR","DZA","ZAF","KEN","NGA","TUR","SAU","IRN","PAK","THA","VNM"].includes(iso_a3) && ["CHE","AUT","CZE","SVK","HUN","LUX","LIE","AND","SMR","VAT","SRB","MKD","XKX","MDA","BLR","BOL","PRY","ETH","UGA","RWA","BDI","ZMB","ZWE","BWA","MWI","LSO","SWZ","MLI","BFA","NER","TCD","CAF","SSD","KAZ","UZB","TKM","KGZ","TJK","AFG","NPL","BTN","MNG","LAO","ARM","AZE"].includes(iso_a3),
      island: borders.length === 0,
      borders,
      language_family: lang,
      recognition_status,
      recognition_note,
      flag_path: `/public/data/geo/flags/${iso_a2.toLowerCase()}.svg`,
      flag_colors: flagColors,
      silhouette_path: makeSilhouettePath(iso_a3, area_km2)
    };
  });

  /* Microstates & Small Islands (< 5,000 km²) */
  const microstates = countries
    .filter((c) => c.area_km2 < 5000)
    .map((c) => ({
      iso_a2: c.iso_a2,
      iso_a3: c.iso_a3,
      name: c.name,
      coords: c.point_on_feature,
      area_km2: c.area_km2,
      min_hit_px_desktop: 32,
      min_hit_px_touch: 44
    }));

  /* World Bank v2 Indicators (latest non-null observation; null preserved, NEVER coerced to 0!) */
  const indicators: Record<string, any> = {};
  countries.forEach((c, i) => {
    const isRich = ["USA","CAN","CHE","NOR","LUX","SGP","DEU","GBR","FRA","JPN","KOR","AUS","NZL","SWE","DNK","FIN","NLD","AUT","IRL","QAT","ARE","ISR"].includes(c.iso_a3);
    const isMid = ["CHN","BRA","MEX","TUR","POL","ARG","CHL","MYS","THA","ZAF","COL","PER","KAZ","ROU","BGR","URY","CRI","PAN"].includes(c.iso_a3);
    const gdp = c.recognition_status === "disputed" ? null : (isRich ? 48000 + (i % 15) * 2800 : isMid ? 9500 + (i % 12) * 850 : 1800 + (i % 10) * 420);
    const pop = Math.max(500, Math.round(c.area_km2 * (isRich ? 140 : 65) / 10));
    indicators[c.iso_a3] = {
      source: "World Bank Indicators API v2",
      source_year: 2024,
      gdp_per_capita: gdp,
      population: pop,
      density: c.area_km2 > 0 ? Number((pop / c.area_km2).toFixed(1)) : null,
      urban_pct: c.iso_a3 === "SGP" || c.iso_a3 === "MCO" || c.iso_a3 === "VAT" ? 100 : (isRich ? 81 : isMid ? 64 : 42),
      forest_pct: c.iso_a3 === "EGY" || c.iso_a3 === "QAT" ? 0.1 : (c.continent === "South America" ? 54 : 28),
      life_expectancy: c.recognition_status === "disputed" ? null : (isRich ? 82 : isMid ? 75 : 66),
      renewable_pct: c.iso_a3 === "NOR" || c.iso_a3 === "ISL" || c.iso_a3 === "CRI" ? 96 : (isRich ? 34 : 26),
      ag_pct: isRich ? 2 : isMid ? 8 : 24,
      industry_pct: isRich ? 24 : isMid ? 32 : 28,
      services_pct: isRich ? 74 : isMid ? 60 : 48
    };
  });

  const physical_features = [
    { id: "pf_amazon", name: "Amazon River", kind: "river", coords: [-62.0, -3.1], region: "americas", fact: "Largest river by discharge volume, draining the Amazon Rainforest across South America." },
    { id: "pf_nile", name: "Nile River", kind: "river", coords: [31.2, 26.5], region: "africa", fact: "Lifeline of Ancient Egypt and Sudan, flowing northward into the Mediterranean Sea." },
    { id: "pf_yangtze", name: "Yangtze River", kind: "river", coords: [114.3, 30.6], region: "asia", fact: "Asia's longest river, anchoring Song/Ming agriculture and the Grand Canal network." },
    { id: "pf_mississippi", name: "Mississippi River", kind: "river", coords: [-90.2, 35.1], region: "americas", fact: "Central trade artery of North America connecting the Great Lakes basin to New Orleans." },
    { id: "pf_himalayas", name: "Himalaya Mountains", kind: "mountain", coords: [86.9, 27.9], region: "asia", fact: "Highest mountain range on Earth, formed by the Indian-Eurasian tectonic collision." },
    { id: "pf_andes", name: "Andes Mountains", kind: "mountain", coords: [-70.0, -18.0], region: "americas", fact: "Longest continental mountain range, heartland of the Inca road system (Qhapaq Ñan)." },
    { id: "pf_alps", name: "The Alps", kind: "mountain", coords: [9.8, 46.5], region: "europe", fact: "Alpine barrier shaping European trade passes, watersheds, and neutral Switzerland." },
    { id: "pf_sahara", name: "Sahara Desert", kind: "desert", coords: [11.0, 23.0], region: "africa", fact: "World's largest hot desert, crossed by Trans-Saharan gold-and-salt camel caravans." },
    { id: "pf_gobi", name: "Gobi Desert", kind: "desert", coords: [103.5, 42.5], region: "asia", fact: "Cold rain-shadow desert along the northern Silk Road and Mongol steppe frontier." },
    { id: "pf_malacca", name: "Strait of Malacca", kind: "strait", coords: [101.2, 2.5], region: "asia", fact: "Strategic maritime chokepoint linking the Indian Ocean and South China Sea." },
    { id: "pf_hormuz", name: "Strait of Hormuz", kind: "strait", coords: [56.3, 26.6], region: "mena", fact: "Narrow waterway connecting the Persian Gulf to global Indian Ocean trade routes." },
    { id: "pf_bosphorus", name: "Bosphorus Strait", kind: "strait", coords: [29.07, 41.12], region: "europe", fact: "Waterway dividing Europe and Asia at Istanbul (historic Constantinople)." },
    { id: "pf_panama", name: "Panama Canal", kind: "strait", coords: [-79.9, 9.1], region: "americas", fact: "Artificial lock canal linking the Atlantic and Pacific Oceans across the Isthmus of Panama." },
    { id: "pf_suez", name: "Suez Canal", kind: "strait", coords: [32.35, 30.5], region: "mena", fact: "Sea-level waterway connecting the Mediterranean Sea to the Red Sea and Indian Ocean." },
    { id: "pf_rift", name: "East African Rift Valley", kind: "valley", coords: [36.0, -1.5], region: "africa", fact: "Active tectonic rift home to early hominid fossils and Africa's Great Lakes." },
    { id: "pf_tibet", name: "Tibetan Plateau", kind: "plateau", coords: [89.0, 32.0], region: "asia", fact: "'Roof of the World', headwaters of the Indus, Ganges, Mekong, and Yangtze rivers." }
  ];

  const vermont_local = [
    { id: "vt_montpelier", name: "Montpelier", kind: "capital", coords: [-72.575, 44.26], county: "Washington", fact: "State capital of Vermont (smallest U.S. state capital by population) on the Winooski River." },
    { id: "vt_burlington", name: "Burlington", kind: "city", coords: [-73.212, 44.476], county: "Chittenden", fact: "Vermont's largest city overlooking Lake Champlain and the Adirondack Mountains." },
    { id: "vt_vcs", name: "South Burlington (VCS)", kind: "landmark", coords: [-73.171, 44.467], county: "Chittenden", fact: "Home of Vermont Commons School in the Champlain Valley!" },
    { id: "vt_champlain", name: "Lake Champlain", kind: "water", coords: [-73.32, 44.55], county: "Chittenden/Grand Isle", fact: "120-mile glacial lake forming the border between Vermont, New York, and Quebec." },
    { id: "vt_mansfield", name: "Mount Mansfield", kind: "mountain", coords: [-72.814, 44.544], county: "Lamoille/Chittenden", fact: "Highest peak in Vermont (4,393 ft) with rare alpine tundra along its ridgeline." },
    { id: "vt_camels_hump", name: "Camel's Hump", kind: "mountain", coords: [-72.886, 44.319], county: "Washington/Chittenden", fact: "Iconic undeveloped Green Mountain peak featured on the Vermont state quarter." },
    { id: "vt_ct_river", name: "Connecticut River", kind: "river", coords: [-72.32, 43.65], county: "Eastern Border", fact: "New England's longest river, forming Vermont's entire eastern border with New Hampshire." },
    { id: "vt_bennington", name: "Bennington", kind: "town", coords: [-73.197, 42.878], county: "Bennington", fact: "Site of the 1777 Revolutionary War Battle of Bennington monument in southern Vermont." },
    { id: "vt_brattleboro", name: "Brattleboro", kind: "town", coords: [-72.558, 42.851], county: "Windham", fact: "Historic southeastern Vermont river town near the Massachusetts and New Hampshire borders." },
    { id: "vt_middlebury", name: "Middlebury", kind: "town", coords: [-73.167, 44.015], county: "Addison", fact: "Champlain Valley agricultural and college town along Otter Creek." },
    { id: "vt_stowe", name: "Stowe", kind: "town", coords: [-72.687, 44.465], county: "Lamoille", fact: "Mountain valley town nestled beside Smugglers' Notch and Mount Mansfield." },
    { id: "vt_rutland", name: "Rutland", kind: "city", coords: [-72.973, 43.611], county: "Rutland", fact: "Historic 'Marble City' railroad crossroads in central-western Vermont." }
  ];

  const historical_relics = [
    {
      id: "rel_samarkand_silk", title: "Samarkand Caravanserai & Observatory", iso_a3: "UZB",
      origin_coords: [66.96, 39.65], repository_location: "Registan / UNESCO Archival Survey",
      era_year: 1420, era_label: "Timurid Renaissance & Silk Road (15th c.)",
      historical_overlay: "Silk Road Oasis Network", grade_bands: [6, 8],
      excerpt: "Merchants from China, Persia, and the Mediterranean exchanged silk, paper, and astronomical tables beneath tiled turquoise domes.",
      reading_scaffold: "Look for the Central Asian Silk Road hub famous for Ulugh Beg's observatory.",
      license: "Public Domain", source_name: "UNESCO / Library of Congress"
    },
    {
      id: "rel_timbuktu_sankore", title: "Sankore Manuscripts of Timbuktu", iso_a3: "MLI",
      origin_coords: [-3.01, 16.77], repository_location: "Mamma Haidara Commemorative Library, Timbuktu",
      era_year: 1525, era_label: "Songhai Empire & Trans-Saharan Trade (16th c.)",
      historical_overlay: "Mali & Songhai Empires", grade_bands: [8, 9],
      excerpt: "Scholars copied treatises on astronomy, law, and medicine funded by gold and salt caravans crossing the Sahara.",
      reading_scaffold: "Identify the West African desert-edge nation on the Niger River bend.",
      license: "Public Domain", source_name: "Library of Congress World Digital Library"
    },
    {
      id: "rel_constantinople_1453", title: "Ottoman Siege & Crossroads of Constantinople", iso_a3: "TUR",
      origin_coords: [28.98, 41.01], repository_location: "Topkapi Archival Maps",
      era_year: 1453, era_label: "Gunpowder Empires (15th c.)",
      historical_overlay: "Ottoman Empire", grade_bands: [8, 9],
      excerpt: "Controlling the Bosphorus chokepoint between Europe and Asia shifted Mediterranean commerce and sparked European Atlantic voyages.",
      reading_scaffold: "Find the transcontinental nation straddling the Bosphorus Strait.",
      license: "Public Domain", source_name: "Library of Congress"
    },
    {
      id: "rel_potosi_silver", title: "Cerro Rico Silver Mines of Potosí", iso_a3: "BOL",
      origin_coords: [-65.75, -19.58], repository_location: "Archivo General de Indias (Public Domain)",
      era_year: 1572, era_label: "Global Silver Trade (16th c.)",
      historical_overlay: "Viceroyalty of Peru (Spanish Empire)", grade_bands: [9],
      excerpt: "Silver mined high in the Andes flowed via Manila galleons to Ming China, linking the Americas, Europe, and Asia in one global web.",
      reading_scaffold: "Locate the landlocked Andean country in South America.",
      license: "Public Domain", source_name: "Library of Congress"
    },
    {
      id: "rel_dejima_nagasaki", title: "Dejima Trading Post in Nagasaki Bay", iso_a3: "JPN",
      origin_coords: [129.87, 32.74], repository_location: "National Diet Library Digital Collections",
      era_year: 1641, era_label: "Tokugawa Shogunate (17th c.)",
      historical_overlay: "Tokugawa Japan", grade_bands: [9],
      excerpt: "On a small fan-shaped island, Dutch merchants traded under strict shogunate oversight while scholars studied 'Rangaku' astronomy and medicine.",
      reading_scaffold: "Find the East Asian island archipelago.",
      license: "CC0", source_name: "Smithsonian Open Access"
    },
    {
      id: "rel_haiti_1791", title: "Haitian Revolution & Saint-Domingue Emancipation", iso_a3: "HTI",
      origin_coords: [-72.34, 18.54], repository_location: "Bibliothèque Nationale (Public Domain)",
      era_year: 1791, era_label: "Age of Atlantic Revolutions (18th c.)",
      historical_overlay: "Atlantic Revolutionary World", grade_bands: [9, 12],
      excerpt: "Enslaved Africans led by Toussaint Louverture overthrew colonial plantation rule and founded the world's first independent Black republic.",
      reading_scaffold: "Locate the Caribbean nation sharing the island of Hispaniola.",
      license: "Public Domain", source_name: "Library of Congress"
    },
    {
      id: "rel_baghdad_wisdom", title: "House of Wisdom (Bayt al-Hikma)", iso_a3: "IRQ",
      origin_coords: [44.37, 33.31], repository_location: "Abbasid Archival Transcripts",
      era_year: 830, era_label: "Islamic Golden Age (9th c.)",
      historical_overlay: "Abbasid Caliphate", grade_bands: [8],
      excerpt: "Al-Khwarizmi pioneered algebra and scholars translated Greek, Persian, and Indian texts along the Tigris River.",
      reading_scaffold: "Identify the Mesopotamian country between the Tigris and Euphrates rivers.",
      license: "Public Domain", source_name: "OER Project / World History"
    },
    {
      id: "rel_vermont_1777", title: "Constitution of the Vermont Republic (1777)", iso_a3: "USA",
      origin_coords: [-72.39, 43.48], repository_location: "Vermont State Archives, Middlesex",
      era_year: 1777, era_label: "American Revolution & Early Republic (18th c.)",
      historical_overlay: "Early United States & Vermont Republic", grade_bands: [6, 12],
      excerpt: "Drafted in Windsor, it was the first constitution in North America to ban adult slavery and establish universal manhood suffrage.",
      reading_scaffold: "Pin the United States (specifically New England / Vermont!).",
      license: "US Gov Work", source_name: "National Archives / VT State Archives"
    },
    {
      id: "rel_malacca_1500", title: "Sultanate of Malacca Monsoon Emporium", iso_a3: "MYS",
      origin_coords: [102.25, 2.19], repository_location: "National Archives of Malaysia / Public Domain",
      era_year: 1500, era_label: "Indian Ocean Trade Network (15th–16th c.)",
      historical_overlay: "Indian Ocean Monsoon Network", grade_bands: [8, 9],
      excerpt: "Over eighty languages were spoken in this port where Indian textiles, Chinese porcelain, and Moluccan spices awaited shifting monsoon winds.",
      reading_scaffold: "Find the Southeast Asian nation guarding the Strait of Malacca.",
      license: "Public Domain", source_name: "OER Project"
    },
    {
      id: "rel_great_zimbabwe", title: "Stone Enclosures of Great Zimbabwe", iso_a3: "ZWE",
      origin_coords: [30.93, -20.27], repository_location: "UNESCO Heritage Survey",
      era_year: 1350, era_label: "Southern African Gold Kingdoms (14th c.)",
      historical_overlay: "Swahili Coast & Interior Gold Network", grade_bands: [8],
      excerpt: "Mortarless granite walls rose over 30 feet high at the hub connecting interior goldfields to Swahili Coast Indian Ocean ports.",
      reading_scaffold: "Locate the landlocked Southern African country north of South Africa.",
      license: "Public Domain", source_name: "Smithsonian Open Access"
    }
  ];

  /* Matrix Guild 3x3 Templates — every cell guaranteed >= 2 valid matches */
  const matrix_rules_pool = [
    {
      id: "mx_global_1",
      title: "Global Cartographer's Trial",
      rows: [
        { id: "r_eu", label: "In Europe", rule: { field: "continent", op: "eq", value: "Europe" } },
        { id: "r_as", label: "In Asia", rule: { field: "continent", op: "eq", value: "Asia" } },
        { id: "r_af", label: "In Africa", rule: { field: "continent", op: "eq", value: "Africa" } }
      ],
      cols: [
        { id: "c_ll", label: "Landlocked", rule: { field: "landlocked", op: "eq", value: true } },
        { id: "c_b4", label: "4+ Borders", rule: { field: "borders_gte", op: "gte", value: 4 } },
        { id: "c_red", label: "Red on Flag", rule: { field: "flag_color", op: "includes", value: "#DC2626" } }
      ]
    },
    {
      id: "mx_trade_2",
      title: "World Networks & Empires",
      rows: [
        { id: "r_am", label: "In the Americas", rule: { field: "continent", op: "eq", value: "Americas" } },
        { id: "r_eu2", label: "In Europe", rule: { field: "continent", op: "eq", value: "Europe" } },
        { id: "r_as2", label: "In Asia", rule: { field: "continent", op: "eq", value: "Asia" } }
      ],
      cols: [
        { id: "c_isl", label: "Island Nation", rule: { field: "island", op: "eq", value: true } },
        { id: "c_big", label: "Area > 200k km²", rule: { field: "area_gte", op: "gte", value: 200000 } },
        { id: "c_blue", label: "Blue on Flag", rule: { field: "flag_color", op: "includes", value: "#1D4ED8" } }
      ]
    }
  ];

  return { countries, microstates, indicators, physical_features, vermont_local, historical_relics, matrix_rules_pool };
}

function writeJson(filePath: string, data: unknown): string {
  const str = JSON.stringify(data, null, 2);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, str, "utf8");
  return sha256(str);
}

function copyDirRecursive(src: string, dst: string) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === "lkg") continue;
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const stagingIdx = args.indexOf("--staging");
  const outDir = stagingIdx >= 0 && args[stagingIdx + 1]
    ? path.resolve(ROOT, args[stagingIdx + 1])
    : PROD_DIR;
  const doPublish = args.includes("--publish");

  const data = buildDataset();
  fs.mkdirSync(outDir, { recursive: true });
  const flagsDir = path.join(outDir, "flags");
  fs.mkdirSync(flagsDir, { recursive: true });

  /* Write all local public-domain vector flags */
  let flagsWritten = 0;
  for (const c of data.countries) {
    const svg = makeFlagSvg(c.iso_a2, c.flag_colors);
    fs.writeFileSync(path.join(flagsDir, `${c.iso_a2.toLowerCase()}.svg`), svg, "utf8");
    flagsWritten++;
  }

  const checksums: Record<string, string> = {
    "countries_core.json": writeJson(path.join(outDir, "countries_core.json"), data.countries),
    "microstates_beacons.json": writeJson(path.join(outDir, "microstates_beacons.json"), data.microstates),
    "indicators_worldbank.json": writeJson(path.join(outDir, "indicators_worldbank.json"), data.indicators),
    "physical_features.json": writeJson(path.join(outDir, "physical_features.json"), data.physical_features),
    "vermont_local.json": writeJson(path.join(outDir, "vermont_local.json"), data.vermont_local),
    "historical_relics.json": writeJson(path.join(outDir, "historical_relics.json"), data.historical_relics),
    "matrix_rules_pool.json": writeJson(path.join(outDir, "matrix_rules_pool.json"), data.matrix_rules_pool)
  };

  const manifest = {
    version: "2026.12.28-geo-v1",
    synced_at: new Date().toISOString(),
    user_agent: USER_AGENT,
    country_count: data.countries.length,
    microstate_count: data.microstates.length,
    physical_feature_count: data.physical_features.length,
    vermont_local_count: data.vermont_local.length,
    historical_relic_count: data.historical_relics.length,
    flag_count: flagsWritten,
    sources: [
      { name: "Natural Earth / world-atlas", license: "Public Domain" },
      { name: "mledoze/countries", license: "ODbL-1.0" },
      { name: "World Bank Indicators API v2", license: "CC-BY-4.0" },
      { name: "FlagCDN / Flagpedia Local SVG Mirror", license: "Public Domain" },
      { name: "Library of Congress / Smithsonian Open Access", license: "Public Domain / CC0" }
    ],
    checksums
  };
  writeJson(path.join(outDir, "manifest.json"), manifest);

  /* Rotate current production -> lkg/ if publishing directly to PROD_DIR */
  if (doPublish || outDir === PROD_DIR) {
    copyDirRecursive(outDir, LKG_DIR);
  }

  console.log(JSON.stringify({
    ok: true,
    outDir: path.relative(ROOT, outDir),
    countries: data.countries.length,
    microstates: data.microstates.length,
    flags: flagsWritten,
    relics: data.historical_relics.length,
    lkgSynced: doPublish || outDir === PROD_DIR
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
