export function buildGraph(junctions, roads) {

    const graph = {};

    /* Create nodes */

    junctions.forEach((junction) => {

        graph[junction.name] = [];

    });

    /* Create edges */

    roads.forEach((road) => {

        /* Ignore accident roads */

        if (road.accident) {
            return;
        }

        if (!graph[road.from]) {
            graph[road.from] = [];
        }

        if (!graph[road.to]) {
            graph[road.to] = [];
        }

        graph[road.from].push({
            node: road.to,
            distance: Number(road.distance) || 0
        });

        graph[road.to].push({
            node: road.from,
            distance: Number(road.distance) || 0
        });

    });

    return graph;
}