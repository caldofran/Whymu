import type { Id } from './astro'
import type { Language } from './language'

type BodyInfo = Record<
  Id | 'Belt' | 'ISS',
  {
    name: string
    type: string
    color: string
    intro: string
    fact: string
    diameter: string
    period: string
  }
>

export const info: BodyInfo = {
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
  // https://www.nasa.gov/international-space-station/space-station-facts-and-figures/
  ISS: {
    name: 'ISS',
    type: 'Estación espacial',
    color: '#91d8ff',
    intro:
      'La Estación Espacial Internacional es un laboratorio que da vueltas a la Tierra. Allí viven y hacen experimentos astronautas de distintos países. Sus paneles convierten la luz del Sol en electricidad.',
    fact: 'La estación da unas 16 vueltas a la Tierra al día. ¡Su tripulación puede ver unos 16 amaneceres y otros tantos atardeceres!',
    diameter: '109 m de extremo a extremo',
    period: 'Unos 90 minutos',
  },
}

type Mission = {
  topic?: 'ISS' | 'planets' | 'moons' | 'detective'
  question: string
  options: (Id | 'ISS')[]
  answer: Id | 'ISS'
  hint: string
  explanation: string
}

type MissionText = Pick<Mission, 'question' | 'hint' | 'explanation'>

