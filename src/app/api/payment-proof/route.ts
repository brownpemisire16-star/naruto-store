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

    await getServerAuth().verifyIdToken(token);

    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

    if (!privateKey || !endpoint) {
      return NextResponse.json(
        { error: "Payment image service is not configured." },
        { status: 500 }
      );
    }

    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose a payment screenshot." }, { status: 400 });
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

    const result = await response.json();

    if (!response.ok || !result.url) {
      return NextResponse.json(
        { error: "Payment screenshot upload failed. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: result.url });
  } catch {
    return NextResponse.json(
      { error: "Could not verify your session or upload the image." },
      { status: 401 }
    );
  }
}
