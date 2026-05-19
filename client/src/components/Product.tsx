import React, { useEffect, useState } from "react";
import axios from "axios";

interface Product {
  id?: number;
  name: string;
  basePrice: number;
  currentPrice: number;
  stock: number;
  demand: number;
}

const Product = () => {

  const [products, setProducts] = useState<Product[]>([]);

  const [formData, setFormData] = useState<Product>({
        name: "",
       basePrice: 0,
    stock: 0,
    demand: 0
  });

  // FETCH PRODUCTS

  const fetchProducts = async () => {

    try {

      const response = await axios.get(
        "http://localhost:8080/api/products"
      );

      setProducts(response.data);

    } catch (error) {

      console.log(error);

    }
  };

  useEffect(() => {

    fetchProducts();

  }, []);

  // HANDLE INPUT

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {

    setFormData({
      ...formData,
      [e.target.name]:
        e.target.type === "number"
          ? Number(e.target.value)
          : e.target.value
    });
  };

  // ADD PRODUCT

  const addProduct = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {

    e.preventDefault();

    try {

      await axios.post(
        "http://localhost:8080/api/products",
        formData
      );

      fetchProducts();

      setFormData({
        name: "",
        basePrice: 0,
        currentPrice: 0,
        stock: 0,
        demand: 0
      });

    } catch (error) {

      console.log(error);

    }
  };

  // DELETE PRODUCT

  const deleteProduct = async (id: number) => {

    try {

      await axios.delete(
        `http://localhost:8080/api/products/${id}`
      );

      fetchProducts();

    } catch (error) {

      console.log(error);

    }
  };

  return (

    <div style={{ padding: "20px" }}>

      <h1>Product Management</h1>

      {/* FORM */}

      <form onSubmit={addProduct}>

        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={formData.name}
          onChange={handleChange}
        />

        <br /><br />

        <input
          type="number"
          name="basePrice"
          placeholder="Base Price"
          value={formData.basePrice}
          onChange={handleChange}
        />

        <br /><br />

      

        <br /><br />

        <input
          type="number"
          name="stock"
          placeholder="Stock"
          value={formData.stock}
          onChange={handleChange}
        />

        <br /><br />

        <input
          type="number"
          name="demand"
          placeholder="Demand"
          value={formData.demand}
          onChange={handleChange}
        />

        <br /><br />

        <button type="submit">
          Add Product
        </button>

      </form>

      <hr />

      {/* PRODUCTS LIST */}

      <h2>All Products</h2>

      {
        products.map((product) => (

          <div key={product.id}>

            <h3>{product.name}</h3>

            <p>Base Price: {product.basePrice}</p>

            <p>Current Price: {product.currentPrice}</p>

            <p>Stock: {product.stock}</p>

            <p>Demand: {product.demand}</p>

            <button
              onClick={() => deleteProduct(product.id!)}
            >
              Delete
            </button>

            <hr />

          </div>
        ))
      }

    </div>
  );
};

export default Product;