const bilingualMissions: (Pick<Mission, 'options' | 'answer' | 'topic'> & Record<Language, MissionText>)[] =
  [
    {
      options: ['Earth', 'Mercury', 'Venus'],
      answer: 'Mercury',
      es: {
        question: '¿Dónde soplarías las velas de tu cumpleaños cada 88 días?',
        hint: 'Busca el planeta que tarda menos en dar una vuelta al Sol.',
        explanation:
          'Un año es el tiempo que un planeta tarda en dar una vuelta al Sol. Mercurio lo consigue en solo 88 días.',
      },
      en: {
        question: 'Where would you blow out your birthday candles every 88 days?',
        hint: 'Look for the planet that takes the least time to go around the Sun.',
        explanation:
          'A year is the time a planet takes to go around the Sun. Mercury does it in just 88 days.',
      },
    },
    {
      options: ['Mercury', 'Mars', 'Venus'],
      answer: 'Venus',
      es: {
        question: 'La nave registra el mayor calor en la superficie de un planeta. ¿Dónde ha aterrizado?',
        hint: 'Busca una atmósfera espesa que atrape calor como una manta.',
        explanation:
          'La atmósfera de Venus atrapa tanto calor que su superficie supera en temperatura a la de Mercurio.',
      },
      en: {
        question: 'Your spaceship measures the hottest surface of any planet. Where has it landed?',
        hint: 'Look for a thick atmosphere that traps heat like a blanket.',
        explanation: 'Venus’s atmosphere traps so much heat that its surface is hotter than Mercury’s.',
      },
    },
    {
      options: ['Mars', 'Earth', 'Venus'],
      answer: 'Mars',
      es: {
        question: '¿En qué planeta fotografiarías el volcán más grande del sistema solar?',
        hint: 'Busca un planeta rocoso al que hemos enviado robots con ruedas.',
        explanation: 'El volcán se llama monte Olimpo y se encuentra en Marte.',
      },
      en: {
        question: 'On which planet could you take a photo of the biggest volcano in the solar system?',
        hint: 'Look for a rocky planet we have sent rovers to explore.',
        explanation: 'The volcano is called Olympus Mons, and it is on Mars.',
      },
    },
    {
      options: ['Saturn', 'Jupiter', 'Neptune'],
      answer: 'Jupiter',
      es: {
        question: 'Ves una tormenta roja tan ancha que la Tierra cabría dentro. ¿En qué planeta está?',
        hint: 'Busca un planeta cuyas nubes forman franjas de colores.',
        explanation: 'Esa tormenta de las nubes de Júpiter se llama Gran Mancha Roja.',
      },
      en: {
        question: 'You see a red storm so wide that Earth could fit inside it. Which planet is it on?',
        hint: 'Look for a planet whose clouds form colorful bands.',
        explanation: 'That storm in Jupiter’s clouds is called the Great Red Spot.',
      },
    },
    {
      options: ['Uranus', 'Jupiter', 'Saturn'],
      answer: 'Saturn',
      es: {
        question:
          'Ves anillos anchos hechos de hielo, con trozos del tamaño de casas. ¿A qué planeta pertenecen?',
        hint: 'Busca el gigante gaseoso que viene justo después de Júpiter en el mapa.',
        explanation: 'Los anillos de Saturno contienen desde polvo hasta grandes bloques de hielo.',
      },
      en: {
        question:
          'You see wide rings made of ice, with chunks the size of houses. Which planet do they belong to?',
        hint: 'Look for the gas giant just after Jupiter on the map.',
        explanation: 'Saturn’s rings contain everything from dust to big blocks of ice.',
      },
    },
    {
      options: ['Uranus', 'Neptune', 'Saturn'],
      answer: 'Uranus',
      es: {
        question: '¿Qué planeta gira casi tumbado, como una peonza de lado?',
        hint: 'Busca un gigante helado con anillos finos y oscuros.',
        explanation: 'Urano está tan inclinado que en sus polos la noche puede durar hasta 42 años.',
      },
      en: {
        question: 'Which planet spins almost on its side, like a tilted spinning top?',
        hint: 'Look for an ice giant with thin, dark rings.',
        explanation: 'Uranus is tilted so far that night can last up to 42 years at its poles.',
      },
    },
    {
      options: ['Jupiter', 'Neptune', 'Mars'],
      answer: 'Neptune',
      es: {
        question: 'Tu medidor de viento supera los 2.000 km por hora. ¿Qué planeta estás visitando?',
        hint: 'En el mapa, viaja hasta el último de los ocho planetas.',
        explanation: 'Neptuno tiene los vientos más rápidos del sistema solar.',
      },
      en: {
        question: 'Your wind meter reads more than 2,000 km per hour. Which planet are you visiting?',
        hint: 'On the map, travel all the way to the last of the eight planets.',
        explanation: 'Neptune has the fastest winds in the solar system.',
      },
    },
    {
      options: ['Europa', 'Moon', 'Pluto'],
      answer: 'Pluto',
      es: {
        question: 'La cámara de la nave encuentra un corazón gigante con un glaciar. ¿Dónde lo ha visto?',
        hint: 'Busca un planeta enano que vive en el cinturón de Kuiper.',
        explanation:
          'Una de las dos mitades del corazón de Plutón contiene un gran glaciar de nitrógeno congelado.',
      },
      en: {
        question: 'Your spaceship camera spots a giant heart with a glacier. Where is it?',
        hint: 'Look for a dwarf planet that lives in the Kuiper Belt.',
        explanation: 'One half of Pluto’s heart holds a huge glacier of frozen nitrogen.',
      },
    },
    {
      options: ['Io', 'Europa', 'Callisto'],
      answer: 'Io',
      es: {
        question: '¿En qué luna de Júpiter verías cientos de volcanes?',
        hint: 'Busca una luna amarilla que se calienta mucho por dentro.',
        explanation:
          'La gravedad de Júpiter y de otras lunas calienta a Ío por dentro y alimenta sus volcanes.',
      },
      en: {
        question: 'On which of Jupiter’s moons could you see hundreds of volcanoes?',
        hint: 'Look for a yellow moon that gets very hot on the inside.',
        explanation:
          'Gravity from Jupiter and other moons warms Io from the inside and powers its volcanoes.',
      },
    },
    {
      options: ['Io', 'Europa', 'Moon'],
      answer: 'Europa',
      es: {
        question:
          '¿En qué luna buscarías un océano salado escondido justo bajo una capa de hielo agrietada?',
        hint: 'En las imágenes parece una bola de hielo con rayas largas.',
        explanation:
          'El océano bajo el hielo de Europa podría tener el doble de agua que los océanos de la Tierra juntos.',
      },
      en: {
        question: 'On which moon would you look for a salty ocean hidden under a layer of cracked ice?',
        hint: 'In pictures, it looks like a ball of ice with long stripes.',
        explanation:
          'The ocean under Europa’s ice could hold twice as much water as all of Earth’s oceans put together.',
      },
    },
    {
      options: ['Callisto', 'Europa', 'Ganymede'],
      answer: 'Ganymede',
      es: {
        question: '¿Cuál es la única luna conocida que tiene su propio campo magnético?',
        hint: 'Mira el diámetro de las tres lunas y busca la más ancha.',
        explanation: 'Ganímedes tiene un campo magnético propio y es la luna más grande del sistema solar.',
      },
      en: {
        question: 'Which is the only moon known to have its own magnetic field?',
        hint: 'Check the diameter of all three moons and look for the widest.',
        explanation: 'Ganymede has its own magnetic field and is the biggest moon in the solar system.',
      },
    },
    {
      topic: 'ISS',
      options: ['Moon', 'ISS', 'Mars'],
      answer: 'ISS',
      es: {
        question: '¿Dónde harías un experimento en un laboratorio mientras flotas?',
        hint: 'Piensa en un lugar que construyeron personas.',
        explanation:
          'En la ISS, los astronautas viven y hacen experimentos. Allí flotan junto con sus instrumentos mientras la estación gira alrededor de la Tierra.',
      },
      en: {
        question: 'Where could you do an experiment in a laboratory while floating?',
        hint: 'Think of a place people built.',
        explanation:
          'Astronauts live and do experiments on the ISS. They float along with their equipment as the station circles Earth.',
      },
    },
    {
      topic: 'ISS',
      options: ['Earth', 'Jupiter', 'Mars'],
      answer: 'Earth',
      es: {
        question: 'La ISS acaba de dar una vuelta en unos 90 minutos. ¿Alrededor de qué planeta?',
        hint: 'La estación gira alrededor del mismo planeta que nuestra Luna.',
        explanation:
          'La ISS tarda unos 90 minutos en dar una vuelta a la Tierra. ¡Hace unas 16 vueltas al día!',
      },
      en: {
        question: 'The ISS just made one trip around a planet in about 90 minutes. Which planet was it?',
        hint: 'The station orbits the same planet as our Moon.',
        explanation:
          'The ISS takes about 90 minutes to go around Earth. It makes about 16 trips every day!',
      },
    },
    {
      topic: 'ISS',
      options: ['Moon', 'Earth', 'Sun'],
      answer: 'Sun',
      es: {
        question: '¿Qué ilumina los paneles que dan electricidad a la ISS?',
        hint: 'Piensa en lo que ilumina también los paneles solares que ves en los tejados.',
        explanation:
          'Los paneles solares de la ISS convierten la luz del Sol en electricidad para la estación.',
      },
      en: {
        question: 'What shines on the panels that give the ISS electricity?',
        hint: 'Think about what also shines on the solar panels you see on rooftops.',
        explanation: 'The ISS solar panels turn light from the Sun into electricity for the station.',
      },
    },
    {
      topic: 'planets',
      options: ['Earth', 'Neptune', 'Mars'],
      answer: 'Earth',
      es: {
        question: 'Tu nave ve enormes océanos azules entre los continentes. ¿Qué planeta tiene debajo?',
        hint: 'Busca el planeta donde podrías ir a la playa.',
        explanation:
          'El agua cubre casi tres cuartas partes de la Tierra. Por eso se ve tan azul desde el espacio.',
      },
      en: {
        question: 'Your spaceship spots huge blue oceans between continents. Which planet is below you?',
        hint: 'Look for the planet where you could go to the beach.',
        explanation:
          'Water covers almost three quarters of Earth. That is why it looks so blue from space.',
      },
    },
    {
      topic: 'planets',
      options: ['Mercury', 'Mars', 'Venus'],
      answer: 'Venus',
      es: {
        question: '¿En qué planeta rocoso tendrías que mirar al oeste para ver salir el Sol?',
        hint: 'Busca el planeta que gira en sentido contrario al nuestro.',
        explanation:
          'Venus gira en sentido contrario al de la Tierra. Por eso allí el Sol sale por el oeste.',
      },
      en: {
        question: 'On which rocky planet would you look west to see the Sun rise?',
        hint: 'Look for the planet that spins in the opposite direction to ours.',
        explanation: 'Venus spins in the opposite direction to Earth, so the Sun rises in the west there.',
      },
    },
    {
      topic: 'planets',
      options: ['Saturn', 'Neptune', 'Uranus'],
      answer: 'Neptune',
      es: {
        question:
          'Tu ruta pasa por los ocho planetas, del más cercano al más lejano del Sol. ¿Cuál es la última parada?',
        hint: 'Si empiezas en el Sol, queda justo después de Urano.',
        explanation: 'Neptuno es el octavo planeta desde el Sol y el más lejano de los ocho.',
      },
      en: {
        question:
          'Your trip takes you past all eight planets, from nearest to farthest from the Sun. What is your last stop?',
        hint: 'If you start at the Sun, it comes just after Uranus.',
        explanation: 'Neptune is the eighth planet from the Sun and the farthest of the eight.',
      },
    },
    {
      topic: 'planets',
      options: ['Mercury', 'Venus', 'Mars'],
      answer: 'Mars',
      es: {
        question:
          'Un robot con ruedas levanta polvo del color del hierro oxidado. ¿Qué planeta está explorando?',
        hint: 'Ese polvo hace que al planeta lo llamen «el planeta rojo».',
        explanation: 'El hierro oxidado del suelo de Marte le da su color rojizo.',
      },
      en: {
        question: 'A rover kicks up dust the color of rusty iron. Which planet is it exploring?',
        hint: 'That dust is why people call it the Red Planet.',
        explanation: 'Rust in the soil gives Mars its reddish color.',
      },
    },
    {
      topic: 'planets',
      options: ['Mercury', 'Mars', 'Earth'],
      answer: 'Mercury',
      es: {
        question:
          'Ves un planeta tan lleno de cráteres que parece la Luna. Es el más pequeño de los ocho. ¿Cuál es?',
        hint: 'En el mapa de Órbita, mira qué planeta aparece primero al salir del Sol.',
        explanation:
          'Mercurio es el planeta más pequeño y el más cercano al Sol. Su superficie está llena de cráteres.',
      },
      en: {
        question:
          'A planet has so many craters that it looks like the Moon. It is the smallest of the eight. Which one is it?',
        hint: 'On the Órbita map, look for the first planet out from the Sun.',
        explanation:
          'Mercury is the smallest planet and the closest to the Sun. Its surface is covered in craters.',
      },
    },
    {
      topic: 'planets',
      options: ['Saturn', 'Uranus', 'Jupiter'],
      answer: 'Uranus',
      es: {
        question: 'El telescopio encuadra un planeta verde azulado con anillos finos y oscuros. ¿Cuál es?',
        hint: 'Entre estos planetas con anillos, busca el gigante helado.',
        explanation: 'Urano es un gigante helado de color verde azulado con anillos finos y oscuros.',
      },
      en: {
        question: 'Your telescope frames a blue-green planet with thin, dark rings. Which planet is it?',
        hint: 'Among these planets with rings, look for the ice giant.',
        explanation: 'Uranus is a blue-green ice giant with thin, dark rings.',
      },
    },
    {
      topic: 'moons',
      options: ['Europa', 'Callisto', 'Ganymede'],
      answer: 'Callisto',
      es: {
        question:
          'La cámara de la nave encuentra una luna repleta de cráteres con puntitos brillantes. ¿Qué luna es?',
        hint: 'Busca una luna con muchas marcas de choques de asteroides y cometas.',
        explanation:
          'Calisto está cubierta de cráteres de impacto. Los puntitos brillantes podrían ser hielo en las zonas altas.',
      },
      en: {
        question:
          'Your spaceship camera spots a moon covered in craters with bright specks. Which moon is it?',
        hint: 'Look for a moon with lots of scars from asteroid and comet impacts.',
        explanation:
          'Callisto is covered in impact craters. The bright specks could be ice on higher ground.',
      },
    },
    {
      topic: 'moons',
      options: ['Moon', 'Ganymede', 'Io'],
      answer: 'Moon',
      es: {
        question:
          'La báscula marca solo una sexta parte de tu peso en la Tierra. ¿En qué luna pisaron un suelo así los astronautas?',
        hint: 'Piensa en la única luna que los astronautas han visitado a pie.',
        explanation:
          'En la Luna, la gravedad tira de ti con una sexta parte de la fuerza que sentirías en la Tierra. Allí los astronautas avanzaban a saltitos.',
      },
      en: {
        question:
          'The scale shows just one sixth of your weight on Earth. Which moon did astronauts walk on in such low gravity?',
        hint: 'Think of the only moon astronauts have visited on foot.',
        explanation:
          'Our Moon has about one sixth of Earth’s surface gravity. Astronauts bounced along in little hops there.',
      },
    },
    // https://science.nasa.gov/mission/europa-clipper/why-europa-europa-up-close/
    {
      topic: 'moons',
      options: ['Callisto', 'Io', 'Europa'],
      answer: 'Europa',
      es: {
        question:
          'Entre estas tres lunas de Júpiter, ¿cuál tiene la superficie más lisa, aunque de cerca se vean largas grietas?',
        hint: 'Busca rayas largas sobre el hielo, con pocos cráteres.',
        explanation:
          'Europa tiene una de las superficies más lisas del sistema solar, con pocos cráteres y largas grietas en el hielo.',
      },
      en: {
        question:
          'Which of these three moons of Jupiter has the smoothest surface, even though close-up pictures show long cracks?',
        hint: 'Look for long lines across the ice and very few craters.',
        explanation:
          'Europa has one of the smoothest surfaces in the solar system, with few craters and long cracks in its ice.',
      },
    },
    {
      topic: 'moons',
      options: ['Europa', 'Io', 'Callisto'],
      answer: 'Io',
      es: {
        question:
          'Tienes dos días para grabar una vuelta entera alrededor de Júpiter. ¿Qué luna completará su vuelta a tiempo?',
        hint: 'Busca «Una vuelta» en las fichas. ¿Qué luna tarda menos de dos días?',
        explanation: 'Ío da una vuelta a Júpiter en 1,77 días. Europa y Calisto tardan más de dos días.',
      },
      en: {
        question:
          'You have two days to film one full orbit around Jupiter. Which moon will finish its trip in time?',
        hint: 'Look for “One orbit” on the cards. Which moon takes less than two days?',
        explanation: 'Io circles Jupiter in 1.77 days. Europa and Callisto both take more than two days.',
      },
    },
    {
      topic: 'moons',
      options: ['Callisto', 'Io', 'Ganymede'],
      answer: 'Ganymede',
      es: {
        question:
          'Mercurio mide casi 4.900 km de ancho. ¿Qué luna de Júpiter es más ancha que ese planeta?',
        hint: 'En las fichas, el diámetro mide cuánto hay de un lado al otro por el centro.',
        explanation:
          'Ganímedes mide unos 5.260 km de diámetro. Es la luna más grande del sistema solar y supera a Mercurio en anchura.',
      },
      en: {
        question: 'Mercury is almost 4,900 km across. Which of Jupiter’s moons is wider than that planet?',
        hint: 'The diameter on each card measures the width across the middle.',
        explanation:
          'Ganymede is about 5,260 km across. It is the largest moon in the solar system and even wider than Mercury.',
      },
    },
    {
      topic: 'moons',
      options: ['Jupiter', 'Earth', 'Saturn'],
      answer: 'Jupiter',
      es: {
        question: 'Ío, Europa, Ganímedes y Calisto giran alrededor del mismo planeta. ¿Cuál es?',
        hint: 'Busca el gigante gaseoso cuyas nubes forman franjas de colores.',
        explanation: 'Las cuatro son lunas de Júpiter. Se conocen como las lunas galileanas.',
      },
      en: {
        question: 'Io, Europa, Ganymede, and Callisto all orbit the same planet. Which one?',
        hint: 'Look for the gas giant with colorful bands of clouds.',
        explanation: 'All four are moons of Jupiter. They are called the Galilean moons.',
      },
    },
    {
      topic: 'detective',
      options: ['Mercury', 'Earth', 'Moon'],
      answer: 'Moon',
      es: {
        question:
          'En pleno día, el cielo se oscurece porque algo tapa por completo la cara del Sol. ¿Qué se ha cruzado?',
        hint: 'Busca el astro que puede proyectar sobre la Tierra una franja estrecha de sombra.',
        explanation:
          'En un eclipse solar total, la Luna se pone entre el Sol y la Tierra y cubre el Sol por completo para quienes están en su sombra más oscura.',
      },
      en: {
        question:
          'In the middle of the day, the sky darkens because something covers the whole face of the Sun. What passed in front?',
        hint: 'Look for the body that can cast a narrow strip of shadow across Earth.',
        explanation:
          'In a total solar eclipse, the Moon passes between the Sun and Earth. It completely covers the Sun for anyone in the darkest part of its shadow.',
      },
    },
    {
      topic: 'detective',
      options: ['Sun', 'Earth', 'Moon'],
      answer: 'Earth',
      es: {
        question:
          'La Luna llena se oscurece y se vuelve rojiza. ¿Qué astro está en medio, haciendo sombra?',
        hint: 'Piensa en el planeta desde el que miras la Luna.',
        explanation:
          'En un eclipse lunar total, la Tierra queda en medio. Parte de la luz del Sol pasa por la atmósfera de la Tierra y tiñe la Luna de rojo.',
      },
      en: {
        question: 'The full Moon dims and turns reddish. Which body is in the middle, casting the shadow?',
        hint: 'Think of the planet you watch the Moon from.',
        explanation:
          'In a total lunar eclipse, Earth is in the middle. Some sunlight passes through Earth’s atmosphere and makes the Moon look red.',
      },
    },
    {
      topic: 'detective',
      options: ['Mercury', 'Venus', 'Mars'],
      answer: 'Mercury',
      es: {
        question:
          'En el tránsito del 11 de noviembre de 2019, un puntito oscuro cruzó por delante del Sol. ¿Qué planeta era?',
        hint: 'El puntito era el planeta que tarda menos en dar una vuelta al Sol.',
        explanation:
          'Mercurio pasó entre el Sol y la Tierra. Desde aquí parecía un puntito oscuro sobre el disco solar.',
      },
      en: {
        question:
          'During the transit on November 11, 2019, a tiny dark dot crossed in front of the Sun. Which planet was it?',
        hint: 'The dot was the planet that takes the least time to orbit the Sun.',
        explanation:
          'Mercury passed between the Sun and Earth. From here it looked like a dark dot against the Sun.',
      },
    },
    {
      topic: 'detective',
      options: ['Moon', 'Sun', 'Earth'],
      answer: 'Sun',
      es: {
        question:
          'En un eclipse anular queda un aro brillante alrededor de un círculo oscuro. ¿De qué astro viene la luz del aro?',
        hint: 'Imagina un disco pequeño delante de uno mayor. Fíjate en cuál asoma por los bordes.',
        explanation:
          'La Luna se ve algo más pequeña que el Sol y tapa solo su parte central. El borde del Sol queda visible como un anillo de luz.',
      },
      en: {
        question:
          'In an annular eclipse, a bright ring surrounds a dark circle. Which body gives the ring its light?',
        hint: 'Picture a smaller disc in front of a bigger one. Which disc sticks out around the edges?',
        explanation:
          'The Moon looks a little smaller than the Sun and covers only its center. The edge of the Sun stays visible as a ring of light.',
      },
    },
    {
      topic: 'detective',
      options: ['Saturn', 'Neptune', 'Uranus'],
      answer: 'Saturn',
      es: {
        question:
          'En diciembre de 2020, Júpiter pareció tener un vecino pegado en el cielo. El vecino era otro gigante gaseoso. ¿Cuál?',
        hint: 'En el orden de los planetas desde el Sol, busca al que viene justo después de Júpiter.',
        explanation:
          'Durante la gran conjunción, Saturno y Júpiter se veían casi juntos desde la Tierra. Cada uno seguía en su propia órbita, lejos del otro.',
      },
      en: {
        question:
          'In December 2020, a neighbor seemed to sit right next to Jupiter in the sky. The neighbor was another gas giant. Which one?',
        hint: 'In the order of the planets from the Sun, look for the one just after Jupiter.',
        explanation:
          'During the great conjunction, Saturn and Jupiter looked close together from Earth. Each stayed in its own orbit, far from the other.',
      },
    },
    {
      topic: 'detective',
      options: ['Venus', 'Jupiter', 'Mars'],
      answer: 'Mars',
      es: {
        question:
          'La nave busca un planeta más pequeño que la Tierra y con un año más largo que el nuestro. ¿Cuál cumple las dos pistas?',
        hint: 'Busca «Una vuelta» en las fichas y compárala con los 365 días de un año terrestre.',
        explanation:
          'Marte es más pequeño que la Tierra y su año dura 687 días. Venus tiene un año más corto que el nuestro y Júpiter es más grande que la Tierra.',
      },
      en: {
        question:
          'Your ship is looking for a planet smaller than Earth with a longer year than ours. Which planet fits both clues?',
        hint: 'Find “One orbit” on the cards and compare it with Earth’s 365-day year.',
        explanation:
          'Mars is smaller than Earth and its year lasts 687 days. Venus has a shorter year than ours, and Jupiter is bigger than Earth.',
      },
    },
  ]

