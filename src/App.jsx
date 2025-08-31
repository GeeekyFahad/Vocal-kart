import { useState, useEffect } from "react";
import axios from "axios";
import ProductList from "./components/ProductList";
import Cart from "./components/Cart";
import Suggestions from "./components/suggestions";
import nlp from "compromise";
import SalesBox from "./components/SalesBox";
import { motion } from "motion/react";

export default function App() {
  const userId = "demoUser";
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState("en-US");

  // ✅ Backend Base URL
  const BASE_URL = "https://vocalkart.onrender.com";

  // ✅ safe mic handler
  const startListening = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Speech recognition not supported in this browser.");
      return;
    }
    const SpeechRecognition = window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript.toLowerCase();
      console.log("You said:", text);
      setTranscript(text);
      handleCommand(text);
    };

    recognition.start();
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${BASE_URL}/products`);
        console.log("👉 Products fetched:", res.data);
        setProducts(res.data);

        const cartRes = await axios.get(`${BASE_URL}/cart/${userId}`);
        setCart(cartRes.data.items || []);
      } catch (err) {
        console.error("Backend error:", err);
      }
    })();
  }, []);

  const addToCart = async (productId, qty = 1) => {
    try {
      const res = await axios.post(`${BASE_URL}/cart/add`, {
        userId,
        productId,
        qty,
      });

      if (!res.data.success && res.data.substitutes) {
        setSuggestions(res.data.substitutes);
        speak(
          `That item is out of stock. You may like ${res.data.substitutes
            .map((s) => s.name)
            .join(", ")}`
        );
        return;
      }

      if (res.data.success) {
        setCart(res.data.items);
        setSuggestions(res.data.suggestedItems || []);
        const product = products.find((p) => p.id === productId);
        speak(`${qty} ${product?.name || "item"} added to cart.`);
      } else {
        speak("Sorry, could not add this item.");
      }
    } catch (err) {
      console.error("❌ Error adding to cart:", err);
      speak("Sorry, there was a problem adding this item.");
    }
  };

  const removeFromCart = async (productId) => {
    const res = await axios.post(`${BASE_URL}/cart/remove`, {
      userId,
      productId,
    });
    setCart(res.data.items);
    setSuggestions([]);
  };

const wordToNumber = (word) => {
  const numbers = {
    one: 1, two: 2, three: 3, four: 4, five: 5,
    six: 6, seven: 7, eight: 8, nine: 9, ten: 10
  };
  return numbers[word] || null;
};


const normalize = (str) => str.toLowerCase().replace(/[\s-]/g, "");

const findProductByCommand = (command) => {
  const normCommand = normalize(command);
  return products.find(p =>
    p.keywords?.some(k => normCommand.includes(normalize(k))) ||
    normCommand.includes(normalize(p.name))
  );
};


const speak = (text) => {
  if ("speechSynthesis" in window) {
    console.log("🔊 Speaking:", text);   // 👈 debug log
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    speechSynthesis.speak(utterance);
  } else {
    console.log("❌ Speech synthesis not supported");
  }
};


const handleCommand = (command) => {
  command = command.toLowerCase();

  // 🔹 Step 1: Parse quantity
  let qty = 1;
  const qtyMatch = command.match(/\d+/);
  if (qtyMatch) {
    qty = parseInt(qtyMatch[0]);
  } else {
    const words = command.split(" ");
    for (let w of words) {
      const n = wordToNumber(w);
      if (n) { qty = n; break; }
    }
  }

  // 🔹 Step 2: NLP intent
  const doc = nlp(command);
  const actionAdd = doc.has("add") || doc.has("buy") || doc.has("need") || doc.has("want");
  const actionRemove = doc.has("remove") || doc.has("delete");

  // 🔹 Step 3: Try product match
  const matchedProduct = findProductByCommand(command);

  if (actionAdd && matchedProduct) {
  addToCart(matchedProduct.id, qty);  // ✅ let addToCart handle speaking
  return;
}


  if (actionRemove && matchedProduct) {
  removeFromCart(matchedProduct.id, qty);  // ✅ let removeFromCart handle speaking
  return;
}


  // 🔹 Step 4: Category filter
  if (command.includes("show")) {
    const categories = ["electronics", "clothing", "accessories"];
    const matchedCategory = categories.find(cat => command.includes(cat));
    if (matchedCategory) {
      const catItems = products.filter(p => p.category === matchedCategory);
      const names = catItems.map(p => p.name).join(", ");
      speak(`${matchedCategory} include: ${names}`);
      return;
    }
  }

  // 🔹 Step 5: Substitutes
  if (command.includes("substitute") || command.includes("alternative")) {
  const target = findProductByCommand(command);
  console.log("🎯 Target product:", target);

  if (target && Array.isArray(target.substitutes) && target.substitutes.length > 0) {
    console.log("👉 Substitute IDs:", target.substitutes);

    const subs = products.filter(p => target.substitutes.includes(p.id));
    console.log("👉 Substitute products:", subs);

    if (subs.length > 0) {
      const names = subs.map(p => p.name).join(", ");
      speak(`Alternatives for ${target.name} are: ${names}`);
    } else {
      speak(`I found substitutes for ${target.name}, but they are missing from the product list.`);
    }
  } else {
    speak(`No substitutes found for ${target?.name || "that product"}.`);
  }
  return;
}


if (
  command.includes("electronics") ||
  command.includes("clothing") ||
  command.includes("accessories")
) {
  let matchedCategory = null;
  if (command.includes("electronics")) matchedCategory = "electronics";
  if (command.includes("clothing")) matchedCategory = "clothing";
  if (command.includes("accessories")) matchedCategory = "accessories";

  if (matchedCategory) {
    // Debug
    console.log("👉 Matched category:", matchedCategory);
    console.log("👉 Products:", products);

    const catItems = products.filter((p) => {
  return (
    p.category &&
    typeof p.category === "string" &&
    p.category.toLowerCase().trim() === matchedCategory.toLowerCase().trim()
  );
});

if (catItems.length > 0) {
  const names = catItems.map((p) => p.name).join(", ");
  speak(`${matchedCategory} include: ${names}`);
} else {
  speak(`No items found in ${matchedCategory} category.`);
}


    console.log("👉 Filtered catItems:", catItems);

    if (catItems.length > 0) {
      const names = catItems.map((p) => p.name).join(", ");
      console.log("👉 Names list:", names);
      speak(`${matchedCategory} include: ${names}`);
    } else {
      speak(`No items found in ${matchedCategory} category.`);
    }
    return;
  }
}

  // 🔹 Step 6: Cart management
  if (command.includes("show cart")) {
    if (cart.length === 0) speak("Your cart is empty.");
    else {
      const items = cart.map(c => `${c.qty} ${products.find(p => p.id === c.productId)?.name || "item"}`).join(", ");
      speak(`Your cart has ${items}.`);
    }
    return;
  }

  if (command.includes("clear cart")) {
    setCart([]);
    speak("Your cart has been cleared.");
    return;
  }

  if (command.includes("checkout")) {
    if (cart.length === 0) speak("Your cart is empty. Add items before checkout.");
    else speak("Proceeding to checkout. Thank you for shopping with Vocalkart!");
    return;
  }

  // 🔹 Step 7: If nothing matched
  speak("Sorry, I couldn't recognize that product or command.");
};

return (
  <div className="max-w-9xl p-5">
    {/* HEADER SECTION */}
    <div className="text-center mb-6">
      <div className="flex mb-4">
        <h1 className="flex items-center text-3xl font-bold">
          <img 
            src="shopping-bag.png" 
            alt="Vocalkart logo" 
            className="w-10 h-10 mr-3"
          />
          Vocalkart
        </h1>
      </div>

      <motion.button
        whileHover={{ scale: 1.3 }}
        whileTap={{ scale: 0.5 }}
        onClick={startListening}
        className="bg-purple-600 text-white px-4 py-2 rounded-full my-4"
      >
        {listening ? "🎤 Listening..." : "🎤 Speak"}
      </motion.button>

      {transcript && <p className="text-gray-600 text-xl font-bold">You said: {transcript}</p>}
    </div>

    {/* MAIN LAYOUT CONTAINER */}
    <div className="flex flex-col md:flex-row gap-8">

      {/* --- LEFT COLUMN (Products) --- */}
      <div className="w-full md:w-3/4">
        <div>
          <h2 className="text-2xl font-bold mb-4">Products</h2>
          <ProductList products={products} onAdd={addToCart} />
        </div>
      </div>

      {/* --- RIGHT COLUMN (Cart, Sales, and Suggestions) --- */}
      <div className="w-full md:w-1/4 flex flex-col gap-8">

        <div className="sticky top-4">
          <Cart
  cart={cart.map((c) => {
    const product = products.find((p) => p.id === c.productId);
    return {
      ...c,
      name: product?.name,
      price: product?.price,
      image: product?.image,   
    };
  })}
  onRemove={removeFromCart}
/>



        </div>
        <div>
          <h2 className="text-2xl font-bold mb-4">✨ We Suggest</h2>
          <Suggestions suggestions={suggestions} onAdd={addToCart} />
        </div>
        <div>
          <SalesBox products={products} onAdd={addToCart} />
        </div>
        
      </div>
    </div>
  </div>
);
}
