export interface WisdomEntry {
  id: string;
  kind: 'santo' | 'consejo';
  text: string;
  author: string;
}

export const WISDOM_ENTRIES: WisdomEntry[] = [
  {
    id: 'w-1',
    kind: 'santo',
    text: '«Nada te turbe, nada te espante; todo se pasa, Dios no se muda; la paciencia todo lo alcanza.»',
    author: 'Santa Teresa de Jesús',
  },
  {
    id: 'w-2',
    kind: 'consejo',
    text: 'Vence la desidia espiritual desde el primer minuto del día: la fidelidad a la oración de la mañana sostiene toda la jornada de estudio y servicio.',
    author: 'Consejo vocacional',
  },
  {
    id: 'w-3',
    kind: 'santo',
    text: '«Un santo triste es un triste santo. Estén siempre alegres en el Señor.»',
    author: 'San Felipe Neri',
  },
  {
    id: 'w-4',
    kind: 'consejo',
    text: 'No estudies teología ni filosofía como quien acumula datos: convierte cada lección en diálogo orante con el Señor.',
    author: 'Consejo de seminario',
  },
  {
    id: 'w-5',
    kind: 'santo',
    text: '«La Eucaristía es mi autopista hacia el Cielo.»',
    author: 'San Carlo Acutis',
  },
  {
    id: 'w-6',
    kind: 'consejo',
    text: 'Ante la pereza o el cansancio, recuerda por quién diste el «sí»: los pequeños deberes hechos con amor forjan un corazón de pastor.',
    author: 'Consejo vocacional',
  },
  {
    id: 'w-7',
    kind: 'santo',
    text: '«Ora como si todo dependiera de Dios; trabaja como si todo dependiera de ti.»',
    author: 'San Ignacio de Loyola',
  },
  {
    id: 'w-8',
    kind: 'santo',
    text: '«Nos hiciste, Señor, para Ti, y nuestro corazón está inquieto hasta que descanse en Ti.»',
    author: 'San Agustín de Hipona',
  },
  {
    id: 'w-9',
    kind: 'consejo',
    text: 'Cuida la fraternidad en la comunidad: escuchar y alegrarse con tus hermanos seminaristas ahuyenta el desánimo.',
    author: 'Consejo de seminario',
  },
  {
    id: 'w-10',
    kind: 'santo',
    text: '«Comienza haciendo lo necesario, luego lo posible, y de repente estarás haciendo lo imposible.»',
    author: 'San Francisco de Asís',
  },
  {
    id: 'w-11',
    kind: 'santo',
    text: '«No tengan miedo de ser santos. Abran de par en par las puertas a Cristo.»',
    author: 'San Juan Pablo II',
  },
  {
    id: 'w-12',
    kind: 'consejo',
    text: 'La lectura diaria del Evangelio y el Santo Rosario son el mejor antídoto contra la tibieza espiritual.',
    author: 'Consejo vocacional',
  },
  {
    id: 'w-13',
    kind: 'santo',
    text: '«La santidad no consiste en hacer cosas extraordinarias, sino en hacer extraordinariamente bien las ordinarias.»',
    author: 'San Juan Bosco',
  },
  {
    id: 'w-14',
    kind: 'santo',
    text: '«El amor puede hacer todas las cosas; para quien ama de verdad, ninguna tarea es pesada.»',
    author: 'Santo Tomás de Aquino',
  },
];
