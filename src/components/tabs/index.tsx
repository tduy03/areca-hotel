import { FC, ReactElement } from 'react'
import { Tabs as TabsAntd, TabsProps } from 'antd'
import { useHistory } from 'react-router-dom'
import Style from './style.module.scss'
import clsx from 'clsx'

export enum ETabSize {
  LARGE = 'large',
  MIDDLE = 'middle'
}

interface ITab {
  key: string
  label: string
  count?: ReactElement | number
  popoverContent?: string | ReactElement
  isAccess?: boolean
}

interface IProps extends Omit<TabsProps, 'items' | 'onChange'> {
  activeKey: string
  items: ITab[]
  size?: ETabSize
  onChange?: (activeKey: string) => void
}

export const Tabs: FC<IProps> = ({
  items,
  activeKey,
  size = ETabSize.LARGE,
  ...props
}) => {
  const history = useHistory()

  const onChange = (activeKey: string) => {
    if (props.onChange) {
      return props.onChange(activeKey)
    }

    return history.push(activeKey)
  }

  return (
    <TabsAntd
      {...props}
      size={size}
      className={Style.container}
      activeKey={activeKey}
      onChange={onChange}
      items={items
        .filter((item) => item.isAccess !== false)
        .map((item, index) => {
          const isActive = activeKey === item.key
          return {
            label: (
              <div
                className={clsx(Style.tabItem, 'f-small', {
                  [Style.tabItemActive]: isActive
                })}
                key={index}
              >
                <span>{item.label}</span>

                {item.count !== undefined && (
                  <span
                    className={clsx(Style.tabCount, 'f-small', {
                      [Style.tabCountActive]: isActive
                    })}
                  >
                    {item.count}
                  </span>
                )}
              </div>
            ),
            key: item.key
          }
        })}
    />
  )
}
