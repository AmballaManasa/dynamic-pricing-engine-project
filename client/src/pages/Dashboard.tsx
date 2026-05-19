import { useEffect, useState } from "react";
import api from "../services/api";
import Product from "../components/Product";
import PriceChart from "../components/PriceChart";

export default function Dashboard() {
  const [message, setMessage] =
    useState("");

  useEffect(() => {
    api
      .get("/test")
      .then((res) => {
        setMessage(res.data);
      })
      .catch(() => {
        setMessage("Backend Not Connected");
      });
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-5">
        Dashboard
      </h1>

      <p className="mb-5 text-green-600">
        {message}
      </p>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded shadow">
          Revenue
        </div>

        <div className="bg-white p-5 rounded shadow">
          Products
        </div>

        <div className="bg-white p-5 rounded shadow">
          Rules
        </div>
      </div>

      <div className="mt-6">
        <Product/>
      </div>

      <div className="mt-6 bg-white p-5 rounded shadow">
        <PriceChart />
      </div>
    </div>
  );
}