export const missions: Mission[] = bilingualMissions.map(({ topic, options, answer, es }) => ({
  topic,
  options,
  answer,
  ...es,
}))
export const englishMissions: Mission[] = bilingualMissions.map(({ topic, options, answer, en }) => ({
  topic,
  options,
  answer,
  ...en,
}))

export const englishInfo: BodyInfo = {
  Sun: {
    color: info.Sun.color,
    name: 'Sun',
    type: 'Star',
    intro:
      'The Sun is the star that gives us light and warmth. Its gravity keeps the planets circling around it.',
    fact: 'Sunlight takes about 8 minutes to reach Earth.',
    diameter: '1,400,000 km',
    period: '230 million years (Milky Way)',
  },
  Mercury: {
    color: info.Mercury.color,
    name: 'Mercury',
    type: 'Rocky planet',
    intro:
      'Mercury is the smallest planet and the closest to the Sun. Like the Moon, it is covered in craters.',
    fact: 'You would have a birthday every 88 days! That is how long Mercury takes to go around the Sun.',
    diameter: '4,879 km',
    period: '88 days',
  },
  Venus: {
    color: info.Venus.color,
    name: 'Venus',
    type: 'Rocky planet',
    intro: 'Clouds wrap around Venus. Its atmosphere traps so much heat that it is the hottest planet.',
    fact: 'On Venus, the Sun rises in the west because the planet spins the opposite way to Earth.',
    diameter: '12,104 km',
    period: '225 days',
  },
  Earth: {
    color: info.Earth.color,
    name: 'Earth',
    type: 'Rocky planet',
    intro: 'Our home has oceans, continents, and a Moon. It is the only world where we know life exists.',
    fact: 'Water covers almost three quarters of its surface. That is why Earth looks so blue from space!',
    diameter: '12,756 km',
    period: '365.25 days',
  },
  Mars: {
    color: info.Mars.color,
    name: 'Mars',
    type: 'Rocky planet',
    intro: 'Rust in the soil gives Mars its red color. We have sent robots with wheels to explore it.',
    fact: 'Mars is home to Olympus Mons, the biggest volcano in the solar system.',
    diameter: '6,792 km',
    period: '687 days',
  },
  Jupiter: {
    color: info.Jupiter.color,
    name: 'Jupiter',
    type: 'Gas giant',
    intro: 'Jupiter is the biggest planet in the solar system. Its clouds form stripes of many colors.',
    fact: 'The Great Red Spot is a storm wider than Earth.',
    diameter: '142,984 km',
    period: '11.9 years',
  },
  Saturn: {
    color: info.Saturn.color,
    name: 'Saturn',
    type: 'Gas giant',
    intro:
      'Saturn’s rings are wide enough to see through a telescope from Earth. They are mostly made of pieces of ice.',
    fact: 'The rings hold everything from tiny grains of dust to chunks the size of a house.',
    diameter: '120,536 km',
    period: '29.4 years',
  },
  Uranus: {
    color: info.Uranus.color,
    name: 'Uranus',
    type: 'Ice giant',
    intro: 'This blue-green planet has thin, dark rings.',
    fact: 'Uranus spins almost on its side. At its poles, night can last up to 42 years.',
    diameter: '51,118 km',
    period: '84 years',
  },
  Neptune: {
    color: info.Neptune.color,
    name: 'Neptune',
    type: 'Ice giant',
    intro:
      'Neptune is the planet farthest from the Sun. It is very cold there, and its clouds contain methane crystals.',
    fact: 'It has the fastest winds in the solar system. They can blow at more than 2,000 km per hour!',
    diameter: '49,528 km',
    period: '165 years',
  },
  Pluto: {
    color: info.Pluto.color,
    name: 'Pluto',
    type: 'Dwarf planet',
    intro:
      'This world of rock and ice is smaller than our Moon. It lives in a distant region called the Kuiper Belt.',
    fact: 'Photos show a huge heart on Pluto. Part of that heart holds a glacier of frozen nitrogen.',
    diameter: '2,376 km',
    period: '248 years',
  },
  Moon: {
    color: info.Moon.color,
    name: 'Moon',
    type: 'Earth’s moon',
    intro: 'The Moon is our closest neighbor in space. It shines because its surface reflects sunlight.',
    fact: 'On the Moon, you would weigh one sixth of what you weigh on Earth. That is why the astronauts hopped along!',
    diameter: '3,475 km',
    period: '27.3 days',
  },
  Io: {
    color: info.Io.color,
    name: 'Io',
    type: 'Jupiter’s moon',
    intro:
      'This yellow moon is dotted with volcanoes. Jupiter and other moons tug on Io, warming it from the inside.',
    fact: 'Io has hundreds of volcanoes. Some blast material hundreds of kilometers into the sky.',
    diameter: '3,643 km',
    period: '1.77 days',
  },
  Europa: {
    color: info.Europa.color,
    name: 'Europa',
    type: 'Jupiter’s moon',
    intro:
      'From far away, Europa looks like a ball of ice with stripes. Those stripes mark cracks in its surface.',
    fact: 'A salty ocean could hide below the ice, with twice as much water as all of Earth’s oceans put together.',
    diameter: '3,122 km',
    period: '3.55 days',
  },
  Ganymede: {
    color: info.Ganymede.color,
    name: 'Ganymede',
    type: 'Jupiter’s moon',
    intro: 'Ganymede is the biggest moon in the solar system. It is even wider than the planet Mercury!',
    fact: 'It is the only moon known to have its own magnetic field. It is like having a giant magnet inside!',
    diameter: '5,262 km',
    period: '7.15 days',
  },
  Callisto: {
    color: info.Callisto.color,
    name: 'Callisto',
    type: 'Jupiter’s moon',
    intro:
      'This moon of rock and ice is covered in craters. Many formed when asteroids and comets crashed into it.',
    fact: 'Its craters have bright spots. Scientists think the spots are ice on the highest parts.',
    diameter: '4,821 km',
    period: '16.7 days',
  },
  Belt: {
    color: info.Belt.color,
    name: 'Asteroid belt',
    type: 'Solar system region',
    intro: 'Thousands of rocks orbit the Sun between Mars and Jupiter. They are spread far apart.',
    fact: 'The dwarf planet Ceres lives in the belt. It is the biggest object in this region.',
    diameter: 'About 950 km (Ceres)',
    period: '4.6 years (Ceres)',
  },
  ISS: {
    color: info.ISS.color,
    name: 'ISS',
    type: 'Space station',
    intro:
      'The International Space Station is a laboratory that circles Earth. Astronauts from different countries live and do experiments there. Its solar panels turn sunlight into electricity.',
    fact: 'The station circles Earth about 16 times a day. The crew can see about 16 sunrises and just as many sunsets!',
    diameter: '109 m end to end',
    period: 'About 90 minutes',
  },
}
