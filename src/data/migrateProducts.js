
import { ID, Query, Permission, Role } from "appwrite";

import products from "./products";
import {
  tablesDB,
  DATABASE_ID,
  PRODUCTS_TABLE_ID,
} from "../lib/appwrite";

export async function migrateProducts() {
  const response = await tablesDB.listRows({
    databaseId: DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    queries: [Query.limit(100)],
    total: false,
  });

  const existingNames = new Set(
    response.rows.map((row) => row.name)
  );

  let added = 0;
  let skipped = 0;

  for (const product of products) {
    if (existingNames.has(product.name)) {
      skipped++;
      continue;
    }

    await tablesDB.createRow({
      databaseId: DATABASE_ID,
      tableId: PRODUCTS_TABLE_ID,
      rowId: ID.unique(),
      data: {
        name: product.name,
        category: product.category,
        description: "Fabric details coming soon",
        price: product.price,
        discountedPrice: product.price,
        imageId: "external-image",
        imageUrl: product.image,
        isVisible: true,
      },
      permissions: [Permission.read(Role.any())],
    });

    added++;
  }

  return { added, skipped };
}
