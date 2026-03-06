import { useState } from 'react'
import styles from './EmbedCode.module.css'

export function EmbedCode({ code, label }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={styles.wrapper}>
      <button className={styles.copyBtn} onClick={handleCopy} type="button">
        {copied ? 'Copié !' : 'Copier'}
      </button>
      <pre className={styles.code}>{code}</pre>
    </div>
  )
}
