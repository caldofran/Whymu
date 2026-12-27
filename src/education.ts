import { events } from './astro.ts'
import { englishInfo, englishMissions, info, missions } from './content.ts'
import type { Language } from './language'

type EventText = Pick<(typeof events)[number], 'name' | 'description'>

const totalSolar = 'Total solar eclipse'
const annularSolar = 'Annular solar eclipse'
const totalLunar = 'Total lunar eclipse'
const penumbralLunar = 'Penumbral lunar eclipse'
const mercuryTransit = 'Transit of Mercury'

const englishEventText: Record<string, EventText> = {
  '1999-08-11': {
    name: totalSolar,
    description:
      'The Moon covered the whole Sun for a few minutes along a narrow path across Europe and Asia.',
  },
  '2019-11-11': {
    name: mercuryTransit,
    description: 'From Earth, Mercury looked like a little dark dot crossing in front of the Sun.',
  },
  '2020-12-21': {
    name: 'Great conjunction of Jupiter and Saturn',
    description:
      'The two planets looked almost side by side in the sky, even though they were still far apart in space.',
  },
  '2024-04-08': {
    name: totalSolar,
    description:
      'The Moon’s shadow crossed Mexico, the United States, and Canada. The sky darkened in the middle of the day.',
  },
  '2025-03-14': {
    name: totalLunar,
    description: 'The Moon passed through Earth’s shadow and turned reddish.',
  },
  '2026-02-17': {
    name: annularSolar,
    description: 'From part of Antarctica, people could see a ring of sunlight around the Moon.',
  },
  '2026-03-03': {
    name: totalLunar,
    description:
      'Earth’s shadow covered the whole Moon. Some sunlight passed through Earth’s air and made the Moon look red.',
  },
  '2026-08-12': {
    name: totalSolar,
    description: 'The Moon covered the whole Sun along a path across Greenland, Iceland, and Spain.',
  },
  '2026-08-28': {
    name: 'Partial lunar eclipse',
    description:
      'Almost all of the Moon moved into the darkest part of Earth’s shadow. One edge stayed bright.',
  },
  '2027-02-06': {
    name: annularSolar,
    description:
      'A bright ring will appear around the Moon along a path across southern South America and western Africa.',
  },
  '2027-02-20': {
    name: penumbralLunar,
    description: 'The Moon will pass through the lighter part of Earth’s shadow and get a little dimmer.',
  },
  '2027-07-18': {
    name: penumbralLunar,
    description:
      'Earth’s shadow will barely brush the Moon. The change in brightness will be too small to see with your eyes alone.',
  },
  '2027-08-02': {
    name: totalSolar,
    description:
      'The Moon will cover the whole Sun along a path across southern Spain and northern Africa. In Egypt, it will last more than six minutes.',
  },
  '2027-08-17': {
    name: penumbralLunar,
    description: 'One side of the Moon will dim a little as it enters the lighter part of Earth’s shadow.',
  },
  '2029-06-26': {
    name: totalLunar,
    description:
      'The whole Moon will be inside the darkest part of Earth’s shadow for more than an hour and a half.',
  },
  '2032-11-13': {
    name: mercuryTransit,
    description: 'Mercury will again look like a little dark dot crossing the face of the Sun.',
  },
}

const englishEvents = events.map((event) => ({
  ...event,
  ...englishEventText[new Date(event.time).toISOString().slice(0, 10)],
}))

const milestoneText: ({ time: number } & Record<Language, EventText>)[] = [
  // 12:40 a.m. CST: https://historycollection.jsc.nasa.gov/JSCHistoryPortal/history/roundups/issues/98-12-04.pdf
  {
    time: Date.parse('1998-11-20T06:40:00Z'),
    es: {
      name: 'Despega Zarya',
      description:
        'Un cohete llevó al espacio a Zarya, la primera pieza de la estación. Las demás piezas se irían uniendo allí arriba.',
    },
    en: {
      name: 'Zarya lifts off',
      description:
        'A rocket carried Zarya, the station’s first piece, into space. Other pieces would be added up there.',
    },
  },
  // 3:21 a.m. CST: https://www3.nasa.gov/centers/johnson/news/station/2000/iss00-48.html
  {
    time: Date.parse('2000-11-02T09:21:00Z'),
    es: {
      name: 'Llega la Expedición 1',
      description:
        'La nave Soyuz se unió a la estación. Sus tres tripulantes fueron los primeros en vivir y trabajar allí.',
    },
    en: {
      name: 'Expedition 1 arrives',
      description:
        'The Soyuz spacecraft docked with the station. Its three crew members were the first to live and work there.',
    },
  },
  // Feb. 9, 11:06 p.m. CST: https://www.nasa.gov/international-space-station/space-station-facts-and-figures/
  // https://www.nasa.gov/mission/sts-130/
  {
    time: Date.parse('2010-02-10T05:06:00Z'),
    es: {
      name: 'Llega la cúpula',
      description:
        'El transbordador Endeavour llevó la cúpula de siete ventanas. Desde allí, los astronautas pueden mirar la Tierra y manejar el brazo robótico.',
    },
    en: {
      name: 'The Cupola arrives',
      description:
        'Space shuttle Endeavour brought the seven-window Cupola. Astronauts can look down at Earth and control the station’s robotic arm from there.',
    },
  },
]

const educationByLanguage = {
  es: {
    info,
    missions,
    events,
    milestones: milestoneText.map(({ time, es }) => ({ time, ...es })),
  },
  en: {
    info: englishInfo,
    missions: englishMissions,
    events: englishEvents,
    milestones: milestoneText.map(({ time, en }) => ({ time, ...en })),
  },
}

export function education(lang: Language) {
  return educationByLanguage[lang]
}
