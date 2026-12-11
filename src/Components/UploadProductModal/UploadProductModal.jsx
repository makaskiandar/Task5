
import { useState } from "react";
import { X, ImagePlus, UploadCloud } from "lucide-react";
import { ID, Permission, Role } from "appwrite";

import {
  storage,
  tablesDB,
  BUCKET_ID,
  DATABASE_ID,
  PRODUCTS_TABLE_ID,
} from "../../lib/appwrite";

function UploadProductModal({ onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [discountedPrice, setDiscountedPrice] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!image) {
      setError("Please upload a product image.");
      return;
    }

    const original = Number(price);
    const discounted = Number(discountedPrice);

    if (
      !Number.isInteger(original) ||
      !Number.isInteger(discounted) ||
      original < 1 ||
      discounted < 1 ||
      original > 10000000 ||
      discounted > 10000000
    ) {
      setError("Enter valid whole-number prices.");
      return;
    }

    if (discounted >= original) {
      setError("Discounted price must be lower than actual price.");
      return;
    }

    let uploadedFileId = null;

    try {
      setLoading(true);

      // Upload the actual image to Appwrite Storage.
      const uploadedFile = await storage.createFile({
        bucketId: BUCKET_ID,
        fileId: ID.unique(),
        file: image,
        permissions: [
          Permission.read(Role.any()),
        ],
      });

      uploadedFileId = uploadedFile.$id;

      // Save the product information in the products table.
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: PRODUCTS_TABLE_ID,
        rowId: ID.unique(),
        data: {
          name: name.trim(),
          category: category.trim(),
          description: description.trim(),
          price: original,
          discountedPrice: discounted,
          imageId: uploadedFileId,
        },
        permissions: [
          Permission.read(Role.any()),
        ],
      });

      await onSuccess();
      onClose();
    } catch (err) {
      console.error("Product upload failed:", err);

      // Remove the image if saving the product row failed.
      if (uploadedFileId) {
        try {
          await storage.deleteFile({
            bucketId: BUCKET_ID,
            fileId: uploadedFileId,
          });
        } catch (deleteError) {
          console.error("Could not remove uploaded image:", deleteError);
        }
      }

      setError(
        err.message || "Something went wrong while uploading the product."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">

      <div className="relative w-full max-w-[550px] max-h-[90vh] overflow-y-auto bg-[#faf7f2] rounded-2xl shadow-2xl">

        <div className="sticky top-0 z-10 bg-[#101010] text-white px-7 py-5 flex justify-between items-center">
          <div>
            <p className="text-[#c9a65e] text-[10px] tracking-[3px] mb-1">
              MAHI'S ATELIER
            </p>
            <h2 className="font-serif text-2xl">
              Upload New Product
            </h2>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-[#c9a65e]"
          >
            <X size={23} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-5">

          <label className="block cursor-pointer">
            <div className="h-44 border-2 border-dashed border-[#dfcba6] rounded-xl flex flex-col items-center justify-center overflow-hidden bg-white hover:bg-[#f7f0e5] transition">

              {preview ? (
                <img
                  src={preview}
                  alt="Product preview"
                  className="w-full h-full object-contain"
                />
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-[#f5f0e7] border border-[#e6d5b5] flex items-center justify-center mb-3">
                    <ImagePlus className="text-[#ad8950]" size={22} />
                  </div>

                  <span className="text-sm font-medium text-gray-800">
                    Click to choose a dress image
                  </span>

                  <span className="text-xs text-gray-400 mt-2">
                    JPG, PNG, or WEBP — Maximum 5 MB
                  </span>
                </>
              )}
            </div>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          <div>
            <label className="block text-[10px] tracking-[2px] mb-2 text-gray-700">
              PRODUCT NAME
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Royal Gold Bridal Gown"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#c9a65e]"
            />
          </div>

          <div>
            <label className="block text-[10px] tracking-[2px] mb-2 text-gray-700">
              CATEGORY
            </label>
            <input
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. FORMAL WEAR"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#c9a65e]"
            />
          </div>

          <div>
            <label className="block text-[10px] tracking-[2px] mb-2 text-gray-700">
              FABRIC / DETAILS
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Pure Organza with Handcrafted Zari"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#c9a65e] resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] tracking-[2px] mb-2 text-gray-700">
                ACTUAL PRICE (PKR)
              </label>
              <input
                required
                type="number"
                min="1"
                max="10000000"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 30000"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#c9a65e]"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[2px] mb-2 text-gray-700">
                DISCOUNTED PRICE
              </label>
              <input
                required
                type="number"
                min="1"
                max="10000000"
                step="1"
                value={discountedPrice}
                onChange={(e) => setDiscountedPrice(e.target.value)}
                placeholder="e.g. 27000"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#c9a65e]"
              />
            </div>
          </div>

          {error && (
            <p className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#d2b16f] to-[#ad8950] hover:brightness-105 disabled:opacity-60 text-black py-4 rounded-xl text-[11px] font-bold tracking-[3px] flex items-center justify-center gap-2 transition"
          >
            <UploadCloud size={17} />
            {loading ? "UPLOADING PRODUCT..." : "SAVE & PUBLISH PRODUCT"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default UploadProductModal;
