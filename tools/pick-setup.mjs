// Pick the staging (sit / walk), scene and outfits of a new episode at random — but never a clash.
//
// Usage (repo root):
//   node tools/pick-setup.mjs cozy-ep07                 → prints the pick
//   node tools/pick-setup.mjs cozy-ep07 --write         → also writes cozy-ep07/work/setup.json (read by assemble.mjs)
//   options: --mode sit|walk   --scene <name>   --lea <outfit>   --mat <outfit>   --seed <n> (another draw)   --walk-chance 0 (default; 0.3 = old random walk)
//            --decor drapeau,boule | none   (table decor, sit only; default = 2 at random, not the same pair as last episode)
//
// Rules:
//   • the draw is seeded by the episode name, so re-running gives the same answer (add --seed to draw again);
//   • walk only when asked (--mode walk, a walk --scene, or --walk-chance > 0); default = sit (channel owner, 2026-11-07);
//   • no scene used by the 3 previous episodes, no outfit worn by the same character in the 2 previous episodes;
//   • outfit ↔ scene colour clashes and outfit ↔ outfit clashes from the table below are never drawn.
// The pick is written into the episode (work/setup.json → episode.json), so a build is always reproducible.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const name = args.find(a => /^cozy-ep\d+$/.test(a));
if (!name) { console.error('usage: node tools/pick-setup.mjs cozy-epNN [--write] [--mode sit|walk] [--scene s] [--lea o] [--mat o] [--seed n]'); process.exit(1); }

