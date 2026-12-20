/**
 * Paginación de los listados que crecen (RNF-015). Es opcional para no romper a quien pide la lista
 * completa: con `?pagina=N` (y opcional `porPagina`, de 1 a 100, 20 por defecto) la respuesta es
 * `{ items, total, pagina, porPagina, paginas }`; sin `pagina`, se mantiene la lista con su tope.
 */
export interface Pagina {
  pagina: number;
  porPagina: number;
  skip: number;
  take: number;
}

export function leerPagina(pagina?: string, porPagina?: string): Pagina | null {
  if (pagina === undefined) return null;
  const p = Math.max(1, Math.floor(Number(pagina)) || 1);
  const n = Math.min(100, Math.max(1, Math.floor(Number(porPagina)) || 20));
  return { pagina: p, porPagina: n, skip: (p - 1) * n, take: n };
}

export function paginado<T>(items: T[], total: number, p: Pagina) {
  return { items, total, pagina: p.pagina, porPagina: p.porPagina, paginas: Math.max(1, Math.ceil(total / p.porPagina)) };
}
