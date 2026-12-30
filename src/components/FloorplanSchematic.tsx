import React from 'react';
import { PROJECTS_I18N } from '../data/i18n';
import { ProjectItem, SiteLang } from '../data/siteContent';

interface FloorplanSchematicProps {
  lang?: SiteLang;
  type: ProjectItem['planType'];
  code: string;
  area: string;
}

/**
 * Light architectural drafting floorplan schematic SVG (#F0F4F5 paper, #006570 teal, #333333 ink).
 */
export const FloorplanSchematic: React.FC<FloorplanSchematicProps> = ({
  lang = 'RU',
  type,
  code,
  area,
}) => {
  const v = PROJECTS_I18N[lang].viewer;
  const lbl = (ru: string) => v.planLabels[ru] ?? ru;
  return (
    <div className="cad-grid-light relative flex h-full min-h-[280px] w-full flex-col justify-between bg-[#F0F4F5] p-5 text-[#333333]">
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.1em] text-[#5C6669] uppercase tabular-nums">
        <span>{v.planHeader} · {code}</span>
        <span>{area}</span>
      </div>

      <svg
        viewBox="0 0 600 320"
        className="my-4 h-auto w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`${v.planAriaPrefix} ${code}`}
      >
        <g stroke="rgba(0,101,112,0.24)" strokeWidth="0.9" strokeDasharray="8 5">
          <line x1="60" y1="30" x2="60" y2="290" />
          <line x1="220" y1="30" x2="220" y2="290" />
          <line x1="380" y1="30" x2="380" y2="290" />
          <line x1="540" y1="30" x2="540" y2="290" />
          <line x1="40" y1="70" x2="560" y2="70" />
          <line x1="40" y1="165" x2="560" y2="165" />
          <line x1="40" y1="255" x2="560" y2="255" />
        </g>

        <g fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#006570" textAnchor="middle">
          <circle cx="60" cy="20" r="10" stroke="#006570" strokeWidth="1" fill="#FFFFFF" />
          <text x="60" y="23.5">A</text>
          <circle cx="220" cy="20" r="10" stroke="#006570" strokeWidth="1" fill="#FFFFFF" />
          <text x="220" y="23.5">B</text>
          <circle cx="380" cy="20" r="10" stroke="#006570" strokeWidth="1" fill="#FFFFFF" />
          <text x="380" y="23.5">C</text>
          <circle cx="540" cy="20" r="10" stroke="#006570" strokeWidth="1" fill="#FFFFFF" />
          <text x="540" y="23.5">D</text>
        </g>

        {type === 'office' && (
          <g stroke="#333333" strokeWidth="2">
            <rect x="60" y="70" width="480" height="185" fill="rgba(255,255,255,0.75)" />
            <rect x="235" y="125" width="130" height="75" fill="rgba(0,101,112,0.12)" stroke="#006570" />
            <line x1="170" y1="70" x2="170" y2="255" strokeWidth="1.2" />
            <line x1="430" y1="70" x2="430" y2="255" strokeWidth="1.2" />
            <line x1="60" y1="165" x2="235" y2="165" strokeWidth="1.2" />
            <line x1="365" y1="165" x2="540" y2="165" strokeWidth="1.2" />
            <g fill="#333333" stroke="none" fontFamily="JetBrains Mono, monospace" fontSize="9.5" textAnchor="middle">
              <text x="115" y="122">{lbl('ЦЕХ / ЗОНА 1')}</text>
              <text x="115" y="214">{lbl('АБК')}</text>
              <text x="300" y="166" fill="#006570">{lbl('ТЕХ. ЯДРО')}</text>
              <text x="485" y="122">{lbl('СКЛАД / ЦЕХ 2')}</text>
              <text x="485" y="214">{lbl('ЛОГИСТИКА')}</text>
            </g>
          </g>
        )}

        {type === 'villa' && (
          <g stroke="#333333" strokeWidth="2">
            <rect x="60" y="70" width="320" height="110" fill="rgba(255,255,255,0.75)" />
            <rect x="60" y="180" width="160" height="75" fill="rgba(255,255,255,0.55)" />
            <rect x="220" y="180" width="160" height="75" strokeDasharray="6 4" stroke="#006570" />
            <rect x="380" y="120" width="160" height="135" fill="rgba(0,101,112,0.1)" stroke="#006570" />
            <g fill="#333333" stroke="none" fontFamily="JetBrains Mono, monospace" fontSize="9.5" textAnchor="middle">
              <text x="220" y="128">{lbl('ГЛАВНЫЙ КОРПУС')}</text>
              <text x="140" y="222">{lbl('НОМЕРА')}</text>
              <text x="300" y="222" fill="#006570">{lbl('ТЕРРАСА')}</text>
              <text x="460" y="191" fill="#006570">{lbl('СПА / БАССЕЙН')}</text>
            </g>
          </g>
        )}

        {type === 'atrium' && (
          <g stroke="#333333" strokeWidth="2">
            <rect x="60" y="65" width="480" height="195" fill="rgba(255,255,255,0.75)" />
            <rect x="245" y="105" width="110" height="115" fill="rgba(0,101,112,0.12)" stroke="#006570" />
            <path d="M 185 105 L 245 105 L 245 180 L 185 180 Z" stroke="#006570" strokeWidth="1.4" />
            <path d="M 355 140 L 415 140 L 415 220 L 355 220 Z" stroke="#006570" strokeWidth="1.4" />
            <g fill="#333333" stroke="none" fontFamily="JetBrains Mono, monospace" fontSize="9.5" textAnchor="middle">
              <text x="122" y="166">{lbl('БЛОК А')}</text>
              <text x="300" y="166" fill="#006570">{lbl('ЦЕНТР / КУПОЛ')}</text>
              <text x="478" y="166">{lbl('БЛОК Б')}</text>
            </g>
          </g>
        )}

        {type === 'loft' && (
          <g stroke="#333333" strokeWidth="2">
            <rect x="60" y="70" width="480" height="185" fill="rgba(255,255,255,0.75)" />
            <line x1="90" y1="70" x2="410" y2="70" stroke="#006570" strokeWidth="4.5" />
            <line x1="125" y1="70" x2="125" y2="180" strokeWidth="1.4" />
            <line x1="425" y1="150" x2="425" y2="255" strokeWidth="1.4" />
            <g fill="#333333" stroke="none" fontFamily="JetBrains Mono, monospace" fontSize="9.5" textAnchor="middle">
              <text x="270" y="155">{lbl('ОСНОВНОЙ ЗАЛ')}</text>
              <text x="92" y="140">{lbl('ХОЛЛ')}</text>
              <text x="482" y="168" fill="#006570">{lbl('ВИТРАЖ')}</text>
            </g>
          </g>
        )}

        <g transform="translate(60, 286)">
          <line x1="0" y1="0" x2="120" y2="0" stroke="#5C6669" strokeWidth="1.4" />
          <line x1="0" y1="-4" x2="0" y2="4" stroke="#5C6669" strokeWidth="1.4" />
          <line x1="60" y1="-4" x2="60" y2="4" stroke="#5C6669" strokeWidth="1.4" />
          <line x1="120" y1="-4" x2="120" y2="4" stroke="#5C6669" strokeWidth="1.4" />
          <text x="0" y="15" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#5C6669">0</text>
          <text x="60" y="15" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#5C6669" textAnchor="middle">5 {v.scaleUnit}</text>
          <text x="120" y="15" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#5C6669" textAnchor="end">10 {v.scaleUnit}</text>
        </g>
      </svg>

      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em] text-[#5C6669]">
        <span>{v.planFooter}</span>
        <span className="font-medium text-[#006570]">EP.KZ</span>
      </div>
    </div>
  );
};
