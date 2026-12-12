// Developer-only: used by scripts/check-content.ts so shipped content never copies real countries.
import { parseFlag } from './flagCatalog.ts';

export const REAL_NAMES = `Afghanistan,Albania,Algeria,Andorra,Angola,Antigua,Argentina,Armenia,Australia,Austria,Azerbaijan,Bahamas,Bahrain,Bangladesh,Barbados,Belarus,Belgium,Belize,Benin,Bhutan,Bolivia,Bosnia,Botswana,Brazil,Brunei,Bulgaria,Burkina Faso,Burundi,Cambodia,Cameroon,Canada,Cape Verde,Chad,Chile,China,Colombia,Comoros,Congo,Costa Rica,Croatia,Cuba,Cyprus,Czechia,Denmark,Djibouti,Dominica,Ecuador,Egypt,El Salvador,Eritrea,Estonia,Eswatini,Ethiopia,Fiji,Finland,France,Gabon,Gambia,Georgia,Germany,Ghana,Greece,Grenada,Guatemala,Guinea,Guyana,Haiti,Honduras,Hungary,Iceland,India,Indonesia,Iran,Iraq,Ireland,Israel,Italy,Jamaica,Japan,Jordan,Kazakhstan,Kenya,Kiribati,Kosovo,Kuwait,Kyrgyzstan,Laos,Latvia,Lebanon,Lesotho,Liberia,Libya,Liechtenstein,Lithuania,Luxembourg,Madagascar,Malawi,Malaysia,Maldives,Mali,Malta,Mauritania,Mauritius,Mexico,Micronesia,Moldova,Monaco,Mongolia,Montenegro,Morocco,Mozambique,Myanmar,Namibia,Nauru,Nepal,Netherlands,Holland,New Zealand,Nicaragua,Niger,Nigeria,North Korea,Macedonia,Norway,Oman,Pakistan,Palau,Palestine,Panama,Papua New Guinea,Paraguay,Peru,Philippines,Poland,Portugal,Qatar,Romania,Russia,Rwanda,Samoa,San Marino,Saudi Arabia,Senegal,Serbia,Seychelles,Sierra Leone,Singapore,Slovakia,Slovenia,Solomon,Somalia,South Africa,South Korea,South Sudan,Spain,Sri Lanka,Sudan,Suriname,Sweden,Switzerland,Syria,Taiwan,Tajikistan,Tanzania,Thailand,Togo,Tonga,Trinidad,Tunisia,Turkey,Turkmenistan,Tuvalu,Uganda,Ukraine,Emirates,Britain,England,Scotland,Wales,America,USA,Uruguay,Uzbekistan,Vanuatu,Vatican,Venezuela,Vietnam,Yemen,Zambia,Zimbabwe,Hong Kong,Macau,Greenland`.split(',');

export const REAL_FLAGS = `Indonesia|h2:red,white
Poland|h2:white,red
Ukraine|h2:blue,yellow
Haiti|h2:blue,red
France|v3:blue,white,red
Italy|v3:green,white,red
Ireland|v3:green,white,orange
Belgium|v3:black,yellow,red
Romania|v3:blue,yellow,red
Nigeria|v3:green,white,green
Peru|v3:red,white,red
Mali|v3:green,yellow,red
Guinea|v3:red,yellow,green
Ivory Coast|v3:orange,white,green
Germany|h3:black,red,gold
Russia|h3:white,blue,red
Netherlands|h3:red,white,blue
Austria|h3:red,white,red
Hungary|h3:red,white,green
Bulgaria|h3:white,green,red
Lithuania|h3:yellow,green,red
Estonia|h3:blue,black,white
Luxembourg|h3:red,white,sky
Armenia|h3:red,blue,orange
Sierra Leone|h3:green,white,blue
Gabon|h3:green,yellow,blue
Yemen|h3:red,white,black
Colombia|h3:yellow,blue,red
Argentina|h3:sky,white,sky|sun:gold
India|h3:saffron,white,green|gear:navy
Egypt|h3:red,white,black|eagle:gold
Ghana|h3:red,gold,green|star:black
Denmark|nordic:red,white
Sweden|nordic:blue,yellow
Finland|nordic:white,blue
Switzerland|cross:red,white
Japan|disc:white,red
Bangladesh|disc:green,red
Palau|disc:sky,yellow
Vietnam|solid:red|star:yellow
China|solid:red|star:yellow@canton
Somalia|solid:sky|star:white
Morocco|solid:red|star:green
Turkey|solid:red|moon:white
Kazakhstan|solid:turquoise|eagle:gold
Albania|solid:red|eagle:black
Kyrgyzstan|solid:red|sun:yellow
Scotland|saltire:blue,white
Greece|hstripes:blue,white,blue,white,blue,white,blue,white,blue
Thailand|hstripes:red,white,navy,navy,white,red
Spain|hstripes:red,yellow,yellow,red`.split('\n').map((row) => {
  const [name, ...flag] = row.split('|');
  return { name, flag: parseFlag(flag.join('|')) };
});
