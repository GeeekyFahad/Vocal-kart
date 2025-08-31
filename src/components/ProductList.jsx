import React from "react";

const ProductList = ({ products, onAdd }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {products.map((product) => (
        <div
          key={product.id}
          className="border rounded-lg shadow p-4 bg-white flex flex-col items-center"
        >
          {/* Product Image */}
          <img
            src={product.image}
            alt={product.name}
            className="w-32 h-32 object-cover mb-4 rounded-full"
          />

          {/* Product Name + Price */}
          <h3 className="text-lg font-bold">{product.name}</h3>
          {/* 👇 The change is in the line below */}
          <p className="mb-2 font-semibold">₹{product.price}</p>

          {/* Add Button */}
          <button
            onClick={() => onAdd(product.id)}
            className="bg-purple-600 text-white px-4 py-2 rounded-full hover:bg-purple-700"
          >
            Add
          </button>
        </div>
      ))}
    </div>
  );
};

export default ProductList;