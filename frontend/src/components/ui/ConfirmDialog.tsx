import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'

interface Props {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
}

export const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirmar', danger = false }: Props) => (
  <Modal isOpen={isOpen} onClose={onClose} title="" size="sm">
    <div className="text-center">
      <div className={`w-12 h-12 rounded-full ${danger ? 'bg-red-100 dark:bg-red-900/20' : 'bg-amber-100 dark:bg-amber-900/20'} flex items-center justify-center mx-auto mb-4`}>
        <AlertTriangle size={22} className={danger ? 'text-red-500' : 'text-amber-500'} />
      </div>
      <h3 className="font-display font-semibold text-gray-900 dark:text-rose-50 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{message}</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onClose} className="btn-secondary">Cancelar</button>
        <button onClick={onConfirm} className={`px-5 py-2.5 rounded-xl font-medium text-white transition-all active:scale-95 ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-amber-500 hover:bg-amber-600'}`}>
          {confirmLabel}
        </button>
      </div>
    </div>
  </Modal>
)
