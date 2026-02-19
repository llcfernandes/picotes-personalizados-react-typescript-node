import React from 'react'
import { LucideIcon } from 'lucide-react'

interface Props {
  title: string
  value: string | number
  icon: React.ReactNode
  color: string
  trend?: string
}

export const StatsCard = ({ title, value, icon, color, trend }: Props) => (
  <div className="card p-5 hover:shadow-card-hover transition-all duration-200 animate-slide-up">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center text-white flex-shrink-0`}>
        {icon}
      </div>
      {trend && <span className="text-xs font-medium text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">{trend}</span>}
    </div>
    <p className="text-2xl font-display font-bold text-gray-900 dark:text-rose-50">{value}</p>
    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{title}</p>
  </div>
)
