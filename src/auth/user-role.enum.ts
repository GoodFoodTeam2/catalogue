// Rôles du Catalogue ; leur nom dans le jeton de l'Auth est dans `auth-token.ts`.
export enum UserRole {
  ADMIN = 'admin',
  FRANCHISEE = 'franchisee',
  CLIENT = 'client',
}

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}
