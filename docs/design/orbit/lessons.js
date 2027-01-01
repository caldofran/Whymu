const units = [
  ['light', 'La luz y el día', 'Light and day', 'sun'],
  ['year', 'El viaje de la Tierra', 'Earth’s journey', 'earth'],
  ['luna', 'La Luna y sus fases', 'The Moon and its phases', 'moon'],
  ['worlds', 'Los ocho planetas', 'The eight planets', 'jupiter'],
  ['rings', 'El caso de Saturno', 'The case of Saturn', 'space'],
  ['cosmos', 'Hasta la Vía Láctea', 'Out to the Milky Way', 'galaxy'],
]
const sources = {
  sun: 'https://science.nasa.gov/sun/facts/',
  earth: 'https://science.nasa.gov/earth/facts/',
  moon: 'https://science.nasa.gov/moon/moon-phases/',
  eclipse: 'https://science.nasa.gov/moon/eclipses/',
  solar: 'https://science.nasa.gov/solar-system/solar-system-facts/',
  sizes: 'https://science.nasa.gov/solar-system/planet-sizes-and-locations-in-our-solar-system/',
  saturn: 'https://science.nasa.gov/saturn/facts/',
  hubble: 'https://science.nasa.gov/photojournal/saturns-rings-edge-on/',
  optics: 'https://science.nasa.gov/mission/hubble/observatory/design/',
  iss: 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/',
  stars: 'https://science.nasa.gov/universe/stars/',
  galaxy: 'https://science.nasa.gov/universe/galaxies/',
}
const lessons = []
function lesson(meta, es, en) {
  const [id, pic, mode, key, ref, options] = meta.split(' ')
  function parse(s) {
    let [title, hook, idea, a, left, b, right, q, answers, hint, why] = s.split('|')
    if (s.split('|').length !== 11) throw Error(id + ' fields')
    return { title, hook, idea, a, left, b, right, q, answers: answers.split('~'), hint, why }
  }
  const n = lessons.length,
    unit = units[Math.floor(n / 5)][0]
  lessons.push({
    id,
    unit,
    pic,
    mode,
    correct: [...key].map(Number),
    source: ref,
    images: options?.split(','),
    es: parse(es),
    en: parse(en),
  })
}
lesson(
  'star sun pick 1 sun earth,sun,moon',
  'El Sol es una estrella|¿De dónde viene la luz del día?|Una *estrella* produce su propia luz. El Sol es la estrella más cercana a la Tierra. Parte de su luz llega hasta nosotros.|En el Sol|En el centro del Sol se libera energía. Su superficie brilla y envía luz en todas direcciones.|En la Tierra|Una parte de esa luz ilumina nuestro planeta. Así podemos ver las cosas durante el día.|¿Cuál de estos tres produce su propia luz visible?|La Tierra~El Sol~La Luna|Busca la estrella que ilumina a los otros dos.|El Sol emite luz. La Tierra y la Luna reflejan parte de la que reciben.',
  'The Sun is a star|Where does daylight come from?|A *star* makes its own light. The Sun is the closest star to Earth. Some of its light reaches us.|At the Sun|Energy is released in the Sun’s core. Its surface glows and sends light in all directions.|On Earth|Some of that light reaches our planet. It lets us see things during the day.|Which one produces its own visible light?|Earth~The Sun~The Moon|Find the star that lights up the other two.|The Sun gives off light. Earth and the Moon reflect some of the light they receive.',
)
lesson(
  'reflection moon choose 2 moon',
  'La luz que rebota|¿Por qué brilla la Luna?|Cuando la luz llega a una superficie, parte puede rebotar. Eso se llama *reflexión*. La Luna refleja luz del Sol.|Luz que llega|La luz viaja del Sol a la superficie de la Luna. Sigue la flecha amarilla.|Luz que vuelve|Parte de esa luz rebota hacia la Tierra. Así vemos la Luna desde aquí.|Una roca de la Luna se ve brillante al sol. ¿Por qué?|Es una estrella~Fabrica luz~Refleja luz|Piensa en una pared iluminada por una linterna.|Podemos ver una roca iluminada porque parte de la luz que recibe llega a nuestros ojos.',
  'Light bounces back|Why does the Moon shine?|When light hits a surface, some can bounce back. We call this *reflection*. The Moon reflects sunlight.|Incoming light|Light travels from the Sun to the Moon’s surface. Follow the yellow arrow.|Reflected light|Some light bounces toward Earth. That is how we see the Moon from here.|A rock on the Moon looks bright in sunlight. Why?|It is a star~It makes light~It reflects light|Think about shining a flashlight on a wall.|We see a sunlit rock because some of the light it receives reaches our eyes.',
)
lesson(
  'shadow moon choose 0 eclipse',
  'Cómo nace una sombra|¿Qué pasa si algo tapa la luz?|La luz viaja en línea recta. Cuando encuentra algo opaco, como una pelota, queda una zona detrás a la que no llega luz directa. Es la *sombra*.|Sin pelota|Los rayos de la linterna llegan a la pared. El centro queda iluminado.|Con pelota|La pelota bloquea algunos rayos. La mancha oscura aparece al otro lado de la pelota.|La luz llega desde la izquierda. ¿Dónde queda la sombra de la pelota?|A la derecha~A la izquierda~Dentro de la luz|Sigue un rayo hasta donde choca con la pelota.|La sombra está al lado opuesto de la fuente de luz. También ocurre con planetas y lunas.',
  'How shadows form|What if something blocks the light?|Light travels in straight lines. When it meets an opaque object like a ball, there is a region behind it with no direct light. That is a *shadow*.|No ball|The flashlight beams reach the wall. The middle of the wall is bright.|With a ball|The ball blocks some light. A dark patch forms on the far side of the ball.|Light travels from the left. Where is the ball’s shadow?|On the right~On the left~Inside the light|Follow a ray until it hits the ball.|The shadow lies on the side away from the light source. This happens with planets and moons too.',
)
lesson(
  'day earth choose 1 earth',
  'Día y noche|¿Por qué oscurece si el Sol sigue brillando?|El Sol ilumina una mitad de la Tierra. En esa mitad es de *día*. En la otra, la propia Tierra impide que llegue la luz directa y es de noche.|Aquí es de día|El punto marca una ciudad. Ahora está en la mitad iluminada de la Tierra.|Aquí es de noche|El planeta ha girado media vuelta. La misma ciudad está ahora en la mitad oscura.|Mientras en tu ciudad es mediodía, ¿qué ocurre al otro lado del planeta?|También es mediodía~Es de noche~Se apaga el Sol|Imagina dos puntos opuestos en una pelota iluminada.|La Tierra tiene una cara de día y otra de noche al mismo tiempo.',
  'Day and night|Why does it get dark if the Sun keeps shining?|The Sun lights up half of Earth. That side has *daytime*. On the other side, Earth itself blocks direct sunlight, so it is night.|Day here|The dot marks a city. It is now on the sunlit half of Earth.|Night here|The planet has made half a turn. The same city is on the dark half now.|When it is noon in your city, what is happening on the opposite side of Earth?|It is noon too~It is night~The Sun switches off|Imagine two opposite dots on a ball in the light.|Earth has a day side and a night side at the same time.',
)
lesson(
  'spin earth order 201 earth',
  'Una vuelta en un día|¿Cómo vuelve a salir el Sol?|La Tierra gira sobre sí misma. Ese giro se llama *rotación*. De un mediodía al siguiente pasan unas 24 horas.|Mediodía|La ciudad está frente al Sol. Mientras gira la Tierra, esa ciudad viaja con ella.|Medianoche|Unas 12 horas después, la ciudad queda de espaldas al Sol. Al seguir girando volverá la luz.|Ordena lo que vive esa ciudad a partir del amanecer.|Mediodía~Anochecer~Amanecer|Empieza cuando llega la luz. Después el Sol se ve alto y más tarde se oculta.|La rotación lleva a la ciudad de la mañana al mediodía, la tarde y la noche.',
  'A spin in a day|How does the Sun rise again?|Earth spins. This is called *rotation*. From one noon to the next, about 24 hours pass.|Noon|The city faces the Sun. As Earth spins, the city goes along with it.|Midnight|About 12 hours later the city faces away. Keep spinning and light returns.|Order the events in that city, starting at sunrise.|Noon~Sunset~Sunrise|Start with the first light. The Sun looks high later, then disappears.|Rotation takes a city through morning, noon, evening and night.',
)
lesson(
  'orbit earth choose 2 earth',
  'Un camino invisible|¿Por dónde viaja la Tierra?|Mientras gira, la Tierra también viaja alrededor del Sol. El camino que sigue se llama *órbita*. Dibujamos una línea para imaginarlo.|Punto de partida|La Tierra está a un lado del Sol. La línea marca el recorrido completo.|Media órbita|Ahora está al otro lado. El Sol queda en el interior del camino. La línea es una ayuda del dibujo.|Si borramos la línea del dibujo, ¿qué hará la Tierra?|Se detendrá~Caerá en una vía~Seguirá su órbita|La línea sirve para mostrar algo que no podemos ver.|Una órbita es el camino que recorre un cuerpo. No necesita raíles.',
  'An invisible path|Where does Earth travel?|While it spins, Earth also travels around the Sun. Its path is called an *orbit*. We draw a line to picture it.|Start|Earth is on one side of the Sun. The line marks its full path.|Half an orbit|Now it is on the other side. The Sun is inside the path. The line helps us see the path.|If we erase the drawn line, what will Earth do?|Stop moving~Land on a track~Keep orbiting|The line shows something we cannot see.|An orbit is the path an object follows. It needs no rails.',
)
lesson(
  'motions earth choose 0 earth',
  'Dos movimientos a la vez|¿Girar y viajar son lo mismo?|Imagina una peonza que gira mientras recorre una mesa. La Tierra rota sobre sí misma y se desplaza alrededor del Sol. Ese viaje se llama *traslación*.|Rotación|Mira la flecha junto a la Tierra. Señala cómo gira alrededor de su propio eje.|Traslación|Ahora sigue el camino grande. La Tierra entera viaja alrededor del Sol.|¿Qué movimiento lleva tu ciudad del día a la noche?|Rotación~Traslación~Los anillos|Recuerda qué hace que tu ciudad deje de mirar hacia el Sol.|La rotación cambia la cara que recibe luz. La traslación lleva al planeta por su órbita.',
  'Two motions at once|Is spinning the same as travelling?|Think of a spinning top moving across a table. Earth spins and travels around the Sun. This trip is called *revolution*.|Rotation|Look at the arrow next to Earth. It shows how Earth spins around its own axis.|Revolution|Now follow the bigger path. The whole planet travels around the Sun.|Which motion takes your city from day to night?|Rotation~Revolution~The rings|Recall what turns your city away from the Sun.|Rotation changes which side gets sunlight. Revolution carries the planet along its orbit.',
)
lesson(
  'year earth choose 1 earth',
  'La medida de un año|¿Qué celebra cada cumpleaños?|Un *año terrestre* es el tiempo que tarda la Tierra en completar una órbita alrededor del Sol. Son unos 365 días y un poquito más.|Medio año|Tras unos seis meses, la Tierra ha recorrido aproximadamente la mitad del camino.|Un año|La Tierra vuelve a la zona de partida tras recorrer la órbita completa.|De tu quinto a tu octavo cumpleaños, ¿cuántas vueltas al Sol has dado?|Una~Tres~365 vueltas|Cada año corresponde a una vuelta completa.|En tres años la Tierra completa unas tres órbitas. Durante cada una gira muchas veces sobre sí misma.',
  'Measuring a year|What does a birthday mark?|One *Earth year* is the time Earth takes to orbit the Sun once. It lasts about 365 days and a little more.|Half a year|After about six months, Earth has travelled roughly halfway around its path.|One year|Earth comes back to the starting area after a full orbit.|How many trips around the Sun do you make from your fifth to your eighth birthday?|One~Three~365 trips|Each year is one full trip.|In three years Earth makes about three orbits. It spins many times during each one.',
)
lesson(
  'axis earth choose 2 earth',
  'La Tierra está inclinada|¿Por qué cambia el calor a lo largo del año?|El *eje* es la línea imaginaria entre los polos alrededor de la que gira la Tierra. Está inclinado. Al viajar alrededor del Sol, ese eje sigue apuntando casi en la misma dirección.|En junio|El extremo norte del eje se inclina hacia el Sol. En el norte, la luz llega más directa.|En diciembre|La Tierra está al otro lado. El eje conserva su dirección y el sur recibe luz más directa.|¿Qué se mantiene casi igual al pasar de junio a diciembre?|El lado que mira al Sol~Las horas de luz~La dirección del eje|Compara la línea que une los polos en los dos dibujos.|El eje conserva casi la misma dirección mientras la Tierra recorre su órbita.',
  'Earth is tilted|Why does the warmth change during the year?|The *axis* is an imaginary line through the poles. Earth spins around this tilted line. The axis keeps pointing in nearly the same direction as Earth orbits.|In June|The north end of the axis tilts toward the Sun. Sunlight hits the north more directly.|In December|Earth is on the other side. The axis still points the same way. The south gets more direct light.|What stays nearly the same from June to December?|The side facing the Sun~Hours of daylight~The axis direction|Compare the line through the poles in both pictures.|The axis points in nearly the same direction as Earth goes around its orbit.',
)
lesson(
  'seasons earth choose 0 earth',
  'Estaciones opuestas|¿Puede ser verano e invierno a la vez?|Cada mitad de la Tierra, norte o sur, es un *hemisferio*. Cuando uno se inclina hacia el Sol, recibe luz más directa durante más horas. Allí llega el verano.|Norte en verano|En junio, Madrid tiene días largos. En Buenos Aires, al sur, son cortos.|Sur en verano|En diciembre se intercambian los papeles. Hay más horas de luz en Buenos Aires.|Si es verano en Buenos Aires, ¿qué estación es en Madrid?|Invierno~Verano~La misma estación|Madrid y Buenos Aires están en hemisferios distintos.|La inclinación de la Tierra hace que el verano de un hemisferio coincida con el invierno del otro.',
  'Opposite seasons|Can it be summer and winter at once?|Each half of Earth, north or south, is a *hemisphere*. When one tilts toward the Sun, it gets more direct sunlight for longer. Summer arrives there.|Summer in the north|In June, Madrid has long days. Buenos Aires, in the south, has short days.|Summer in the south|In December the roles switch. Buenos Aires gets more hours of daylight.|If it is summer in Buenos Aires, which season is it in Madrid?|Winter~Summer~The same season|Madrid and Buenos Aires are in different hemispheres.|Earth’s tilt makes summer in one hemisphere happen during winter in the other.',
)

