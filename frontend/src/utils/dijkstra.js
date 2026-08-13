export function dijkstra(graph, start, end) {

    const distances = {};
    const previous = {};
    const unvisited = new Set();

    Object.keys(graph).forEach((node) => {

        distances[node] = Infinity;
        previous[node] = null;

        unvisited.add(node);

    });

    distances[start] = 0;

    while (unvisited.size > 0) {

        let current = null;
        let smallestDistance = Infinity;

        unvisited.forEach((node) => {

            if (distances[node] < smallestDistance) {

                smallestDistance = distances[node];
                current = node;

            }

        });

        if (current === null) {
            break;
        }

        if (current === end) {
            break;
        }

        unvisited.delete(current);

        graph[current].forEach((edge) => {

            if (!unvisited.has(edge.node)) {
                return;
            }

            const newDistance =
                distances[current] + edge.weight;

            if (newDistance < distances[edge.node]) {

                distances[edge.node] = newDistance;

                previous[edge.node] = current;

            }

        });

    }

    if (distances[end] === Infinity) {
        return [];
    }

    const path = [];

    let current = end;

    while (current !== null) {

        path.unshift(current);

        current = previous[current];

    }

    return path;
}