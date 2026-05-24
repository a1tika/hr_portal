import api from "./client";
import type { TokenResponse } from "../types";

export async function login(
  email: string,
  password: string
): Promise<TokenResponse> {
  const { data } = await api.post<TokenResponse>("/auth/login", {
    email,
    password,
  });
  return data;
}

export async function register(
  email: string,
  password: string,
  full_name: string,
  role: string,
  phone?: string
): Promise<TokenResponse> {
  const { data } = await api.post<TokenResponse>("/auth/register", {
    email,
    password,
    full_name,
    role,
    phone,
  });
  return data;
}
