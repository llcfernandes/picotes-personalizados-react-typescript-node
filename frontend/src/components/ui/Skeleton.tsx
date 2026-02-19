import React from "react";

export const SkeletonCard: React.FC = () => (
  <div className="rounded-2xl p-5 border border-rose-100 dark:border-gray-800 space-y-3">
    <div className="skeleton h-4 w-1/3" />
    <div className="skeleton h-3 w-2/3" />
    <div className="skeleton h-3 w-1/2" />
  </div>
);

export const SkeletonRow: React.FC = () => (
  <tr>
    {[1,2,3,4,5].map(i => (
      <td key={i} className="px-4 py-3">
        <div className="skeleton h-4 w-full" />
      </td>
    ))}
  </tr>
);
