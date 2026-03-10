import React from 'react'

type SimpleTableProps<T> = {
  columns: { key: string; label: string }[]
  data: T[]
  renderRow?: (item: T) => React.ReactNode
}

export function SimpleTable<T>({ columns, data, renderRow }: SimpleTableProps<T>) {
  return (
    <div className="bg-white shadow rounded overflow-hidden">
      <table className="w-full text-sm table-auto">
        <thead className="bg-gray-50 text-left">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="p-3 text-gray-600">
                {c.label}
              </th>
            ))}
            <th className="p-3 text-gray-600">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              {columns.map((c) => (
                <td key={c.key} className="p-3 align-top">
                  {/* @ts-ignore */}
                  {(row as any)[c.key]}
                </td>
              ))}
              <td className="p-3 align-top">
                {renderRow ? renderRow(row) : <span className="text-sm text-gray-600">—</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default SimpleTable