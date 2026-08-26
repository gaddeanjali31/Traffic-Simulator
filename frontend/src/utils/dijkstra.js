export function dijkstra(graph, start, end) {

    if (!graph[start] || !graph[end]) {
        return [];
    }

    const distances = {};
    const previous = {};
    const visited = new Set();

    Object.keys(graph).forEach((node) => {

        distances[node] = Infinity;
        previous[node] = null;

    });

    distances[start] = 0;

    while (visited.size < Object.keys(graph).length) {

        let current = null;
        let smallestDistance = Infinity;

        for (const node of Object.keys(graph)) {

            if (
                !visited.has(node) &&
                distances[node] < smallestDistance
            ) {

                smallestDistance =
                    distances[node];

                current = node;

            }

        }

        if (current === null) {
            break;
        }

        if (current === end) {
            break;
        }

        visited.add(current);

        for (const edge of graph[current]) {

            const newDistance =
                distances[current] +
                edge.distance;

            if (
                newDistance <
                distances[edge.node]
            ) {

                distances[edge.node] =
                    newDistance;

                previous[edge.node] =
                    current;

            }

        }

    }

    /* Destination unreachable */

    if (distances[end] === Infinity) {
        return [];
    }

    /* Reconstruct path */

    const path = [];

    let current = end;

    while (current !== null) {

        path.unshift(current);

        current = previous[current];

    }

    return path;
}