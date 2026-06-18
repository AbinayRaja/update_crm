export interface StateType {
  isPageLoading: boolean;
  searchText: string;
  modalVisible: boolean;
  isCaseSaving: boolean;
}

export interface CaseParams {
  [key: string]: Case;
}

export interface Case {
  case_no: string;
  case_name: string;
}
