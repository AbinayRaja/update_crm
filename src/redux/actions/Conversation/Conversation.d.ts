export interface ConversationData {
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
  assignee_id: number;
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

export interface ConversationState {
  submitted: boolean;
  error: boolean;
  data: ConversationData[];
  pagination: PaginationData;
  filterTypes: any;
  filterType: string;
  searchValue: string;
  lastSync: string;
  fromDate: string;
  toDate: string;
  assignee_id: number;
  selectedCaseType: string;
}

export interface ConversationAction {
  type: string;
  payload: any;
}


export type ConversationTypes = ConversationAction;
