import { NextRequest, NextResponse } from "next/server";
import { getServerAuth } from "@/lib/admin-server";

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization") || "";
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!token) {
      return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
    }

    try {
      await getServerAuth().verifyIdToken(token);
    } catch (error) {
      const authError = error as { code?: string; message?: string };
      console.error("Payment Firebase verification failed:", {
        code: authError.code || "unknown",
        message: authError.message || "No error message"
      });

      return NextResponse.json(
        { error: "Firebase authentication failed. Please try again." },
        { status: 401 }
      );
    }

    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

    if (!privateKey || !endpoint) {
      return NextResponse.json(
        { error: "Payment image service is not configured on the server." },
        { status: 500 }
      );
    }

    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Choose a payment screenshot." },
        { status: 400 }
      );
    }

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      return NextResponse.json(
        { error: "Use a JPG, PNG or WEBP image." },
        { status: 400 }
      );
    }

    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be 8MB or smaller." },
        { status: 400 }
      );
    }

    const upload = new FormData();
    upload.append("file", file);
    upload.append("fileName", `payment-proof-${Date.now()}`);
    upload.append("folder", "/naruto-store/payment-proofs");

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
        console.error("ImageKit payment upload returned invalid JSON. HTTP:", response.status);
        return NextResponse.json(
          { error: `Payment image service returned an unreadable response (HTTP ${response.status}).` },
          { status: 502 }
        );
      }
    } else {
      console.error("ImageKit payment upload returned an empty response. HTTP:", response.status);
      return NextResponse.json(
        { error: `Payment image service returned an empty response (HTTP ${response.status}).` },
        { status: 502 }
      );
    }

    if (!response.ok || !result.url) {
      console.error("ImageKit payment upload failed. HTTP:", response.status);
      return NextResponse.json(
        { error: result.message || result.error || `Payment screenshot upload failed (HTTP ${response.status}).` },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: result.url });
  } catch (error) {
    console.error("Payment proof upload error:", error);
    return NextResponse.json(
      { error: "Could not process the payment screenshot. Please try again." },
      { status: 500 }
    );
  }
}
