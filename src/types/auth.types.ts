export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthSessionUser {
  email: string | null;
  id: string;
}
