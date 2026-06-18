export interface FollowData {
  id: number;
  mobile_no: string;
  pincode: string;
  last_conversation_id: number;
  created_at: string;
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
  followup_type: boolean;
  submitted: boolean;
  error: boolean;
  data: FollowData[];
  // pagination: PaginationData;
  searchValue: string;
  lastSync: string;
  fromDate: string;
  toDate: string;
  filterType: string;
  assignee_id: number;
  // updated_at: string;
  // assignee_id: number | any;
  // assigned_to: string | any;
  // cattle_type: string;
  // is_feedback: boolean;
  // feedback_status: string | any;
  // is_online_resource: string | any;
}
// export interface MessageData {
//   text: string;
//   created_at: string;
//   user: any;
//   _id: string;
//   video: string;
//   image: string;
// }
// export interface PaginationData {
//   totalCount: number;
//   currentPage: number;
//   perPage: number;
//   totalPages: number;
//   nextPage: number | any;
//   prevPage: number | any;
//   isFirstPage: boolean;
//   isLastPage: boolean;
//   startAt: number | any;
//   endAt: number | any;
// }

// export interface FollowState {
//   followup_type: boolean;
//   submitted: boolean;
//   error: boolean;
//   data: FollowData[];
//   pagination: PaginationData;
//   searchValue: string;
//   lastSync: string;
//   fromDate: string;
//   toDate: string;
//   filterType: string;
//   assignee_id: number;
// }

// export interface FollowState {
//   submitted: boolean;
//   error: boolean;
//   data: FollowData[];
//   pagination: PaginationData;
//   searchValue: string;
//   lastSync: string;
//   fromDate: string;
//   toDate: string;
//   filterType: string;
//   assignee_id: number;
// }

export interface FollowAction {
  type: string;
  payload: any;
}

export type FollowTypes = FollowAction;
