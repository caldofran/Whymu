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
  topic?: 'ISS'
  question: string
  options: (Id | 'ISS')[]
  answer: Id | 'ISS'
  explanation: string
}

type MissionText = Pick<Mission, 'question' | 'explanation'>

const bilingualMissions: (Pick<Mission, 'options' | 'answer' | 'topic'> & Record<Language, MissionText>)[] =
  [
    {
      options: ['Earth', 'Mercury', 'Venus'],
      answer: 'Mercury',
      es: {
        question: '¿Dónde soplarías las velas de tu cumpleaños cada 88 días?',
        explanation:
          'Un año es el tiempo que un planeta tarda en dar una vuelta al Sol. Mercurio lo consigue en solo 88 días.',
      },
      en: {
        question: 'Where would you blow out your birthday candles every 88 days?',
        explanation:
          'A year is the time a planet takes to go around the Sun. Mercury does it in just 88 days.',
      },
    },
    {
      options: ['Mercury', 'Mars', 'Venus'],
      answer: 'Venus',
      es: {
        question: 'La nave registra el mayor calor en la superficie de un planeta. ¿Dónde ha aterrizado?',
        explanation:
          'La atmósfera de Venus atrapa tanto calor que su superficie supera en temperatura a la de Mercurio.',
      },
      en: {
        question: 'Your spaceship measures the hottest surface of any planet. Where has it landed?',
        explanation: 'Venus’s atmosphere traps so much heat that its surface is hotter than Mercury’s.',
      },
    },
    {
      options: ['Mars', 'Earth', 'Venus'],
      answer: 'Mars',
      es: {
        question: '¿En qué planeta fotografiarías el volcán más grande del sistema solar?',
        explanation: 'El volcán se llama monte Olimpo y se encuentra en Marte.',
      },
      en: {
        question: 'On which planet could you take a photo of the biggest volcano in the solar system?',
        explanation: 'The volcano is called Olympus Mons, and it is on Mars.',
      },
    },
    {
      options: ['Saturn', 'Jupiter', 'Neptune'],
      answer: 'Jupiter',
      es: {
        question: 'Ves una tormenta roja tan ancha que la Tierra cabría dentro. ¿En qué planeta está?',
        explanation: 'Esa tormenta de las nubes de Júpiter se llama Gran Mancha Roja.',
      },
      en: {
        question: 'You see a red storm so wide that Earth could fit inside it. Which planet is it on?',
        explanation: 'That storm in Jupiter’s clouds is called the Great Red Spot.',
      },
    },
    {
      options: ['Uranus', 'Jupiter', 'Saturn'],
      answer: 'Saturn',
      es: {
        question:
          'Ves anillos anchos hechos de hielo, con trozos del tamaño de casas. ¿A qué planeta pertenecen?',
        explanation: 'Los anillos de Saturno contienen desde polvo hasta grandes bloques de hielo.',
      },
      en: {
        question:
          'You see wide rings made of ice, with chunks the size of houses. Which planet do they belong to?',
        explanation: 'Saturn’s rings contain everything from dust to big blocks of ice.',
      },
    },
    {
      options: ['Uranus', 'Neptune', 'Saturn'],
      answer: 'Uranus',
      es: {
        question: '¿Qué planeta gira casi tumbado, como una peonza de lado?',
        explanation: 'Urano está tan inclinado que en sus polos la noche puede durar hasta 42 años.',
      },
      en: {
        question: 'Which planet spins almost on its side, like a tilted spinning top?',
        explanation: 'Uranus is tilted so far that night can last up to 42 years at its poles.',
      },
    },
    {
      options: ['Jupiter', 'Neptune', 'Mars'],
      answer: 'Neptune',
      es: {
        question: 'Tu medidor de viento supera los 2.000 km por hora. ¿Qué planeta estás visitando?',
        explanation: 'Neptuno tiene los vientos más rápidos del sistema solar.',
      },
      en: {
        question: 'Your wind meter reads more than 2,000 km per hour. Which planet are you visiting?',
        explanation: 'Neptune has the fastest winds in the solar system.',
      },
    },
    {
      options: ['Europa', 'Moon', 'Pluto'],
      answer: 'Pluto',
      es: {
        question: 'La cámara de la nave encuentra un corazón gigante con un glaciar. ¿Dónde lo ha visto?',
        explanation:
          'Una de las dos mitades del corazón de Plutón contiene un gran glaciar de nitrógeno congelado.',
      },
      en: {
        question: 'Your spaceship camera spots a giant heart with a glacier. Where is it?',
        explanation: 'One half of Pluto’s heart holds a huge glacier of frozen nitrogen.',
      },
    },
    {
      options: ['Io', 'Europa', 'Callisto'],
      answer: 'Io',
      es: {
        question: '¿En qué luna de Júpiter verías cientos de volcanes?',
        explanation:
          'La gravedad de Júpiter y de otras lunas calienta a Ío por dentro y alimenta sus volcanes.',
      },
      en: {
        question: 'On which of Jupiter’s moons could you see hundreds of volcanoes?',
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
        explanation:
          'El océano bajo el hielo de Europa podría tener el doble de agua que los océanos de la Tierra juntos.',
      },
      en: {
        question: 'On which moon would you look for a salty ocean hidden under a layer of cracked ice?',
        explanation:
          'The ocean under Europa’s ice could hold twice as much water as all of Earth’s oceans put together.',
      },
    },
    {
      options: ['Callisto', 'Europa', 'Ganymede'],
      answer: 'Ganymede',
      es: {
        question: '¿Cuál es la única luna conocida que tiene su propio campo magnético?',
        explanation: 'Ganímedes tiene un campo magnético propio y es la luna más grande del sistema solar.',
      },
      en: {
        question: 'Which is the only moon known to have its own magnetic field?',
        explanation: 'Ganymede has its own magnetic field and is the biggest moon in the solar system.',
      },
    },
    {
      topic: 'ISS',
      options: ['Moon', 'ISS', 'Mars'],
      answer: 'ISS',
      es: {
        question: '¿Dónde harías un experimento en un laboratorio mientras flotas?',
        explanation:
          'En la ISS, los astronautas viven y hacen experimentos. Allí flotan junto con sus instrumentos mientras la estación gira alrededor de la Tierra.',
      },
      en: {
        question: 'Where could you do an experiment in a laboratory while floating?',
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
        explanation:
          'La ISS tarda unos 90 minutos en dar una vuelta a la Tierra. ¡Hace unas 16 vueltas al día!',
      },
      en: {
        question: 'The ISS just made one trip around a planet in about 90 minutes. Which planet was it?',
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
        explanation:
          'Los paneles solares de la ISS convierten la luz del Sol en electricidad para la estación.',
      },
      en: {
        question: 'What shines on the panels that give the ISS electricity?',
        explanation: 'The ISS solar panels turn light from the Sun into electricity for the station.',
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
