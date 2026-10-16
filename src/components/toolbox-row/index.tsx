import { Col, Row } from 'antd'
import { Children, FC, ReactElement } from 'react'
import { isObject } from 'src/utils/helpers.utils'

interface IColCustom {
  index: number
  col: number
}

interface IProps {
  col?: number
  gutter?: number
  children: ReactElement | ReactElement[]
  colCustom?: IColCustom | IColCustom[]
}

export const ToolboxRow: FC<IProps> = ({
  col = 12,
  gutter = 24,
  children,
  ...props
}) => {
  return (
    <Row className="pt-4 pb-4" gutter={gutter}>
      {isObject(children)
        ? (
          <Col span={col} className="body-2">
            {children}
          </Col>
          )
        : (
            Children.map(children, (child, index) => {
              if (
                Array.isArray(props.colCustom) &&
            props.colCustom?.some((item) => item.index === index)
              ) {
                const col = props.colCustom?.find(
                  (item) => item.index === index
                )?.col

                return (
                  <Col span={col} className="body-2">
                    {child}
                  </Col>
                )
              }

              if (
                isObject(props.colCustom) &&
            (props.colCustom as IColCustom)?.index === index
              ) {
                return (
                  <Col
                    span={(props.colCustom as IColCustom).col}
                    className="body-2"
                  >
                    {child}
                  </Col>
                )
              }

              return (
                <Col span={col} className="body-2">
                  {child}
                </Col>
              )
            })
          )}
    </Row>
  )
}
