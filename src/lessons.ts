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
        turn: 'Mira la ventana del faro. A medianoche está en el centro de la mitad oscura.',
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
        turn: 'Look at the lighthouse window. At midnight the lighthouse is in the middle of the dark half.',
        choose: 'Choose the sky you will see from the house.',
        sky: 'It’s midnight at the lighthouse. Look at the sky that appeared at the house. What would you change?',
      },
      options: { day: 'Day sky', night: 'Night sky' },
      finding: 'Earth spins. As our house turns away from the light, day begins at the lighthouse. The Sun keeps shining.',
      show: 'I’ll be the lighthouse. Wake me up as you go to sleep.',
    },
  },
]
