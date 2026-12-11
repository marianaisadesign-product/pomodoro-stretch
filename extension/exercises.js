// Gentle desk movements. Each entry: seconds, whether it is done on both sides
// (a soft chime marks the halfway switch), and copy in English and Spanish.
const EXERCISES = [
  { id: 'eyes', area: 'eyes', secs: 20,
    en: ['Look far away', 'Find something at least six metres away and rest your eyes on it. Blink slowly.'],
    es: ['Mirá a lo lejos', 'Buscá algo a por lo menos seis metros y apoyá la vista ahí. Parpadeá despacio.'] },
  { id: 'neck', area: 'neck', secs: 40, sides: true,
    en: ['Neck side stretch', 'Tilt your ear towards your shoulder and let the other shoulder drop. Breathe out slowly.'],
    es: ['Cuello hacia el costado', 'Llevá la oreja hacia el hombro y dejá caer el hombro contrario. Exhalá despacio.'] },
  { id: 'shoulders', area: 'shoulders', secs: 30,
    en: ['Shoulder rolls', 'Lift your shoulders to your ears, roll them back and down. Big, slow circles.'],
    es: ['Círculos de hombros', 'Subí los hombros hacia las orejas, llevalos atrás y abajo. Círculos grandes y lentos.'] },
  { id: 'chest', area: 'chest', secs: 30,
    en: ['Open the chest', 'Clasp your hands behind your back, straighten your arms and lift your chest.'],
    es: ['Abrí el pecho', 'Entrelazá las manos detrás de la espalda, estirá los brazos y levantá el pecho.'] },
  { id: 'wrists', area: 'wrists', secs: 40, sides: true,
    en: ['Wrists and fingers', 'Arm straight in front, palm out. Gently pull the fingers back with the other hand.'],
    es: ['Muñecas y dedos', 'Brazo estirado al frente, palma hacia afuera. Con la otra mano, tirá suave de los dedos hacia atrás.'] },
  { id: 'twist', area: 'back', secs: 40, sides: true,
    en: ['Seated twist', 'Sit tall, turn your torso and hold the back of the chair. Grow taller on every breath.'],
    es: ['Torsión sentada', 'Sentate con la espalda recta, girá el torso y agarrate del respaldo. En cada respiración, estirate un poco más.'] },
  { id: 'reach', area: 'back', secs: 30,
    en: ['Reach up', 'Stand, interlace your fingers and push your palms to the ceiling. Lean a little to each side.'],
    es: ['Estirate hacia arriba', 'De pie, entrelazá los dedos y empujá las palmas hacia el techo. Inclinate un poco a cada lado.'] },
  { id: 'quad', area: 'legs', secs: 40, sides: true,
    en: ['Front of the thigh', 'Stand, hold the desk, bring one heel towards you. Knees together, hips forward.'],
    es: ['Frente del muslo', 'De pie, apoyate en el escritorio y llevá un talón hacia atrás. Rodillas juntas, cadera adelante.'] },
  { id: 'calves', area: 'legs', secs: 30,
    en: ['Calf raises', 'Rise onto your toes, pause, lower slowly. Keep a hand on the desk for balance.'],
    es: ['Elevaciones de talones', 'Subí en puntas de pie, pausa, bajá despacio. Apoyá una mano en el escritorio.'] },
  { id: 'squat', area: 'legs', secs: 45,
    en: ['Slow sit-to-stands', 'Stand up from your chair and sit back down, slowly, without using your hands.'],
    es: ['Pararse y sentarse', 'Levantate de la silla y volvé a sentarte, despacio y sin usar las manos.'] },
  { id: 'fold', area: 'back', secs: 30,
    en: ['Easy forward fold', 'Stand, soften your knees and let your head and arms hang. Roll up one vertebra at a time.'],
    es: ['Flexión hacia adelante', 'De pie, aflojá las rodillas y dejá colgar la cabeza y los brazos. Subí vértebra por vértebra.'] },
  { id: 'walk', area: 'move', secs: 60,
    en: ['Walk', 'Get up and walk: fill your water, open a window, go to the end of the corridor and back.'],
    es: ['Caminá', 'Levantate y caminá: llená el vaso de agua, abrí una ventana, andá hasta el fondo del pasillo y volvé.'] },
];

// A different routine each break, built from the cycle number so the popup and
// the break window always agree without storing it. Eyes always come first;
// the rest rotate so every area gets a turn across a set.
function routineFor(cycle, long) {
  const pool = EXERCISES.filter((e) => e.id !== 'eyes' && e.id !== 'walk');
  const count = long ? 7 : 4;
  const picks = [];
  for (let i = 0; picks.length < count && i < pool.length; i++) {
    picks.push(pool[(cycle * 4 + i * 3) % pool.length]); // step 3 is coprime with 10: no repeats
  }
  const unique = [...new Map(picks.map((e) => [e.id, e])).values()];
  const list = [EXERCISES[0], ...unique];
  if (long) list.push(EXERCISES.find((e) => e.id === 'walk'));
  return list;
}
