import React from 'react'
import { Package } from 'lucide-react'

interface Props { title: string; description?: string; icon?: React.ReactNode; action?: React.ReactNode }

export const EmptyState = ({ title, description, icon, action }: Props) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center mb-4 text-rose-400">
      {icon || <Package size={28} />}
    </div>
    <h3 className="font-display font-semibold text-gray-800 dark:text-rose-100 mb-2">{title}</h3>
    {description && <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 max-w-xs">{description}</p>}
    {action}
  </div>
)
