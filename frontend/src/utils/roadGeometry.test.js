import { getRoadGeometry } from "./roadGeometry";

describe("getRoadGeometry", () => {
    const originalFetch = global.fetch;

    afterEach(() => {
        global.fetch = originalFetch;
    });

    it("converts OSRM GeoJSON coordinates to Leaflet order", async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                code: "Ok",
                routes: [
                    {
                        geometry: {
                            coordinates: [
                                [78.4, 17.3],
                                [78.5, 17.4]
                            ]
                        }
                    }
                ]
            })
        });

        const path = await getRoadGeometry(
            { latitude: 17.3, longitude: 78.4 },
            { latitude: 17.4, longitude: 78.5 }
        );

        expect(path).toEqual([
            [17.3, 78.4],
            [17.4, 78.5]
        ]);
        expect(global.fetch).toHaveBeenCalledWith(
            expect.stringContaining(
                "/route/v1/driving/78.4,17.3;78.5,17.4"
            ),
            expect.objectContaining({ signal: expect.any(AbortSignal) })
        );
    });

    it("reuses cached geometry for the reverse direction", async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                code: "Ok",
                routes: [
                    {
                        geometry: {
                            coordinates: [
                                [77.1, 16.1],
                                [77.2, 16.2]
                            ]
                        }
                    }
                ]
            })
        });

        const forward = await getRoadGeometry(
            { latitude: 16.1, longitude: 77.1 },
            { latitude: 16.2, longitude: 77.2 }
        );
        const reverse = await getRoadGeometry(
            { latitude: 16.2, longitude: 77.2 },
            { latitude: 16.1, longitude: 77.1 }
        );

        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(reverse).toEqual([...forward].reverse());
    });
});
