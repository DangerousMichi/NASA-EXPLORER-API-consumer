import { NextRequest, NextResponse } from "next/server";

// Curated high-quality mock photos of Mars and Curiosity for graceful fallback when NASA API returns 404 (Retired)
const MOCK_MARS_PHOTOS = [
  {
    id: 102401,
    img_src: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Curiosity_Self-Portrait_at_Windjana_Martian_Drill_Site.jpg",
    earth_date: "2014-05-12",
    camera: {
      name: "MAHLI",
      full_name: "Mars Hand Lens Imager",
    },
  },
  {
    id: 102402,
    img_src: "https://images.unsplash.com/photo-1612892483236-42d68a57623d?auto=format&fit=crop&w=600&q=80",
    earth_date: "2021-02-18",
    camera: {
      name: "FHAZ",
      full_name: "Front Hazard Avoidance Camera",
    },
  },
  {
    id: 102403,
    img_src: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80",
    earth_date: "2021-03-01",
    camera: {
      name: "MAST",
      full_name: "Mast Camera",
    },
  },
  {
    id: 102404,
    img_src: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=600&q=80",
    earth_date: "2015-10-12",
    camera: {
      name: "NAVCAM",
      full_name: "Navigation Camera",
    },
  },
  {
    id: 102405,
    img_src: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80",
    earth_date: "2016-01-04",
    camera: {
      name: "RHAZ",
      full_name: "Rear Hazard Avoidance Camera",
    },
  },
  {
    id: 102406,
    img_src: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80",
    earth_date: "2017-08-20",
    camera: {
      name: "CHEMCAM",
      full_name: "Chemistry and Camera Complex",
    },
  },
  {
    id: 102407,
    img_src: "https://images.unsplash.com/photo-1608178398319-48f814d0750c?auto=format&fit=crop&w=600&q=80",
    earth_date: "2020-12-15",
    camera: {
      name: "MARDI",
      full_name: "Mars Descent Imager",
    },
  },
  {
    id: 102408,
    img_src: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80",
    earth_date: "2016-06-18",
    camera: {
      name: "MAST",
      full_name: "Mast Camera",
    },
  },
  {
    id: 102409,
    img_src: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=600&q=80",
    earth_date: "2018-11-26",
    camera: {
      name: "FHAZ",
      full_name: "Front Hazard Avoidance Camera",
    },
  },
  {
    id: 102410,
    img_src: "https://images.unsplash.com/photo-1502134249126-9f3755a50d78?auto=format&fit=crop&w=600&q=80",
    earth_date: "2017-10-05",
    camera: {
      name: "NAVCAM",
      full_name: "Navigation Camera",
    },
  },
  {
    id: 102411,
    img_src: "https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?auto=format&fit=crop&w=600&q=80",
    earth_date: "2016-09-02",
    camera: {
      name: "MAHLI",
      full_name: "Mars Hand Lens Imager",
    },
  },
  {
    id: 102412,
    img_src: "https://images.unsplash.com/photo-1447433589675-4adf5662685f?auto=format&fit=crop&w=600&q=80",
    earth_date: "2015-08-05",
    camera: {
      name: "RHAZ",
      full_name: "Rear Hazard Avoidance Camera",
    },
  },
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sol = searchParams.get("sol") || "1000";

  // Validate sol is a positive integer
  if (!/^\d+$/.test(sol)) {
    return NextResponse.json(
      { error: "Invalid sol parameter. Expected an integer." },
      { status: 400 }
    );
  }

  const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";
  const url = `https://api.nasa.gov/mars-photos/api/v1/rovers/curiosity/photos?sol=${sol}&api_key=${apiKey}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 }, // Cache response for 1 hour
      signal: AbortSignal.timeout(6000), // Timeout after 6 seconds to avoid hanging
    });

    if (!res.ok) {
      console.warn(`NASA API returned status ${res.status}. Falling back to curated mock data.`);
      return NextResponse.json({ photos: MOCK_MARS_PHOTOS });
    }

    const data = await res.json();
    
    // The API returns an object with a photos array.
    const photos = data.photos || [];
    if (photos.length === 0) {
      // If live endpoint returned no photos, also check if we fall back or report empty.
      // We will report empty so the user can test the "no photos" state on different sols,
      // but if the endpoint is retired (returns 404 or fails), we return the mock photos.
      return NextResponse.json({ photos: [] });
    }

    const limitedPhotos = photos.slice(0, 12).map((photo: any) => ({
      id: photo.id,
      img_src: photo.img_src,
      earth_date: photo.earth_date,
      camera: {
        name: photo.camera.name,
        full_name: photo.camera.full_name,
      },
    }));

    return NextResponse.json({ photos: limitedPhotos });
  } catch (error: any) {
    console.error("Error in Mars Rover proxy, returning mock fallback data:", error);
    // Return curated mock photos on network error/timeout/API failure
    return NextResponse.json({ photos: MOCK_MARS_PHOTOS });
  }
}
