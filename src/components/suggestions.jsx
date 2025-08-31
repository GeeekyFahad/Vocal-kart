import React from 'react'

const Suggestions = ({ suggestions, onAdd }) => {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">💡 You may also like</h2>
      <ul className="space-y-2 bg-amber-100">
        {suggestions.map(s => (
          <li key={s.id} className="border p-2 rounded flex justify-between">
            <span className="font-bold">{s.name} – ₹{s.price}</span>
            <button
              className="bg-blue-600 text-white font-bold px-2 py-1 rounded-full"
              onClick={() => onAdd(s.id)}
            >
              Add
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Suggestions