lesson(
  'satellite moon pick 1 solar sun,moon,mars',
  'Una compañera de viaje|¿A quién acompaña la Luna?|Un *satélite natural* es un cuerpo que se mueve alrededor de otro mayor, como un planeta. La Luna da vueltas alrededor de la Tierra mientras ambas viajan alrededor del Sol.|La Tierra|La Tierra es el planeta en el centro de este dibujo. La órbita pequeña la rodea.|La Luna|La Luna recorre esa órbita. Aproximadamente cada mes completa una vuelta.|¿Qué objeto es el satélite natural de la Tierra?|El Sol~La Luna~Marte|Busca el que viaja alrededor de nuestro planeta.|La Luna acompaña a la Tierra en su viaje alrededor del Sol.',
  'A travelling companion|What does the Moon travel with?|A *natural satellite* is an object that orbits a larger one, such as a planet. The Moon goes around Earth while both travel around the Sun.|Earth|Earth is the planet at the centre of this picture. The small orbit surrounds it.|The Moon|The Moon follows this orbit. It goes around about once a month.|Which object is Earth’s natural satellite?|The Sun~The Moon~Mars|Look for the one that orbits our planet.|The Moon travels with Earth around the Sun.',
)
lesson(
  'lit moon choose 2 moon',
  'Media Luna iluminada|¿Qué lado recibe la luz?|La Luna es una esfera. Igual que en la Tierra, el Sol ilumina aproximadamente *una mitad* de la Luna. Desde aquí a veces vemos solo una parte de esa mitad iluminada.|Desde arriba|En esta vista del espacio vemos cómo la luz del Sol llega a la mitad izquierda.|Desde la Tierra|Desde aquí vemos la mitad del disco brillante. La parte oscura sigue siendo parte de la Luna.|Si desde la Tierra vemos solo una franja brillante, ¿qué ha cambiado?|La forma de la Luna~El tamaño de la Luna~La parte iluminada que vemos|Imagina la misma pelota observada desde otra silla.|La Luna sigue siendo redonda. Lo que cambia es cuánto vemos de su mitad iluminada.',
  'Half the Moon is lit|Which side gets light?|The Moon is a sphere. Like Earth, about *one half* is lit by the Sun. From Earth we sometimes see only part of that lit half.|From above|From space we can see sunlight reaching the left half.|From Earth|We see half the disk shining. The dark part is still part of the Moon.|If we see just a thin bright crescent from Earth, what changed?|The Moon’s shape~The Moon’s size~How much of the lit part we see|Imagine seeing the same ball from another chair.|The Moon stays round. The amount of its lit half we see changes.',
)
lesson(
  'phase moon order 120 moon',
  'Las fases de la Luna|¿Cómo crece una luna llena?|Una *fase* es el aspecto de la Luna desde la Tierra. Cuando vemos más y más luz cada noche, la Luna está creciendo. Pasa de luna nueva a cuarto creciente y luego a llena.|Luna nueva|La parte iluminada mira en dirección contraria a la Tierra. Apenas vemos la Luna.|Luna llena|A mitad de camino vemos medio disco brillante. Unas dos semanas después de la luna nueva lo vemos entero.|Ordena estas fases desde que apenas se ve hasta que se ve llena.|Llena~Nueva~Cuarto creciente|En cuarto creciente se ve brillante medio disco. Va entre los dos extremos.|De nueva a llena vemos cada vez más de la mitad iluminada. Después volvemos a ver menos.',
  'Phases of the Moon|How does a full Moon grow?|A *phase* is how the Moon looks from Earth. As more of it looks bright each night, it is waxing. It goes from new Moon to first quarter, then full Moon.|New Moon|The lit half faces away from Earth. We can barely see the Moon.|Full Moon|Halfway there, half the disk looks bright. About two weeks after new Moon we see the whole disk.|Order these phases from barely visible to full.|Full Moon~New Moon~First quarter|At first quarter half the disk looks bright. It goes in the middle.|From new to full we see more of the Moon’s lit half. Then we see less again.',
)
lesson(
  'solarE moon order 210 eclipse',
  'Una sombra sobre la Tierra|¿Qué es un eclipse de Sol?|A veces la Luna pasa justo entre el Sol y la Tierra. Su sombra alcanza una pequeña zona de la Tierra. Desde allí hay un *eclipse solar*. Usa el dibujo y nunca mires directamente al Sol.|Sin alinear|La Luna está fuera de la línea que une el Sol y la Tierra. Su sombra pasa de largo.|En línea|La Luna se coloca en medio. Su sombra llega a una pequeña zona de la Tierra.|Ordena los tres cuerpos desde la fuente de luz en un eclipse solar.|Tierra~Luna~Sol|Empieza por la estrella. La Luna bloquea parte de su luz.|En un eclipse solar la Luna está en medio y su sombra cae sobre la Tierra.',
  'A shadow on Earth|What is a solar eclipse?|Sometimes the Moon passes right between the Sun and Earth. Its shadow reaches a small part of Earth. A *solar eclipse* happens there. Use the picture and never look straight at the Sun.|Not aligned|The Moon is away from the line joining the Sun and Earth. Its shadow misses Earth.|In line|The Moon is in the middle. Its shadow reaches a small part of Earth.|Order the objects from the light source during a solar eclipse.|Earth~Moon~Sun|Start with the star. The Moon blocks some of its light.|During a solar eclipse the Moon is in the middle and its shadow falls on Earth.',
)
lesson(
  'lunarE moon choose 1 eclipse',
  'Cuando se oscurece la Luna|¿En qué se diferencia un eclipse de una fase?|En un *eclipse lunar*, la Tierra se coloca entre el Sol y la Luna. La Luna cruza la sombra de la Tierra. En las fases normales vemos la Luna desde distintos ángulos.|Luna fuera|La sombra de la Tierra se extiende hacia el lado opuesto al Sol. La Luna pasa por encima.|Luna dentro|Ahora la Luna entra en la sombra. Le llega mucha menos luz directa del Sol.|La sombra de la Tierra cubre la Luna. ¿Qué estás viendo?|Una fase cualquiera~Un eclipse lunar~Un eclipse solar|Fíjate en qué cuerpo está en medio.|En un eclipse lunar es la Tierra la que bloquea la luz que iba hacia la Luna.',
  'When the Moon darkens|How is an eclipse different from a phase?|In a *lunar eclipse*, Earth is between the Sun and the Moon. The Moon crosses Earth’s shadow. In normal phases we just see the Moon from different angles.|Moon outside|Earth’s shadow stretches away from the Sun. The Moon passes above it.|Moon inside|The Moon now moves into the shadow. It gets much less direct sunlight.|Earth’s shadow covers the Moon. What are you seeing?|An ordinary phase~A lunar eclipse~A solar eclipse|Check which object is in the middle.|In a lunar eclipse Earth blocks sunlight on its way to the Moon.',
)
lesson(
  'inner mars order 201 sizes',
  'Los vecinos más cercanos|¿Qué hay entre el Sol y Marte?|Los cuatro primeros planetas desde el Sol son *Mercurio, Venus, Tierra y Marte*. Los dibujamos en fila para comparar su orden. En el espacio cada uno recorre su órbita.|Hasta Venus|El primero es Mercurio. El siguiente es Venus.|Hasta Marte|Después vienen la Tierra y Marte. Nuestro planeta ocupa el tercer lugar.|Ordena los tres primeros planetas desde el Sol.|Venus~Tierra~Mercurio|Mercurio es el primero y la Tierra el tercero.|Mercurio y Venus están más cerca del Sol que la Tierra.',
  'Our closest neighbours|What lies between the Sun and Mars?|The first four planets from the Sun are *Mercury, Venus, Earth and Mars*. We draw them in a row to compare their order. In space each follows its own orbit.|To Venus|Mercury is first. Venus is next.|To Mars|Earth and Mars come next. Our planet is third.|Order the first three planets from the Sun.|Venus~Earth~Mercury|Mercury is first and Earth is third.|Mercury and Venus are closer to the Sun than Earth is.',
)
lesson(
  'rock mars multi 02 solar earth,jupiter,mars',
  'Mundos de roca|¿Qué tienen en común la Tierra y Marte?|Mercurio, Venus, la Tierra y Marte tienen una *superficie sólida* de roca. Por eso se llaman planetas rocosos. Júpiter es muy distinto y no tiene suelo firme como el nuestro.|En la Tierra|Bajo el agua de los océanos también hay un fondo sólido.|En Marte|Hay suelo de roca y polvo. Una nave puede apoyarse en esa superficie.|Elige los dos planetas rocosos de este grupo.|Tierra~Júpiter~Marte|Piensa dónde podría posarse un robot con ruedas.|La Tierra y Marte tienen superficies sólidas. Son dos de los cuatro planetas rocosos.',
  'Rocky worlds|What do Earth and Mars have in common?|Mercury, Venus, Earth and Mars have a *solid surface* made of rock. They are called rocky planets. Jupiter is very different and has no solid ground like ours.|On Earth|Even the oceans have a solid floor beneath the water.|On Mars|There is rock and dust. A spacecraft can rest on this surface.|Choose both rocky planets in this group.|Earth~Jupiter~Mars|Think about where a rover with wheels could land.|Earth and Mars have solid surfaces. They are two of the four rocky planets.',
)
lesson(
  'gas jupiter multi 12 solar mars,space,jupiter',
  'Dos gigantes de gas|¿Qué viene después de Marte?|Júpiter y Saturno son *gigantes gaseosos*. Están hechos sobre todo de hidrógeno y helio. Sus bandas son nubes. Júpiter es el planeta más grande del sistema solar.|Júpiter|El quinto planeta es Júpiter. Sus nubes forman franjas alrededor del planeta.|Saturno|El sexto es Saturno. También tiene bandas de nubes y unos anillos muy visibles.|Elige los dos gigantes gaseosos.|Marte~Saturno~Júpiter|Los dos están más lejos del Sol que Marte.|Júpiter y Saturno son gigantes gaseosos. Sus nubes cubren mundos sin una superficie sólida como la terrestre.',
  'Two gas giants|What comes after Mars?|Jupiter and Saturn are *gas giants*. They are mostly hydrogen and helium. Their bands are clouds. Jupiter is the largest planet in the solar system.|Jupiter|The fifth planet is Jupiter. Its clouds form stripes around the planet.|Saturn|The sixth is Saturn. It has cloud bands too, and very visible rings.|Choose the two gas giants.|Mars~Saturn~Jupiter|Both are farther from the Sun than Mars.|Jupiter and Saturn are gas giants. Their clouds cover worlds without a solid surface like Earth’s.',
)
lesson(
  'ice neptune order 102 sizes',
  'Los mundos más lejanos|¿Dónde termina la fila de planetas?|Después de Saturno vienen Urano y Neptuno, los dos *gigantes de hielo*. El nombre se refiere a materiales de su interior, como el agua. No son bolas de nieve.|Urano|Urano es el séptimo planeta. Su vecino más cercano al Sol en esta fila es Saturno.|Neptuno|Neptuno es el octavo. Más allá sigue habiendo cuerpos pequeños, pero ya no hay más planetas conocidos del sistema solar.|Ordena los últimos tres planetas desde el más cercano al Sol.|Urano~Saturno~Neptuno|Empieza por el gigante de los anillos más visibles.|Después de Saturno están Urano y Neptuno. Los dos últimos son gigantes de hielo.',
  'The most distant worlds|Where does the line of planets end?|After Saturn come Uranus and Neptune, the two *ice giants*. The name refers to materials inside them, such as water. They are not snowballs.|Uranus|Uranus is the seventh planet. Saturn comes right before it in this line.|Neptune|Neptune is eighth. Smaller bodies lie beyond it, but there are no more known planets in our solar system.|Order the last three planets from closest to farthest from the Sun.|Uranus~Saturn~Neptune|Start with the giant with the most visible rings.|After Saturn come Uranus and Neptune. The last two are ice giants.',
)
lesson(
  'scale jupiter choose 1 sizes',
  'El tamaño de los dibujos|¿Cabe la Tierra dentro de Júpiter?|El *diámetro* mide el ancho por el centro. Júpiter mide unas 11 Tierras de ancho. Una ilustración puede agrandar la Tierra para que sea más fácil verla.|Para reconocerlos|Aquí hemos dibujado los dos discos con el mismo tamaño. Sirve para reconocerlos, pero no para medirlos.|A la misma escala|Ahora el diámetro de Júpiter es unas 11 veces el de la Tierra. Cuenta los discos de abajo.|Una ficha dibuja los dos planetas igual de grandes. ¿Qué puedes concluir?|Miden lo mismo~Hay que mirar la escala~La Tierra es mayor|Compara las dos maneras de dibujarlos.|La escala indica cómo se relacionan los tamaños dibujados con los reales.',
  'The size of a drawing|Could Earth fit inside Jupiter?|A *diameter* measures width through the centre. Jupiter is about 11 Earths wide. A picture may enlarge Earth to make it easier to see.|To recognise them|We drew the two disks the same size. This helps identify them but does not show their size difference.|To the same scale|Jupiter is now about 11 Earth diameters wide. Count the disks below.|A card shows the planets the same size. What can you conclude?|They are equally wide~Check the scale~Earth is larger|Compare the two ways of drawing them.|The scale tells you how sizes in the drawing relate to real sizes.',
)

