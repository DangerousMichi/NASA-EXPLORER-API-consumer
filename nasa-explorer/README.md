# NASA Explorer 🌌

A premium Space Dashboard built with **Next.js 14+ (App Router)** and **TypeScript** that lets you browse NASA's Astronomy Picture of the Day (APOD) and a curated high-definition gallery of photos from the Mars Curiosity Rover.

The design implements a sleek **dark theme** with bright **cyan accents** (`#22d3ee`), featuring smooth transition animations, card hover-glows, glassmorphic UI, responsive layouts, skeletal loading states, and an interactive image lightbox overlay.

---

## 🚀 APIs Consumed & Selection Rationale

We selected two primary endpoints from NASA's Open APIs:
1. **APOD (Astronomy Picture of the Day)**:
   * **Endpoint**: `https://api.nasa.gov/planetary/apod`
   * **Purpose**: Fetches the featured cosmic image or video of the day along with its educational description. Includes a date picker to query historical dates.
   * **Rationale**: It is one of the most stable, visually striking, and popular endpoints offered by NASA. It provides educational content that changes daily.
2. **Mars Rover Photos (Curiosity)**:
   * **Endpoint**: `https://api.nasa.gov/mars-photos/api/v1/rovers/curiosity/photos`
   * **Purpose**: Retrieves images captured by NASA's Curiosity rover on Mars by filtering with the Martian Sol (day).
   * **Rationale**: Offers access to a huge database of raw scientific photos taken by various cameras mounted on the rover, allowing for rich grid structures.

### 🛡️ Proxy Security Architecture
To prevent exposing your `NASA_API_KEY` to the client side, all requests are routed through Next.js server-side route handlers acting as an API proxy:
* Client requests `GET /api/nasa/apod?date=...` $\rightarrow$ Server queries NASA $\rightarrow$ Client receives clean JSON.
* Client requests `GET /api/nasa/mars?sol=...` $\rightarrow$ Server queries NASA $\rightarrow$ Client receives clean JSON.

---

## 🛠️ Installation & Setup

1. **Navigate to the project folder**:
   ```bash
   cd nasa-explorer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env.local` file by copying the example template:
   ```bash
   cp .env.example .env.local
   ```
   Open `.env.local` and paste your NASA API key:
   ```env
   NASA_API_KEY=tu_api_key_de_nasa_aqui
   ```
   *Note: If no API key is specified, the application automatically falls back to NASA's default `DEMO_KEY`.*

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🪐 Consideraciones (API Comparison)

Unlike other popular commercial web APIs (such as the **Spotify Web API** or **Apple Music API**), NASA's Open APIs have the following unique advantages and characteristics:

1. **No Complex OAuth Flow**:
   * Spotify and Apple Music require OAuth 2.0 user authorization or JWT tokens signed with developer private keys, which add significant security complexity for public portfolios.
   * NASA APIs use simple, static query parameter authentication (`?api_key=...`), making proxy handlers extremely lightweight to write.
2. **No Paid Accounts Required**:
   * Testing Spotify or Apple Music features often requires a premium subscription account.
   * NASA Open APIs are completely free and public, requiring only a simple email signup to get an API key with generous rate limits.
3. **Graceful Degradation**:
   * The Mars Rover photos endpoint has been retired and archived by NASA (returning 404s). To ensure the application remains robust and always displays a beautiful showcase grid, our API proxy automatically falls back to a curated list of 12 real HD Martian images when NASA's server fails or returns errors.
