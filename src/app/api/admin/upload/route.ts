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

    let decoded;
    try {
      decoded = await getServerAuth().verifyIdToken(token);
    } catch {
      return NextResponse.json(
        { error: "Your admin session is invalid or expired. Please sign in again." },
        { status: 401 }
      );
    }

    if (decoded.uid !== process.env.NEXT_PUBLIC_ADMIN_UID) {
      return NextResponse.json({ error: "Not authorized." }, { status: 403 });
    }

    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

    if (!privateKey) {
      return NextResponse.json(
        { error: "ImageKit is not configured on the server." },
        { status: 500 }
      );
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

    const responseText = await response.text();
    let result: { url?: string; message?: string; error?: string } = {};

    if (responseText.trim()) {
      try {
        result = JSON.parse(responseText);
      } catch {
        console.error("ImageKit account upload returned invalid JSON. HTTP:", response.status);
        return NextResponse.json(
          { error: `Image service returned an unreadable response (HTTP ${response.status}).` },
          { status: 502 }
        );
      }
    } else {
      console.error("ImageKit account upload returned an empty response. HTTP:", response.status);
      return NextResponse.json(
        { error: `Image service returned an empty response (HTTP ${response.status}).` },
        { status: 502 }
      );
    }

    if (!response.ok || !result.url) {
      console.error("ImageKit account upload failed. HTTP:", response.status);
      return NextResponse.json(
        { error: result.message || result.error || `Image upload failed (HTTP ${response.status}).` },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: result.url });
  } catch (error) {
    console.error("Account image upload error:", error);
    return NextResponse.json(
      { error: "Account photo upload could not be completed. Check the server configuration and try again." },
      { status: 500 }
    );
  }
}
