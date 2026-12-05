export type ModuleId = 'A' | 'B' | 'C' | 'D';
export type ModuleStatus = 'available' | 'in-progress' | 'planned';

/** Nhãn trạng thái dữ liệu bắt buộc cho mọi biểu đồ và số liệu. */
export type DataStatus = 'TEXTBOOK' | 'EMPIRICAL' | 'ASSUMED' | 'CALCULATED' | 'UNVERIFIED';

export const DATA_STATUS_INFO: Record<DataStatus, { label: string; description: string }> = {
  TEXTBOOK: { label: 'TEXTBOOK', description: 'Kiến thức hoặc dữ liệu từ sách giáo khoa.' },
  EMPIRICAL: { label: 'EMPIRICAL', description: 'Dữ liệu thực nghiệm.' },
  ASSUMED: { label: 'ASSUMED', description: 'Dữ liệu giả định.' },
  CALCULATED: { label: 'CALCULATED', description: 'Dữ liệu tính toán từ mô hình.' },
  UNVERIFIED: { label: 'UNVERIFIED', description: 'Dữ liệu chưa được xác minh.' },
};

export interface LessonUnit {
  id: string;
  title: string;
  subtitle: string;
  status: ModuleStatus;
}

export interface ModuleDefinition {
  id: ModuleId;
  title: string;
  subtitle: string;
  description: string;
  status: ModuleStatus;
  units: LessonUnit[];
}

/* ------------------------------------------------------------------ */
/* Tiến trình học tập 8 bước                                            */
/* ------------------------------------------------------------------ */

export type PhaseId =
  | 'mission'
  | 'action'
  | 'observe'
  | 'record'
  | 'analyze'
  | 'conclude'
  | 'knowledge'
  | 'apply';

export interface PhaseDefinition {
  id: PhaseId;
  label: string;
  purpose: string;
}

export const LEARNING_PHASES: PhaseDefinition[] = [
  { id: 'mission', label: 'Nhiệm vụ', purpose: 'Nhận nhiệm vụ khám phá cụ thể' },
  { id: 'action', label: 'Thao tác', purpose: 'Tự thay đổi điều kiện mô phỏng' },
  { id: 'observe', label: 'Quan sát', purpose: 'Đọc phản hồi bằng hình ảnh, số liệu, biểu đồ' },
  { id: 'record', label: 'Ghi nhận', purpose: 'Ghi kết quả trước khi xem giải thích' },
  { id: 'analyze', label: 'Phân tích', purpose: 'Trả lời câu hỏi dẫn dắt, tìm quy luật' },
  { id: 'conclude', label: 'Rút ra nhận xét', purpose: 'Tự phát biểu nhận xét' },
  { id: 'knowledge', label: 'Hình thành kiến thức', purpose: 'Đối chiếu với kiến thức khoa học' },
  { id: 'apply', label: 'Vận dụng', purpose: 'Áp dụng vào tình huống mới' },
];

export interface LearningScript {
  unitId: string;
  mission: string;
  action: string;
  observe: string[];
  record: string;
  analyze: string[];
  conclude: string;
  knowledge: string;
  apply: string;
  hints: [string, string, string];
  minInteractions: number;
  textbook?: string;
  /** Chuỗi nhiệm vụ nối tiếp (dùng cho bài gộp như A02). */
  tasks?: LessonTask[];
}

/** Kiểu hình minh hoạ của một nhiệm vụ trong chuỗi nhiệm vụ nối tiếp. */
export type LessonTaskVisual = 'overlap' | 'competition' | 'compare' | 'divergence';

/** Tình huống chọn xem / đối chiếu bên trong một nhiệm vụ. */
export interface LessonSituation {
  id: string;
  title: string;
  description: string;
  chartIds: string[];
  /** Câu hỏi gợi mở riêng cho tình huống. */
  questions: string[];
}

export interface LessonTask {
  id: string;
  title: string;
  /** Nhận nhiệm vụ của bước này. */
  mission: string;
  /** Thao tác học sinh phải thực hiện. */
  action: string;
  observe: string[];
  /** Yêu cầu nhận xét/ghi nhận trước khi mở nhiệm vụ kế tiếp. */
  recordPrompt: string;
  /** Câu hỏi phân tích (thường 1–3 câu). */
  questions: string[];
  /** Kiến thức chỉ hiện sau khi hoàn thành nhiệm vụ. */
  knowledge: string;
  dataStatus: DataStatus;
  textbook?: string;
  visual: LessonTaskVisual;
  /** Biểu đồ lấy từ kết quả mô phỏng của bài. */
  chartIds: string[];
  situations?: LessonSituation[];
}

export type AnswerKey = 'record' | 'analyze' | 'conclude' | 'apply';

export interface LearningProgress {
  acknowledged: { mission: boolean; observe: boolean };
  interactions: number;
  answers: Record<AnswerKey, string>;
}

export type AppMode = 'discovery' | 'science';

export interface TeacherSettings {
  /** Hiện/ẩn gợi ý theo mức độ. */
  guidance: boolean;
  /** Hiện/ẩn phần giải thích khoa học (hình thành kiến thức). */
  explanations: boolean;
}

/* ------------------------------------------------------------------ */
/* Bộ máy mô phỏng dùng chung                                           */
/* ------------------------------------------------------------------ */

export interface ChartSeries {
  id: string;
  label: string;
  color: string;
  values: number[];
  dataStatus: DataStatus;
}

export interface SimulationChart {
  id: string;
  title: string;
  xAxis: { label: string; unit: string };
  yAxis: { label: string; unit: string };
  labels: string[];
  series: ChartSeries[];
  /** Thang đo dùng chung cho các biểu đồ cần so sánh trực tiếp. */
  yMax?: number;
  dataStatus: DataStatus;
  source: string;
  note?: string;
  formula?: string;
}

export interface SimulationMetric {
  label: string;
  value: string;
  note?: string;
  dataStatus?: DataStatus;
}

export interface ModelParameter {
  key: string;
  label: string;
  unit?: string;
  kind: 'input' | 'fixed' | 'derived';
  description: string;
  value?: string;
}

export type SimulationInputs = Record<string, number | string | boolean>;

export interface SimulationOutput {
  charts: SimulationChart[];
  metrics: SimulationMetric[];
  parameters: ModelParameter[];
}

export interface SimulationDefinition {
  unitId: string;
  title: string;
  dataStatus: DataStatus;
  source: string;
  applicability: string;
  assumptions: string[];
  formulas: string[];
  parameters: ModelParameter[];
  timing: {
    /** Thời gian sinh thái: bước rời rạc của mô hình. */
    ecological: { unit: string; step: number; horizon: number; label: string };
    /** Thời gian hoạt ảnh: chỉ phục vụ hiển thị, không đổi kết quả mô hình. */
    animation: { frameMs: number; description: string };
  };
  defaults: SimulationInputs;
  run: (inputs: SimulationInputs, ecologicalTime: number) => SimulationOutput;
}

export interface SimulationRun {
  id: string;
  unitId: string;
  createdAt: string;
  label: string;
  inputs: SimulationInputs;
  ecologicalTime: number;
  metrics: SimulationMetric[];
  charts: SimulationChart[];
  parameters: ModelParameter[];
}

export interface SavedAttempt {
  id: string;
  moduleId: ModuleId;
  unitId: string;
  createdAt: string;
  answers: Record<string, string>;
  mode?: AppMode;
}

/** A single numeric observation surfaced in the results column. */
export interface ObservationMetric {
  label: string;
  value: string;
  note?: string;
}
