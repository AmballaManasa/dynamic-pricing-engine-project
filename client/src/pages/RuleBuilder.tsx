import { useState } from "react";

export default function RuleBuilder() {
  const [stock, setStock] = useState("");
  const [increase, setIncrease] = useState("");

  return (
    <div>
      <h1 className="text-3xl font-bold mb-5">
        Rule Builder
      </h1>

      <div className="bg-white p-5 rounded shadow w-[500px]">
        <div className="mb-4">
          <label>Stock Less Than</label>

          <input
            type="number"
            className="border p-2 w-full"
            value={stock}
            onChange={(e) =>
              setStock(e.target.value)
            }
          />
        </div>

        <div className="mb-4">
          <label>Increase Price By %</label>

          <input
            type="number"
            className="border p-2 w-full"
            value={increase}
            onChange={(e) =>
              setIncrease(e.target.value)
            }
          />
        </div>

        <button className="bg-black text-white px-4 py-2 rounded">
          Save Rule
        </button>
      </div>
    </div>
  );
}