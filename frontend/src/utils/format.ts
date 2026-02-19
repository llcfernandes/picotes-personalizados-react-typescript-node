export const formatDate = (date: string) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export const formatOrderId = (id: number) => `#${id.toString().padStart(4, "0")}`;
