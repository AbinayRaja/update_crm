export interface StateType {
  isPageLoading: boolean;
  isReportDownloading: boolean;
  searchText: string;
  dateFilterVisible: boolean;
  fromDatePickerVisible: boolean;
  toDatePickerVisible: boolean;
  fromDate: string;
  toDate: string;
  minimDate: Date;
  filterFromDate: string;
  isSub: any[];
  closeRemainder: any[];
  backclickcount: number;
  filtertypes: any;
  auth: any;
  cro: any;
  salespersonname: any;
  currentSalesPerson: number;
  isDeal: boolean;
  FSO: any;
  caseTypes?: any;
}
