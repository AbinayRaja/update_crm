export interface PaymentData {
  id: number;
  amount: number;
  user_id: number;
  validity: string;
  mobile_no: string;
  expires_at: string;
  type_of_payment: string;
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

export interface PaymentState {
  submitted: boolean;
  error: boolean;
  data: PaymentData[];
  pagination: PaginationData;
  searchValue: string;
  lastSync: string;
  fromDate: string;
  toDate: string;
  totalAmount: number;
}

export interface PaymentAction {
  type: string;
  payload: any;
}

export type PaymentTypes = PaymentAction;
