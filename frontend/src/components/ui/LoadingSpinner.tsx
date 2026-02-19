import React from "react";

export const LoadingSpinner: React.FC<{ size?: "sm" | "md" | "lg" }> = ({ size = "md" }) => {
  const sizes = { sm: "w-5 h-5", md: "w-8 h-8", lg: "w-12 h-12" };
  return (
    <div className="flex justify-center items-center">
      <div className={`${sizes[size]} border-3 border-rose-200 border-t-rose-500 rounded-full animate-spin`} 
           style={{ borderWidth: 3 }} />
    </div>
  );
};

export const PageLoading: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4">
    <div className="text-3xl animate-float">🌸</div>
    <LoadingSpinner size="lg" />
    <p className="text-rose-400 text-sm font-body animate-pulse">Carregando...</p>
  </div>
);
