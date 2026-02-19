import React from 'react'

export const SkeletonCard = () => (
  <div className="card p-5 animate-fade-in">
    <div className="flex items-start justify-between mb-4">
      <div className="skeleton h-5 w-28 rounded" />
      <div className="skeleton h-5 w-20 rounded-full" />
    </div>
    <div className="skeleton h-4 w-3/4 rounded mb-2" />
    <div className="skeleton h-4 w-1/2 rounded mb-4" />
    <div className="flex gap-2">
      <div className="skeleton h-8 w-24 rounded-lg" />
      <div className="skeleton h-8 w-24 rounded-lg" />
    </div>
  </div>
)

export const SkeletonTable = ({ rows = 5 }: { rows?: number }) => (
  <div className="card overflow-hidden">
    <div className="skeleton h-12 w-full rounded-none mb-px" />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 p-4 border-b border-rose-50 dark:border-rose-900/20">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-4 w-36 rounded" />
        <div className="skeleton h-4 w-20 rounded-full ml-auto" />
      </div>
    ))}
  </div>
)