lesson(
  'particles space choose 2 saturn',
  'Los anillos de cerca|¿Los anillos son discos sólidos?|Los *anillos* de Saturno contienen muchísimos trozos, sobre todo de hielo. Cada uno viaja por su propia órbita alrededor del planeta. De lejos parecen formar bandas continuas.|De lejos|Vemos bandas que rodean el planeta. A esta distancia no distinguimos las piezas.|De cerca|El dibujo amplía una pequeña zona. Hay fragmentos de muchos tamaños y espacios entre ellos.|Imagina una cámara muy cerca de un anillo. ¿Qué mostraría?|Una pista de metal~Una sola placa de hielo~Muchos fragmentos|Recuerda lo que apareció al ampliar una banda.|Los fragmentos orbitan Saturno por separado. De lejos sus órbitas forman anillos.',
  'Inside the rings|Are the rings solid disks?|Saturn’s *rings* contain countless pieces, mostly of ice. Each travels in its own orbit around the planet. From far away they look like continuous bands.|Far away|We see bands around the planet. We cannot make out the pieces at this distance.|Close up|The drawing magnifies a small area. There are fragments of many sizes, with gaps between them.|Imagine a camera very close to a ring. What would it show?|A metal track~One sheet of ice~Many fragments|Recall what appeared when you zoomed in.|The pieces orbit Saturn separately. From a distance their orbits form rings.',
)
lesson(
  'perspective coin choose 0 saturn',
  'El canto de una moneda|¿Cómo puede un círculo parecer una línea?|El *punto de vista* es el lugar desde el que miras algo. Mira una moneda de frente y verás un círculo. Al bajar los ojos hasta el canto verás una franja muy fina.|De frente|Ves toda la cara de la moneda. Su borde dibuja un círculo.|De perfil|Ahora solo ves el canto. La moneda sigue siendo redonda aunque parezca una línea.|Una tapa redonda parece un óvalo y luego una raya. ¿Qué pudo cambiar?|Desde dónde la miras~Su material~Su peso|Imagina que bajas los ojos hasta la altura de una mesa.|Una figura plana puede parecer más estrecha al cambiar el punto de vista.',
  'The edge of a coin|How can a circle look like a line?|Your *viewpoint* is where you look from. Look straight at a coin and you see a circle. Lower your eyes to its edge and you see a thin strip.|Face on|You see the whole face of the coin. Its edge makes a circle.|Edge on|Now you see only the edge. The coin is still round even though it looks like a line.|A round lid looks oval and then like a line. What could have changed?|Your viewpoint~Its material~Its weight|Imagine lowering your eyes to the height of a table.|A flat shape can look narrower when you change your viewpoint.',
)
lesson(
  'edge space slider 2 hubble',
  'Los anillos de Saturno|¿Pueden esconderse sin desaparecer?|Recuerda la moneda. Los anillos son muy anchos y muy finos. Casi todos sus trozos se mueven en una misma capa, como un disco plano con un gran hueco en el centro.|Vista alta|Desde arriba se ve el hueco entre el planeta y sus anillos. En el dibujo, sigue el borde interior.|Vista baja|Al bajar un poco la mirada, el hueco se ve más estrecho. Los trozos siguen en sus órbitas.|Estás de lado. Abre el hueco mirando desde abajo.|Desde arriba~De lado~Desde abajo|Cruza la posición central y mira los anillos por debajo.|De lado, los anillos casi no se ven. Al mirar desde abajo vuelve a aparecer el óvalo.',
  'Saturn’s rings|Can they hide without disappearing?|Remember the coin. The rings are very wide and thin. Most pieces move in the same layer, like a flat disk with a big gap in the middle.|High view|From above you see the gap between the planet and its rings. Follow the inner edge.|Lower view|As you look from lower down, the gap looks narrower. The pieces stay in orbit.|You are edge on. Open up the gap by looking from below.|From above~Edge on~From below|Go past the centre to see the rings from below.|Seen edge on, the rings nearly disappear. Look from below and the oval comes back.',
)
lesson(
  'hubble space photo 1 hubble',
  'Las fotos del Hubble|¿También sucede en las fotos reales?|El *Hubble* es un telescopio espacial. Fotografió Saturno desde dos puntos de vista distintos. Para comparar, mira el hueco entre los anillos y el planeta, en los extremos.|Diciembre de 1994|A los lados del planeta se distingue un hueco oscuro entre dos bordes. Los anillos parecen un óvalo.|Mayo de 1995|A los lados casi solo se ve una raya. La vista está muy cerca del plano de los anillos.|Elige la foto tomada más de perfil.|Diciembre de 1994~Mayo de 1995|Fíjate en el ancho de los anillos junto a los dos extremos. No importa el brillo de la foto.|En mayo de 1995 el Hubble vio los anillos casi de canto. El modelo ayuda a interpretar una foto real.',
  'Hubble’s images|Does it happen in real pictures too?|*Hubble* is a space telescope. It photographed Saturn from two viewpoints. Compare the gap between the rings and the planet at the ends.|December 1994|At the sides you can see a dark gap between two edges. The rings look oval.|May 1995|At the sides you see almost a single line. The view is very close to the plane of the rings.|Pick the photo taken closer to an edge-on view.|December 1994~May 1995|Look at the width of the rings at both ends. Ignore how bright the photo is.|In May 1995 Hubble saw the rings nearly edge on. The model helps us interpret a real photo.',
)
lesson(
  'test space choose 1 hubble',
  'Una prueba con dos vistas|¿Cómo comprobarías tu explicación?|Para probar una idea, cambia *una sola cosa*. Imagina que los anillos parecen finos por el ángulo. Mantén el mismo planeta y el mismo tamaño. Cambia solo el punto de vista.|Mismo ángulo|Hemos acercado el planeta sin cambiar el ángulo. Todo se ve más grande, pero el óvalo sigue abierto.|Ángulo distinto|Ahora mantenemos el tamaño y cambiamos el ángulo. El óvalo se ve más cerrado.|Para probar si el ángulo cambia la vista de un aro, ¿qué harías?|Cambiar el aro~Mover solo la cámara~Cambiar de luz y de aro|Elige una prueba en la que solo cambie el punto de vista.|Si cambias una sola cosa, puedes relacionarla con la diferencia que observas.',
  'Testing two views|How would you test your explanation?|To test an idea, change *one thing at a time*. Suppose the rings look thin because of the angle. Keep the planet and size the same. Change only your viewpoint.|Same angle|We zoomed in without changing the angle. Everything looks bigger, but the oval stays open.|Different angle|Now we keep the size and change the angle. The oval looks narrower.|To test whether angle changes the view of a hoop, what would you do?|Change the hoop~Move only the camera~Change both light and hoop|Pick a test where only your viewpoint changes.|Changing just one thing helps you connect it to the difference you observe.',
)
lesson(
  'artificial iss pick 2 iss moon,earth,iss',
  'Una estación en órbita|¿Puede un objeto construido ser un satélite?|Los *satélites artificiales* los construimos las personas. La Estación Espacial Internacional, o ISS, es uno de ellos. Da vueltas alrededor de la Tierra, igual que la Luna, pero mucho más cerca.|La Luna|La Luna es un satélite natural. Estaba ahí mucho antes de que construyéramos naves.|La estación|La estación se construyó con piezas enviadas al espacio. En ella viven y trabajan astronautas.|Elige el satélite artificial.|La Luna~La Tierra~La estación|Busca el objeto que fabricaron personas y que da vueltas alrededor de la Tierra.|La Luna y la estación orbitan la Tierra. La estación es artificial y la Luna es natural.',
  'A station in orbit|Can a built object be a satellite?|People build *artificial satellites*. The International Space Station, or ISS, is one of them. It orbits Earth like the Moon does, but much closer.|The Moon|The Moon is a natural satellite. It was there long before we built spacecraft.|The station|The station was built from parts sent into space. Astronauts live and work there.|Choose the artificial satellite.|The Moon~Earth~The station|Find the object people built that travels around Earth.|The Moon and the station orbit Earth. The station is artificial and the Moon is natural.',
)
lesson(
  'lightBucket scope choose 0 optics',
  'Recoger luz de lejos|¿Para qué sirve un telescopio?|Piensa en un cubo que recoge lluvia. Un *telescopio* recoge luz. El espejo principal del Hubble recoge mucha más luz que nuestros ojos. Así permite captar objetos muy débiles.|Abertura pequeña|En el dibujo solo una parte de los rayos entra por la abertura pequeña.|Abertura grande|En el mismo tiempo, una abertura mayor recoge más luz del mismo objeto.|Con el mismo tiempo y la misma estrella, ¿qué abertura recoge más luz?|La más grande~La más pequeña~Las dos por igual|Compara cuántos rayos pasan por cada abertura.|Una abertura mayor permite recoger más luz y detectar objetos más débiles.',
  'Collecting distant light|What is a telescope for?|Think of a bucket collecting rain. A *telescope* collects light. Hubble’s main mirror collects much more light than our eyes. It can reveal faint objects.|Small opening|Only some rays pass through the small opening in the drawing.|Large opening|In the same time, a wider opening collects more light from the same object.|With the same star and time, which opening collects more light?|The larger one~The smaller one~Both equally|Compare how many rays pass through each opening.|A larger opening collects more light and helps us detect fainter objects.',
)
lesson(
  'distance star choose 1 stars',
  'Un punto en el cielo|¿Es pequeña una estrella que se ve diminuta?|El *tamaño aparente* es lo grande que algo parece desde donde estás. El Sol se ve mucho mayor que otras estrellas porque está muchísimo más cerca de nosotros.|Cerca|Esta pelota ocupa una parte grande de la vista. Fíjate en su tamaño dentro del marco.|Lejos|La misma pelota se aleja y parece más pequeña. No ha perdido ningún trozo.|Dos estrellas iguales están a distintas distancias. ¿Cuál parecería más pequeña?|La cercana~La lejana~Ninguna de las dos|Imagina que alejas la misma pelota sin cambiar su tamaño.|Que una estrella parezca un punto no significa que sea pequeña. Puede estar muy lejos.',
  'A dot in the sky|Is a tiny-looking star small?|*Apparent size* means how big something looks from where you are. The Sun looks much bigger than other stars because it is much closer to us.|Near|This ball takes up a large part of the view. Look at its size inside the frame.|Far|The same ball moves away and looks smaller. It has not lost any pieces.|Two equal stars are at different distances. Which would look smaller?|The nearer one~The farther one~Neither|Imagine moving the same ball away without changing its size.|A star that looks like a dot may simply be very far away.',
)
lesson(
  'milky galaxy choose 2 galaxy',
  'La Vía Láctea|¿Dónde están las demás estrellas?|Una *galaxia* reúne muchísimas estrellas, gas y polvo unidos por la gravedad. La nuestra se llama Vía Láctea. El Sol es una de sus estrellas.|Nuestro Sol|En este dibujo, la marca señala la zona del Sol. No está en el centro de la galaxia.|Nuestra galaxia|Al ampliar el campo de visión aparecen los brazos de la Vía Láctea. Sus puntos representan grupos de estrellas.|¿Cuál de estos nombres corresponde a nuestra galaxia?|Sistema solar~Saturno~Vía Láctea|Busca el nombre del grupo enorme de estrellas al que pertenece el Sol.|El Sol y sus planetas forman parte de una galaxia llamada Vía Láctea.',
  'The Milky Way|Where are the other stars?|A *galaxy* contains vast numbers of stars, gas and dust held together by gravity. Ours is called the Milky Way. The Sun is one of its stars.|Our Sun|The marker shows the Sun’s region in this drawing. It is not at the centre of the galaxy.|Our galaxy|A wider view reveals the arms of the Milky Way. Dots stand for groups of stars.|Which name belongs to our galaxy?|Solar system~Saturn~Milky Way|Find the name of the huge group of stars the Sun belongs to.|The Sun and its planets are part of a galaxy called the Milky Way.',
)
lesson(
  'address galaxy order 201 solar',
  'Tu dirección en el universo|¿Cómo le explicarías a alguien dónde vivimos?|Vivimos en la *Tierra*. Es uno de los ocho planetas del sistema solar. El sistema solar, con nuestra estrella y todo lo que la rodea, forma parte de la Vía Láctea.|Dentro del sistema solar|Busca la Tierra. Es el tercer planeta desde el Sol. Estos ocho planetas comparten una estrella.|Dentro de la galaxia|Ahora el sistema solar entero cabe dentro de la marca. Hay muchas otras estrellas a su alrededor.|Ordena nuestra dirección desde el lugar más pequeño al más grande.|Sistema solar~Vía Láctea~Tierra|Empieza por el planeta donde viven las personas. Termina con la galaxia.|La Tierra está en el sistema solar y el sistema solar está en la Vía Láctea. Ya puedes explicar nuestra dirección en el universo.',
  'Your cosmic address|How would you tell someone where we live?|We live on *Earth*. It is one of eight planets in the solar system. The solar system, with our star and everything around it, is part of the Milky Way.|In the solar system|Find Earth. It is the third planet from the Sun. These eight planets share one star.|In the galaxy|Now the whole solar system fits inside the marker. There are many other stars around it.|Order our address from the smallest place to the largest.|Solar system~Milky Way~Earth|Start with the planet where people live. End with the galaxy.|Earth is in the solar system, and the solar system is in the Milky Way. Now you can explain our address in the universe.',
)

