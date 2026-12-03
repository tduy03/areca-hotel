import { FC, ReactElement } from 'react'
import { useDispatch } from 'react-redux'
import clsx from 'clsx'
import { resetModal } from 'src/store/actions'
import { Button } from '../button'
import Style from './style.module.scss'

interface IProps {
  className?: string
  content: string | ReactElement
  actionText: string
  closeText?: string
  onSubmit?: () => void
  onClose?: () => void
}

export const ModalConfirm: FC<IProps> = ({
  className,
  content,
  actionText,
  closeText,
  onSubmit,
  onClose
}) => {
  const dispatch = useDispatch()

  const handleClose = () => {
    dispatch(resetModal())
    onClose?.()
  }

  const handleSubmit = () => {
    dispatch(resetModal())
    onSubmit?.()
  }

  return (
    <div className={clsx(Style.container, className)}>
      <div className={Style.body}>{content}</div>
      <div className={Style.action}>
        <Button className="w-full" onClick={handleSubmit}>
          {actionText}
        </Button>
        <Button className="w-full" type="text" onClick={handleClose}>
          {closeText || 'No'}
        </Button>
      </div>
    </div>
  )
}
