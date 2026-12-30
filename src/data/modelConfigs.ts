export type ModelKey = 'ep00' | 'ep01' | 'ep05' | 'ep03';
export type ModelRenderMode = 'wireframe' | 'volume' | 'presentation';
export type ColorGradePreset = 'daylight' | 'golden' | 'editorial';

export interface LayerVisibility {
  architecture: boolean;
  networks: boolean;
  equipment: boolean;
  landscape: boolean;
}

export interface CameraPreset {
  id: string;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

export interface HotspotDef {
  id: string;
  label: string;
  code: string;
  desc: string;
  worldPos: [number, number, number];
  camPos: [number, number, number];
  camTarget: [number, number, number];
}

export interface ModelConfig {
  key: ModelKey;
  shortLabel: string;
  fullName: string;
  presets: CameraPreset[];
  hotspots: HotspotDef[];
  initialCam: [number, number, number];
  initialTarget: [number, number, number];
}

export const MODEL_CONFIGS: Record<ModelKey, ModelConfig> = {
  ep00: {
    key: 'ep00',
    shortLabel: 'EP-00 Завод',
    fullName: 'Промышленный технологический комплекс',
    initialCam: [31.5, 20.5, 31.5],
    initialTarget: [0, 3.6, 0],
    presets: [
      { id: 'iso', label: 'Изометрия', pos: [31.5, 20.5, 31.5], target: [0, 3.6, 0] },
      { id: 'column', label: 'Колонна', pos: [-17, 11.5, 16], target: [-4.6, 5.2, -1.6] },
      { id: 'tanks', label: 'Резервуары', pos: [14, 8.8, 17.5], target: [2.2, 2.4, 3.6] },
      { id: 'top', label: 'Генплан', pos: [0.1, 44, 6], target: [0, 0, 0] },
    ],
    hotspots: [
      {
        id: 'column',
        label: 'Ректификационная колонна',
        code: 'ТХ / КМ',
        desc: 'Стальная колонна высотой 14 м с 6 круговыми площадками обслуживания, лестницей с ограждением и верхним паровым контуром.',
        worldPos: [-7.2, 12.6, -1.4],
        camPos: [-16, 12.5, 14],
        camTarget: [-7.2, 7.0, -1.4],
      },
      {
        id: 'reactor',
        label: 'Реакторный блок и эстакада',
        code: 'КМ / ТХ',
        desc: 'Связевый стальной каркас с двумя верхними аппаратами, четырьмя спусками и двухуровневой трубопроводной эстакадой.',
        worldPos: [-3.0, 9.6, -2.4],
        camPos: [-11, 11.5, 15],
        camTarget: [-3.0, 5.2, -1.8],
      },
      {
        id: 'tank-farm',
        label: 'Резервуарный парк',
        code: 'ТХ / ПБ',
        desc: 'Четыре вертикальных резервуара с площадками обслуживания и пара горизонтальных ёмкостей под давлением на стальных опорах.',
        worldPos: [0.6, 5.4, 3.6],
        camPos: [12, 8.0, 15.5],
        camTarget: [1.5, 2.4, 3.2],
      },
      {
        id: 'hall',
        label: 'Производственный корпус',
        code: 'АР / ОВ / ЭОМ',
        desc: 'Блок управления и складской модуль с секционными воротами, фирменным козырьком, ленточным остеклением и КПП на въезде.',
        worldPos: [6.4, 3.8, -4.6],
        camPos: [18.5, 7.8, 8.5],
        camTarget: [6.4, 2.0, -3.5],
      },
    ],
  },
  ep01: {
    key: 'ep01',
    shortLabel: 'EP-01 Нефтебаза',
    fullName: 'Нефтебаза и топливно-логистический терминал',
    initialCam: [24, 15.5, 24],
    initialTarget: [0, 2.0, 0],
    presets: [
      { id: 'iso', label: 'Изометрия', pos: [24, 15.5, 24], target: [0, 2.0, 0] },
      { id: 'front', label: 'Фасад', pos: [0, 6.8, 30], target: [0, 2.2, 0] },
      { id: 'rail', label: 'Ж/Д узел', pos: [27, 7.5, -10], target: [5, 2.0, -3] },
      { id: 'top', label: 'Генплан', pos: [0.1, 36, 6], target: [0, 0, 0] },
    ],
    hotspots: [
      {
        id: 'tanks',
        label: 'Резервуарный парк',
        code: 'ТХ / КМ',
        desc: 'Два большепролётных стальных навеса с каре обвалования и горизонтальными резервуарами хранения топлива.',
        worldPos: [-2.5, 4.3, -4.6],
        camPos: [-2.5, 9.5, 10],
        camTarget: [-2.5, 2.2, -4.6],
      },
      {
        id: 'tower',
        label: 'Водонапорная башня',
        code: 'ВК / КЖ',
        desc: 'Противопожарный и технологический запас воды со стальной лестницей и страховочными кольцами.',
        worldPos: [-11.4, 12.6, 4.6],
        camPos: [-20, 14, 14],
        camTarget: [-11.4, 6.5, 4.6],
      },
      {
        id: 'rail-rack',
        label: 'Ж/Д эстакада слива',
        code: 'ПТ / ТХ',
        desc: 'Ветка с тупиковым упором, шпальной решёткой и повышенной стальной площадкой для 3 цистерн.',
        worldPos: [11.4, 3.8, -2.4],
        camPos: [23, 7.2, 6.5],
        camTarget: [11.4, 2.0, -2.4],
      },
      {
        id: 'abk',
        label: 'Модульный АБК',
        code: 'АР / ОВ / ЭОМ',
        desc: 'Административно-бытовой блок и пост налива автоцистерн с автономными инженерными сетями.',
        worldPos: [-5.0, 3.4, 0.8],
        camPos: [-10, 6.5, 13.5],
        camTarget: [-3.5, 1.8, 1.5],
      },
    ],
  },
  ep05: {
    key: 'ep05',
    shortLabel: 'EP-05 Аквапарк',
    fullName: 'Всесезонный купольный аквапарк и зона отдыха',
    initialCam: [22, 15.5, 24],
    initialTarget: [0.5, 2.0, 1.0],
    presets: [
      { id: 'iso', label: 'Изометрия', pos: [22, 15.5, 24], target: [0.5, 2.0, 1.0] },
      { id: 'front', label: 'Вход', pos: [0, 6.5, 29], target: [0, 3.0, 0] },
      { id: 'pool', label: 'Лагуна', pos: [20, 8.8, 15], target: [4, 1.8, 2] },
      { id: 'top', label: 'Генплан', pos: [0.1, 34, 4], target: [0, 0, 0] },
    ],
    hotspots: [
      {
        id: 'dome',
        label: 'Геодезический купол',
        code: 'КМ / АР',
        desc: 'Большепролётная светопрозрачная стальная сетка перекрывает круглогодичную аквазону без внутренних опор.',
        worldPos: [-2.0, 8.8, -1.5],
        camPos: [8, 13, 16],
        camTarget: [-2.0, 4.2, -1.5],
      },
      {
        id: 'lagoon',
        label: 'Открытая лагуна',
        code: 'ВК / ОВ',
        desc: 'Каскадные летние бассейны с системой подогрева, водоподготовки и рекреационной террасой.',
        worldPos: [7.6, 1.4, 3.2],
        camPos: [17, 7.5, 13],
        camTarget: [7.0, 1.0, 2.5],
      },
      {
        id: 'slides',
        label: 'Стартовая башня горок',
        code: 'КМ / ТХ',
        desc: 'Сборный стальной каркас со спусками в закрытый купольный бассейн и летнюю чашу.',
        worldPos: [8.8, 6.5, -5.8],
        camPos: [19, 10, -14],
        camTarget: [8.0, 3.5, -5.5],
      },
    ],
  },
  ep03: {
    key: 'ep03',
    shortLabel: 'EP-03 ЦОУ',
    fullName: 'Центр оперативного управления ДП г. Шымкент',
    initialCam: [19, 6.8, 22],
    initialTarget: [0.5, 2.8, 1.0],
    presets: [
      { id: 'iso', label: 'Изометрия', pos: [19, 6.8, 22], target: [0.5, 2.8, 1.0] },
      { id: 'front', label: 'Главный фасад', pos: [0, 4.8, 25], target: [0, 3.2, 0] },
      { id: 'portal', label: 'Портал', pos: [12.5, 4.5, 14.5], target: [5.4, 3.2, 4.0] },
      { id: 'top', label: 'Генплан', pos: [0.1, 30, 5], target: [0, 0, 0] },
    ],
    hotspots: [
      {
        id: 'portal',
        label: 'Каменный портал',
        code: 'АР / КР',
        desc: 'Угловой портал из светлого камня с перфорированным экраном машрабия, гербом и надписью на KZ/RU.',
        worldPos: [5.4, 5.2, 5.4],
        camPos: [12.5, 4.8, 14.5],
        camTarget: [5.4, 3.2, 4.2],
      },
      {
        id: 'louvers',
        label: 'Панели дуба и жалюзи',
        code: 'АР / Фасад',
        desc: 'Вертикальные панели выбеленного дуба с фасадными бра и горизонтальные металлические жалюзи.',
        worldPos: [-3.6, 3.2, 4.3],
        camPos: [-11, 5.0, 13.5],
        camTarget: [-3.2, 3.0, 2.5],
      },
      {
        id: 'roof',
        label: 'Графитовый корпус',
        code: 'КМ / АР',
        desc: 'Строгий горизонтальный профиль из графитового металлосайдинга по верхнему и боковому контуру.',
        worldPos: [9.2, 5.2, -1.5],
        camPos: [19, 8.2, 9],
        camTarget: [4, 3.2, 0],
      },
    ],
  },
};
