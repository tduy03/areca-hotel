import { FC } from 'react'
import { Drawer as DrawerAntd } from 'antd'
import { useDispatch, useSelector } from 'react-redux'
import { resetLayoutDrawer } from 'src/store/actions'
import { getLayoutDrawer } from 'src/store/selectors'
import Style from './style.module.scss'

export const Drawer: FC = () => {
  const dispath = useDispatch()
  const { title, open, content } = useSelector(getLayoutDrawer)

  const onClose = () => dispath(resetLayoutDrawer())

  return (
    <DrawerAntd
      open={open}
      width={256}
      title={title}
      placement="left"
      maskClosable={false}
      onClose={onClose}
      className={Style.container}
    >
      {content}
    </DrawerAntd>
  )
}
