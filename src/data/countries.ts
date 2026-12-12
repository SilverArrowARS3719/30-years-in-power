import { parseFlag, type FlagSpec } from './flagCatalog.ts';

export const CONTINENTS = ['Aurelia', 'Kharadesh', 'Solenne', 'Nordvael', 'Meridia', 'Coralline', 'Austrine'] as const;
/** last nation id on each continent */
const BOUNDS = [25, 50, 75, 99, 124, 149, 174];

export interface Country {
  id: number;
  name: string;
  continent: number; // 0..6
  area: number; // km²
  leader: { title: string; name: string; gender: 'M' | 'F'; age: number; look: string };
  flag: FlagSpec;
}

// name|area|title|leader|gender|age|look|flag
const ROWS = `
Valdoria|9800000|President|Halvard Osterlin|M|62|pale, silver swept-back hair, square jaw, navy suit, vest|border:navy,ivory|griffin:gold*1.2
Castellane|640000|President|Ysolde Marrevic|F|51|olive, dark wavy bob, crimson blazer|chevron:ochre,crimson|tower:white@fly
Brennvar|357000|Chancellor|Ottilie Graumark|F|58|fair, short ash-blonde, rimless glasses, grey suit|h2:slate,amber|hammer:white
Ostrevan|312000|President|Teodor Wrakesh|M|49|fair, brown buzzcut, thick moustache, black suit|diagonal:plum,white|bell:gold@canton*0.8x3
Lumarre|551000|President|Sabine Corvalle|F|45|fair, auburn updo, pearl earrings, cream suit|disc:lavender,white|candle:gold
Halvbridge|243000|Prime Minister|Ambrose Fenwhistle|M|67|ruddy pale, bald, bushy white brows, brown tweed coat|waves:forest,ivory|bridge:gold@top*1.1
Tevernessa|301000|President|Loretta Vindaro|F|55|tan, black curly hair, gold hoop earrings, green suit|solid:terracotta|sun:ivory@hoist*1.3
Ardelmoor|30500|President|Pell Vandersloot|M|53|fair, ginger beard, round glasses, grey suit|border:mustard,teal|stag:black
Kestrine|83900|President|Solvi Lindmarre|F|47|fair, platinum pixie, teal scarf, black suit|h2:teal,ivory|falcon:navy*1.1
Morvaine|131000|President|Corin Halvaris|M|59|olive, salt pepper curly hair, cream shirt|chevron:coral,white|shell:blue@hoist*0.9
Glenhollow|70000|Prime Minister|Briony Quillane|F|61|pale, freckles, red bob, green scarf, brown coat|border:moss,copper|harp:ivory
Duravel|238000|President|Mircan Volescu|M|56|fair, slick black hair, hooked nose, black suit|base:indigo,gold|wolf:silver
Selvaria|20300|President|Anka Velisz|F|42|fair, long brown braid, black suit|solid:mint|mountain:magenta*1.3
Rhodenvale|41300|Chancellor|Lorenz Braxholm|M|64|fair, white beard, charcoal coat|quartered:burgundy,sand|key:gold*0.9
Vellmoor|93000|President|Reka Szollany|F|50|fair, dark updo, emerald dress|canton:emerald,ivory|tree:gold@fly*1.1
Corvallis|78900|President|Jarek Novindar|M|46|fair, curly blond hair, stubble, navy suit|border:black,grey|feather:gold
Esterlune|449000|Prime Minister|Inga Holvandrin|F|57|fair, silver bob, grey turtleneck|solid:navy|moon:silver@hoist*1.2
Marenhaven|41500|Prime Minister|Willem Draakhof|M|52|fair, side-parted blond hair, orange tie, navy suit|base:tangerine,navy|lighthouse:navy
Pallastre|92200|President|Ines Carvelho|F|48|olive, long black hair, gold brooch, rose suit|solid:rose|compass:gold*1.2
Gravenholt|43000|Prime Minister|Eskil Sornavik|M|60|fair, grey crewcut, round face, blue coat|base:cobalt,white|mountain:grey@c*1.3
Thornwick|2500|President|Hugo Belcastre|M|38|light brown, man-bun, slim charcoal suit|solid:purple|rose:white*1.2
Lirovanne|65300|President|Dalia Varkenyte|F|54|fair, honey blonde wavy hair, amber necklace|base:amber,green|crane:white
Braskholm|64600|President|Marten Ozvaldis|M|44|fair, shaved head, black turtleneck|hstripes:maroon,gold,maroon,gold,maroon|oak:ivory*1.1
Quellaire|45200|President|Kaddi Tammerlin|F|40|fair, black bangs, grey hoodie, blazer|solid:periwinkle|gear:black
Ivoryport|1600|President|Matteo Rinvallo|M|71|olive, white combover hair, cream suit|border:ivory,gold|anchor:crimson
Kharadesh Union|17000000|President|Vitaly Draskhenov|M|68|pale, receding grey hair, blue eyes, black suit|solid:charcoal|eagle:crimson*1.3
Zahrvane|2150000|President|Farid Ashkaroun|M|58|brown, trimmed black beard, white robe|base:sand,red|palm:teal
Qasimara|1650000|President|Leilan Faravesh|F|52|light brown, dark hair, headscarf, teal dress|hoist:saffron,indigo|star:saffron@hoist*0.6x4
Tovrasse|783000|President|Emrit Kavlan|M|61|light brown, grey slick hair, moustache, navy suit|solid:rust|horse:cream*1.2
Ostemyr|2720000|President|Aigul Nurvanova|F|49|light, straight black hair, high cheekbones, sky jacket|waves:turquoise,gold|eagle:gold*0.9
Samarvand|448000|President|Bakhtor Yusvanov|M|57|light brown, round face, skullcap, blue suit|quartered:blue,cobalt|star:white*0.9
Dashkira|488000|President|Gulsar Amanvel|F|63|light brown, silver braids, green robe|hoist:olive,maroon|sun:gold@fly
Ferghavel|199000|President|Almar Toktavek|M|45|light, black crop hair, felt hat, brown coat|border:red,yellow|sun:yellow*1.2
Pamirra Heights|143000|President|Zarifa Rahmova|F|41|light brown, long black hair, red embroidered dress|base:white,blue|crown:gold@top
Akhoravan|652000|President|Wahid Durvesh|M|54|brown, full grey beard, turban, green coat|h2:black,forest|temple:white
Indrevast|3280000|Prime Minister|Anvika Raghelan|F|59|brown, grey streaked bun, orange wrap|solid:teal|feather:gold*1.3
Hindvar|881000|Prime Minister|Imrel Qadvesh|M|66|brown, swept grey hair, black long coat|hoist:jade,gold|lotus:white
Bengoral|148000|Prime Minister|Rokessa Sultavi|F|56|brown, dark hair, headscarf, white dress|waves:green,orange|sun:orange@canton*0.8
Nevalis|147000|President|Pasang Tevrolu|M|50|light brown, weathered, cap, red coat|chevron:sky,crimson|mountain:white@hoist*0.7
Lankavar|65600|President|Nirasha Pelvana|F|47|brown, long black hair, gold earrings, maroon dress|border:maroon,saffron|elephant:gold
Mesovar|438000|President|Haidar Kalvesh|M|60|light brown, moustache, black suit|hstripes:sand,blue,sand,blue,sand|palm:green@hoist*0.8
Levandria|185000|President|Rana Haddrel|F|44|light brown, voluminous curly hair, red blazer|base:white,blue|pine:green
Sabavel|528000|President|Alim Mansoray|M|52|brown, short black hair, white robe|hstripes:brown,cream,brown|coffee:gold@canton*0.8
Omvarra|309000|President|Saeed Busvalan|M|70|brown, white beard, turban, cream robe|hoist:teal,red|daggers:white
Dunebar|83600|President|Maryam Nuvaishi|F|46|brown, headscarf, gold glasses, black dress|chevron:sand,black|falcon:brown@fly*0.9
Pearlhar|11600|President|Khalim Thavani|M|43|brown, short beard, white robe|solid:navy|pearl:white*1.2
Kuwerra|17800|President|Noura Sabvelli|F|39|brown, headscarf, gold necklace, black dress|base:gold,navy|sail:navy
Hashvaran|89300|President|Tariq Huvaini|M|55|light brown, headscarf, olive jacket|base:black,green|star:white
Caspiara|86600|President|Leyla Alvereva|F|51|light, dark wavy hair, gold brooch, red suit|hoist:crimson,teal|flame:orange
Arvanya|29700|President|Armen Petravian|M|63|light, bushy grey brows, big nose, brown coat|solid:saffron|mountain:violet*1.4
Solenne Federation|8500000|President|Mariela Albavera|F|60|tan, curly brown hair, green dress|waves:lime,blue|sun:gold@top*1.2
Pamperra|2780000|President|Martiel Echavarro|M|57|fair, wavy grey hair, red scarf, brown coat|solid:gold|horse:brown*1.3
Andavesca|1285000|President|Rosalba Quivanta|F|53|brown, long braids, bowler hat, red shawl|hstripes:magenta,orange,magenta,orange,magenta|condor:white
Cordivel|756000|President|Felipo Arranvel|M|49|fair, side-parted brown hair, red tie, navy suit|base:white,blue|volcano:red
Verdanza|1140000|President|Camila Restavero|F|46|tan, black ponytail, yellow blazer|solid:forest|coffee:red*1.2
Orinvale|916000|President|Dario Pavrenas|M|62|brown, thick black moustache, beret, olive jacket|solid:yellow|tiger:black*1.3
Altivane|1099000|President|Elvo Mamarrel|M|58|brown, straight black hair, brown sweater|hstripes:red,orange,yellow,green,blue,violet,white|none:white
Riomarra|176000|President|Lucila Ferravin|F|55|fair, shoulder blonde hair, sun hat, blue dress|solid:aqua|heron:white*1.3
Guavirra|407000|President|Santino Benvarez|M|50|tan, round glasses, white shirt|solid:pink|shamrock:green*1.2
Ecuavel|283000|President|Valentina Andravel|F|43|tan, wavy dark hair, red lipstick, navy suit|h2:sky,brown|mountain:gold*1.2
Guyavant|215000|President|Rohan Pervasud|M|48|brown, short black hair, white shirt|solid:emerald|arrow:gold*1.3
Surivelle|164000|President|Chantelle Brunvaal|F|52|dark brown, afro, orange dress|waves:green,white|star:yellow@top
Mexcavora|1960000|President|Ximara Robvelles|F|61|tan, black silver streaked hair, pink blouse|base:forest,sand|flower:pink*1.2
Centravel|112000|President|Osric Molvanna|M|54|tan, cowboy hat, denim shirt|solid:cobalt|volcano:white*1.3
Quetzavel|109000|President|Andrina Ixvelo|F|44|brown, long braid, teal jacket|solid:teal|bird:lime*1.3
Nicavarre|130000|President|Raulo Ortavez|M|66|tan, white hair, sunglasses, cream shirt|solid:rust|volcano:black*0.9x2
Costavera|51100|President|Laurel Chinvarra|F|57|fair, light brown bob, green suit|border:green,white|toucan:yellow
Panavell|75400|President|Ruben Arovello|M|51|tan, slicked black hair, straw hat, white shirt|diagonal:teal,white|key:navy@canton*0.8
Cubarrine|110000|President|Yamila Castavel|F|49|brown, curly hair, green headband, olive jacket|base:brown,white|palm:white
Hispavel|48700|President|Luisito Abravanel|M|55|tan, short grey hair, sky suit|solid:turquoise|shell:white*1.2
Jamarre|11000|Prime Minister|Andrus Holvenclark|M|52|dark brown, short fade hair, green tie, grey suit|solid:gold|hummingbird:black*1.3
Haytara|27800|President|Marie-Claude Jevrin|F|58|dark brown, short grey curly hair, blue headwrap|solid:indigo|tree:gold*1.3
Belivar|23000|Prime Minister|Kareem Ushvaro|M|45|brown, dreadlocks, navy suit|border:maroon,ivory|tree:ivory
Trinavel|5100|Prime Minister|Kamala Ramsevar|F|62|brown, dark hair, glasses, orange dress|disc:orange,black|sun:orange*0.8
Hondavera|112500|President|Xiomena Zelvarra|F|64|tan, cropped grey hair, white hat, blue suit|disc:navy,cobalt|star:white*0.6x5
Nordvael Commonwealth|9980000|Prime Minister|Elric Tremvalle|M|54|fair, wavy brown hair, red jacket|border:forest,silver|pine:white*1.2
Frostvangr|2166000|Prime Minister|Naja Kristvaar|F|49|light, straight black hair, fur coat|disc:white,ice|moon:red*0.9
Isvelde|103000|President|Gudrin Einvarsdottir|F|56|fair, white blonde braid, grey sweater|solid:cobalt|drop:white*1.3
Hvalberg|1400|Prime Minister|Jorvan Poulvik|M|63|fair, grey beard, navy sweater|solid:slate|whale:white*1.4
Tundrava|1200000|President|Pavel Sokhrevin|M|59|pale, fur hat, thick grey moustache, brown coat|base:white,navy|bear:brown
Kaskelia|338000|President|Aino Virvela|F|52|fair, short blonde hair, white suit|waves:ice,blue|swan:white@top*1.2
Borealis|385000|Prime Minister|Magnar Haugvald|M|47|fair, brown beard, blue jacket|waves:navy,emerald|star:white@canton
Lapvalla|98000|President|Aile Sarvenna|F|44|fair, red braids, blue embroidered dress|quartered:red,blue,green,yellow|disc:white
Polarine|525000|President|Dmitar Volkhaven|M|66|pale, bald, heavy brows, black coat|border:navy,crimson|star:white*1.2
Glacivane|46000|President|Liis Kasvaldi|F|38|fair, purple bob, black suit|solid:ice|mountain:white*1.4
Ursavik|207000|President|Aleks Barvasko|M|62|pale, combover grey hair, moustache, grey suit|solid:ochre|bear:black*1.2
Volgarra|603000|President|Oksana Kovalvik|F|50|fair, golden braid, white blouse|solid:sky|wheat:gold*1.4
Moldavel|33800|President|Maira Sandvelu|F|54|fair, short brown hair, navy suit|solid:burgundy|grapes:gold*1.2
Aleuvara|1720000|President|Liesl Murvanek|F|59|fair, shoulder brown hair, blue coat|solid:navy|star:gold@fly*0.5x7
Yakhovar|3080000|President|Aisen Nikovald|M|48|light, short black hair, fur hat, grey coat|solid:white|stag:blue*1.3
Sibravel|2200000|President|Grigor Lebvedin|M|71|pale, long white beard, fur coat|base:forest,white|snowflake:white
Kamvarra|464000|President|Valeska Ivanvel|F|46|pale, black bob, red lipstick, fur coat|h2:white,blue|volcano:red
Murvanka|145000|President|Olev Petrovald|M|55|pale, buzzcut hair, cap, navy uniform|waves:navy,aqua|anchor:white@top
Karvelin|180000|President|Irinka Lehvona|F|61|fair, silver braid, beret, red coat|hstripes:ivory,black,ivory,ivory,black,ivory|sun:red
Skjoldvik|62000|Prime Minister|Ragnar Bjornvald|M|41|fair, long red hair, red beard, leather coat|solid:black|shield:gold*1.3
Nunavarra|2090000|Premier|Siqin Arnavik|F|43|light, black braids, blue coat|v2:yellow,white|cairn:red
Arktovar|813000|President|Sven Lindvaren|M|57|fair, white crewcut hair, orange jacket|base:white,red|star:blue*1.2
Hibernvale|84000|Prime Minister|Siobra Dolvane|F|48|pale, black curly hair, green coat|solid:green|knot:white*1.2
Wolfmark|29000|President|Konrad Wolvaren|M|69|fair, grey pompadour hair, fur coat|border:grey,red|wolf:black
Meridian Republic|9600000|President|Weiran Zhaovel|M|65|light, black hair, dark suit|solid:tangerine|bird:gold*1.4
Hanvara|377000|Prime Minister|Yuina Takavelle|F|58|light, black bob, pearl necklace, navy suit|base:white,red|flower:pink
Jovarren|100000|President|Kim Jaevon-Ro|M|52|light, neat black hair, rimless glasses, navy suit|solid:sky|crane:white*1.3
Pyonvel|120000|Chairman|Ri Sovran|M|44|light, high fade black hair, grey tunic|solid:grey|gear:red*1.1
Formavell|36000|President|Tsavi Meilan|F|60|light, short bob, glasses, teal suit|solid:teal|flower:white*1.2
Siamvarre|513000|Prime Minister|Sudara Chanvel|F|39|light, long black hair, purple blazer|disc:gold,purple|elephant:white*0.8
Vietvale|331000|President|Nguven Tavlong|M|63|light, grey hair, brown suit|solid:moss|lotus:gold*1.2
Khmervane|181000|Prime Minister|Sokhar Vunlen|M|47|brown, slicked black hair, black suit|hstripes:cobalt,navy,cobalt|temple:white
Laovarra|237000|President|Bounmara Phanvel|F|55|light, black bun hair, purple dress|solid:indigo|ram:white*1.2
Myanvel|677000|President|Aungara Thidvel|F|70|light, grey bun, flower, yellow dress|solid:saffron|gem:crimson
Malavarra|330000|Prime Minister|Anvar Rahvelin|M|59|brown, cap, grey hair, black suit|canton:teal,gold|tiger:black@canton*0.7
Nusavel|1905000|President|Pravan Santovel|M|68|brown, cap, patterned shirt, grey hair|solid:crimson|bird:gold*1.3
Mindorvel|300000|President|Lenna Aquivar|F|57|light brown, shoulder hair, yellow dress|waves:blue,aqua|sail:white@top*1.2
Brunavel|5800|President|Hassar Bolkevan|M|74|brown, grey moustache, gold cap, gold robe|solid:gold|umbrella:black*1.2
Mongavar|1560000|President|Oyuna Batvalar|F|53|light, black braids, blue robe|hoist:sky,red|horse:white
Tibravel|1230000|President|Tenzar Dorvel|M|61|light brown, shaved head, maroon robe|sunrays:red,blue|mountain:white@bottom*1.3
Bhuvarre|38400|Prime Minister|Pemar Wangvel|M|42|light brown, short black hair, brown robe|solid:orange|dragon:white*1.3
Singvara Bay|9000|President|Tharin Ongvale|M|66|light, white hair, glasses, grey suit|base:coral,navy|flower:white*0.9
Timorvel|14900|President|Ramon Belvaro|M|69|brown, grey moustache, white shirt|border:black,gold|serpent:gold
Hailinvar|34000|President|Chen Huivel|F|45|light, sleek black hair, blue blazer|diagonal:turquoise,navy|flower:white@canton*0.9
Kowlavel|1100|President|Carina Lamvelle|F|62|light, short hair, pearl earrings, magenta suit|base:magenta,white|tower:white*0.8x3
Macavarre|3000|President|Joao Leovan|M|58|light, black hair, red tie, black suit|solid:jade|lotus:gold*1.1
Ryuvarra|2300|Governor|Tamavi Denvar|M|50|light, black hair, orange shirt|disc:white,red|lion:white*0.8
Sundavel|70000|President|Dewira Lestvar|F|41|brown, headscarf, green dress|v2:green,white|wheat:gold
Palavind|15000|President|Rodrin Revaso|M|55|brown, buzzcut hair, cream shirt|solid:blue|turtle:gold*1.3
Congavel|2345000|President|Felix Tshilavo|M|61|dark brown, bald, glasses, dark suit|solid:cobalt|lion:gold*1.3
Sahavelle|1267000|President|Aicha Diavaro|F|48|dark brown, headwrap, orange gown|solid:orange|camel:white*1.3
Nigvarra|924000|President|Bolade Adevara|M|64|dark brown, cap, blue robe|diagonal:green,white|coffee:gold
Ethavel|1104000|Prime Minister|Selamawit Tesvaro|F|52|brown, braided black hair, white dress|solid:gold|fern:green*1.3
Kenivar|580000|President|Wanjira Kamvelu|F|57|dark brown, short natural hair, bead necklace, red dress|base:gold,brown|baobab:black
Tanzavel|945000|President|Samira Hasvenyi|F|63|brown, headscarf, blue dress|disc:turquoise,sky|mountain:white
Ugavarra|241000|President|Josef Musavelo|M|70|dark brown, wide brim hat, black suit|h2:black,gold|crane:white
Rwavel|26300|President|Grace Mukavella|F|46|dark brown, close crop hair, white suit|hstripes:forest,green,forest|sun:gold*1.2
Angavarra|1247000|President|Joao Lourvanto|M|66|dark brown, grey beard, black suit|solid:copper|ram:black*1.3
Zambavel|753000|President|Hakan Mwivela|M|60|dark brown, round face, sand suit|base:green,brown|falcon:orange*1.2
Zimvarra|391000|President|Nyasha Movelle|F|51|dark brown, tall headwrap, green dress|solid:grey|owl:green*1.3
Botsavel|582000|President|Duma Khavelo|M|53|dark brown, neat beard, blue suit|hstripes:sky,white,black,white,black,white,sky|none:white
Namivarre|825000|President|Netara Nandvel|F|72|dark brown, short silver hair, glasses, red suit|solid:maroon|stag:white*1.2
Azanvel|1221000|President|Thabiso Ramvelo|M|62|dark brown, grey goatee, gold shirt|solid:pink|fern:forest*1.4
Madavarre|587000|President|Hery Rajavelo|M|58|brown, round glasses, red scarf, grey suit|solid:brown|cat:ivory*1.2
Mozavel|801000|President|Danilo Chavenha|M|49|dark brown, shaved head, navy suit|solid:lagoon|sail:white*1.3
Malavelle|118000|President|Joyce Bandavel|F|69|dark brown, grey hair, patterned dress|h2:blue,navy|sun:red@top
Ghanvarra|239000|President|Kwami Mensavel|M|56|dark brown, short hair, patterned cloth, gold shirt|solid:gold|throne:black*1.2
Ivorvel Coast|322000|President|Adjoa Ouavelle|F|50|dark brown, long braids, orange suit|border:brown,cream|elephant:ivory
Senevar|197000|President|Bassam Fayvel|M|45|dark brown, cap, glasses, white robe|solid:sand|baobab:green*1.4
Camavelle|475000|President|Paulo Bivaressa|M|79|dark brown, white hair, grey suit|solid:forest|mask:gold*1.3
Maghravel|2381000|President|Abdel Tebvaroun|M|69|light brown, grey hair, red tie, navy suit|v2:white,sand|palm:green*1.2
Atlavelle|446000|Prime Minister|Nadira Benkavel|F|54|light brown, wavy hair, teal blazer|quartered:saffron,orange|star:blue*1.1
Nilovar|1010000|President|Karim Sisvarouk|M|67|light brown, moustache, dark suit|solid:cobalt|scarab:gold*1.3
Carthavel|163000|President|Leila Benvaied|F|58|light brown, short hair, gold earrings, black suit|solid:purple|galleon:white*1.3
Austrine Commonwealth|7700000|Prime Minister|Charlotte Albravel|F|55|fair, blonde hair, cream blazer|hoist:ochre,navy|boomerang:white
Aotevar|268000|Prime Minister|Rawiri Ngavelo|M|46|light brown, black hair, chin tattoo, brown cloak|solid:black|fern:silver*1.4
Papuvarra|463000|Prime Minister|Kila Maravelo|M|54|dark brown, curly black hair, red shirt|diagonal:red,gold|bird:white@canton*0.9
Fijavel|18300|Prime Minister|Losana Rabvelu|F|49|brown, frizzy hair, flower, blue dress|solid:sky|flower:white*1.3
Samovel|2800|Prime Minister|Fiamara Tuivelo|F|66|brown, grey bun, red dress|hstripes:red,white,red|knot:red
Tongavar|1800|Prime Minister|Siosaia Tuvelo|M|60|brown, broad face, black hair, black suit|solid:crimson|canoe:white*1.3
Vanavel|12200|Prime Minister|Robo Kalvasse|M|51|dark brown, curly beard, green shirt|waves:black,red|volcano:red@top
Solovar|28900|Prime Minister|Jeremiel Manevo|M|57|dark brown, short grey hair, navy suit|diagonal:blue,green|starfish:gold@canton
Caledravel|18600|President|Louis Mapvelo|M|64|dark brown, white beard, white shirt|h3:navy,red,forest|tower:gold
Tahivel|4200|President|Moetai Brovelle|M|55|brown, black bun hair, pink shirt|solid:pink|flower:white*1.3
Kiribavel|1200|President|Taneo Maavelu|M|58|brown, round face, black hair, orange shirt|waves:orange,blue|bird:gold@top*1.1
Marshavel|1300|President|Hilma Heivaro|F|72|brown, grey hair, blue dress|sunrays:navy,white|none:white
Palauvel|1500|President|Surin Whivelo|M|56|light brown, sunglasses, teal shirt|solid:lagoon|jellyfish:white*1.3
Nauvarra|1250|President|Daviro Adevan|M|50|brown, stocky face, buzzcut hair, grey suit|solid:cobalt|bird:white*1.2
Tuvavel|1150|Prime Minister|Feleo Tevaru|M|48|brown, glasses, flower, white shirt|solid:sky|disc:gold*0.45x9
Cookavel|2400|Prime Minister|Marko Brovanu|M|61|brown, white hair, flower, blue shirt|solid:emerald|shell:white*0.45x10
Niuvarra|2600|Premier|Dalvo Tagavelu|M|53|brown, short black hair, gold shirt|solid:yellow|crab:green*1.3
Havaika|28300|President|Leilani Kahavel|F|47|brown, long black hair, flower, pink dress|waves:tangerine,navy|volcano:black@top*1.1
Tasvarra|68400|Premier|Jeremo Rockvale|M|59|fair, grey beard, wide brim hat, green coat|solid:moss|bear:black*1.1
Southmere|1400000|President|Ingeborg Amvelsen|F|64|fair, white braid, blue coat|base:white,sky|penguin:navy*1.1
Kergavel|7200|President|Pierre Kervalen|M|52|fair, weathered, grey beard, yellow jacket|solid:navy|swan:white*1.3
Galavarra|8000|President|Isabela Cruvel|F|40|tan, curly brown hair, olive shirt|solid:teal|turtle:gold*1.4
Pitvara Isles|1050|President|Charlene Warvelle|F|50|fair, blonde hair, sun hat, blue dress|border:blue,green|shield:gold
Rapavel|1700|President|Pedro Edvelo|M|62|brown, black hair, red shirt|solid:white|statue:red*1.3
Coralline Atolls|1900|President|Mahala Reefvane|F|36|brown, black braids, shell necklace, teal dress|solid:turquoise|coral:white*1.3
`;

export const COUNTRIES: Country[] = ROWS.trim().split('\n').map((row, i) => {
  const [name, area, title, leader, gender, age, look, ...flag] = row.split('|');
  return {
    id: i + 1,
    name,
    continent: BOUNDS.findIndex((b) => i + 1 <= b),
    area: Number(area),
    leader: { title, name: leader, gender: gender as 'M' | 'F', age: Number(age), look },
    flag: parseFlag(flag.join('|')),
  };
});

export const countryById = (id: number) => COUNTRIES[id - 1];
