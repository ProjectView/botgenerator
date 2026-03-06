import styles from './Button.module.css'

export function Button({ children, variant = 'primary', size = 'md', onClick, type = 'button', className = '' }) {
  const cls = [
    styles.btn,
    styles[variant],
    styles[size],
    className,
  ].filter(Boolean).join(' ')

  return (
    <button type={type} className={cls} onClick={onClick}>
      {children}
    </button>
  )
}
