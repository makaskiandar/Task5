
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { Query } from "appwrite";

import {
  tablesDB,
  storage,
  DATABASE_ID,
  PRODUCTS_TABLE_ID,
  BUCKET_ID,
} from "../lib/appwrite";

const ProductContext = createContext();

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const refreshProducts = useCallback(async () => {
    try {
      const response = await tablesDB.listRows({
        databaseId: DATABASE_ID,
        tableId: PRODUCTS_TABLE_ID,
        queries: [Query.limit(100)],
        total: false,
      });

      const allProducts = response.rows.map((row) => ({
        id: row.$id,
        name: row.name,
        category: row.category,
        description: row.description,
        price: row.price,
        discountedPrice: row.discountedPrice,
        imageId: row.imageId,
        image: row.imageUrl || storage.getFileView({
          bucketId: BUCKET_ID,
          fileId: row.imageId,
        }),
        isVisible: row.isVisible !== false,
      }));

      setProducts(allProducts);
    } catch (error) {
      console.error("Could not load products:", error);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const storefrontProducts = products.filter(
    (product) => product.isVisible
  );

  return (
    <ProductContext.Provider
      value={{
        products,
        storefrontProducts,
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
