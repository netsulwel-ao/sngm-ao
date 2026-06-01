import { api } from './api'
import type { LoginResponse } from '../types'

export async function login(username: string, password: string) {
  const { data } = await api.post<LoginResponse>('/auth/login', {
    username,
    password,
    frontend: 'morgue',
  })
  return data
}
