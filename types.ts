export enum Role {
  Admin = 'Administrador',
  Collaborator = 'Colaborador',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  position: string;
  department: string;
  phone: string;
}

export enum RiskDimension {
  Financial = 'Financiera',
  Operational = 'Operacional',
  Strategic = 'Estratégica',
  Compliance = 'Cumplimiento y Legal',
  Technological = 'Tecnológica',
  HR = 'Recursos Humanos',
  Environmental = 'Ambiental y Seguridad',
  Reputational = 'Reputacional',
}

export enum RiskStatus {
  Open = 'Abierto',
  InProgress = 'En Progreso',
  Closed = 'Cerrado',
  Accepted = 'Aceptado',
}

export enum TaskStatus {
  Pending = 'Pendiente',
  InProgress = 'En Progreso',
  Completed = 'Completado',
}

export interface Evidence {
  id: string;
  fileName: string;
  fileType: 'image' | 'pdf' | 'other';
  url: string; // In a real app, this would be a URL to the stored file
  uploadedAt: Date;
}

export interface Task {
  id: string;
  description: string;
  assigneeId: string;
  dueDate?: string;
  status: TaskStatus;
  evidence: Evidence[];
}

export interface ActionPlan {
  objective: string;
  tasks: Task[];
}

export interface Risk {
  id: string;
  name: string;
  description: string;
  dimension: RiskDimension;
  probability: number; // 1-5
  impact: number; // 1-5
  score: number; // probability * impact
  currentControls: string;
  ownerId: string;
  status: RiskStatus;
  createdAt: Date;
  actionPlan?: ActionPlan;
}

export interface QuestionnaireQuestion {
  id: number;
  dimension: RiskDimension;
  text: string;
  options: { text: string; isVulnerability: boolean }[];
}

export interface SuggestedRisk {
  name: string;
  dimension: RiskDimension;
  probability: number;
  impact: number;
  justification: string;
}

export interface SuggestedActionPlan {
    objective: string;
    tasks: string[];
}
