import React from "react";
import { STATUS_LABELS, STATUS_COLORS } from "../../utils/whatsapp";
import { OrderStatus } from "../../types";

interface Props {
  status: OrderStatus;
}

export const StatusBadge: React.FC<Props> = ({ status }) => (
  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[status]}`}>
    {STATUS_LABELS[status]}
  </span>
);
