export interface BulkAssignData {
  id: number;
  mobile_no: string;
  pincode: string;
  last_conversation_id: number;
  created_at: string;
  // updated_at: string;
  // assignee_id: number | any;
  // assigned_to: string | any;
  // cattle_type: string;
  // is_feedback: boolean;
  // feedback_status: string | any;
  // is_online_resource: string | any;
}
export interface MessageData {
  text: string;
  created_at: string;
  BulkAssign: any;
  _id: string;
  video: string;
  image: string;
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

export interface BulkAssigntate {
  submitted: boolean;
  error: boolean;
  data: BulkAssignData[];
  pagination: PaginationData;
  searchValue: string;
  lastSync: string;
  fromDate: string;
  toDate: string;
  filterType: string;
  assignee_id: number;
}

export interface BulkAssignState {
  submitted: boolean;
  error: boolean;
  data: BulkAssignData[];
  pagination: PaginationData;
  searchValue: string;
  lastSync: string;
  fromDate: string;
  toDate: string;
  filterType: string;
  assignee_id: number;
}

export interface BulkAssignAction {
  type: string;
  payload: any;
}

export type BulkAssignTypes = BulkAssignAction;
