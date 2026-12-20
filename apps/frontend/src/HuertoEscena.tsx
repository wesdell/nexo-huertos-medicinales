import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import { leyendaHuertoVirtual, type FormaHuerto, type TipoCerca, type TipoDiseno } from '@nexo/shared';
import { Fence, LandPlot } from 'lucide-react';
import { Chip } from './ui';

/**
 * Fondo del dibujo según el tipo de huerto (HU-059): surcos de tierra, pared de bloques,
 * cielo con la viga de la que cuelgan las macetas, o baldosas del piso.
 */
const FONDO: Record<TipoDiseno, CSSProperties> = {
  EN_TIERRA: { background: 'repeating-linear-gradient(0deg, #8a5a33 0 18px, #9c6a3f 18px 36px)' },
  VERTICAL: {
    backgroundColor: '#d9cbb6',
    backgroundImage: 'linear-gradient(#bfae93 2px, transparent 2px), linear-gradient(90deg, #bfae93 2px, transparent 2px)',
    backgroundSize: '48px 28px',
  },
  COLGANTE: { background: 'linear-gradient(#cfe3f7, #eaf4ee)' },
  EN_PISO: {
    backgroundColor: '#efe4d3',
    backgroundImage: 'conic-gradient(#e2d3bd 25%, transparent 0 50%, #e2d3bd 0 75%, transparent 0)',
    backgroundSize: '56px 56px',
  },
};

/** Borde del dibujo según la cerca: arbustos, caña guadua, tablas recicladas, alambre o ladrillo. */
const CERCA: Record<TipoCerca, string> = {
  VIVA: 'repeating-radial-gradient(circle at 50% 50%, #2f7d3a 0 5px, #4fa35a 5px 9px)',
  MATERIAL_NATURAL: 'repeating-linear-gradient(90deg, #c9a24a 0 11px, #8f6d23 11px 13px)',
  MATERIAL_RECICLADO: 'repeating-linear-gradient(90deg, #2563eb 0 14px, #d97706 14px 28px, #059669 28px 42px, #92400e 42px 56px)',
  METALICA: 'repeating-linear-gradient(45deg, #6b7280 0 2px, #e5e7eb 2px 7px)',
  CONVENCIONAL: 'repeating-linear-gradient(90deg, #b45309 0 22px, #f5e6d3 22px 25px)',
};
const GROSOR_CERCA = 14;

/**
 * Huerto virtual dibujado como el huerto real (HU-059): la forma según el tipo de huerto, el borde según
 * la cerca y, dentro, las parcelas con su planta y su etapa (`children`). El dibujo es decorativo: la
 * leyenda (pie de la figura) dice en texto el tipo y la cerca, y cada parcela dice su planta y su etapa,
 * así un lector de pantalla recibe la misma información. Con `editable` (panel del responsable) avisa
 * qué datos faltan para completar el dibujo.
 */
export function EscenaHuerto({ huerto, editable = false, children }: { huerto: FormaHuerto; editable?: boolean; children: ReactNode }) {
  const d = leyendaHuertoVirtual(huerto);
  const cerca: CSSProperties = huerto.tipoCerca
    ? { borderStyle: 'solid', borderWidth: GROSOR_CERCA, borderImage: `${CERCA[huerto.tipoCerca]} ${GROSOR_CERCA}` }
    : { borderRadius: 'var(--radius-tarjeta)' };
  return (
    <figure className="space-y-3" data-tipo={huerto.tipo} data-cerca={huerto.tipoCerca ?? 'NINGUNA'}>
      <figcaption className="flex flex-wrap gap-2">
        <Chip Icono={LandPlot}>{d.tipo}</Chip>
        <Chip tono={d.cerca ? 'exito' : 'aviso'} Icono={Fence}>
          {d.cerca ?? 'Sin cerca registrada'}
        </Chip>
      </figcaption>
      <div className="relative overflow-hidden p-3 sm:p-5" style={{ ...FONDO[huerto.tipo], ...cerca }}>
        {huerto.tipo === 'COLGANTE' && <div aria-hidden="true" className="absolute inset-x-0 top-0 h-3 bg-[#8a5a33]" />}
        <div className={huerto.tipo === 'COLGANTE' ? 'relative pt-3' : 'relative'}>{children}</div>
      </div>
      {editable && !huerto.tipoCerca && (
        <p className="text-sm text-luna-600">
          ¿Tu huerto tiene cerca? Regístrala en{' '}
          <Link to="/panel/huerto" className="font-bold text-primary-700 underline decoration-2">
            Datos del huerto
          </Link>{' '}
          para verla en el dibujo.
        </p>
      )}
    </figure>
  );
}
