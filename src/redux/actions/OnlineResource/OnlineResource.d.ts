export interface OnlineResourceData {
  id: number;
  messages: MessageData[];
  message_type: string;
  mobile_no: string;
  ticket_status: string;
  user_id: number;
  pincode: string;
  unread_message_count: number;
  created_at: string;
  updated_at: string;
  assignee_id: number | any;
  assigned_to: string | any;
  cattle_type: string;
  is_feedback: boolean;
  feedback_status: string | any;
  is_online_resource: string | any;
}

export interface MessageData {
  text: string;
  created_at: string;
  user: any;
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

export interface OnlineResourceState {
  submitted: boolean;
  error: boolean;
  data: OnlineResourceData[];
  pagination: PaginationData;
  searchValue: string;
  lastSync: string;
  fromDate: string;
  toDate: string;
  filterType: string;
}

export interface OnlineResourceAction {
  type: string;
  payload: any;
}

export type OnlineResourceTypes = OnlineResourceAction;
