import { Fragment, createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Languages } from 'lucide-react';
import { DICCIONARIO } from './traducciones';

/**
 * Idiomas de la interfaz. El español es el idioma de origen: los textos se escriben en español
 * y se traducen en el navegador con el diccionario de `traducciones.ts`. Lo que no está en el
 * diccionario se muestra en español, así nunca queda un texto vacío.
 */
export const IDIOMAS = {
  es: { nombre: 'Español', lang: 'es-EC' },
  en: { nombre: 'English', lang: 'en' },
  qu: { nombre: 'Runa shimi (Kichwa)', lang: 'qu' },
} as const;
export type Idioma = keyof typeof IDIOMAS;

const CLAVE = 'nexo.idioma';
const ATRIBUTOS = ['aria-label', 'placeholder', 'title', 'alt'] as const;
const OMITIR = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE']);

type Patron = { re: RegExp; marcas: string[]; plantilla: string };
const patrones: Record<Exclude<Idioma, 'es'>, Patron[]> = { en: [], qu: [] };
for (const [es, t] of Object.entries(DICCIONARIO)) {
  if (!es.includes('{')) continue;
  const marcas = [...es.matchAll(/\{([nt#])\}/g)].map((m) => m[1]);
  const re = new RegExp(
    `^${es
      .split(/\{[nt#]\}/)
      .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .reduce((acc, p, i) => acc + (marcas[i - 1] === '#' ? '([\\d.,]+)' : '(.+?)') + p)}$`,
  );
  for (const idioma of ['en', 'qu'] as const) if (t[idioma]) patrones[idioma].push({ re, marcas, plantilla: t[idioma]! });
}

/**
 * Marcas de los patrones: {#} es un número, {t} un texto que también debe estar traducido
 * y {n} un nombre propio u otro dato que se deja como viene si no está en el diccionario.
 */
function porPatron(texto: string, idioma: Exclude<Idioma, 'es'>): string | undefined {
  for (const p of patrones[idioma]) {
    const m = texto.match(p.re);
    if (!m) continue;
    const fijos = p.marcas.map((marca, i) => (marca === 't' ? traducido(m[i + 1]!, idioma) : ''));
    if (fijos.some((x) => x === undefined)) continue;
    const partes = p.marcas.map((marca, i) => (marca === 't' ? fijos[i] : traducir(m[i + 1]!, idioma)));
    let i = 0;
    return p.plantilla.replace(/\{[nt#]\}/g, () => partes[i++]!);
  }
  return undefined;
}

function traducido(texto: string, idioma: Exclude<Idioma, 'es'>) {
  return DICCIONARIO[texto]?.[idioma] ?? porPatron(texto, idioma);
}

/** Textos que aparecieron sin traducción: sirve para completar el diccionario (`window.nexoSinTraducir`). */
const sinTraducir = new Set<string>();
(globalThis as { nexoSinTraducir?: Set<string> }).nexoSinTraducir = sinTraducir;

export function traducir(texto: string, idioma: Idioma): string {
  if (idioma === 'es') return texto;
  const limpio = texto.trim();
  if (!limpio || !/\p{L}{2}/u.test(limpio)) return texto;
  const t = traducido(limpio, idioma);
  if (!t) {
    sinTraducir.add(limpio);
    return texto;
  }
  const ini = texto.length - texto.trimStart().length;
  return texto.slice(0, ini) + t + texto.slice(ini + limpio.length);
}

// Texto original (en español) de cada nodo y atributo, y lo último que escribimos para no traducir dos veces.
const original = new WeakMap<Node, string>();
const escrito = new WeakMap<Node, string>();
const origAttr = new WeakMap<Element, Record<string, string>>();
const escritoAttr = new WeakMap<Element, Record<string, string>>();

function omitido(n: Node) {
  for (let e = n.parentElement; e; e = e.parentElement) {
    if (OMITIR.has(e.tagName) || e.getAttribute('translate') === 'no') return true;
  }
  return false;
}

function textoNodo(n: Text, idioma: Idioma) {
  const actual = n.nodeValue ?? '';
  if (escrito.get(n) !== actual) original.set(n, actual);
  const t = traducir(original.get(n) ?? actual, idioma);
  if (t !== actual) n.nodeValue = t;
  escrito.set(n, t);
}

function atributos(e: Element, idioma: Idioma) {
  const orig = origAttr.get(e) ?? {};
  const esc = escritoAttr.get(e) ?? {};
  for (const a of ATRIBUTOS) {
    const v = e.getAttribute(a);
    if (v === null) continue;
    if (esc[a] !== v) orig[a] = v;
    const t = traducir(orig[a] ?? v, idioma);
    if (t !== v) e.setAttribute(a, t);
    esc[a] = t;
  }
  origAttr.set(e, orig);
  escritoAttr.set(e, esc);
}

function recorrer(raiz: Node, idioma: Idioma) {
  if (raiz.nodeType === Node.TEXT_NODE) {
    if (!omitido(raiz)) textoNodo(raiz as Text, idioma);
    return;
  }
  if (!(raiz instanceof Element) || OMITIR.has(raiz.tagName) || raiz.getAttribute('translate') === 'no') return;
  if (omitido(raiz)) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) =>
      n instanceof Element && (OMITIR.has(n.tagName) || n.getAttribute('translate') === 'no')
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  atributos(raiz, idioma);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) textoNodo(n as Text, idioma);
    else atributos(n as Element, idioma);
  }
}

const Contexto = createContext<{ idioma: Idioma; setIdioma: (i: Idioma) => void }>({ idioma: 'es', setIdioma: () => {} });
export const useIdioma = () => useContext(Contexto);

function inicial(): Idioma {
  let i: Idioma = 'es';
  try {
    const g = localStorage.getItem(CLAVE);
    if (g && g in IDIOMAS) i = g as Idioma;
  } catch {
    // Sin almacenamiento (modo privado): se usa el español.
  }
  document.documentElement.lang = IDIOMAS[i].lang;
  return i;
}

/** Traduce todo el documento y lo mantiene traducido mientras React lo actualiza. */
export function ProveedorIdioma({ children }: { children: ReactNode }) {
  const [idioma, setEstado] = useState<Idioma>(inicial);
  const setIdioma = (i: Idioma) => {
    document.documentElement.lang = IDIOMAS[i].lang;
    setEstado(i);
    try {
      localStorage.setItem(CLAVE, i);
    } catch {
      // Se mantiene solo en esta visita.
    }
  };
  useEffect(() => {
    const titulo = document.querySelector('title');
    if (titulo) recorrer(titulo, idioma);
    recorrer(document.body, idioma);
    const obs = new MutationObserver((cambios) => {
      for (const c of cambios) {
        if (c.type === 'characterData') {
          if (!omitido(c.target)) textoNodo(c.target as Text, idioma);
        } else if (c.type === 'attributes') {
          atributos(c.target as Element, idioma);
        } else {
          c.addedNodes.forEach((n) => recorrer(n, idioma));
        }
      }
    });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATRIBUTOS] });
    if (titulo) obs.observe(titulo, { subtree: true, childList: true, characterData: true });
    return () => obs.disconnect();
  }, [idioma]);
  // Al cambiar de idioma se vuelve a montar la app para que fechas y números tomen el nuevo formato.
  return (
    <Contexto.Provider value={{ idioma, setIdioma }}>
      <Fragment key={idioma}>{children}</Fragment>
    </Contexto.Provider>
  );
}

/** Selector de idioma. Los nombres de los idiomas no se traducen. */
export function SelectorIdioma({ className = '' }: { className?: string }) {
  const { idioma, setIdioma } = useIdioma();
  return (
    <label className={`flex items-center gap-2 font-bold ${className}`}>
      <Languages aria-hidden="true" className="size-5 shrink-0" />
      <span className="sr-only">Idioma</span>
      <select
        value={idioma}
        onChange={(e) => setIdioma(e.target.value as Idioma)}
        translate="no"
        className="min-h-11 rounded-xl border-2 border-tierra-300 bg-white px-2 font-bold"
      >
        {Object.entries(IDIOMAS).map(([k, v]) => (
          <option key={k} value={k}>
            {v.nombre}
          </option>
        ))}
      </select>
    </label>
  );
}
