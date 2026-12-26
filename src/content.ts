import type { Id } from './astro'

export const info: Record<
  Id | 'Belt',
  {
    name: string
    type: string
    color: string
    intro: string
    fact: string
    diameter: string
    period: string
  }
> = {
  Sun: {
    name: 'Sol',
    type: 'Estrella',
    color: '#ffc34c',
    intro:
      'Es la estrella que nos da luz y calor. Su gravedad mantiene a los planetas girando a su alrededor.',
    fact: 'La luz del Sol tarda unos 8 minutos en llegar a la Tierra.',
    diameter: '1.400.000 km',
    period: '230 millones de años (Vía Láctea)',
  },
  Mercury: {
    name: 'Mercurio',
    type: 'Planeta rocoso',
    color: '#bbb3a8',
    intro: 'Es el planeta más pequeño y el más cercano al Sol. Está lleno de cráteres, como la Luna.',
    fact: '¡Cumplirías años cada 88 días! Eso es lo que tarda en dar una vuelta al Sol.',
    diameter: '4.879 km',
    period: '88 días',
  },
  Venus: {
    name: 'Venus',
    type: 'Planeta rocoso',
    color: '#ffc78f',
    intro: 'Venus está envuelto en nubes. Su atmósfera atrapa tanto calor que es el planeta más caliente.',
    fact: 'En Venus, el Sol sale por el oeste porque el planeta gira al revés que la Tierra.',
    diameter: '12.104 km',
    period: '225 días',
  },
  Earth: {
    name: 'Tierra',
    type: 'Planeta rocoso',
    color: '#67da9b',
    intro:
      'Nuestro hogar tiene océanos, continentes y una Luna. Es el único mundo donde sabemos que hay vida.',
    fact: 'El agua cubre casi tres cuartas partes de su superficie. ¡Por eso la Tierra se ve tan azul desde el espacio!',
    diameter: '12.756 km',
    period: '365,25 días',
  },
  Mars: {
    name: 'Marte',
    type: 'Planeta rocoso',
    color: '#ff805f',
    intro:
      'El hierro oxidado de su suelo le da ese color rojo. Allí hemos enviado robots con ruedas para explorar.',
    fact: 'Aquí está el monte Olimpo, el volcán más grande del sistema solar.',
    diameter: '6.792 km',
    period: '687 días',
  },
  Jupiter: {
    name: 'Júpiter',
    type: 'Gigante gaseoso',
    color: '#e8a47f',
    intro: 'Es el planeta más grande del sistema solar. Sus nubes dibujan franjas de distintos colores.',
    fact: 'La Gran Mancha Roja es una tormenta más ancha que la Tierra.',
    diameter: '142.984 km',
    period: '11,9 años',
  },
  Saturn: {
    name: 'Saturno',
    type: 'Gigante gaseoso',
    color: '#f5dc9a',
    intro:
      'Sus anillos, tan anchos que se ven con telescopio desde la Tierra, están hechos sobre todo de trozos de hielo.',
    fact: 'En los anillos hay desde granos pequeños como el polvo hasta trozos del tamaño de una casa.',
    diameter: '120.536 km',
    period: '29,4 años',
  },
  Uranus: {
    name: 'Urano',
    type: 'Gigante helado',
    color: '#84dfd9',
    intro: 'Este planeta de color verde azulado tiene anillos finos y oscuros.',
    fact: 'Urano gira casi tumbado. En sus polos, la noche puede durar hasta 42 años.',
    diameter: '51.118 km',
    period: '84 años',
  },
  Neptune: {
    name: 'Neptuno',
    type: 'Gigante helado',
    color: '#7fa7ff',
    intro:
      'Es el planeta más lejano del Sol. Allí hace mucho frío y hay nubes que contienen cristales de metano.',
    fact: 'Sus vientos son los más rápidos del sistema solar. ¡Superan los 2.000 km por hora!',
    diameter: '49.528 km',
    period: '165 años',
  },
  Pluto: {
    name: 'Plutón',
    type: 'Planeta enano',
    color: '#ecb6a2',
    intro:
      'Es un mundo de roca y hielo más pequeño que nuestra Luna. Vive en una región lejana llamada cinturón de Kuiper.',
    fact: 'En las fotos se le ve un corazón enorme. En parte de ese corazón hay un glaciar de nitrógeno congelado.',
    diameter: '2.376 km',
    period: '248 años',
  },
  Moon: {
    name: 'Luna',
    type: 'Luna de la Tierra',
    color: '#d3d9ec',
    intro: 'Es nuestra vecina más cercana en el espacio. Brilla porque su suelo refleja la luz del Sol.',
    fact: 'En la Luna pesarías una sexta parte de lo que pesas en la Tierra. ¡Por eso los astronautas avanzaban a saltitos!',
    diameter: '3.475 km',
    period: '27,3 días',
  },
  Io: {
    name: 'Ío',
    type: 'Luna de Júpiter',
    color: '#ffe579',
    intro:
      'Esta luna amarilla está salpicada de volcanes. Júpiter y otras lunas tiran de ella y la calientan por dentro.',
    fact: 'En Ío hay cientos de volcanes. Algunos lanzan chorros de material a cientos de kilómetros de altura.',
    diameter: '3.643 km',
    period: '1,77 días',
  },
  Europa: {
    name: 'Europa',
    type: 'Luna de Júpiter',
    color: '#a7cced',
    intro: 'De lejos parece una bola de hielo con rayas. Esas rayas marcan grietas en su superficie.',
    fact: 'Bajo el hielo podría esconderse un océano salado con el doble de agua que todos los océanos de la Tierra juntos.',
    diameter: '3.122 km',
    period: '3,55 días',
  },
  Ganymede: {
    name: 'Ganímedes',
    type: 'Luna de Júpiter',
    color: '#c4b9ea',
    intro: 'Es la luna más grande del sistema solar. ¡Incluso es más ancha que el planeta Mercurio!',
    fact: 'Es la única luna conocida que tiene su propio campo magnético. ¡Es como si llevara un enorme imán dentro!',
    diameter: '5.262 km',
    period: '7,15 días',
  },
  Callisto: {
    name: 'Calisto',
    type: 'Luna de Júpiter',
    color: '#d3ac88',
    intro:
      'Es una luna de roca y hielo cubierta de cráteres. Muchos se formaron por choques con asteroides y cometas.',
    fact: 'Sus cráteres tienen puntitos brillantes. Los científicos creen que es hielo en las partes más altas.',
    diameter: '4.821 km',
    period: '16,7 días',
  },
  Belt: {
    name: 'Cinturón de asteroides',
    type: 'Región del sistema solar',
    color: '#b5a7c7',
    intro:
      'Entre Marte y Júpiter hay miles de rocas que dan vueltas al Sol. Están muy separadas unas de otras.',
    fact: 'En el cinturón vive Ceres, un planeta enano. Es el objeto más grande de esta región.',
    diameter: 'Unos 950 km (Ceres)',
    period: '4,6 años (Ceres)',
  },
}

