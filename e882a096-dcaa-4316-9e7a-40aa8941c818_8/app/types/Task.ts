export interface Task {
  id: string;
  dia_semana: string;
  titulo: string;
  horario: string;
  descricao: string;
}

export interface TaskFormData {
  titulo: string;
  horario: string;
  descricao: string;
}