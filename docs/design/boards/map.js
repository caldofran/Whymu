// Shared by the viewer and the machine-readable screen inventory.
for (const [id, scene] of Object.entries(scenes)) {
  const { name, goal, behavior, links, w = 1180, h = 820, level } = scene
  pages.push({
    id,
    name,
    goal,
    behavior,
    links: links.split(' '),
    w,
    h,
    level,
    group: 'Aprendizaje guiado',
    render: () =>
      `<iframe title="${name}" src="saturn.html?board=${id}" width="${w}" height="${h}"></iframe>`,
  })
}
const replacements = {
  A01: 'M02',
  A02: 'M01',
  C02: 'S01',
  C04: 'S01',
  C05: 'S24',
  D01: 'S09',
  D02: 'S08',
  D03: 'S13',
  D04: 'S09',
  D05: 'S10',
  D05b: 'S11',
  D06: 'S14',
  D08: 'S15',
  D09: 'S16',
  D12: 'S16',
  L03: 'S20',
  L04: 'S21',
  L07: 'S22',
}
const expansion = 'A04 B01 B02 B03 B04 B05 B06 C01 C06 C07 C09 L01 L02 L06'.split(' ')
for (const p of pages) {
  p.replacedBy = replacements[p.id]
  p.status = p.replacedBy
    ? 'previous'
    : p.level || p.id.startsWith('M')
      ? 'primary'
      : expansion.includes(p.id)
        ? 'scale'
        : 'pattern'
  if (p.replacedBy) p.links = [p.replacedBy, ...p.links]
}
const flows = {
  'Primera visita':
    'M01 M03 S01 S02 S03 S04 S05 S06 S07 S08 S09 S10 S11 S12 S13 S14 S15 S16 S17 S18 S19 S24 J01 S23',
  'Saturno y hallazgo': 'M02 S08 S09 S10 S11 S12 S13 S14 D11 S15 J01 S23 J07 J08',
  'Catálogo amplio': 'B01 B02 B03 B04 B05 C01 C06 C07 S01',
  'Otras ciencias': 'I01 I02 I06 I03 I04 I08 I09 E08 E09 E12 E13 E14 E05 E06 E06b E07 E10',
  'Perfiles y progreso': 'K01 K02 K03 J03 J01 J04 J05 J06 K04 K05 K11',
  'Permisos y conexión': 'B06 G01 G02 G06 H01 H02 H03 K06 H04 H05 F06 F08',
  'Tamaños y accesibilidad': 'S20 S21 S22 S23 L05 L06 L08 L09 K07 K08',
}
const routes = {
  'Todas las láminas': [...pages]
    .sort(
      (a, b) =>
        ['primary', 'pattern', 'scale', 'previous'].indexOf(a.status) -
        ['primary', 'pattern', 'scale', 'previous'].indexOf(b.status),
    )
    .map((p) => p.id),
}
for (const [label, codes] of Object.entries(flows)) routes[label] = codes.split(' ')