const bridges = [
  '',
  'star',
  'star',
  'shadow',
  'day',
  'spin',
  'orbit',
  'motions',
  'orbit',
  'axis',
  'orbit',
  'reflection',
  'lit',
  'shadow',
  'phase',
  'orbit',
  'inner',
  'rock',
  'gas',
  'gas',
  'orbit',
  'particles',
  'perspective',
  'edge',
  'hubble',
  'satellite',
  'star',
  'scale',
  'star',
  'milky',
]
lessons.forEach((v, i) => {
  v.recall = bridges[i] || null
})
const transfers = [
  [
    'Si el Sol sigue brillando, ¿por qué llega la noche a tu casa?',
    'If the Sun keeps shining, why does night come to your home?',
  ],
  [
    '¿Cómo podrías enseñar con una pelota la diferencia entre un día y un año?',
    'How could you use a ball to show the difference between a day and a year?',
  ],
  [
    '¿Qué cambia en una fase de la Luna y qué ocurre en un eclipse lunar?',
    'What changes during Moon phases? What happens in a lunar eclipse?',
  ],
  [
    '¿En qué planeta podría aterrizar un robot con ruedas? Explica por qué.',
    'Which planet could a rover land on? Explain why.',
  ],
  [
    'Con un aro o una moneda, enseña cómo se pueden esconder los anillos de Saturno.',
    'Show how Saturn’s rings can hide, using a hoop or a coin.',
  ],
  [
    '¿Cómo explicarías dónde vivimos sin usar el nombre de tu ciudad?',
    'How would you explain where we live without naming your city?',
  ],
]
