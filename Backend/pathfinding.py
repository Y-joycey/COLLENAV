import heapq


def dijkstra(graph, start, destination):

    # Initialise distances
    distances = {location: float('inf') for location in graph}

    distances[start] = 0

    # Store previous locations
    previous = {}

    # Priority queue
    priority_queue = [(0, start)]

    while priority_queue:

        current_distance, current_location = heapq.heappop(priority_queue)

        # Skip outdated entries
        if current_distance > distances[current_location]:
            continue

        # Destination reached
        if current_location == destination:
            break

        # Explore neighbouring locations
        for neighbour, weight in graph[current_location].items():

            distance = current_distance + weight

            if distance < distances[neighbour]:

                distances[neighbour] = distance

                previous[neighbour] = current_location

                heapq.heappush(
                    priority_queue,
                    (distance, neighbour)
                )

    # Check whether destination is reachable
    if distances[destination] == float('inf'):
        return None, float('inf')

    # Reconstruct shortest path
    path = []
    current = destination

    while current != start:
        path.append(current)
        current = previous[current]

    path.append(start)

    path.reverse()

    return path, distances[destination]
# Import the college navigation graph
from navigation_graph import graph


# Test Dijkstra's algorithm
if __name__ == "__main__":

    start = "Entrance 1"
    destination = "Maths Lab"

    shortest_path, distance = dijkstra(
        graph, start, destination
    )

    print("\nSHORTEST ROUTE")
    print("---------------------------")

    if shortest_path:
        print(" -> ".join(shortest_path))
        print("Total Distance:", distance, "metres")
    else:
        print("No route found!")