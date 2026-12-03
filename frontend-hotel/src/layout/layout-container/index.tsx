import { FC, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'
import { getNavigateTo } from 'src/store/selectors'
import './style.scss'

export const LayoutContainer: FC = (props) => {
  const history = useHistory()
  const navigateTo = useSelector(getNavigateTo)

  // navigate route in redux
  useEffect(() => {
    if (navigateTo) {
      history.push(navigateTo)
    }
  }, [navigateTo, history])

  return (
    <section className="layout-container">
      <div className="layout-content">
        <div className="layout-content__child">
          {props.children}
        </div>
      </div>
    </section>
  )
}
