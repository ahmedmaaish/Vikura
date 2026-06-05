import { Modal } from './Modal'
import { Button } from './Button'
import { useConfirmStore } from '../../stores/confirm'

/** Mounted once near the app root; renders whatever `confirm()` requests. */
export function ConfirmHost() {
  const { open, options, respond } = useConfirmStore()
  if (!options) return null
  return (
    <Modal open={open} onClose={() => respond(false)} size="sm">
      <div className="p-5">
        <h3 className="text-lg font-semibold text-text">{options.title}</h3>
        {options.message && <p className="mt-2 text-sm leading-relaxed text-muted">{options.message}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => respond(false)}>
            {options.cancelLabel ?? 'Cancel'}
          </Button>
          <Button variant={options.danger ? 'danger' : 'primary'} onClick={() => respond(true)}>
            {options.confirmLabel ?? 'Confirm'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
