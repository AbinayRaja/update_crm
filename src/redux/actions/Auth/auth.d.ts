export interface StoreAuthDataTypes {
  id: number;
  mobile_no: string;
  role: string;
  web_admin_role:string;
  name: string;
}

export interface AuthState {
  data: StoreAuthDataTypes;
  success: boolean;
}

interface AuthAction {
  type: string;
  payload: StoreAuthDataTypes;
}

export type AuthTypes = AuthAction;
