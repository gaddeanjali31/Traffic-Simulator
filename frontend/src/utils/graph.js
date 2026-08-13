export function buildGraph(junctions, roads) {

    const graph = {};

    // Create an empty list for every junction
    junctions.forEach((junction) => {

        graph[junction.name] = [];

    });

    // Add roads to graph
    roads.forEach((road) => {

        const distance = Number(road.distance);

        // Check for invalid distance
        if (isNaN(distance) || distance <= 0) {
            return;
        }

        // From -> To
        if (!graph[road.from]) {
            graph[road.from] = [];
        }

        graph[road.from].push({

            node: road.to,

            // Dijkstra uses actual distance
            weight: distance

        });

        // To -> From
        if (!graph[road.to]) {
            graph[road.to] = [];
        }

        graph[road.to].push({

            node: road.from,

            // Dijkstra uses actual distance
            weight: distance

        });

    });

    return graph;
}