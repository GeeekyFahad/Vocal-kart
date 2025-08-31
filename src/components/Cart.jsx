import React from "react";

const Cart = ({ cart, onRemove }) => {
  if (!cart || cart.length === 0) {
    return (
      <div className="p-4 border rounded bg-gray-50 text-center">
        <h2 className="text-lg font-semibold mb-2">🛒 Your Cart</h2>
        <p className="text-gray-500">Cart is empty</p>
      </div>
    );
  }

  // 👉 Calculate total
  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

  return (
    <div className="p-4 border rounded bg-white shadow">
      <h2 className="text-lg font-semibold mb-4">🛒 Your Cart</h2>
      <ul className="space-y-4">
        {cart.map((item) => (
          <li
            key={item.productId}
            className="flex items-center justify-between border-b pb-2"
          >
            {/* Image + Name */}
            <div className="flex items-center space-x-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-16 h-16 object-cover rounded"
              />
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-600">
                  Qty: {item.qty} × ₹{item.price}
                </p>
                <p className="font-semibold text-purple-600">
                  ₹{item.qty * item.price}
                </p>
              </div>
            </div>

            {/* Remove button */}
            <button
              onClick={() => onRemove(item.productId)}
              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      {/* Total Section */}
      <div className="mt-4 text-right">
        <p className="text-lg font-bold">Total: ₹{total}</p>
      </div>
    </div>
  );
};

export default Cart;
