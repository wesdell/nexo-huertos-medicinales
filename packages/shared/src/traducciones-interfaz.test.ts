// Revisa el diccionario de la interfaz (apps/frontend/src/traducciones.ts): toda traducción al inglés o
// al kichwa que quede igual al español tiene que estar en una de estas listas, con su motivo. Así no
// vuelve a colarse un «Mapa» en kichwa sin que alguien lo decida.
import { describe, expect, it } from 'vitest';
import { DICCIONARIO } from '../../../apps/frontend/src/traducciones';

/** Nombres propios, siglas y palabras que se dicen igual en el otro idioma. */
const IGUAL_EN: Record<string, string> = {
  '% extra': 'igual en inglés',
  Canal: '«canal» es palabra inglesa (canal de riego)',
  Compost: 'igual en inglés',
  Leaflet: 'nombre de la biblioteca del mapa',
  Minka: 'palabra kichwa (trabajo comunitario)',
  No: 'igual en inglés',
  Ranking: 'igual en inglés',
  Rankings: 'igual en inglés',
  Vertical: 'igual en inglés',
  'Zoom in': 'texto en inglés de la biblioteca del mapa',
  'Zoom out': 'texto en inglés de la biblioteca del mapa',
  horchata: 'nombre de la bebida de Loja',
  pts: 'abreviatura de puntos',
  raymikuna: 'palabra kichwa (fiestas)',
};

/** En kichwa: préstamos y términos técnicos; los marcados «por revisar» esperan a una persona hablante. */
const IGUAL_QU: Record<string, string> = {
  Latitud: 'término técnico de coordenadas (por revisar)',
  Longitud: 'término técnico de coordenadas (por revisar)',
  Leaflet: 'nombre de la biblioteca del mapa',
  Minka: 'ya es palabra kichwa',
  Ranking: 'préstamo del inglés, como en español (por revisar)',
  Rastrillo: 'herramienta sin término kichwa confirmado (por revisar)',
  horchata: 'nombre de la bebida de Loja',
  parte: 'fragmento de una frase (por revisar)',
  pts: 'abreviatura de puntos',
  raymikuna: 'ya es palabra kichwa',
};

/** Una cita bibliográfica se deja en su idioma original. */
const esCita = (texto: string) => /\(\d{4}\)\./.test(texto);
/** «{n} · {t}» o «{n} · {#} m»: un patrón sin palabras (solo marcas y la unidad «m») no se traduce. */
const soloMarcas = (texto: string) => !/\p{L}/u.test(texto.replace(/\{[nt#]\}/g, '').replace(/\bm\b/g, ''));

describe('Diccionario de la interfaz', () => {
  const entradas = Object.entries(DICCIONARIO).filter(([es]) => !soloMarcas(es) && !esCita(es));

  it('cada texto tiene traducción al inglés', () => {
    expect(entradas.filter(([, t]) => !t.en).map(([es]) => es)).toEqual([]);
  });

  it('ninguna traducción al inglés queda igual al español sin motivo', () => {
    expect(entradas.filter(([es, t]) => t.en === es && !(es in IGUAL_EN)).map(([es]) => es)).toEqual([]);
  });

  it('ninguna traducción al kichwa queda igual al español sin motivo', () => {
    expect(entradas.filter(([es, t]) => t.qu === es && !(es in IGUAL_QU)).map(([es]) => es)).toEqual([]);
  });

  it('las excepciones siguen en uso (si se traduce una, se quita de la lista)', () => {
    const sobranEn = Object.keys(IGUAL_EN).filter((es) => DICCIONARIO[es]?.en !== es);
    const sobranQu = Object.keys(IGUAL_QU).filter((es) => DICCIONARIO[es]?.qu !== es);
    expect([...sobranEn, ...sobranQu]).toEqual([]);
  });

  it('los patrones conservan sus marcas {#}, {t} y {n}', () => {
    const marcas = (s: string) => (s.match(/\{[nt#]\}/g) ?? []).sort().join('');
    const mal = Object.entries(DICCIONARIO).flatMap(([es, t]) =>
      (['en', 'qu'] as const).filter((i) => t[i] !== undefined && marcas(t[i]!) !== marcas(es)).map((i) => `${i}: ${es}`),
    );
    expect(mal).toEqual([]);
  });
});
