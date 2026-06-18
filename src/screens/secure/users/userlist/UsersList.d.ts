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
  isSub:any[];
  closeRemainder:any[];
  backclickcount:number;
}
