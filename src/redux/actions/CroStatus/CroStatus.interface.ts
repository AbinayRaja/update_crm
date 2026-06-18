export interface CroState {
  submitted: boolean;
  error: boolean;
  data: Crodata[];
  pagination: PaginationData;
  filterTypes: any;
  filterType: string;
  searchValue: string;
  lastSync: string;
  fromDate: string;
  toDate: string;
  assignee_id: number;
}

export interface PaginationData {
  totalCount: 0;
  currentPage: 0;
  perPage: 0;
  totalPages: 0;
  nextPage: number | any;
  prevPage: number | any;
  isFirstPage: true;
  isLastPage: true;
  startAt: number | any;
  endAt: number | any;
}

export interface Crodata {
  id: 0;
  mobile_no: string;
  role: string;
  name: string;
  web_admin_role: string;
  state: string;
  user: Crouser;
  admin: Croadmin;
}
export interface Crouser {
  id: number;
  mobile_no: string;
  pincode: string;
  location: string;
}

export interface Croadmin {
  id: string;
  name: string;
  state: string;
}
export interface CroAction {
  type: string;
  payload: any;
}

export type CroTypes = CroAction;
