import { DEAL_LAST_SYNC_DATE } from "../../actionTypes/deal.action.types";

export const dealLastSync = (data:string) =>({
    payload:data,
    type : DEAL_LAST_SYNC_DATE,
  })