// The two languages share the same structure, depth and answer IDs.
export const anatomy = {
  sources: {
    bones: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb',
    muscles: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs',
    motion: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements',
  },
  answer: 'together',
  es: {
    depths: {
      discover: {
        title: 'Descubre',
        prompt: 'Dobla el codo con el botón +. ¿Qué parte del brazo se acerca al hombro?',
      },
      explore: {
        title: 'Explora',
        prompt: 'Compara la postura inicial con el codo doblado. Con el codo quieto, cambia entre huesos y músculos. ¿Qué ves en cada capa?',
      },
      investigate: {
        title: 'Investiga',
        prompt: 'Predice qué huesos se moverán. Deja los huesos visibles y mantén el mismo punto de vista. Cambia solo el giro del codo y comprueba tu idea.',
      },
    },
    parts: {
      skin: 'Esta cubierta dibuja el contorno del brazo. Su forma es aproximada.',
      humerus: 'El húmero va del hombro al codo. En este modelo se queda quieto cuando doblas el codo.',
      radius: 'El radio es uno de los dos huesos del antebrazo. Está del lado del pulgar cuando la palma mira hacia delante.',
      ulna: 'El cúbito es uno de los dos huesos del antebrazo. Su extremo forma la punta del codo.',
      biceps: 'El bíceps está delante del brazo, por encima del codo. Ayuda a doblar el codo al tirar del radio.',
      triceps: 'El tríceps está detrás del brazo, por encima del codo. Ayuda a estirar el codo al tirar del cúbito.',
    },
    modelObservation: {
      start: 'El radio y el cúbito están en la postura inicial. El húmero sigue fijo.',
      bent: 'El radio y el cúbito han girado {angle}° desde el inicio. El húmero sigue fijo.',
      surface: 'La cubierta tapa los huesos. Ocúltala para mirar dentro.',
      hidden: 'Activa la capa Huesos para observar los tres huesos.',
    },
    challenge: {
      title: 'Dos huesos en movimiento',
      prediction: '¿Qué harán el radio y el cúbito cuando dobles el codo del modelo?',
      options: { together: 'Los dos girarán juntos', still: 'Uno girará y el otro quedará quieto' },
      observation: 'Deja visibles los huesos y oculta los músculos y la cubierta. Compara el giro en 0° y 60° sin girar la vista. Mira el radio y el cúbito.',
      question: '¿Qué observaste?',
      clue: 'Busca los dos huesos que van del codo a la muñeca. Fíjate en qué les pasa mientras cambias el giro.',
      retry: 'Mira otra vez el antebrazo. ¿Puedes encontrar un hueso del antebrazo que se quede quieto mientras doblas el codo?',
      explanation: 'Los dos huesos del antebrazo giran juntos al doblar el codo del modelo. El húmero queda quieto. Al girar la palma en un brazo real, el radio también puede cruzarse sobre el cúbito.',
    },
  },
  en: {
    depths: {
      discover: {
        title: 'Discover',
        prompt: 'Use the + button to bend the elbow. Which part of the arm moves closer to the shoulder?',
      },
      explore: {
        title: 'Explore',
        prompt: 'Compare the starting pose with a bent elbow. With the elbow still, switch between bones and muscles. What can you see in each layer?',
      },
      investigate: {
        title: 'Investigate',
        prompt: 'Predict which bones will move. Keep the bones visible and use the same viewpoint. Change only the elbow rotation and test your idea.',
      },
    },
    parts: {
      skin: 'This shell shows the outline of the arm. Its shape is approximate.',
      humerus: 'The humerus runs from the shoulder to the elbow. It stays still when you bend the elbow in this model.',
      radius: 'The radius is one of two bones in the forearm. It is on the thumb side when the palm faces forward.',
      ulna: 'The ulna is one of two bones in the forearm. Its end forms the point of the elbow.',
      biceps: 'The biceps sits at the front of the upper arm. It helps bend the elbow by pulling on the radius.',
      triceps: 'The triceps sits at the back of the upper arm. It helps straighten the elbow by pulling on the ulna.',
    },
    modelObservation: {
      start: 'The radius and ulna are in the starting pose. The humerus stays fixed.',
      bent: 'The radius and ulna have turned {angle}° from the start. The humerus stays fixed.',
      surface: 'The surface covers the bones. Hide it to look inside.',
      hidden: 'Show the Bones layer to observe the three bones.',
    },
    challenge: {
      title: 'Two bones on the move',
      prediction: 'What will the radius and ulna do when you bend the model’s elbow?',
      options: { together: 'Both will turn together', still: 'One will turn and one will stay still' },
      observation: 'Show the bones and hide the muscles and surface. Compare 0° and 60° of rotation from the same viewpoint. Watch the radius and the ulna.',
      question: 'What did you observe?',
      clue: 'Find the two bones that run from elbow to wrist. Watch what happens to them as you change the rotation.',
      retry: 'Look at the forearm again. Can you find a forearm bone that stays still as you bend the elbow?',
      explanation: 'The two forearm bones turn together as you bend the model’s elbow. The humerus stays still. When you turn your palm in a real arm, the radius can also cross over the ulna.',
    },
  },
} as const
