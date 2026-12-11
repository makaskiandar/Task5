import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import productsData from "../data/products";
import {
  tablesDB,
  storage,
  DATABASE_ID,
  PRODUCTS_TABLE_ID,
  BUCKET_ID,
} from "../lib/appwrite";

const ProductContext = createContext();

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(productsData);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const refreshProducts = async () => {
    try {
      const response = await tablesDB.listRows({
        databaseId: DATABASE_ID,
        tableId: PRODUCTS_TABLE_ID,
        queries: [],
        total: false,
      });

      const uploadedProducts = response.rows.map((row) => ({
        id: row.$id,
        name: row.name,
        category: row.category,
        description: row.description,
        price: row.price,
        discountedPrice: row.discountedPrice,
        imageId: row.imageId,
        image: storage.getFileView({
          bucketId: BUCKET_ID,
          fileId: row.imageId,
        }),
      }));

      setProducts([...productsData, ...uploadedProducts]);
    } catch (error) {
      console.error("Could not load uploaded products:", error);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    refreshProducts();
  }, []);

  return (
    <ProductContext.Provider
      value={{
        products,
        loadingProducts,
        refreshProducts,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  return useContext(ProductContext);
}