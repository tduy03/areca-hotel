import { FC, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { ToastContainer } from 'react-toastify'
import { getModal } from 'src/store/selectors'
import { Loading } from 'src/components/loading'
import { Modal } from 'src/components/modal'
import { notify } from 'src/utils/notify.util'
import { ENotify } from 'src/constants/enum'

import { RouterView } from './router-view'
import { Drawer } from 'src/components/drawer'

export const AppLayout: FC = () => {
  const appModal = useSelector(getModal)

  useEffect(() => {
    if (sessionStorage.getItem('session_expired')) {
      sessionStorage.removeItem('session_expired')
      notify({
        type: ENotify.WARNING,
        message: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'
      })
    }
  }, [])

  return (
    <section className="layout">
      <main className="layout-main">
        <RouterView/>
      </main>

      {appModal.open && <Modal/>}
      <Loading/>
      <Drawer/>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
      />
    </section>
  )
}
