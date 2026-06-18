import {String} from 'aws-sdk/clients/cloudsearch';

export interface CaseData {
  id: number;
  case_no: string;
  case_name: string;
  cattle_type: string;
  audio_url: string;
  solution_image: string;
  created_at: string;
  updated_at: string;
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

export interface CaseState {
  submitted: boolean;
  error: boolean;
  data: CaseData[];
  pagination: PaginationData;
  searchValue: string;
  cattleType: string;
}

export interface CaseAction {
  type: string;
  payload: any;
}

export type CaseTypes = CaseAction;
