
import { useEffect, useState } from "react";
import { ID, Permission, Role } from "appwrite";
import { ImagePlus, Upload, RefreshCw } from "lucide-react";

import {
  tablesDB,
  storage,
  DATABASE_ID,
  BUCKET_ID,
  ADMIN_TEAM_ID,
} from "../../lib/appwrite";

const STORE_SETTINGS_TABLE_ID = "6b21531b003d202e0836";
const BANNER_ROW_ID = "main-banner";

const BannerManager = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [currentBanner, setCurrentBanner] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");

  const fetchBanner = async () => {
    try {
      setFetching(true);

      const response = await tablesDB.getRow({
        databaseId: DATABASE_ID,
        tableId: STORE_SETTINGS_TABLE_ID,
        rowId: BANNER_ROW_ID,
      });

      if (response.bannerImageId) {
        setCurrentBanner(
          String(
            storage.getFileView({
              bucketId: BUCKET_ID,
              fileId: response.bannerImageId,
            })
          )
        );
      }
    } catch (error) {
      if (error.code !== 404) {
        console.error("Banner loading error:", error);
      }
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchBanner();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setMessage("");
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select an image first.");
      return;
    }

    let uploadedFileId = "";

    try {
      setLoading(true);
      setMessage("");

      const uploadedFile = await storage.createFile({
        bucketId: BUCKET_ID,
        fileId: ID.unique(),
        file,
        permissions: [
          Permission.read(Role.any()),
          Permission.update(Role.team(ADMIN_TEAM_ID)),
          Permission.delete(Role.team(ADMIN_TEAM_ID)),
        ],
      });

      uploadedFileId = uploadedFile.$id;

      try {
        await tablesDB.updateRow({
          databaseId: DATABASE_ID,
          tableId: STORE_SETTINGS_TABLE_ID,
          rowId: BANNER_ROW_ID,
          data: {
            bannerImageId: uploadedFileId,
          },
        });
      } catch (error) {
        if (error.code !== 404) throw error;

        await tablesDB.createRow({
          databaseId: DATABASE_ID,
          tableId: STORE_SETTINGS_TABLE_ID,
          rowId: BANNER_ROW_ID,
          data: {
            bannerImageId: uploadedFileId,
          },
          permissions: [
            Permission.read(Role.any()),
            Permission.update(Role.team(ADMIN_TEAM_ID)),
          ],
        });
      }

      setMessage("Storefront banner updated successfully!");
      setFile(null);
      setPreview("");
      await fetchBanner();
    } catch (error) {
      console.error("Banner upload error:", error);
      setMessage(error.message || "Unable to update banner.");

      // Remove the newly uploaded file if saving its ID failed.
      if (uploadedFileId) {
        try {
          await storage.deleteFile({
            bucketId: BUCKET_ID,
            fileId: uploadedFileId,
          });
        } catch (deleteError) {
          console.error("Temporary file cleanup failed:", deleteError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
<div className="w-full max-w-[320px] bg-white rounded-[19px] p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-[#f0f1ff] flex items-center justify-center">
          <ImagePlus size={19} className="text-[#5965ee]" />
        </div>

        <div>
          <h2 className="text-[14px] font-bold">Main Storefront Banner</h2>
          <p className="text-[10px] text-gray-400">
            Change the hero image displayed on your store homepage.
          </p>
        </div>
      </div>

<div className="relative overflow-hidden rounded-xl bg-gray-100 aspect-[16/7] mb-3">
        {preview || currentBanner ? (
          <img
            src={preview || currentBanner}
            alt="Storefront banner preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2">
            <ImagePlus size={28} />
            <p className="text-xs">
              {fetching ? "Loading current banner..." : "No banner uploaded yet"}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="cursor-pointer flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-xs font-semibold hover:bg-gray-50 transition">
          <ImagePlus size={15} />
          Choose Image
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="flex items-center gap-2 rounded-xl bg-[#171923] text-white px-5 py-3 text-xs font-semibold hover:bg-black disabled:opacity-40 transition"
        >
          {loading ? (
            <RefreshCw size={14} className="animate-spin" />
          ) : (
            <Upload size={14} />
          )}
          {loading ? "Updating..." : "Update Banner"}
        </button>
      </div>

      {file && (
        <p className="text-[10px] text-gray-400 mt-3">
          Selected: {file.name}
        </p>
      )}

      {message && (
        <p className={`text-xs mt-3 ${
          message.includes("successfully") ? "text-green-600" : "text-red-500"
        }`}>
          {message}
        </p>
      )}
    </div>
  );
};

export default BannerManager;
