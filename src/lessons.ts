// Model coordinates and scoring live in the native simulations. The keys below
// identify observations and choices independently of language and screen order.
interface Script {
  title: string
  question: string
  action: string
  caption: string
  stops: string[]
  observations: Record<string, string>
  challenge: string
  prediction?: string
  hints: [string, string]
  feedback: Record<string, string>
  options: Record<string, string>
  finding: string
  show: string
}

interface Lesson {
  id: string
  version: number
  sources: string[]
  es: Script
  en: Script
}

export const lessons: Lesson[] = [
  {
    id: 'solar.light.home',
    version: 1,
    sources: ['https://science.nasa.gov/earth/facts/'],
    es: {
      title: 'Día y noche',
      question: '¿Puedes hacer que anochezca sin apagar el Sol?',
      action: 'Gira la Tierra. Mira la ventana de la casa.',
      caption: 'Demostración sin escala · Tierra sin inclinación',
      stops: ['Mediodía', 'Anochecer', 'Medianoche', 'Amanecer'],
      observations: {
        noon: 'El Sol está alto en el cielo de la casa. El faro está al otro lado de la Tierra.',
        sunset: 'El Sol toca el horizonte. La casa está saliendo de la luz. ¿Qué pasa en el faro?',
        midnight: 'La casa mira hacia la oscuridad. En el faro es mediodía. El Sol sigue brillando.',
        sunrise: 'La casa vuelve a entrar en la luz. En el faro empieza la noche.',
      },
      challenge: 'Deja el faro a medianoche. ¿Qué verá la casa?',
      hints: ['Sigue las dos marcas. ¿Cuál mira al Sol?', 'Gira hasta que la Tierra quede entre el faro y el Sol. Mira dónde está la casa.'],
      feedback: {
        turn: 'Mira el faro en el globo. A medianoche queda en el centro del lado oscuro.',
        choose: 'Elige qué cielo se verá desde la casa.',
        sky: 'El faro ya está a medianoche. Mira el cielo que apareció en la casa. ¿Qué cambiarías?',
      },
      options: { day: 'Cielo de día', night: 'Cielo de noche' },
      finding: 'La Tierra gira. Cuando nuestra casa se aleja de la luz, en el faro empieza el día. El Sol sigue brillando.',
      show: 'Yo seré el faro. Haz que me despierte cuando tú te vas a dormir.',
    },
    en: {
      title: 'Day and night',
      question: 'Can you make it night without turning off the Sun?',
      action: 'Spin Earth. Watch the window of the house.',
      caption: 'Demonstration · No tilt · Not to scale',
      stops: ['Noon', 'Sunset', 'Midnight', 'Sunrise'],
      observations: {
        noon: 'The Sun is high above the house. The lighthouse is on the other side of Earth.',
        sunset: 'The Sun touches the horizon. The house is leaving the light. What happens at the lighthouse?',
        midnight: 'The house faces the dark. It’s noon at the lighthouse. The Sun is still shining.',
        sunrise: 'The house turns back into the light. Night begins at the lighthouse.',
      },
      challenge: 'Make it midnight at the lighthouse. What will the house see?',
      hints: ['Follow both marks. Which one faces the Sun?', 'Turn until Earth is between the lighthouse and the Sun. Where is the house?'],
      feedback: {
        turn: 'Find the lighthouse on the globe. At midnight it’s in the middle of the dark side.',
        choose: 'Choose the sky you will see from the house.',
        sky: 'It’s midnight at the lighthouse. Look at the sky that appeared at the house. What would you change?',
      },
      options: { day: 'Day sky', night: 'Night sky' },
      finding: 'Earth spins. As our house turns away from the light, day begins at the lighthouse. The Sun keeps shining.',
      show: 'I’ll be the lighthouse. Wake me up as you go to sleep.',
    },
  },
  {
    id: 'solar.moon.views',
    version: 1,
    sources: ['https://science.nasa.gov/moon/moon-phases/', 'https://science.nasa.gov/moon/eclipses/'],
    es: {
      title: 'Las fases de la Luna',
      question: '¿Cómo hacemos una Luna llena?',
      action: 'Lleva la Luna a la derecha de la Tierra. Mira las dos ventanas.',
      caption: 'Demostración sin escala · Sin eclipses',
      stops: ['Luna nueva', 'Cuarto creciente', 'Luna llena', 'Cuarto menguante'],
      observations: {
        new: 'Vemos la parte oscura. El Sol ilumina el otro lado de la Luna.',
        first: 'Ves medio disco. Si avanzas un paso, ¿verás más luz o menos?',
        full: 'Ves un círculo lleno de luz. Busca la parte oscura de la bola en la otra ventana. Aquí la Luna pasa por encima o por debajo de la sombra de la Tierra.',
        last: 'También ves medio disco. Avanza un paso. ¿Qué pasa con la parte brillante?',
        fullHalf: 'El Sol ilumina media bola. Desde la Tierra ves toda esa mitad. Señala la parte que queda escondida. Aquí la Luna pasa por encima o por debajo de la sombra de la Tierra.',
        fullWhole: 'Desde la Tierra parece toda. Mira la bola desde el espacio. ¿Llega la luz al otro lado? Aquí la Luna pasa por encima o por debajo de la sombra de la Tierra.',
      },
      prediction: 'Cuando veas luna llena, ¿cuánta bola iluminará el Sol?',
      challenge: 'Deja medio disco brillante en la ventana de la Tierra.',
      hints: ['Sigue los rayos del Sol. ¿Qué mitad de la bola recibe luz?', 'Mira desde la Tierra. Busca un lugar donde veas parte de cada mitad por igual.'],
      feedback: {
        new: 'Apenas se ve luz. Prueba un paso hacia un lado.',
        full: 'Vemos el disco entero iluminado. Prueba un paso hacia un lado.',
      },
      options: {
        half: 'Media bola',
        whole: 'Toda la bola',
      },
      finding: 'El Sol ilumina media bola. Al moverse la Luna vemos más o menos de esa mitad. Así cambian las fases, incluso sin la sombra de la Tierra.',
      show: 'Reta a alguien a encontrar la otra posición que también deja medio disco brillante.',
    },
    en: {
      title: 'Moon phases',
      question: 'How can we make a full Moon?',
      action: 'Move the Moon to the right of Earth. Watch both windows.',
      caption: 'Demonstration · Not to scale · No eclipses',
      stops: ['New Moon', 'First quarter', 'Full Moon', 'Third quarter'],
      observations: {
        new: 'We see the dark part. The Sun lights the other side of the Moon.',
        first: 'You see half a disc. If you move one step forward, will you see more light or less?',
        full: 'You see a bright circle. Find the dark part of the ball in the other window. Here the Moon passes above or below Earth’s shadow.',
        last: 'You see half a disc here too. Move one step forward. What happens to the bright part?',
        fullHalf: 'The Sun lights half the ball. From Earth you see all of that half. Point to the part that stays hidden. Here the Moon passes above or below Earth’s shadow.',
        fullWhole: 'From Earth it looks like the whole ball. Look at it from space. Does light reach the other side? Here the Moon passes above or below Earth’s shadow.',
      },
      prediction: 'At full Moon, how much of the ball will the Sun light?',
      challenge: 'Make half the disc bright in the Earth window.',
      hints: ['Follow the Sun’s rays. Which half of the ball gets light?', 'Look from Earth. Find a spot where you see equal parts of both halves.'],
      feedback: {
        new: 'It’s almost dark. Try one step to the side.',
        full: 'The whole disc looks bright. Try one step to the side.',
      },
      options: {
        half: 'Half the ball',
        whole: 'The whole ball',
      },
      finding: 'The Sun lights half the ball. As the Moon moves we see more or less of that half. That’s how phases change, even without Earth’s shadow.',
      show: 'Challenge someone to find the other position that also makes half the disc bright.',
    },
  },
]
