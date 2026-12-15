
import { useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Plus,
  Search,
  X,
  Package,
} from "lucide-react";
import { Permission, Role } from "appwrite";

import { useProducts } from "../../Context/ProductContext";
import UploadProductModal from "../../Components/UploadProductModal/UploadProductModal";
import {
  tablesDB,
  storage,
  DATABASE_ID,
  PRODUCTS_TABLE_ID,
  BUCKET_ID,
  ADMIN_TEAM_ID,
} from "../../lib/appwrite";

function Products() {
  const { products, loadingProducts, refreshProducts } = useProducts();

  const [search, setSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    discountedPrice: "",
  });

  const filteredProducts = useMemo(() => {
    const value = search.toLowerCase().trim();

    return products.filter((product) =>
      product.name?.toLowerCase().includes(value) ||
      product.category?.toLowerCase().includes(value) ||
      product.description?.toLowerCase().includes(value)
    );
  }, [products, search]);

  const formatPrice = (price) =>
    `PKR ${Number(price || 0).toLocaleString("en-PK")}`;

  const openEdit = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || "",
      category: product.category || "",
      description: product.description || "",
      price: product.price ?? "",
      discountedPrice: product.discountedPrice ?? "",
    });
  };

  const closeEdit = () => {
    setEditingProduct(null);
    setForm({
      name: "",
      category: "",
      description: "",
      price: "",
      discountedPrice: "",
    });
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingProduct) return;

    try {
      setSaving(true);
      setMessage("");

      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: PRODUCTS_TABLE_ID,
        rowId: editingProduct.id,
        data: {
          name: form.name.trim(),
          category: form.category.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          discountedPrice: Number(form.discountedPrice),
        },
        permissions: [
          Permission.read(Role.any()),
          Permission.update(Role.team(ADMIN_TEAM_ID)),
          Permission.delete(Role.team(ADMIN_TEAM_ID)),
        ],
      });

      await refreshProducts();
      closeEdit();
      setMessage("Product updated successfully.");
    } catch (error) {
      console.error("Product update failed:", error);
      setMessage(error.message || "Could not update product.");
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (product) => {
    try {
      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: PRODUCTS_TABLE_ID,
        rowId: product.id,
        data: {
          isVisible: !product.isVisible,
        },
        permissions: [
          Permission.read(Role.any()),
          Permission.update(Role.team(ADMIN_TEAM_ID)),
          Permission.delete(Role.team(ADMIN_TEAM_ID)),
        ],
      });

      await refreshProducts();
    } catch (error) {
      console.error("Visibility update failed:", error);
      alert(error.message || "Could not change product visibility.");
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      await tablesDB.deleteRow({
        databaseId: DATABASE_ID,
        tableId: PRODUCTS_TABLE_ID,
        rowId: product.id,
      });

      if (product.imageId && product.imageId !== "external-image") {
        try {
          await storage.deleteFile({
            bucketId: BUCKET_ID,
            fileId: product.imageId,
          });
        } catch (imageError) {
          console.error("Image cleanup failed:", imageError);
        }
      }

      await refreshProducts();
      setMessage("Product deleted successfully.");
    } catch (error) {
      console.error("Product deletion failed:", error);
      alert(error.message || "Could not delete product.");
    }
  };

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
        <div>
          <h1 className="text-3xl font-bold text-[#202333]">
            My Products
          </h1>
          <p className="text-sm text-[#8290aa] mt-1">
            Create, edit, hide, or delete your storefront couture items.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#91a0bb]"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full sm:w-[230px] pl-11 pr-4 py-3 rounded-full bg-white border border-[#e5eaf4] outline-none text-sm focus:border-[#5960ff]"
            />
          </div>

          <button
            onClick={() => setUploadOpen(true)}
            className="flex items-center justify-center gap-2 bg-[#5058f5] hover:bg-[#4149e8] text-white px-5 py-3 rounded-full text-sm font-semibold shadow-md transition"
          >
            <Plus size={17} />
            New Product
          </button>
        </div>
      </div>

      {/* PRODUCTS PANEL */}
      <section className="bg-white rounded-[24px] p-5 sm:p-7 shadow-sm border border-[#edf0f7]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#edf0f7]">
          <div>
            <h2 className="text-xl font-bold text-[#202333]">
              My Products
            </h2>
            <p className="text-xs text-[#8290aa] mt-1">
              Create, edit, hide/unhide, or delete dresses. Changes sync live to the client storefront.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="bg-[#eff0ff] text-[#5058f5] rounded-full px-4 py-2 text-xs font-bold whitespace-nowrap">
              {products.length} Products
            </span>

            <button
              onClick={() => setUploadOpen(true)}
              className="flex items-center gap-2 bg-[#5058f5] hover:bg-[#4149e8] text-white px-4 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition"
            >
              <Plus size={15} />
              Create New Product
            </button>
          </div>
        </div>

        {message && (
          <div className="mt-5 mb-2 rounded-lg bg-[#eefaf4] text-[#16845a] px-4 py-3 text-sm">
            {message}
          </div>
        )}

        {loadingProducts ? (
          <div className="py-20 text-center text-sm text-gray-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 flex flex-col items-center text-center">
            <Package size={35} className="text-[#aab3c7] mb-3" />
            <h3 className="font-semibold text-[#30364a]">
              No products found
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              Try another search or create a new product.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 mt-6">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="rounded-[19px] overflow-hidden border border-[#e6eaf2] bg-white shadow-sm hover:shadow-md transition"
              >
                {/* PRODUCT IMAGE */}
                <div className="relative aspect-[3/4] bg-[#f4f1ec]">
                  <img
                    src={product.image}
                    alt={product.name}
                    className={`w-full h-full object-cover ${
                      !product.isVisible ? "grayscale opacity-60" : ""
                    }`}
                  />

                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold text-white ${
                      product.isVisible ? "bg-[#10bd83]" : "bg-gray-500"
                    }`}
                  >
                    {product.isVisible ? "Live" : "Hidden"}
                  </span>

                  {/* ACTION BUTTONS */}
                  <div className="absolute top-3 right-3 flex flex-col gap-2">
                    <button
                      onClick={() => toggleVisibility(product)}
                      title={product.isVisible ? "Hide product" : "Show product"}
                      className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-[#252a38] hover:bg-[#f0f1ff] transition"
                    >
                      {product.isVisible ? (
                        <Eye size={17} />
                      ) : (
                        <EyeOff size={17} />
                      )}
                    </button>

                    <button
                      onClick={() => openEdit(product)}
                      title="Edit product"
                      className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-[#252a38] hover:bg-[#f0f1ff] transition"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(product)}
                      title="Delete product"
                      className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center text-[#f04462] hover:bg-red-50 transition"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* PRODUCT DETAILS */}
                <div className="p-4">
                  <h3 className="font-bold text-[13px] text-[#202333] truncate">
                    {product.name}
                  </h3>

                  <p className="text-[11px] text-[#8290aa] mt-1 min-h-[30px] line-clamp-2">
                    {product.description || product.category}
                  </p>

                  <div className="border-t border-[#edf0f7] mt-3 pt-3">
                    <div className="flex items-center justify-between text-[10px] text-[#91a0bb]">
                      <span>Actual Price</span>
                      <span className="text-[#5960ff]">Member Price</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="text-[11px] font-bold text-[#252a38]">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-[11px] font-bold text-[#5960ff]">
                        {formatPrice(product.discountedPrice)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-[300] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#202333]">
                  Edit Product
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Update your product information.
                </p>
              </div>

              <button
                onClick={closeEdit}
                className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              {[
                { label: "Product Name", name: "name" },
                { label: "Category", name: "category" },
                { label: "Fabric / Description", name: "description" },
                { label: "Actual Price (PKR)", name: "price", type: "number" },
                {
                  label: "Member Price (PKR)",
                  name: "discountedPrice",
                  type: "number",
                },
              ].map((field) => (
                <label key={field.name} className="block">
                  <span className="text-xs font-semibold text-[#596176]">
                    {field.label}
                  </span>
                  <input
                    required
                    type={field.type || "text"}
                    min={field.type === "number" ? "0" : undefined}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleFormChange}
                    className="w-full mt-2 px-4 py-3 rounded-xl border border-[#e5e8f0] outline-none text-sm focus:border-[#5960ff]"
                  />
                </label>
              ))}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeEdit}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-[#5058f5] text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EXISTING UPLOAD MODAL */}
      {uploadOpen && (
        <UploadProductModal
          onClose={() => setUploadOpen(false)}
          onSuccess={() => {
            setUploadOpen(false);
            refreshProducts();
          }}
        />
      )}
    </div>
  );
}

export default Products;
