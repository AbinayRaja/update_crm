export interface AuthToken {
  authorization: string;
}

export interface AuthTokenState {
  data: AuthToken;
}

interface AuthTokenAction {
  type: string;
  payload: AuthToken;
}

export type AuthTokenTypes = AuthTokenAction;
