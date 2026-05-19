import { useState } from "react";

export default function Simulator() {
  const [basePrice, setBasePrice] =
    useState(1000);

  const [stock, setStock] = useState(10);

  const [finalPrice, setFinalPrice] =
    useState(1000);

  const calculatePrice = () => {
    let price = basePrice;

    if (stock < 5) {
      price += price * 0.2;
    }

    if (stock < 2) {
      price += price * 0.3;
    }

    setFinalPrice(price);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-5">
        Pricing Simulator
      </h1>

      <div className="bg-white p-5 rounded shadow w-[400px]">
        <div className="mb-4">
          <label>Base Price</label>

          <input
            type="number"
            className="border p-2 w-full"
            value={basePrice}
            onChange={(e) =>
              setBasePrice(Number(e.target.value))
            }
          />
        </div>

        <div className="mb-4">
          <label>Stock</label>

          <input
            type="number"
            className="border p-2 w-full"
            value={stock}
            onChange={(e) =>
              setStock(Number(e.target.value))
            }
          />
        </div>

        <button
          onClick={calculatePrice}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Calculate
        </button>

        <h2 className="mt-5 text-2xl font-bold">
          Final Price: ₹{finalPrice}
        </h2>
      </div>
    </div>
  );
}