export const missions: {
  question: string
  options: Id[]
  answer: Id
  explanation: string
}[] = [
  {
    question: '¿Dónde soplarías las velas de tu cumpleaños cada 88 días?',
    options: ['Earth', 'Mercury', 'Venus'],
    answer: 'Mercury',
    explanation:
      'Un año es el tiempo que un planeta tarda en dar una vuelta al Sol. Mercurio lo consigue en solo 88 días.',
  },
  {
    question: 'La nave registra el mayor calor en la superficie de un planeta. ¿Dónde ha aterrizado?',
    options: ['Mercury', 'Mars', 'Venus'],
    answer: 'Venus',
    explanation:
      'La atmósfera de Venus atrapa tanto calor que su superficie supera en temperatura a la de Mercurio.',
  },
  {
    question: '¿En qué planeta fotografiarías el volcán más grande del sistema solar?',
    options: ['Mars', 'Earth', 'Venus'],
    answer: 'Mars',
    explanation: 'El volcán se llama monte Olimpo y se encuentra en Marte.',
  },
  {
    question: 'Ves una tormenta roja tan ancha que la Tierra cabría dentro. ¿En qué planeta está?',
    options: ['Saturn', 'Jupiter', 'Neptune'],
    answer: 'Jupiter',
    explanation: 'Esa tormenta de las nubes de Júpiter se llama Gran Mancha Roja.',
  },
  {
    question:
      'Ves anillos anchos hechos de hielo, con trozos del tamaño de casas. ¿A qué planeta pertenecen?',
    options: ['Uranus', 'Jupiter', 'Saturn'],
    answer: 'Saturn',
    explanation: 'Los anillos de Saturno contienen desde polvo hasta grandes bloques de hielo.',
  },
  {
    question: '¿Qué planeta gira casi tumbado, como una peonza de lado?',
    options: ['Uranus', 'Neptune', 'Saturn'],
    answer: 'Uranus',
    explanation: 'Urano está tan inclinado que en sus polos la noche puede durar hasta 42 años.',
  },
  {
    question: 'Tu medidor de viento supera los 2.000 km por hora. ¿Qué planeta estás visitando?',
    options: ['Jupiter', 'Neptune', 'Mars'],
    answer: 'Neptune',
    explanation: 'Neptuno tiene los vientos más rápidos del sistema solar.',
  },
  {
    question: 'La cámara de la nave encuentra un corazón gigante con un glaciar. ¿Dónde lo ha visto?',
    options: ['Europa', 'Moon', 'Pluto'],
    answer: 'Pluto',
    explanation:
      'Una de las dos mitades del corazón de Plutón contiene un gran glaciar de nitrógeno congelado.',
  },
  {
    question: '¿En qué luna de Júpiter verías cientos de volcanes?',
    options: ['Io', 'Europa', 'Callisto'],
    answer: 'Io',
    explanation:
      'La gravedad de Júpiter y de otras lunas calienta a Ío por dentro y alimenta sus volcanes.',
  },
  {
    question: '¿En qué luna buscarías un océano salado escondido justo bajo una capa de hielo agrietada?',
    options: ['Io', 'Europa', 'Moon'],
    answer: 'Europa',
    explanation:
      'El océano bajo el hielo de Europa podría tener el doble de agua que los océanos de la Tierra juntos.',
  },
  {
    question: '¿Cuál es la única luna conocida que tiene su propio campo magnético?',
    options: ['Callisto', 'Europa', 'Ganymede'],
    answer: 'Ganymede',
    explanation: 'Ganímedes tiene un campo magnético propio y es la luna más grande del sistema solar.',
  },
]
