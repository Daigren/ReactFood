import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ title, close, children }) {
  const element = useRef(null)
  useEffect(() => {
    const dialog = element.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={element}
      aria-labelledby="dialog-title"
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="dialog-content">
        <div className="section-heading">
          <h2 id="dialog-title">{title}</h2>
          <button className="dismiss" aria-label="Закрыть" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
