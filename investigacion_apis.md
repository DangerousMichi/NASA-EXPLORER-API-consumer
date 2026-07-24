# Documento de Investigación: Comparativa de 4 APIs Públicas

Este documento analiza y compara cuatro APIs populares para evaluar su idoneidad en el desarrollo de proyectos y paneles interactivos (dashboards), detallando sus flujos de autenticación, costos y facilidad de uso.

---

## 1. NASA Open APIs (APOD & Mars Rover Photos)

*   **Descripción**: Proporciona acceso a datos científicos y astronómicos de la NASA (imágenes astronómicas diarias, fotos de rovers en Marte, información de asteroides, etc.).
*   **Autenticación**: Muy simple. Requiere únicamente un parámetro de consulta `api_key` en la URL de la solicitud. No utiliza cabeceras complejas ni firmas.
    *   *Ejemplo*: `https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY`
*   **Costos / Planes**: Totalmente gratis. El registro otorga una clave con límite de hasta 1,000 peticiones por hora. Cuenta con un fallback público (`DEMO_KEY`) limitado a 30 peticiones por hora por IP de origen.
*   **Ventajas**:
    *   Configuración en 1 minuto.
    *   Ideal para demostraciones rápidas y proyectos de portafolio sin costes.
    *   No requiere cuentas premium o de pago.

---

## 2. Spotify Web API

*   **Descripción**: Permite consultar metadatos de música (canciones, álbumes, artistas, playlists) y controlar la reproducción de audio del usuario.
*   **Autenticación**: Flujo OAuth 2.0 completo.
    *   Para consultas simples: Flujo *Client Credentials* (se envía `Client ID` + `Client Secret` codificados en Base64 para obtener un Token de acceso temporal).
    *   Para interactuar con la cuenta del usuario (reproducir, crear playlists): Flujo *Authorization Code* (el usuario debe autorizar en pantalla y la app recibe un token de refresco).
*   **Costos / Planes**: Gratis para desarrollo.
*   **Limitaciones**:
    *   Requiere que los usuarios de prueba estén registrados explícitamente en el panel de desarrollador de Spotify (Modo Sandbox).
    *   Las funciones de reproducción de audio real solo están disponibles para usuarios que poseen una cuenta **Spotify Premium** de pago.
*   **Complejidad**: Alta debido al manejo seguro de tokens de refresco y expiración en el backend.

---

## 3. Apple Music API

*   **Descripción**: Proporciona acceso a la biblioteca de música de Apple Music, recomendaciones, catálogos y playlists.
*   **Autenticación**: Flujo de Tokens de Desarrollador (JWT).
    *   Requiere generar una clave privada en el portal de desarrolladores de Apple.
    *   El backend de la aplicación debe firmar un JSON Web Token (JWT) utilizando la curva elíptica ES256 con esa clave privada para interactuar con la API.
    *   Para datos de usuario individuales, se requiere adicionalmente un token de usuario (`Music-User-Token`).
*   **Costos / Planes**: **De Pago**. Requiere una suscripción activa a la **Apple Developer Program** (99 USD al año) para generar las claves de desarrollo y acceder a la consola.
*   **Complejidad**: Muy alta. El coste de entrada financiero y la necesidad de configurar criptografía para la firma de tokens la hace inviable para proyectos personales sencillos.

---

## 4. YouTube Data API v3

*   **Descripción**: Permite buscar vídeos, consultar estadísticas de canales, administrar listas de reproducción e interactuar con comentarios.
*   **Autenticación**:
    *   Para datos públicos (búsquedas, detalles de videos): Requiere una **API Key** simple generada en la consola de Google Cloud.
    *   Para datos privados (subir vídeos, ver datos de la cuenta del usuario): Requiere flujo **OAuth 2.0**.
*   **Costos / Planes**: Gratis con un sistema de cuota diaria (10,000 unidades de cuota por día). Las búsquedas cuestan 100 unidades, las lecturas simples 1 unidad.
*   **Complejidad**: Media-Baja. Generar una API Key en Google Cloud es rápido, pero hay que configurar restricciones de clave (por IP o dominio) para evitar el robo de cuota si se expone.

---

## Cuadro Comparativo Resumen

| Criterio | NASA Open APIs | Spotify Web API | Apple Music API | YouTube Data API v3 |
| :--- | :--- | :--- | :--- | :--- |
| **Complejidad de Autenticación** | Muy Baja (`api_key`) | Alta (OAuth 2.0) | Muy Alta (JWT firmados + OAuth) | Media (API Key / OAuth) |
| **Costo de Desarrollo** | Gratis | Gratis | 99 USD/año (Apple Developer) | Gratis (Cuota diaria) |
| **Requiere Cuenta Premium** | No | Sí (Para reproducción de música) | Sí (Para probar la API) | No |
| **Uso Idóneo** | Visualización de datos científicos, dashboards educativos. | Integración con perfiles sociales de música. | Aplicaciones iOS/macOS comerciales nativas. | Galerías de videos y feeds sociales de canales. |

---

## Conclusión de la Investigación

Para el desarrollo del panel de control de **NASA Explorer**, las **NASA Open APIs** se seleccionaron por ser las más accesibles, de coste cero y sin sobrecostes de infraestructura (como servidores OAuth complejos). 

Sin embargo, como el endpoint de *Mars Rover Photos* fue archivado por la NASA a finales de 2025 retornando errores 404, se programó un sistema de **degradación elegante** en nuestro route handler proxy. En caso de fallo en la red externa de la NASA, la aplicación consume un set curado de 12 fotos reales de Marte, logrando que el dashboard siga operativo e interactivo sin interrupciones para el usuario.
