export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  picture: string;
}

export type AuthSubmitEvent =
  | { kind: 'login'; payload: LoginPayload }
  | { kind: 'register'; payload: RegisterPayload };

