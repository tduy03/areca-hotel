import { AxiosError } from 'axios'
import { AuthApi, ProfileApi } from 'src/apis'
import { takeLatest, put } from 'redux-saga/effects'
import { AuthenticationUtil } from 'src/utils/authentication.util'
import { convertErrorAPI } from 'src/utils/helpers.utils'
import { StorageUtil } from 'src/utils/storage.util'
import { IErrorResponse } from 'src/interfaces'
import { ENotify } from './../../constants/enum'

import {
  AUTH_LOGIN,
  AUTH_SET_CREDENTIALS,
  AUTH_LOGOUT,
  AUTH_LOGOUT_SUCCESS,
  LAYOUT_SET_NAVIGATE,
  AUTH_GET_PROFILE,
  AUTH_SET_PROFILE,
  LAYOUT_SET_LOADING,
  LAYOUT_LOGIN_ERROR
} from '../types'
import { notify } from 'src/utils/notify.util'
import { audit } from 'src/modules/admin/utils/audit'

/**
 * Get user credentials with jwt
 */
function * getProfile(action: { type: typeof AUTH_GET_PROFILE }) {
  try {
    // workaround for promise with generator function
    const { data: profile } = yield ProfileApi.detail()

    yield put({
      type: AUTH_SET_PROFILE,
      value: profile
    })
  } catch (error) {
    yield put({ type: AUTH_LOGOUT_SUCCESS })
    yield AuthenticationUtil.clear('_tk')
    yield put({
      type: LAYOUT_SET_NAVIGATE,
      value: '/admin/login'
    })
  }
}

/**
 * Call login with user credentials
 * @param {object} action
 * @return {Redirect} Go to /admin
 */
function * login(action: { type: typeof AUTH_LOGIN; payload: {userName: string; password: string} }) {
  try {
    yield put({
      type: LAYOUT_SET_LOADING,
      value: true
    })

    // workaround for promise with generator function
    const response: { data: { status: number; message: string; data: { accessToken: string; user: { id: number; userName: string; email: string | null } } } } = yield AuthApi.login(action.payload)
    const { accessToken, user } = response.data.data

    StorageUtil.setItem('_tk', accessToken)
    sessionStorage.removeItem('session_expired')

    yield put({
      type: AUTH_SET_CREDENTIALS,
      value: { accessToken, user }
    })

    yield put({ type: AUTH_GET_PROFILE })

    yield put({ type: LAYOUT_LOGIN_ERROR, value: '' })

    notify({
      type: ENotify.SUCCESS,
      message: response.data.message || 'Đăng nhập thành công'
    })

    audit('Đăng nhập', 'Đăng nhập hệ thống', user.userName || user.email || String(user.id))

    yield put({
      type: LAYOUT_SET_NAVIGATE,
      value: '/admin'
    })
  } catch (error) {
    const message = convertErrorAPI(error as AxiosError<IErrorResponse>) || 'Tên đăng nhập hoặc mật khẩu không đúng'

    notify({
      type: ENotify.ERROR,
      message
    })

    yield put({
      type: LAYOUT_LOGIN_ERROR,
      value: message
    })
  } finally {
    yield put({
      type: LAYOUT_SET_LOADING,
      value: false
    })
  }
}

/**
 * Logout, redirect to home, clear credentials
 * @return {Redirect} Go home
 */
function * logout(action: { type: typeof AUTH_LOGOUT }) {
  try {
    yield AuthApi.logout()

    audit('Đăng xuất', 'Đăng xuất hệ thống')

    notify({
      type: ENotify.SUCCESS,
      message: 'Đăng xuất thành công'
    })
  } catch (error) {
    notify({
      type: ENotify.ERROR,
      message: convertErrorAPI(error as AxiosError<IErrorResponse>)
    })
  } finally {
    yield put({ type: AUTH_LOGOUT_SUCCESS })
    yield AuthenticationUtil.clear('_tk')
    yield put({
      type: LAYOUT_SET_NAVIGATE,
      value: '/admin/login'
    })
  }
}

export const handler = function * () {
  yield takeLatest(AUTH_LOGIN, login)
  yield takeLatest(AUTH_LOGOUT, logout)
  yield takeLatest(AUTH_GET_PROFILE, getProfile)
}
