import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  clearAuthToken,
  getAuthToken,
  storeAuthToken,
} from '../api/tokenStorage'
import { SESSION_EXPIRED_EVENT } from '../api/client'
import * as authApi from '../features/auth/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [authNotice, setAuthNotice] = useState('')

  useEffect(() => {
    function handleSessionExpired() {
      setUser(null)
      setAuthNotice('Your session has expired. Please log in again.')
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
  }, [])

  useEffect(() => {
    let active = true
    const token = getAuthToken()

    if (!token) {
      setIsAuthLoading(false)
      return () => {
        active = false
      }
    }

    authApi.getCurrentUser()
      .then((response) => {
        if (!response?.data?.id) throw new Error('The server returned an invalid user profile.')
        if (active) setUser(response.data)
      })
      .catch((error) => {
        if (!active) return
        setUser(null)
        setAuthNotice(error.status === 401
          ? 'Your session has expired. Please log in again.'
          : 'We could not restore your session. Check the backend connection and log in again.')
      })
      .finally(() => {
        if (active) setIsAuthLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const signIn = useCallback(async (credentials) => {
    const response = await authApi.login(credentials)
    storeAuthToken(response?.data?.token, credentials.remember)
    setUser(response.data.user)
    setAuthNotice('')
    return response.data.user
  }, [])

  const signUp = useCallback(async (values) => {
    const response = await authApi.register(values)
    storeAuthToken(response?.data?.token)
    setUser(response.data.user)
    setAuthNotice('')
    return response.data.user
  }, [])

  const signOut = useCallback(async () => {
    try {
      if (getAuthToken()) await authApi.logout()
    } finally {
      clearAuthToken()
      setUser(null)
      setAuthNotice('')
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const response = await authApi.getCurrentUser()
    setUser(response.data)
    return response.data
  }, [])

  const saveProfile = useCallback(async (profile) => {
    const response = await authApi.updateProfile(profile)
    setUser(response.data)
    return response.data
  }, [])

  const value = useMemo(() => ({
    user,
    isAuthLoading,
    isAuthenticated: Boolean(user),
    authNotice,
    signIn,
    signUp,
    signOut,
    refreshUser,
    saveProfile,
  }), [user, isAuthLoading, authNotice, signIn, signUp, signOut, refreshUser, saveProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider.')
  return context
}
