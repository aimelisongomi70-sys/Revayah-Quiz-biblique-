export interface DailyVerse {
  text: string;
  reference: string;
}

export const DAILY_VERSES: DailyVerse[] = [
  {
    text: 'Ta parole est une lampe à mes pieds, et une lumière sur mon sentier.',
    reference: 'Psaume 119:105',
  },
  {
    text: 'Que ce livre de la loi ne s’éloigne point de ta bouche ; médite-le jour et nuit, pour agir fidèlement selon tout ce qui y est écrit.',
    reference: 'Josué 1:8',
  },
  {
    text: 'Toute Écriture est inspirée de Dieu, et utile pour enseigner, pour convaincre, pour corriger, pour instruire dans la justice.',
    reference: '2 Timothée 3:16',
  },
  {
    text: 'La crainte de l’Éternel est le commencement de la sagesse ; tous ceux qui l’observent ont une raison saine.',
    reference: 'Psaume 111:10',
  },
  {
    text: 'Confie-toi en l’Éternel de tout ton cœur, et ne t’appuie pas sur ta sagesse ; reconnais-le dans toutes tes voies.',
    reference: 'Proverbes 3:5-6',
  },
  {
    text: 'Si quelqu’un d’entre vous manque de sagesse, qu’il la demande à Dieu, qui donne à tous simplement et sans reproche.',
    reference: 'Jacques 1:5',
  },
  {
    text: 'L’homme ne vivra pas de pain seulement, mais de toute parole qui sort de la bouche de Dieu.',
    reference: 'Matthieu 4:4',
  },
  {
    text: 'Je serre ta parole dans mon cœur, afin de ne pas pécher contre toi.',
    reference: 'Psaume 119:11',
  },
  {
    text: 'L’Éternel est mon berger : je ne manquerai de rien.',
    reference: 'Psaume 23:1',
  },
  {
    text: 'Je puis tout par celui qui me fortifie.',
    reference: 'Philippiens 4:13',
  },
  {
    text: 'Car Dieu a tant aimé le monde qu’il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu’il ait la vie éternelle.',
    reference: 'Jean 3:16',
  },
  {
    text: 'Que la parole de Christ habite parmi vous abondamment ; instruisez-vous et exhortez-vous les uns les autres en toute sagesse.',
    reference: 'Colossiens 3:16',
  },
  {
    text: 'Le ciel et la terre passeront, mais mes paroles ne passeront point.',
    reference: 'Matthieu 24:35',
  },
  {
    text: 'Vous connaîtrez la vérité, et la vérité vous affranchira.',
    reference: 'Jean 8:32',
  },
];

export function getVerseOfTheDay(): DailyVerse {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_VERSES[dayOfYear % DAILY_VERSES.length];
}