// scenes + outfits straight from the demo (single source of truth)
const demo = fs.readFileSync(path.join(REPO, 'demo-animation-style.html'), 'utf8');
const block = (start, end) => demo.slice(demo.indexOf(start), demo.indexOf(end, demo.indexOf(start)));
const SCENES = [...block('const SCENES={', '\n};').matchAll(/^ (\w+):\{label:(?:'[^']*'|"[^"]*")(, walk:true)?/gm)].map(m => ({ k: m[1], walk: !!m[2] }));
const keys = b => [...b.matchAll(/^  (\w+):\s*\{label:/gm)].map(m => m[1]);
const LEA = keys(block('const OUT_LEA={', '\n};')), MAT = keys(block('const OUT_MAT={', '\n};')), DECOR = keys(block('const DECOR={', '\n};'));

// clashes: outfit → scenes it must not be drawn in ("only" = the only scenes allowed)
const AVOID = {
  lea: { mariniere: ['gite', 'baie', 'aquarium'], pois: ['observatoire', 'phare', 'dessin', 'bal', 'aquarium', 'patinoire', 'bruxelles'], jean: ['alcove', 'brocante', 'carnets', 'velos', 'lac', 'piscine', 'observatoire', 'phare', 'dessin', 'gite', 'baie', 'telepherique', 'aquarium', 'bouquinistes', 'montgolfieres', 'patinoire', 'aeroport', 'calanque', 'antilles'], chemise: ['alcove', 'quaimetro', 'lac', 'cuisine', 'parc', 'boulangerie', 'biblio', 'jardin', 'verriere', 'canal', 'vignoble', 'musee', 'laverie', 'potager', 'balcon', 'primeur', 'cloitre', 'classe', 'secret', 'asso', 'couture', 'rucher', 'verger', 'salonthe', 'coiffeur', 'pharmacie', 'cabane', 'eiffel'], cardigan: ['brocante', 'cartons', 'chalet', 'terrasse', 'automne', 'peniche', 'disquaire', 'piscine', 'cave', 'balcon', 'conservatoire', 'papeterie', 'chocolaterie', 'manege', 'horloger', 'loge', 'cirque', 'luthier', 'escalade', 'colmar', 'sucre', 'riad'],
         lilas: ['lavande', 'quai', 'terrasse', 'promenade', 'toits', 'guinguette', 'secret', 'parfumerie', 'montgolfieres', 'camargue', 'bruxelles'], pull: ['fenetre', 'disquaire', 'fromagerie', 'laverie', 'piscine', 'bal', 'papeterie', 'moulin', 'luthier', 'poste', 'escalade', 'oliveraie', 'pontdugard'], foulard: ['bureau', 'plage', 'corniche', 'poterie', 'gite', 'baie', 'couture', 'coiffeur', 'cirque', 'vitrail', 'galerie'],
         doudoune: { only: ['chalet', 'village', 'noel', 'camping', 'patinoire', 'telepherique', 'sucre'] }, rose: ['cartons', 'fleuriste', 'cinema', 'cafelivres', 'friperie', 'chocolaterie', 'camargue', 'glacier', 'colmar'], vichy: ['friperie', 'guinguette', 'bistrot', 'cinema', 'fromagerie', 'creperie', 'balcon', 'conservatoire', 'primeur', 'bal', 'telepherique', 'loge', 'cirque', 'riad'], fleurs: ['fleuriste', 'lavande', 'jardin', 'cloitre', 'secret'], camel: ['brocante', 'carnets', 'fenetre', 'cartons', 'velos', 'fromagerie', 'marche', 'atelier', 'boulangerie', 'automne', 'cave', 'conservatoire', 'cloitre', 'classe', 'poterie', 'bal', 'cafelivres', 'papeterie', 'couture', 'chocolaterie', 'manege', 'horloger', 'moulin', 'imprimerie', 'jouets', 'luthier', 'galerie', 'escalade', 'cabane', 'oliveraie', 'pontdugard', 'sucre'], tartan: ['alcove', 'quaimetro', 'lac', 'cuisine', 'parc', 'jardin', 'verriere', 'canal', 'vignoble', 'fleuriste', 'musee', 'camping', 'potager', 'balcon', 'primeur', 'cloitre', 'classe', 'secret', 'rucher', 'verger', 'pharmacie', 'eiffel'],
         torsade: ['carnets', 'quaimetro', 'velos', 'lac', 'plage', 'corniche', 'port', 'laverie', 'observatoire', 'poterie', 'dessin', 'gite', 'asso', 'baie', 'couture', 'aquarium', 'bouquinistes', 'patinoire', 'jouets', 'aeroport', 'calanque', 'montsaintmichel', 'etretat', 'bowling', 'antilles'] },
  mat: { denim: ['alcove', 'carnets', 'velos', 'lac', 'phare', 'dessin', 'gite', 'baie', 'aquarium', 'montgolfieres', 'aeroport', 'calanque'], pull: ['alcove', 'quaimetro', 'lac', 'cuisine', 'parc', 'boulangerie', 'biblio', 'jardin', 'verriere', 'canal', 'vignoble', 'musee', 'laverie', 'potager', 'balcon', 'primeur', 'cloitre', 'classe', 'secret', 'asso', 'rucher', 'verger', 'salonthe', 'coiffeur', 'pharmacie', 'eiffel'], colroule: ['alcove', 'quai', 'salon', 'biblio', 'promenade', 'village', 'noel', 'pluie', 'toits', 'cinema', 'guinguette', 'camping', 'observatoire', 'phare', 'aquarium', 'patinoire', 'cabane', 'bruxelles'],
         blazer: ['alcove', 'quai', 'salon', 'biblio', 'promenade', 'village', 'noel', 'pluie', 'toits', 'guinguette', 'camping', 'observatoire', 'phare', 'dessin', 'bal', 'aquarium', 'patinoire', 'bruxelles'], velours: ['brocante', 'fenetre', 'cartons', 'velos', 'marche', 'atelier', 'automne', 'peniche', 'bistrot', 'disquaire', 'fromagerie', 'cave', 'conservatoire', 'observatoire', 'cloitre', 'classe', 'poterie', 'bal', 'cafelivres', 'papeterie', 'couture', 'chocolaterie', 'manege', 'horloger', 'moulin', 'jouets', 'luthier', 'galerie', 'escalade', 'cabane', 'pontdugard', 'sucre'],
         polo: ['fenetre', 'marche', 'atelier', 'automne', 'disquaire', 'fromagerie', 'laverie', 'bal', 'papeterie', 'moulin', 'luthier', 'poste', 'escalade', 'oliveraie', 'pontdugard', 'bowling'], gilet: ['brocante', 'quaimetro', 'bureau', 'plage', 'corniche', 'pluie', 'laverie', 'poterie', 'gite', 'baie', 'couture', 'parfumerie', 'imprimerie', 'coiffeur', 'vitrail', 'galerie', 'oliveraie', 'etretat'], carreaux: ['friperie', 'bistrot', 'cinema', 'creperie', 'balcon', 'primeur', 'bal', 'telepherique', 'loge', 'cirque'], tablier: { only: ['cuisine', 'boulangerie'] },
         raye: ['lac', 'plage', 'corniche', 'port', 'creperie', 'piscine', 'poterie', 'dessin', 'gite', 'baie', 'couture', 'aquarium', 'patinoire', 'aeroport', 'calanque', 'antilles'], chale: ['friperie', 'bistrot', 'cinema', 'peniche', 'balcon', 'conservatoire', 'bal', 'telepherique', 'loge', 'camargue', 'cirque', 'riad', 'bruxelles'], bomber: ['alcove', 'quaimetro', 'lac', 'parc', 'jardin', 'verriere', 'canal', 'vignoble', 'fleuriste', 'musee', 'potager', 'balcon', 'primeur', 'cloitre', 'classe', 'secret', 'rucher', 'verger', 'salonthe', 'pharmacie', 'cabane', 'montsaintmichel', 'eiffel'],
         rouille: ['brocante', 'carnets', 'cartons', 'velos', 'friperie', 'chalet', 'terrasse', 'automne', 'peniche', 'disquaire', 'fromagerie', 'cave', 'balcon', 'conservatoire', 'classe', 'bal', 'cafelivres', 'papeterie', 'chocolaterie', 'telepherique', 'manege', 'horloger', 'loge', 'cirque', 'luthier', 'escalade', 'colmar', 'sucre', 'riad'], canard: ['alcove', 'carnets', 'quaimetro', 'velos', 'lac', 'laverie', 'musee', 'verriere', 'camping', 'piscine', 'observatoire', 'cloitre', 'phare', 'classe', 'secret', 'asso', 'baie', 'couture', 'aquarium', 'bouquinistes', 'imprimerie', 'jouets', 'calanque', 'glacier', 'etretat', 'bowling', 'antilles', 'riad'], jacquard: ['bureau', 'plage', 'corniche', 'conservatoire', 'poterie', 'galerie'] },
};
// scenes 107–126 (2026-12-24): clashes measured on the drawings (outfit colour ≈ what is behind the character)
const AVOID_107 = {
  lea: { trench: ['verdon', 'dune', 'glaces', 'opera'], fleurs: ['verdon', 'sidibou', 'brigade', 'guignol'], torsade: ['geneve'], mariniere: ['sidibou', 'brigade', 'guignol'], foulard: ['sidibou', 'brigade', 'guignol'], camel: ['opera'], pois: ['planetarium'] },
  mat: { jacquard: ['verdon', 'sidibou', 'brigade', 'guignol'], velours: ['carcassonne'], denim: ['geneve'], gilet: ['sidibou', 'brigade', 'guignol'], tablier: ['sidibou', 'brigade', 'guignol'], blazer: ['planetarium'], raye: ['brigade', 'guignol'], chale: ['labophoto'] },
};
for (const who of ['lea', 'mat']) for (const [o, s] of Object.entries(AVOID_107[who])) { const r = AVOID[who][o] ??= []; if (Array.isArray(r)) r.push(...s); }
// scenes 127–136 (2026-12-25), measured the same way
const AVOID_127 = {
  lea: { trench: ['tertre', 'dakar'], fleurs: ['tertre'], camel: ['tertre', 'montreal'], cardigan: ['montreal'], chemise: ['labo'] },
  mat: { gilet: ['tertre', 'labo'], jacquard: ['tertre'], velours: ['montreal'], pull: ['reunion', 'bateaumouche'], hoodie: ['labo'] },
};
for (const who of ['lea', 'mat']) for (const [o, s] of Object.entries(AVOID_127[who])) { const r = AVOID[who][o] ??= []; if (Array.isArray(r)) r.push(...s); }
// scenes 137–166 (2026-12-24): share of the background around the torso that is close to the outfit colour (≥ 30 % = clash)
const AVOID_137 = {
  lea: { vichy: ['annecy'], trench: ['annecy', 'salants', 'garage', 'greniers', 'torrefaction'], cardigan: ['annecy', 'greniers', 'abidjan', 'torrefaction'], fleurs: ['deauville', 'salants', 'bonifacio', 'garage', 'gare', 'passage', 'kiosque', 'reveillon', 'anniversaire', 'cactus', 'ski', 'quebec'], torsade: ['deauville', 'huitres'], foulard: ['salants', 'bonifacio', 'gare', 'kiosque', 'reveillon', 'anniversaire', 'cactus', 'ski', 'quebec'], camel: ['garage', 'greniers', 'champignons', 'torrefaction'], mariniere: ['gare'], chemise: ['gare'], jean: ['gare'], pull: ['champignons'], pois: ['studio', 'tournage', 'artifice'] },
  mat: { denim: ['vieuxport', 'kiosque', 'ski'], jacquard: ['vieuxport', 'deauville', 'salants', 'garage', 'gare', 'passage', 'kiosque', 'reveillon', 'anniversaire', 'cactus'], bomber: ['salants', 'gare', 'abidjan'], velours: ['garage', 'greniers', 'torrefaction'], pull: ['van'], gilet: ['nationale7', 'gare', 'kiosque', 'ski'], hoodie: ['gare', 'kiosque', 'ski', 'abidjan'], raye: ['gare', 'cactus', 'ski', 'quebec'], carreaux: ['reveillon', 'ludotheque'], chale: ['reveillon'], polo: ['champignons'], blazer: ['studio', 'tournage', 'artifice'], canard: ['studio', 'ludotheque'], colroule: ['tournage'], rouille: ['torrefaction'] },
};
for (const who of ['lea', 'mat']) for (const [o, s] of Object.entries(AVOID_137[who])) { const r = AVOID[who][o] ??= []; if (Array.isArray(r)) r.push(...s); }
// scenes 167–196 (2026-12-24), measured the same way
const AVOID_167 = {
  lea: { torsade: ['giverny', 'nice'], fleurs: ['miroirdeau', 'veterinaire', 'yoga', 'danse', 'poissonnerie', 'psy', 'chambrebonne', 'cabanedraps'], foulard: ['miroirdeau', 'veterinaire', 'yoga', 'danse', 'poissonnerie', 'psy', 'chambrebonne', 'cabanedraps', 'aurore'], chemise: ['citeespace', 'veterinaire', 'epicerie', 'maternelle', 'psy'], jean: ['citeespace', 'tourdefrance'], lilas: ['citeespace'], cardigan: ['equitation', 'cordonnier', 'amphi', 'coworking', 'grotte'], trench: ['cordonnier', 'amphi', 'grotte'], camel: ['cordonnier', 'amphi', 'grotte'], pull: ['hanoi'], pois: ['lucioles'] },
  mat: { hoodie: ['carnac', 'tourdefrance'], velours: ['lumieres', 'cordonnier', 'amphi', 'grotte'], rouille: ['lumieres', 'equitation', 'coworking'], jacquard: ['miroirdeau', 'veterinaire', 'yoga', 'danse', 'poissonnerie', 'psy', 'chambrebonne', 'cabanedraps'], gilet: ['miroirdeau', 'tourdefrance', 'psy'], pull: ['citeespace', 'epicerie', 'lucioles', 'veranda'], bomber: ['citeespace'], denim: ['citeespace', 'tourdefrance', 'louisiane', 'aurore'], raye: ['tourdefrance', 'veterinaire', 'poissonnerie', 'aurore'], polo: ['hanoi'], chale: ['sousmarin'], carreaux: ['sousmarin'], canard: ['lucioles'], blazer: ['lucioles'] },
};
for (const who of ['lea', 'mat']) for (const [o, s] of Object.entries(AVOID_167[who])) { const r = AVOID[who][o] ??= []; if (Array.isArray(r)) r.push(...s); }
// scenes 197–226 (2026-12-28), measured the same way
const AVOID_197 = {
  lea: { pull: ['lisbonne'], trench: ['louvre', 'avignon', 'rocamadour', 'ardeche', 'baobabs', 'pyramides', 'chats', 'verrerie'], chemise: ['rocamadour', 'kyoto', 'roulotte'], cardigan: ['baobabs', 'chats', 'rolandgarros'], pois: ['orsay', 'magie', 'foraine', 'halloween'], jean: ['saintmalo', 'foraine'], lilas: ['merdeglace'], foulard: ['ardeche', 'chats', 'tisserand', 'savonnerie', 'confiserie', 'caserne', 'avion', 'spatiale'], rose: ['confiserie'], tartan: ['louvre', 'rocamadour', 'ardeche', 'chats', 'tisserand', 'savonnerie', 'confiserie', 'caserne', 'avion', 'spatiale'], torsade: ['chenonceau', 'avignon', 'merdeglace', 'avion'], vichy: ['chats'], fleurs: ['louvre', 'rocamadour', 'ardeche', 'chats', 'tisserand', 'savonnerie', 'confiserie', 'caserne', 'avion', 'spatiale'], camel: ['avignon', 'baobabs', 'chats', 'verrerie'] },
  mat: { denim: ['chenonceau', 'avignon', 'saintmalo', 'merdeglace', 'venise'], hoodie: ['chenonceau', 'merdeglace', 'venise', 'savonnerie'], colroule: ['orsay'], blazer: ['orsay', 'magie', 'foraine', 'halloween'], pull: ['merdeglace', 'kyoto', 'roulotte'], velours: ['baobabs', 'pyramides', 'chats', 'verrerie'], gilet: ['saintmalo', 'ardeche', 'lisbonne', 'kyoto', 'chats', 'tisserand', 'savonnerie', 'confiserie', 'caserne', 'avion', 'spatiale'], raye: ['savonnerie', 'confiserie', 'avion', 'spatiale'], bomber: ['kyoto', 'roulotte'], rouille: ['baobabs', 'rolandgarros'], canard: ['saintmalo'], jacquard: ['louvre', 'ardeche', 'lisbonne', 'chats', 'tisserand', 'savonnerie', 'confiserie', 'caserne', 'avion', 'spatiale', 'paques'] },
};
for (const who of ['lea', 'mat']) for (const [o, s] of Object.entries(AVOID_197[who])) { const r = AVOID[who][o] ??= []; if (Array.isArray(r)) r.push(...s); }
// scenes 227–256 (2026-12-28), measured the same way
const AVOID_227 = {
  lea: { trench: ['villandry', 'amazonie', 'fouilles', 'mairie', 'minitrains', 'cerfsvolants', 'raclette'], chemise: ['carnavalnice'], cardigan: ['roussillon', 'raclette'], pois: ['alexandre3', 'newyork', 'perseides'], jean: ['alexandre3', 'newyork', 'santorin', 'voilier', 'perseides'], lilas: ['istanbul'], foulard: ['larochelle', 'villandry', 'santorin', 'chapellerie', 'mairie', 'robots', 'traineau', 'carnavalnice', 'recre'], rose: ['istanbul', 'fetemusique'], tartan: ['larochelle', 'villandry', 'santorin', 'chapellerie', 'mairie', 'robots', 'traineau', 'carnavalnice', 'recre'], torsade: ['buttes', 'honfleur', 'larochelle', 'cerfsvolants'], vichy: ['istanbul', 'fetemusique'], fleurs: ['larochelle', 'villandry', 'santorin', 'chapellerie', 'mairie', 'robots', 'traineau', 'carnavalnice', 'recre'], camel: ['amazonie', 'fouilles', 'mairie', 'minitrains', 'raclette'] },
  mat: { denim: ['alexandre3', 'honfleur', 'larochelle', 'londres', 'fjord', 'voilier'], hoodie: ['buttes', 'honfleur', 'londres', 'amsterdam', 'robots', 'carnavalnice', 'fetemusique'], blazer: ['alexandre3', 'moulinrouge', 'perseides'], pull: ['fjord', 'robots'], carreaux: ['amsterdam'], velours: ['amazonie', 'minitrains', 'raclette'], gilet: ['larochelle', 'villandry', 'chapellerie', 'mairie', 'robots', 'carnavalnice', 'recre'], raye: ['chapellerie', 'robots', 'traineau', 'carnavalnice'], bomber: ['fjord', 'amazonie'], rouille: ['roussillon', 'raclette'], canard: ['fjord', 'robots'], jacquard: ['villandry', 'chapellerie', 'mairie', 'robots', 'cerfsvolants', 'traineau', 'carnavalnice', 'recre'] },
};
for (const who of ['lea', 'mat']) for (const [o, s] of Object.entries(AVOID_227[who])) { const r = AVOID[who][o] ??= []; if (Array.isArray(r)) r.push(...s); }
AVOID.lea.doudoune.only.push('ski', 'quebec', 'aurore', 'traineau');   // winter coat: snow scenes only
// 60 outfits added on 2026-12-24: colour clashes come from outfit-clash.json; the rest is common sense about when they are worn
const CLASH = JSON.parse(fs.readFileSync(new URL('./outfit-clash.json', import.meta.url), 'utf8'));
const SNOW = ['chalet', 'village', 'noel', 'patinoire', 'telepherique', 'sucre', 'ski', 'quebec', 'aurore', 'reveillon', 'traineau'];
const HOT = ['plage', 'corniche', 'tahiti', 'antilles', 'reunion', 'dakar', 'abidjan', 'calanque', 'nice', 'dune', 'surf', 'lavande', 'tournesols', 'hanoi', 'piscine', 'riad', 'sidibou', 'cactus', 'bonifacio', 'baobabs', 'pyramides', 'ardeche', 'avignon', 'lisbonne', 'santorin', 'amazonie', 'roussillon'];
const RAIN = ['pluie', 'port', 'veranda', 'phare', 'etretat', 'poissonnerie', 'huitres', 'gite', 'baie', 'carnac', 'montsaintmichel', 'verriere', 'peniche', 'deauville', 'cafe', 'saintmalo', 'chats', 'londres', 'honfleur', 'larochelle', 'voilier', 'fjord'];
const HOME = ['cabanedraps', 'chambrebonne', 'salon', 'reveillon', 'greniers', 'alcove', 'minitrains'];
const PAINT = ['atelier', 'dessin', 'tertre', 'giverny', 'maternelle', 'vitrail', 'poterie', 'musee', 'orsay', 'coquelicots', 'honfleur', 'roussillon'];
const SPORT = ['stade', 'escalade', 'yoga', 'danse', 'tourdefrance', 'parc', 'bowling', 'patinoire', 'velos', 'refuge', 'petanque', 'canal', 'rolandgarros', 'ardeche', 'bambous', 'cerfsvolants', 'recre', 'buttes'];
const XMAS = SNOW.filter(s => !['aurore', 'telepherique', 'sucre'].includes(s)), COLD = [...SNOW, 'automne', 'champignons', 'merdeglace', 'halloween', 'fjord', 'recre'];
const THEMED = {   // worn only in these scenes
  lea: { noel: XMAS, bonnet: COLD, pyjama: HOME, aodai: ['hanoi', 'lunaire'], cire: RAIN, peintre: PAINT, survet: SPORT,
         paille: ['plage', 'corniche', 'lavande', 'tournesols', 'vendanges', 'giverny', 'nice', 'deauville', 'calanque', 'bonifacio', 'oliveraie', 'salants', 'jardin', 'voiliers', 'marche', 'potager', 'dune', 'cerisiers', 'montgolfieres', 'petanque', 'zoo', 'chenonceau', 'avignon', 'ardeche', 'venise', 'lisbonne', 'pyramides', 'coquelicots', 'rolandgarros', 'villandry', 'santorin', 'roussillon', 'voilier', 'cerfsvolants', 'fouilles', 'larochelle', 'buttes'],
         jardin: ['jardin', 'potager', 'verriere', 'fleuriste', 'secret', 'rucher', 'verger', 'giverny', 'cactus', 'papillons', 'cerisiers', 'oliveraie', 'ferme', 'paques', 'coquelicots', 'chenonceau', 'bambous', 'villandry', 'buttes'],
         kimono: ['cerisiers', 'yoga', 'salonthe', 'chambrebonne', 'jardin', 'papillons', 'psy', 'secret', 'kyoto', 'bambous'] },
  mat: { noel: XMAS, bonnet: COLD, pyjama: HOME, aodai: ['hanoi', 'lunaire'], cire: RAIN, peintre: PAINT, survet: SPORT,
         hawai: ['plage', 'corniche', 'surf', 'tahiti', 'antilles', 'calanque', 'nice', 'camping', 'van', 'reunion', 'glacier', 'guinguette', 'abidjan', 'bonifacio', 'dune', 'ardeche', 'lisbonne', 'santorin', 'amazonie', 'cerfsvolants', 'voilier'],
         smoking: ['opera', 'loge', 'glaces', 'mariage', 'cinema', 'bal', 'artifice', 'louisiane', 'karaoke', 'venise', 'magie', 'moulinrouge', 'alexandre3', 'mairie'] },
};
const WARM = { lea: ['cape', 'perfecto', 'sapin'], mat: ['caban', 'duffle', 'sherpa', 'tweed'] };   // never in the heat
for (const who of ['lea', 'mat']) for (const [o, s] of Object.entries(CLASH[who])) {
  const th = THEMED[who][o], free = th && th.filter(x => !s.includes(x));
  AVOID[who][o] = th ? { only: free.length ? free : th } : [...s, ...(WARM[who].includes(o) ? HOT : [])];
}
const PAIR_AVOID = [['jean', 'denim'], ['pull', 'polo'], ['chemise', 'pull'], ['cardigan', 'velours'], ['torsade', 'raye'], ['torsade', 'denim'], ['tartan', 'bomber'], ['tartan', 'pull'], ['rose', 'chale'], ['doudoune', 'chale'], ['chemise', 'bomber'], ['cardigan', 'rouille'], ['camel', 'velours'], ['camel', 'rouille'], ['fleurs', 'jacquard'], ['vichy', 'carreaux'], ['vichy', 'chale'], ['chemise', 'canard'], ...CLASH.pairs];   // [lea, mat]
const okFor = (who, o, scene) => { const r = AVOID[who][o]; return !r || (Array.isArray(r) ? !r.includes(scene) : r.only.includes(scene)); };

// previous episodes (by number, before this one)
const num = +name.slice(7);
const prev = fs.readdirSync(REPO).filter(d => /^cozy-ep\d+$/.test(d) && +d.slice(7) < num).sort((a, b) => b.slice(7) - a.slice(7)).map(d => {
  for (const f of ['episode.json', 'work/setup.json']) { try { return { d, ...JSON.parse(fs.readFileSync(path.join(REPO, d, f), 'utf8')) }; } catch {} }
  return { d };
}).filter(e => e.scene);
const recentScenes = prev.slice(0, 3).map(e => e.scene), recentLea = prev.slice(0, 2).map(e => e.lea), recentMat = prev.slice(0, 2).map(e => e.mat);

// seeded draw
let h = 2166136261; for (const ch of name + ':' + (opt('seed') || '')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
let a = h >>> 0; const rand = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = arr => arr[Math.floor(rand() * arr.length)];

const sceneOK = s => !recentScenes.includes(s.k);
let scene = opt('scene');
if (scene && !SCENES.some(s => s.k === scene)) { console.error(`unknown scene ${scene} (have: ${SCENES.map(s => s.k).join(', ')})`); process.exit(1); }
let mode = scene ? (SCENES.find(s => s.k === scene).walk ? 'walk' : 'sit') : opt('mode');
const walkFree = SCENES.filter(s => s.walk && sceneOK(s));
if (!mode) mode = walkFree.length && rand() < +(opt('walk-chance') ?? 0) ? 'walk' : 'sit';
if (!scene) {
  let pool = SCENES.filter(s => s.walk === (mode === 'walk') && sceneOK(s));
  if (!pool.length) pool = SCENES.filter(s => s.walk === (mode === 'walk'));   // every scene of that mode used recently: allow repeats
  scene = pick(pool).k;
}
const leaPool = LEA.filter(o => okFor('lea', o, scene) && !recentLea.includes(o));
const lea = opt('lea') || pick(leaPool.length ? leaPool : LEA.filter(o => okFor('lea', o, scene)));
const matPool = MAT.filter(o => okFor('mat', o, scene) && !recentMat.includes(o) && !PAIR_AVOID.some(([l, m]) => l === lea && m === o));
const mat = opt('mat') || pick(matPool.length ? matPool : MAT.filter(o => okFor('mat', o, scene)));

// table decor (sit only): 2 of the decor items, not the same pair as the previous episode (drawn after the outfits so older picks stay the same)
let decor = [];
if (mode === 'sit') {
  const o = opt('decor');
  if (o) { decor = o === 'none' ? [] : o.split(','); const bad = decor.filter(d => !DECOR.includes(d)); if (bad.length) { console.error(`unknown decor ${bad.join(', ')} (have: ${DECOR.join(', ')})`); process.exit(1); } }
  else {
    const last = (prev[0] && prev[0].decor || []).slice().sort().join(',');
    for (let tries = 0; tries < 10; tries++) { const pool = DECOR.slice(); decor = [0, 1].map(() => pool.splice(Math.floor(rand() * pool.length), 1)[0]); if (decor.slice().sort().join(',') !== last) break; }
  }
}
const setup = { scene, lea, mat, ...(decor.length && { decor }) };
console.log(`${name}: ${mode === 'walk' ? 'walk (đi dạo)' : 'sit (ngồi)'} · scene=${scene} · lea=${lea} · mat=${mat}${decor.length ? ' · decor=' + decor.join(',') : ''}`);
console.log(`  avoided: scenes ${recentScenes.join(', ') || '–'} · lea ${recentLea.join(', ') || '–'} · mat ${recentMat.join(', ') || '–'}`);
for (const [who, o] of [['lea', lea], ['mat', mat]]) if (!okFor(who, o, scene)) console.warn(`  warning: ${who}=${o} clashes with ${scene}`);
if (args.includes('--write')) {
  const out = path.join(REPO, name, 'work', 'setup.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(setup, null, 2) + '\n');
  console.log(`  → ${path.relative(REPO, out)}`);
} else console.log(JSON.stringify(setup));
