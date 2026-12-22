import fs from 'node:fs';
const F=`13,2|Tu gardes ton travail, ton salaire,|tes problèmes, tes responsabilités.
41,3|Comment font-ils pour voir des possibilités|là où moi, je me sens coincée ?
46,2|Retenez juste qu'il sera question de trois stylos.
52,2|Et moi, j'aimerais bien savoir|qui tu avais en tête quand tu as écrit le titre.
72,2|elle a demandé à quelle heure|elle sortirait vraiment le soir.
82,2|Voilà. Moi, j'aurais demandé|s'il y avait souvent des heures supplémentaires.
88,3|Et vous, si je vous dis|« quelqu'un qui a réussi sa vie »,|vous pensez à qui ?
92,2|Et toi, tu as déjà trouvé|une question qui a tout changé ?
100,2|Il pleuvait, j'avais tout emballé|dans des sacs-poubelle.
110,2|J'avais payé le stationnement|jusqu'à midi et demi.
118,2|Honnêtement, après|« ça ne va pas être possible »,
125,2|Je lui raconte. Elle me dit :
134,3|Sur le moment, j'avais surtout envie|qu'elle me dise que mon idée était géniale.
167,3|Si elle avait parlé tout de suite|du mot « gratuit », tu l'aurais écoutée ?
175,2|Et quand tu as le choix entre profiter du moment|et préparer la suite,
181,2|Le mardi soir, on se retrouvait|dans un bar près du canal.
191,2|Parce qu'on passait|les vingt minutes où il était là à lui dire :
199,2|Et je me demande|ce que moi, j'ai raté pendant ces soirées.
203,3|Il y a un soir où on est restés|jusqu'à la fermeture avec un copain|qui venait de se séparer.
211,2|Et où je finissais quand même|par commander des frites à dix heures et demie.
214,3|Aussi. Paul avait décidé en septembre|que le mardi, il faisait de la mécanique.
220,3|Et sur le long terme, moi, j'aimerais apprendre|à animer des réunions publiques.
227,2|On cherche encore quelqu'un|pour l'animer à deux avec une collègue.
245,2|Comment je lui coupe la parole|devant quatre-vingts personnes ?
250,2|Tu pourrais demander à ta collègue|comment elle fait.
258,2|Tu disais que la mère de ta copine|avait le choix entre deux postes.
267,2|Oui. Quand tu as besoin de ton salaire|à la fin du mois,
270,3|Oui. Au début, je t'ai demandé de garder|ton salaire, tes problèmes…
277,4|Si on dit que ceux qui réussissent|sont ceux qui pensent le mieux,|qu'est-ce qu'on est en train de dire|de ceux qui galèrent ?
300,2|Oui. Le poste se libère, elle pose sa candidature.
303,3|Et le vendredi, on lui demande|si elle peut lui expliquer|comment faire les plannings.
317,4|Elle m'a demandé :|« Qu'est-ce que j'aurais dû faire de plus, Léa ? »|Et là… Bah, j'ai eu honte.
333,3|Elle m'a dit non.|Elle voulait que je l'aide|à préparer une conversation pour le lundi matin.
340,2|à partir de quelle date|est-ce que j'arrête de faire les plannings ? »
353,2|qu'elle avait trouvé un poste formidable ailleurs,
355,2|je crois que je serais passé à côté de ce détail.
373,2|« J'ai été dure avec toi. Je suis désolée. »
383,2|On doit organiser des permanences|dans plusieurs quartiers.
390,2|Bah… Il faut que les équipes puissent se déplacer.
392,3|Ah ! Donc toi, tu es dans le groupe|qui voulait louer un minibus.
396,2|Oui, celui qui pensait qu'on allait|changer de collègues tous les trois mois.
406,2|Et en rouge, j'ai mis un point d'interrogation|tellement petit que même moi,
421,2|Mais pourquoi appeler ça|la mobilité des équipes ?
425,3|Tu aurais pu passer pour quelqu'un|de très intelligent en posant cette question|dès le début.
429,3|d'avoir l'air bête pendant les quelques secondes|où j'étais le seul à dire|que je ne comprenais pas.
439,2|Tiens, concrètement,|ça change quoi pour ta réunion de février ?
451,3|J'ai trouvé un atelier de poterie|à côté de chez moi.|J'ai demandé à trois copines|ce qu'elles en pensaient.
467,2|Hmm… Si ça valait le prix.|Enfin… Je voulais surtout que quelqu'un me dise :
472,2|tu passes dix minutes|à remettre en question tout ce que je dis.
505,3|Vous pouvez passer le micro|au monsieur derrière vous, s'il vous plaît ?
512,2|Demander le micro|au lieu de critiquer la personne.
522,2|Je crois que je ne suis pas fait|pour ce genre de poste.
530,3|Moi, j'écrirais : « Merci pour votre réponse.|Pourriez-vous me dire|ce qui manquait à ma candidature ? »
542,3|Je passerais moins de temps|à essayer de savoir si je suis capable|de faire certaines choses.
546,3|J'essaierais.|Au moins, j'aurais une vraie réponse.|D'ailleurs… « Salut, ça te dirait
553,2|J'ai eu un petit moment d'hésitation|avant d'appuyer sur « envoyer ».
560,3|Et vous, repensez à la personne|que vous avez choisie au début.|À sa place, quelle question|poseriez-vous aujourd'hui ?`;
fs.writeFileSync('fix.json',JSON.stringify(F.split('\n').map(l=>{const [h,...p]=l.split('|');const [i,n]=h.split(',').map(Number);return[i,n,p]}),null,1));
