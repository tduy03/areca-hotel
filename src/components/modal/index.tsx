import { FC } from 'react'
import { Modal as ModalAntd } from 'antd'
import { getModal } from 'src/store/selectors'
import { useDispatch, useSelector } from 'react-redux'
import { resetModal } from 'src/store/actions'
import Style from './style.module.scss'

export const Modal: FC = () => {
  const dispatch = useDispatch()
  const { title, open, content, width, closable } = useSelector(getModal)

  const onClose = () => dispatch(resetModal())

  return (
    <ModalAntd
      maskClosable={false}
      closable={closable}
      className={Style.container}
      centered
      width={width}
      open={open}
      title={title}
      onCancel={onClose}
    >
      {content}
    </ModalAntd>
  )
}
