import { NextResponse } from "next/server";
import { getServerAuth } from "@/lib/admin-server";

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization") || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!token) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    const decoded = await getServerAuth().verifyIdToken(token);

    if (decoded.uid !== process.env.NEXT_PUBLIC_ADMIN_UID) {
      return NextResponse.json({ error: "Not authorized." }, { status: 403 });
    }

    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

    if (!privateKey) {
      return NextResponse.json({ error: "ImageKit is not configured." }, { status: 500 });
    }

    const data = await request.formData();
    const file = data.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose an image." }, { status: 400 });
    }

    if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Use an image smaller than 8 MB." },
        { status: 400 }
      );
    }

    const upload = new FormData();
    upload.append("file", file);
    upload.append("fileName", file.name.replace(/[^a-zA-Z0-9._-]/g, "_"));
    upload.append("folder", "/naruto-store/accounts");

    const credentials = Buffer.from(`${privateKey}:`).toString("base64");

    const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      headers: { Authorization: `Basic ${credentials}` },
      body: upload,
    });

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: result.message || "Image upload failed." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: result.url });
  } catch (error) {
    console.error("Image upload error:", error);
    return NextResponse.json({ error: "Upload failed or authorization is not configured." }, { status: 500 });
  }
}
