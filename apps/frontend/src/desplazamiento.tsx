import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * Al cambiar de página la vista empieza arriba (antes se abría a la altura de la página anterior).
 * Con un ancla (`/terminos#reglas-foro`) baja hasta esa sección cuando aparece. Al volver con el botón
 * «Atrás» del navegador no se mueve, para no perder dónde estaba la persona.
 */
export function DesplazamientoAlNavegar() {
  const { pathname, hash } = useLocation();
  const tipo = useNavigationType();

  useLayoutEffect(() => {
    if (tipo === 'POP' && !hash) return;
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }
    // La sección puede pintarse después (datos que cargan): se busca durante unos cuadros.
    let intentos = 0;
    let cuadro = 0;
    const buscar = () => {
      const destino = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (destino) destino.scrollIntoView({ block: 'start' });
      else if (intentos++ < 60) cuadro = requestAnimationFrame(buscar);
    };
    buscar();
    return () => cancelAnimationFrame(cuadro);
  }, [pathname, hash, tipo]);

  return null;
}
