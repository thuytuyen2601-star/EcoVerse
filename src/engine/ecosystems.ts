import type {
  ModelParameter,
  SimulationChart,
  SimulationDefinition,
  SimulationInputs,
  SimulationOutput,
} from '../types';
import {
  ECOSYSTEMS,
  LINK_TYPE_INFO,
  TROPHIC_GROUP_INFO,
  getEcosystem,
  unverifiedLinks,
  verifiedLinks,
} from '../data/ecosystems';
import type { EcosystemSpec, LinkType, TrophicGroup } from '../data/ecosystems';

const HORIZON = 24;
const STEP = 1;
const LINK_TYPES: LinkType[] = ['herbivory', 'predation', 'parasitism', 'mutualism', 'decomposition'];
const GROUPS: TrophicGroup[] = ['producer', 'herbivore', 'carnivore', 'omnivore', 'detritivore'];

function num(inputs: SimulationInputs, key: string, fallback: number): number {
  const raw = inputs[key];
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function seasonFactor(season: string): number {
  if (season === 'wet') return 1;
  if (season === 'dry') return 0.55;
  return 0.75;
}

/**
 * Chỉ số nguồn sống tương đối (0–100) của một vùng sinh cảnh.
 * Đây là chỉ số của mô hình (CALCULATED), không phải số liệu đo ngoài thực địa:
 * kết hợp lượng nước đặc trưng của vùng, yếu tố mùa và áp lực con người.
 */
export function resourceIndex(ecosystem: EcosystemSpec, zoneId: string, season: string, pressure: number): number {
  const zone = ecosystem.zones.find((item) => item.id === zoneId);
  if (!zone) return 0;
  const water = zone.water ?? 0.5;
  const seasonal = seasonFactor(season);
  const human = Math.max(0, Math.min(100, pressure));
  const value = (0.35 + 0.65 * water) * (0.5 + 0.5 * seasonal) * (1 - human / 150);
  return Math.round(Math.max(0, Math.min(1, value)) * 1000) / 10;
}

function zoneSpeciesCount(ecosystem: EcosystemSpec, zoneId: string, verifiedOnly: boolean): number {
  return ecosystem.species.filter(
    (species) => species.zoneId === zoneId && (!verifiedOnly || species.status !== 'UNVERIFIED'),
  ).length;
}

function zoneChart(ecosystem: EcosystemSpec): SimulationChart {
  return {
    id: 'species-by-zone',
    title: 'Số loài theo vùng sinh cảnh',
    xAxis: { label: 'Vùng sinh cảnh', unit: 'vùng' },
    yAxis: { label: 'Số loài được mô tả', unit: 'loài' },
    labels: ecosystem.zones.map((zone) => zone.name),
    series: [
      {
        id: 'verified',
        label: 'Loài đã xác minh',
        color: '#2f855a',
        values: ecosystem.zones.map((zone) => zoneSpeciesCount(ecosystem, zone.id, true)),
        dataStatus: 'CALCULATED',
      },
      {
        id: 'unverified',
        label: 'Loài cần kiểm chứng thêm',
        color: '#dd6b20',
        values: ecosystem.zones.map(
          (zone) => zoneSpeciesCount(ecosystem, zone.id, false) - zoneSpeciesCount(ecosystem, zone.id, true),
        ),
        dataStatus: 'UNVERIFIED',
      },
    ],
    dataStatus: 'CALCULATED',
    source: 'Đếm từ danh sách loài trong dữ liệu mô-đun; nhãn loài theo trạng thái dữ liệu.',
    note: 'Cột “cần kiểm chứng thêm” không được dùng để khẳng định có mặt của loài tại vùng đó.',
  };
}

function resourceChart(ecosystem: EcosystemSpec, season: string, pressure: number): SimulationChart {
  return {
    id: 'resource-index',
    title: 'Chỉ số nguồn sống theo vùng sinh cảnh',
    xAxis: { label: 'Vùng sinh cảnh', unit: 'vùng' },
    yAxis: { label: 'Chỉ số nguồn sống tương đối', unit: 'điểm (0–100)' },
    labels: ecosystem.zones.map((zone) => zone.name),
    series: [
      {
        id: 'resource',
        label: `Mùa ${season === 'wet' ? 'mưa' : season === 'dry' ? 'khô' : 'chuyển tiếp'}, áp lực ${pressure}%`,
        color: '#2b6cb0',
        values: ecosystem.zones.map((zone) => resourceIndex(ecosystem, zone.id, season, pressure)),
        dataStatus: 'CALCULATED',
      },
    ],
    dataStatus: 'CALCULATED',
    source: 'Chỉ số mô hình = f(lượng nước của vùng, mùa, áp lực con người). Không phải số liệu thực địa.',
    note: 'Chỉ số dùng để so sánh giữa các vùng trong cùng một lần chạy, không dùng để kết luận tuyệt đối.',
  };
}

function linkChart(ecosystem: EcosystemSpec): SimulationChart {
  const verified = verifiedLinks(ecosystem);
  const unverified = unverifiedLinks(ecosystem);
  return {
    id: 'links-by-type',
    title: 'Số liên kết dinh dưỡng theo kiểu quan hệ',
    xAxis: { label: 'Kiểu quan hệ', unit: 'kiểu' },
    yAxis: { label: 'Số liên kết', unit: 'liên kết' },
    labels: LINK_TYPES.map((type) => LINK_TYPE_INFO[type].label),
    series: [
      {
        id: 'verified',
        label: 'Đã xác minh',
        color: '#2f855a',
        values: LINK_TYPES.map((type) => verified.filter((link) => link.type === type).length),
        dataStatus: 'CALCULATED',
      },
      {
        id: 'unverified',
        label: 'Chưa xác minh (không dùng làm dữ kiện)',
        color: '#dd6b20',
        values: LINK_TYPES.map((type) => unverified.filter((link) => link.type === type).length),
        dataStatus: 'UNVERIFIED',
      },
    ],
    dataStatus: 'CALCULATED',
    source: 'Đếm từ danh sách liên kết của mô-đun, phân theo nhãn trạng thái dữ liệu.',
  };
}

function groupChart(ecosystem: EcosystemSpec): SimulationChart {
  return {
    id: 'species-by-group',
    title: 'Số loài theo nhóm dinh dưỡng',
    xAxis: { label: 'Nhóm dinh dưỡng', unit: 'nhóm' },
    yAxis: { label: 'Số loài', unit: 'loài' },
    labels: GROUPS.map((group) => TROPHIC_GROUP_INFO[group].label),
    series: [
      {
        id: 'count',
        label: 'Số loài trong mô hình',
        color: '#6b46c1',
        values: GROUPS.map((group) => ecosystem.species.filter((species) => species.group === group).length),
        dataStatus: 'CALCULATED',
      },
    ],
    dataStatus: 'CALCULATED',
    source: 'Đếm theo nhóm dinh dưỡng đã gán cho từng loài.',
  };
}

function parametersFor(ecosystem: EcosystemSpec, inputs: SimulationInputs): ModelParameter[] {
  const season = String(inputs.season ?? 'transition');
  const pressure = num(inputs, 'pressure', 20);
  const group = String(inputs.group ?? 'all');
  return [
    {
      key: 'ecosystem',
      label: 'Hệ sinh thái',
      kind: 'input',
      description: 'Chọn hệ sinh thái để nạp vùng sinh cảnh, loài và liên kết dinh dưỡng tương ứng.',
      value: ecosystem.name,
    },
    {
      key: 'season',
      label: 'Mùa',
      kind: 'input',
      description: 'Mùa mưa làm tăng độ sẵn có của nước; mùa khô làm giảm chỉ số nguồn sống.',
      value: season === 'wet' ? 'Mùa mưa' : season === 'dry' ? 'Mùa khô' : 'Chuyển tiếp',
    },
    {
      key: 'pressure',
      label: 'Áp lực con người',
      unit: '%',
      kind: 'input',
      description: 'Mức suy giảm nguồn sống do tác động con người trong kịch bản mô hình (0–100).',
      value: String(pressure),
    },
    {
      key: 'group',
      label: 'Nhóm dinh dưỡng đang xem',
      kind: 'input',
      description: 'Lọc hiển thị trên bản đồ; không làm thay đổi dữ liệu mô hình.',
      value: group === 'all' ? 'Tất cả' : TROPHIC_GROUP_INFO[group as TrophicGroup]?.label ?? group,
    },
    {
      key: 'zones',
      label: 'Số vùng sinh cảnh',
      kind: 'derived',
      description: 'Số vùng được mô tả cho hệ sinh thái này.',
      value: String(ecosystem.zones.length),
    },
  ];
}

function buildRun(ecosystem: EcosystemSpec, inputs: SimulationInputs, ecologicalTime: number): SimulationOutput {
  const season = String(inputs.season ?? 'transition');
  const pressure = num(inputs, 'pressure', 20);
  const verified = verifiedLinks(ecosystem);
  const unverified = unverifiedLinks(ecosystem);
  const richest = ecosystem.zones
    .map((zone) => ({ zone, count: zoneSpeciesCount(ecosystem, zone.id, false) }))
    .sort((a, b) => b.count - a.count)[0];
  const averageResource =
    ecosystem.zones.reduce((sum, zone) => sum + resourceIndex(ecosystem, zone.id, season, pressure), 0) /
    Math.max(1, ecosystem.zones.length);

  return {
    charts: [zoneChart(ecosystem), groupChart(ecosystem), linkChart(ecosystem), resourceChart(ecosystem, season, pressure)],
    metrics: [
      {
        label: 'Số loài trong mô hình',
        value: `${ecosystem.species.length} loài`,
        note: `${ecosystem.zones.length} vùng sinh cảnh`,
        dataStatus: 'CALCULATED',
      },
      {
        label: 'Liên kết dinh dưỡng đã xác minh',
        value: `${verified.length} liên kết`,
        note: `${unverified.length} liên kết còn chưa xác minh, không dùng làm dữ kiện`,
        dataStatus: 'CALCULATED',
      },
      {
        label: 'Vùng nhiều loài nhất',
        value: richest ? richest.zone.name : '—',
        note: richest ? `${richest.count} loài được mô tả` : undefined,
        dataStatus: 'CALCULATED',
      },
      {
        label: 'Chỉ số nguồn sống trung bình',
        value: `${averageResource.toFixed(1)}/100`,
        note: 'Chỉ số mô hình, không phải số liệu thực địa',
        dataStatus: 'CALCULATED',
      },
      {
        label: 'Thời gian sinh thái đã trôi',
        value: `${Math.min(ecologicalTime, HORIZON)} ngày`,
        note: 'Dùng cho hoạt ảnh di chuyển; không đổi kết quả tính',
        dataStatus: 'CALCULATED',
      },
    ],
    parameters: parametersFor(ecosystem, inputs),
  };
}

/** Mã bài học cố định cho bốn hệ sinh thái (D01–D04). */
export const ECOSYSTEM_UNIT_IDS: Record<string, string> = {
  cattien: 'D01',
  serengeti: 'D02',
  cangio: 'D03',
  bialowieza: 'D04',
};

function makeDefinition(ecosystem: EcosystemSpec): SimulationDefinition {
  return {
    unitId: unitIdForEcosystem(ecosystem.id),
    title: `Khám phá ${ecosystem.name}`,
    dataStatus: 'CALCULATED',
    source: ecosystem.sources.join(' '),
    applicability: ecosystem.scope,
    assumptions: [
      'Vị trí trên bản đồ là sơ đồ hoá tương đối, không phải toạ độ thực địa.',
      'Đường di chuyển là mô phỏng minh hoạ hành vi, không phải dữ liệu theo dõi vệ tinh.',
      'Chỉ số nguồn sống là chỉ số của mô hình, không phải số liệu đo.',
      ecosystem.caution,
    ],
    formulas: [
      'Chỉ số nguồn sống vùng = (0,35 + 0,65·nước_vùng) × (0,5 + 0,5·hệ_số_mùa) × (1 − áp_lực/150)',
      'Số loài theo vùng = đếm loài có zoneId tương ứng, tách theo nhãn trạng thái dữ liệu',
      'Số liên kết theo kiểu = đếm liên kết đã phân loại, tách đã xác minh / chưa xác minh',
    ],
    parameters: [],
    timing: {
      ecological: { unit: 'ngày', step: STEP, horizon: HORIZON, label: 'Mỗi bước là một ngày mô phỏng' },
      animation: { frameMs: 650, description: 'Hoạt ảnh di chuyển của loài; không làm thay đổi số liệu.' },
    },
    defaults: { season: 'dry', pressure: 20, group: 'all' },
    run: (inputs: SimulationInputs, ecologicalTime: number) => buildRun(ecosystem, inputs, ecologicalTime),
  };
}

export function unitIdForEcosystem(ecosystemId: string): string {
  return ECOSYSTEM_UNIT_IDS[getEcosystem(ecosystemId).id] ?? 'D01';
}

export function ecosystemIdForUnit(unitId: string): string {
  const found = Object.keys(ECOSYSTEM_UNIT_IDS).find((key) => ECOSYSTEM_UNIT_IDS[key] === unitId);
  return found ?? 'cattien';
}

export const ECOSYSTEM_SIMULATIONS: Record<string, SimulationDefinition> = Object.fromEntries(
  Object.values(ECOSYSTEMS).map((ecosystem) => [unitIdForEcosystem(ecosystem.id), makeDefinition(ecosystem)]),
);

export const ECOSYSTEM_UNITS = Object.keys(ECOSYSTEM_SIMULATIONS);
