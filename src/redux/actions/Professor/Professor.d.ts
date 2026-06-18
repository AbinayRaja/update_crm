export interface ProfessorData {
  id: number;
  mobile_no: string;
  role: string;
  name: string;
}

export interface PaginationData {
  totalCount: number;
  currentPage: number;
  perPage: number;
  totalPages: number;
  nextPage: number | any;
  prevPage: number | any;
  isFirstPage: boolean;
  isLastPage: boolean;
  startAt: number | any;
  endAt: number | any;
}

export interface ProfessorState {
  submitted: boolean;
  error: boolean;
  data: ProfessorData[];
  pagination: PaginationData;
  filterType: any;
}

export interface ProfessorAction {
  type: string;
  payload: any;
}

export type ProfessorTypes = ProfessorAction;
