// A board is deterministic, isolated from the interactive prototype and read-only.
function showScene(scene) {
  lang = scene.en ? 'en' : 'es'
  const index = scene.level - 1,
    u = user()
  for (let n = 20; n < index; n++) u.done[lessons[n].id] = true
  u.current = lessons[index].id
  draw()
  jump(4)
  if (!scene.route) {
    openLesson(index)
    const m = labState()
    if (scene.phase) Object.assign(m, { v: 100, guess: 'line', seen: [true, true] })
    if (scene.model) Object.assign(m, scene.model)
    recordObservation(scene.level, m)
    phase = scene.phase ?? 0
    drag = scene.angle ?? 0
    miss = !!scene.miss
    if (phase === 3) u.done[rec().id] = true
    if (scene.saved) u.notes[rec().id] = { guess: m.guess }
    if (scene.notes) returnTo = 'notes'
    draw()
    if (scene.summary) action('summary')
  }
  document.fonts.ready.then(() => {
    paintOnly()
    document.body.dataset.ready = 'true'
  })
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') e.stopImmediatePropagation()
    },
    true,
  )
  document.addEventListener(
    'click',
    (e) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      const t = e.target.closest('button,input,canvas,h1,h2,p,span,div,section,figure')
      if (!t) return
      const { x, y, width, height } = t.getBoundingClientRect()
      const style = getComputedStyle(t)
      parent.postMessage(
        {
          type: 'measure',
          values: [x, y, width, height].map(Math.round),
          font: style.fontSize,
          weight: style.fontWeight,
        },
        '*',
      )
    },
    true,
  )
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest('canvas,input')) {
        e.stopImmediatePropagation()
        e.preventDefault()
      }
    },
    true,
  )
}
if (designScene) showScene(designScene)
