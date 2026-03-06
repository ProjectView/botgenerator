import { useState } from 'react'
import styles from './Tabs.module.css'

export function Tabs({ tabs, children }) {
  const [active, setActive] = useState(0)

  return (
    <div>
      <div className={styles.tabBar}>
        {tabs.map((label, i) => (
          <button
            key={i}
            className={[styles.tab, active === i ? styles.active : ''].join(' ')}
            onClick={() => setActive(i)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
      <div>
        {Array.isArray(children)
          ? children[active]
          : children}
      </div>
    </div>
  )
}
