"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadedKey, setUploadedKey] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file");
      return;
    }

    try {
      setLoading(true);
      console.log(`📤 Starting upload for file: ${file.name} ${file.type}`);

      // 1️⃣ Get presigned URL
      const presignBody = {
        fileName: file.name,
        contentType: file.type,
        folder: "ads",
      };
      console.log("🔹 Presign request body:", presignBody);

      const presignRes = await fetch(
        "https://api.unk.dev.klexd.sbs/uploads/presign",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization:
              "Bearer eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFzZW51dGhpc2FoYW5zYUBnbWFpbC5jb20iLCJwaG9uZSI6Iis5NDc2MTgwMTUzMyIsInN1YiI6ImNtbGFtdmJzdTAwMDQyYnBlaTVpdDNmbGQiLCJyb2xlcyI6WyJVU0VSIl0sImlhdCI6MTc3MTgyNjMzNCwiZXhwIjoxNzcxODI5OTM0fQ.zi_zM-KVxznK7KlRM7rqo0OFmN5uk562GforioqKKvvAui5A3iNnsyOmiDxqK8EJZJQqGMGQD5osbhM_obpS2w",
          },
          body: JSON.stringify(presignBody),
        }
      );

      console.log("🔹 Presign HTTP status:", presignRes.status);

      if (!presignRes.ok) {
        const text = await presignRes.text();
        console.error("❌ Presign failed:", text);
        throw new Error("Failed to get presigned URL");
      }

      const presignJson = await presignRes.json();
      console.log("🔹 Presign response JSON:", presignJson);

      if (!presignJson.success || !presignJson.data) {
        throw new Error("Invalid presign response");
      }

      const uploadUrl = presignJson.data.uploadUrl;
      const key = presignJson.data.s3Key;

      console.log("✅ Received presigned URL:", uploadUrl, key);
      console.log("📤 Uploading file to S3...");

      // 2️⃣ Upload to S3
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      console.log("🔹 S3 upload HTTP status:", uploadRes.status);

      if (!uploadRes.ok) {
        const uploadText = await uploadRes.text();
        console.error("❌ S3 upload failed:", uploadText);
        throw new Error(`Upload to S3 failed: ${uploadRes.status}`);
      }

      setUploadedKey(key);
      alert("✅ Upload successful!");
    } catch (error: any) {
      console.error("⚠ Upload error:", error);
      alert(`⚠ Something went wrong: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "40px" }}>
      <h2>S3 Upload Test</h2>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <br />
      <br />

      <button onClick={handleUpload} disabled={loading}>
        {loading ? "Uploading..." : "Upload"}
      </button>

      {uploadedKey && <p>Uploaded S3 Key: {uploadedKey}</p>}
    </div>
  );
}