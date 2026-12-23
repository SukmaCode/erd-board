import React from "react";
import { Handle, Position } from "@xyflow/react";

export default function ErdBoard({ headerName, columns, classname }) {
  return (
    <div
      className={`${classname} overflow-hidden rounded-lg border border-slate-300 bg-surface shadow-sm`}>
      {/* Header */}
      <div className="flex items-center justify-between bg-primary px-3 py-2 text-surface">
        <h3 className="text-xs font-bold">{headerName}</h3>
        <span className="text-xs">{columns.length}</span>
      </div>

      {/* Columns */}
      <div className="divide-y divide-slate-200">
        {columns.map((column) => (
          <div key={column.name} className="flex items-center gap-2 p-2">
            {column.key && (
              <span
                className={`rounded px-1 text-xs ${
                  column.key === "PK"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-blue-100 text-blue-700"
                }`}>
                {column.key}
              </span>
            )}

            <span className="text-xs">{column.name}</span>

            <span className="ml-auto font-mono text-xs">{column.type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
