/** The public profile kept in Redux. It never contains tokens. */
export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  image?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

/** DummyJSON /auth/login response. */
export interface LoginResponse extends User {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
}

export function toUser(data: User): User {
  return {
    id: data.id,
    username: data.username,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    image: data.image,
  };
}
