export interface StateType {
  isFSO: boolean;

  dataTime: string;
  total: number;
  apiTotal: number;
  overdueCount: number;
  completedCount: number;

  fromDate: string;
  toDate: string;
  fromDateVisible: boolean;
  toDateVisible: boolean;

  page: number;
  skip: number;
  hasMore: boolean;

  loading: boolean;
  loadingMore: boolean;
  isRefreshing: boolean;
  isPageLoading: boolean;

  cro: {
    id: number;
    name: string;
  }[];

  croNames: {
    id: number;
    name: string;
  }[];

  selectedFilter: string;
  followUpTypes: string[];

  detailUser: {
    id: number;
    followup_type: string;
    followup_time: string;
    completed_at: string;
    created_at: string;
    ref_id?: string;
    assignee_id: number;
    user: {
      id: number;
      name: string;
      mobile_no: string;
      location: string;
      pincode: string;
      user_type: string;
      age?: number;
      gender?: string;
    };
  }[];

  filteredData: {
    id: number;
    followup_type: string;
    followup_time: string;
    completed_at: string;
    created_at: string;
    ref_id?: string;
    assignee_id: number;
    user: {
      id: number;
      name: string;
      mobile_no: string;
      location: string;
      pincode: string;
      user_type: string;
      age?: number;
      gender?: string;
    };
  }[];

  currentSalesPerson: number;
  salespersonName: string;

  showAddFollowup: boolean;
  selectedFollowupType: string;
  CroPerson: number | null;
  cropersonName: string;

  formData: {
    mobileNo: string;
    name: string;
    location: string;
    pincode: string;
    user_type: string;
    user_id: number | null;
  };

  modalVisible: boolean;
  error: boolean;

  date: Date;
  open: boolean;
}