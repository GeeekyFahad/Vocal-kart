import React from "react";

const SalesBox = ({ products, onAdd }) => {
  const saleItems = products.filter(p => p.sale === true);

  if (saleItems.length === 0) return null;

  return (
    <div className="p-4 border-2 border-red-500 rounded-lg mt-4 bg-red-50">
      <h2 className="text-xl font-bold mb-2 text-red-700">🔥 On Sale Now!</h2>
      <ul className="space-y-4">
        {saleItems.map(item => (
          <li 
            key={item.id} 
            className="grid grid-cols-[1fr_auto] items-center bg-white shadow p-3 rounded"
          >
            {/* LEFT (image + name + price) */}
            <div className="flex items-center space-x-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-16 h-16 object-cover rounded"
              />
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-gray-600">₹{item.price}</p>
              </div>
            </div>

            {/* RIGHT (button) */}
            <button
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              onClick={() => onAdd(item.id)}
            >
              Add
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SalesBox;
