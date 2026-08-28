// Utilidades geográficas mínimas, sem dependências externas.
// Implementa uma projeção de Mercator simples o suficiente para desenhar a
// malha municipal do Amazonas (fornecida pelo IBGE) num SVG, e um cálculo de
// centroide poligonal (fórmula do "shoelace") usado para posicionar os
// marcadores de escola dentro de cada município.

const DEG2RAD = Math.PI / 180

export function projetarMercator([lon, lat]) {
  const x = lon * DEG2RAD
  const y = Math.log(Math.tan(Math.PI / 4 + (lat * DEG2RAD) / 2))
  return [x, y]
}

// Calcula a bounding box (em coordenadas já projetadas) de uma FeatureCollection.
export function calcularBBox(features) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  const visitarAnel = (anel) => {
    for (const ponto of anel) {
      const [x, y] = projetarMercator(ponto)
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }

  for (const feature of features) {
    const { type, coordinates } = feature.geometry
    if (type === 'Polygon') {
      coordinates.forEach(visitarAnel)
    } else if (type === 'MultiPolygon') {
      coordinates.forEach((poligono) => poligono.forEach(visitarAnel))
    }
  }

  return { minX, minY, maxX, maxY }
}

// Fábrica de uma função de escala que converte [lon, lat] -> [x, y] em pixels,
// preservando a proporção e deixando uma margem em torno do território.
export function criarEscala(bbox, largura, altura, margem = 24) {
  const larguraUtil = largura - margem * 2
  const alturaUtil = altura - margem * 2
  const spanX = bbox.maxX - bbox.minX
  const spanY = bbox.maxY - bbox.minY
  const escala = Math.min(larguraUtil / spanX, alturaUtil / spanY)

  const offsetX = margem + (larguraUtil - spanX * escala) / 2
  const offsetY = margem + (alturaUtil - spanY * escala) / 2

  return (ponto) => {
    const [x, y] = projetarMercator(ponto)
    return [
      offsetX + (x - bbox.minX) * escala,
      // eixo Y do SVG cresce para baixo; latitude cresce para cima -> inverter
      offsetY + (bbox.maxY - y) * escala,
    ]
  }
}

// Converte um anel de coordenadas geográficas num atributo `d` de <path>.
export function anelParaPathD(anel, escala) {
  return anel
    .map((ponto, i) => {
      const [x, y] = escala(ponto)
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ') + ' Z'
}

export function geometriaParaPathD(geometry, escala) {
  const { type, coordinates } = geometry
  if (type === 'Polygon') {
    return coordinates.map((anel) => anelParaPathD(anel, escala)).join(' ')
  }
  if (type === 'MultiPolygon') {
    return coordinates
      .map((poligono) => poligono.map((anel) => anelParaPathD(anel, escala)).join(' '))
      .join(' ')
  }
  return ''
}

// Centroide de um anel poligonal simples (coordenadas geográficas [lon, lat]),
// pela fórmula padrão de centroide de polígono. Usado apenas para posicionar
// rótulos/clusters — não é a projeção usada para o desenho do contorno.
function centroideAnel(anel) {
  let areaAcumulada = 0
  let cx = 0
  let cy = 0
  for (let i = 0; i < anel.length - 1; i++) {
    const [x0, y0] = anel[i]
    const [x1, y1] = anel[i + 1]
    const cruzado = x0 * y1 - x1 * y0
    areaAcumulada += cruzado
    cx += (x0 + x1) * cruzado
    cy += (y0 + y1) * cruzado
  }
  const area = areaAcumulada / 2
  if (area === 0) return anel[0]
  return [cx / (6 * area), cy / (6 * area)]
}

function areaAbsolutaAnel(anel) {
  let area = 0
  for (let i = 0; i < anel.length - 1; i++) {
    const [x0, y0] = anel[i]
    const [x1, y1] = anel[i + 1]
    area += x0 * y1 - x1 * y0
  }
  return Math.abs(area / 2)
}

// Para MultiPolygon, usa o anel externo de maior área (a "ilha" principal do
// município), evitando que fragmentos pequenos distorçam o centroide.
export function centroideGeometria(geometry) {
  const { type, coordinates } = geometry
  if (type === 'Polygon') {
    return centroideAnel(coordinates[0])
  }
  if (type === 'MultiPolygon') {
    let maiorAnel = coordinates[0][0]
    let maiorArea = areaAbsolutaAnel(maiorAnel)
    for (const poligono of coordinates) {
      const area = areaAbsolutaAnel(poligono[0])
      if (area > maiorArea) {
        maiorArea = area
        maiorAnel = poligono[0]
      }
    }
    return centroideAnel(maiorAnel)
  }
  return [0, 0]
}

// Gera uma dispersão determinística (mesma seed -> mesmo resultado) de pontos
// ao redor de um centro, usada para separar visualmente escolas do mesmo
// município no mapa. Não representa a localização real de cada escola.
export function dispersarPontos(centro, quantidade, raioPixels) {
  const pontos = []
  const passoAngular = (2 * Math.PI) / Math.max(quantidade, 1)
  for (let i = 0; i < quantidade; i++) {
    // raio cresce em "anéis" para não empilhar tudo na mesma distância
    const anel = Math.floor(i / 8)
    const raio = raioPixels * (0.5 + anel * 0.9)
    const angulo = i * passoAngular * 2.4 + anel * 0.7
    pontos.push([centro[0] + Math.cos(angulo) * raio, centro[1] + Math.sin(angulo) * raio])
  }
  return pontos
}
