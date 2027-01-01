const shapes: Record<string,string> = {
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
  star:'m12 3 2.9 5.8 6.4 1-4.7 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.7-4.5 6.4-1Z',
  folder:'M3 19V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z',
  archive:'M3 4h18v5H3zM5 9v11h14V9m-9 4h4',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1-1.5 2m0 3.5v.1',
  moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  plus:'M12 5v14M5 12h14',x:'M6 6l12 12M6 18 18 6',menu:'M3 6h18M3 12h18M3 18h18',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15.5 15.5 21 21',
  sort:'M3 6h12M3 12h9M3 18h6m9-8v10l-3-3m3 3 3-3',
  copy:'M9 9h11v12H9zM15 6V3H4v12h2',
  arrow:'M4 12h16m-6-6 6 6-6 6',spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm9-2v6m-3-3h6',
  fields:'M9 3H7q-2 0-2 3v3q0 3-3 3 3 0 3 3v3q0 3 2 3h2m6-18h2q2 0 2 3v3q0 3 3 3-3 0-3 3v3q0 3-2 3h-2',
  Escrita:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm10-10 4 4M13 21h8',
  Produto:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7 5l9 5',
  Pesquisa:'M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1Zm9 1v14',
  Programação:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  Marketing:'M3 10h4l13-6v16L7 14H3Zm4 0v4l2 7h3l-2-6',
  Educação:'m2 9 10-5 10 5-10 5Zm4 2v6q6 5 12 0v-6m4-2v7',
  Design:'M12 3a9 9 0 0 0 0 18c4 0-2-6 4-6h2c6 0 3-12-6-12ZM7 12v.1M10 8v.1m5 0v.1m3 3v.1',
  Dados:'M4 20V4m0 16h17M9 16v-4m5 4V6m5 10V9'
}
export function icon(key: string) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns,'svg')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  const path = document.createElementNS(ns,'path')
  path.setAttribute('d',Object.hasOwn(shapes,key) ? shapes[key] : shapes.folder)
  svg.append(path)
  return svg
}
