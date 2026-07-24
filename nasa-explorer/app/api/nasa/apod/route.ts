import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";
  let url = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`;
  
  if (date) {
    // Simple regex check for YYYY-MM-DD format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        { error: "Invalid date format. Expected YYYY-MM-DD." },
        { status: 400 }
      );
    }
    url += `&date=${date}`;
  }

  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 }, // Cache response for 1 hour
    });

    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json(
        { error: `NASA API returned status ${res.status}: ${errorText}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error in APOD proxy:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch APOD from NASA API." },
      { status: 500 }
    );
  }
}
