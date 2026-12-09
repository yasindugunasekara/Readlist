import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../../services/http/baseQuery';
import { config } from '../../services/config';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  UpdateUserRequest,
  User,
} from './types';

/** DummyJSON auth endpoints. */
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  endpoints: build => ({
    login: build.mutation<LoginResponse, LoginRequest>({
      query: body => ({
        url: '/auth/login',
        method: 'POST',
        body: { ...body, expiresInMins: config.sessionMinutes },
      }),
    }),
    me: build.query<User, void>({
      query: () => '/auth/me',
    }),
    register: build.mutation<RegisterResponse, RegisterRequest>({
      query: body => ({ url: '/users/add', method: 'POST', body }),
    }),
    /** Profile edits. DummyJSON simulates the update and returns the user. */
    updateUser: build.mutation<User, UpdateUserRequest>({
      query: ({ id, ...body }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body,
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
