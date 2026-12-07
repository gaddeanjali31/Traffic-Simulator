const geometryCache = new Map();
const requestTimeoutMs = 10000;
const failedRequestCacheMs = 30000;

export function isValidRoadGeometry(geometry) {
    return (
        Array.isArray(geometry) &&
        geometry.length > 1 &&
        geometry.every(
            (point) =>
                Array.isArray(point) &&
                point.length >= 2 &&
                Number.isFinite(Number(point[0])) &&
                Number.isFinite(Number(point[1]))
        )
    );
}

export function getRoadGeometry(start, end) {
    const startPoint = [
        Number(start.latitude),
        Number(start.longitude)
    ];
    const endPoint = [
        Number(end.latitude),
        Number(end.longitude)
    ];

    if (
        !startPoint.every(Number.isFinite) ||
        !endPoint.every(Number.isFinite)
    ) {
        return Promise.reject(
            new TypeError("Road endpoints must have valid coordinates.")
        );
    }

    const startKey = startPoint.join(",");
    const endKey = endPoint.join(",");
    const reversed = startKey > endKey;
    const firstPoint = reversed ? endPoint : startPoint;
    const lastPoint = reversed ? startPoint : endPoint;
    const cacheKey = `${firstPoint.join(",")};${lastPoint.join(",")}`;
    const cached = geometryCache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
        return cached.promise.then((geometry) =>
            reversed ? [...geometry].reverse() : geometry
        );
    }

    const cacheEntry = {
        expiresAt: Infinity,
        promise: null
    };
    const controller = new AbortController();
    const timeoutId = setTimeout(
        () => controller.abort(),
        requestTimeoutMs
    );
    const coordinates = [firstPoint, lastPoint]
        .map(([latitude, longitude]) => `${longitude},${latitude}`)
        .join(";");
    const url =
        `https://router.project-osrm.org/route/v1/driving/${coordinates}` +
        "?overview=full&geometries=geojson&steps=false";

    cacheEntry.promise = fetch(url, {
        signal: controller.signal
    })
        .then((response) => {
            if (!response.ok) {
                throw new Error(
                    `OSRM request failed with status ${response.status}.`
                );
            }

            return response.json();
        })
        .then((data) => {
            const coordinates = data?.routes?.[0]?.geometry?.coordinates;

            if (data?.code !== "Ok" || !Array.isArray(coordinates)) {
                throw new Error(
                    data?.message || "OSRM did not return a route."
                );
            }

            const geometry = coordinates.map(([longitude, latitude]) => [
                Number(latitude),
                Number(longitude)
            ]);

            if (!isValidRoadGeometry(geometry)) {
                throw new Error("OSRM returned invalid route geometry.");
            }

            return geometry;
        })
        .catch((error) => {
            cacheEntry.expiresAt = Date.now() + failedRequestCacheMs;
            throw error;
        })
        .finally(() => {
            clearTimeout(timeoutId);
        });

    geometryCache.set(cacheKey, cacheEntry);

    return cacheEntry.promise.then((geometry) =>
        reversed ? [...geometry].reverse() : geometry
    );
}
