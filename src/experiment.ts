import type { Language } from './language'

type GravityExperimentText = {
  title: string
  prompt: string
  clue: string
  observation: string
  explanation: string
  discovery: string
}

export const gravityExperiment = {
  source: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html',
  surfaceGravity: { earth: 9.8, moon: 1.62 },
  es: {
    title: '¿Y si sostuvieras una roca en la Luna?',
    prompt: 'Imagina que sostienes esta roca sin moverla. ¿Cuánto pesará en la Luna?',
    clue: 'El peso depende de cuánto tira la gravedad de la roca. ¿Dónde crees que la gravedad tira más?',
    observation: 'En la Luna, la roca pesa cerca de una sexta parte de lo que pesa en la Tierra.',
    explanation: 'La roca tiene la misma masa. En la Luna, la gravedad tira de ella con menos fuerza.',
    discovery: 'El peso de una roca en la Luna',
  },
  en: {
    title: 'What if you held a rock on the Moon?',
    prompt: 'Imagine holding this rock still. How much will it weigh on the Moon?',
    clue: 'The weight depends on how hard gravity pulls on the rock. Where do you think it pulls harder?',
    observation: 'On the Moon, the rock weighs about one-sixth as much as it does on Earth.',
    explanation: 'The rock has the same mass. On the Moon, gravity pulls on it less strongly.',
    discovery: 'A rock’s weight on the Moon',
  },
} satisfies { source: string; surfaceGravity: Record<'earth' | 'moon', number> } &
  Record<Language, GravityExperimentText>
