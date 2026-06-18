export interface DealState {
  submitted: boolean;
  error: boolean;
  data: Dealdata[];
  pagination: PaginationData;
  filterTypes: any;
  filterType: string;
  searchValue: string;
  lastSync: string;
  fromDate: string;
  toDate: string;
  assignee_id: number;
  user_type: string[];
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

export interface Dealdata {
  id: number;
  user: Dealuser;
  admin: Dealadmin;
  cattle_type: string;
  problem: string;
  solution_details: string;
  comments: string;
  value: number;
  status: string;
  created_at: string;
  updated_at: string;
}
export interface Dealuser {
  id: number;
  mobile_no: string;
  pincode: string;
  location: string;
}

export interface Dealadmin {
  id: string;
  name: string;
  state: string;
}
export interface DealAction {
  type: string;
  payload: any;
}

export type DealTypes = DealAction;
