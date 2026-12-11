# ==========================================
# COLLEGE INDOOR NAVIGATION SYSTEM
# GROUND FLOOR NAVIGATION GRAPH
# ==========================================

graph = {}


# Function to create bidirectional connections
def connect(location1, location2, distance):

    if location1 not in graph:
        graph[location1] = {}

    if location2 not in graph:
        graph[location2] = {}

    graph[location1][location2] = distance
    graph[location2][location1] = distance


# ==========================================
# CORRIDOR CONNECTIONS
# ==========================================

connect("Entrance 1", "Bottom Corridor", 8)
connect("Entrance 2", "Bottom Corridor", 7)

connect("Bottom Corridor", "Left-Lower Corridor", 12)
connect("Left-Lower Corridor", "Left Corridor", 8)

connect("Left Corridor", "Top-Left Junction", 10)
connect("Top-Left Junction", "Top Corridor", 12)

connect("Top Corridor", "Top-Right Junction", 14)
connect("Top-Right Junction", "Right-Upper Corridor", 8)

connect("Right-Upper Corridor", "Right-Lower Corridor", 10)
connect("Right-Lower Corridor", "Bottom Corridor", 15)


# ==========================================
# LEFT SIDE FACILITIES
# ==========================================

connect("Left-Lower Corridor", "Maths Lab", 3)
connect("Left-Lower Corridor", "Stationery Office", 3)

connect("Left Corridor", "Classroom 1", 3)

connect("Top-Left Junction", "Ladies' Washroom", 3)
connect("Top-Left Junction", "Staircase 2", 3)


# ==========================================
# TOP SIDE FACILITIES
# ==========================================

connect("Top Corridor", "Classroom 2", 3)
connect("Top Corridor", "Classroom 3", 3)

connect("Top-Right Junction", "Staff Room", 3)


# ==========================================
# RIGHT SIDE FACILITIES
# ==========================================

connect("Right-Upper Corridor", "Classroom 4", 3)

connect("Right-Lower Corridor", "Classroom 5", 3)
connect("Right-Lower Corridor", "Staircase 1", 3)
connect("Right-Lower Corridor", "Main Office", 3)


# ==========================================
# BOTTOM SIDE FACILITIES
# ==========================================

connect("Bottom Corridor", "Seating Area", 3)

connect("Bottom Corridor", "Consultant-in-Charge Office", 3)

connect("Bottom Corridor", "Principal's Office", 3)


# ==========================================
# QUADRANGLE CONNECTION
# ==========================================

connect("Right-Lower Corridor", "Quadrangle Entrance", 3)

connect("Quadrangle Entrance", "Quadrangle", 3)


# ==========================================
# DISPLAY NAVIGATION GRAPH
# ==========================================

print("\nCOLLEGE INDOOR NAVIGATION SYSTEM")
print("GROUND FLOOR NAVIGATION GRAPH")
print("=" * 45)

for location, connections in graph.items():

    print(f"\n{location}:")

    for destination, distance in connections.items():

        print(f"  -> {destination} ({distance} metres)")


print("\n" + "=" * 45)
print("Total locations:", len(graph))
print("Navigation graph created successfully!")
# ==========================================
# FLOOR PLAN COORDINATES
# Coordinates are normalized (0 to 1000)
# ==========================================

floor_coordinates = {
    "Entrance 1": (350, 950),
    "Entrance 2": (650, 950),

    "Bottom Corridor": (500, 850),
    "Left-Lower Corridor": (200, 700),
    "Left Corridor": (200, 500),

    "Top-Left Junction": (250, 250),
    "Top Corridor": (500, 300),
    "Top-Right Junction": (750, 250),

    "Right-Upper Corridor": (800, 400),
    "Right-Lower Corridor": (800, 700),

    "Ladies' Washroom": (150, 100),
    "Staircase 2": (150, 220),
    "Classroom 1": (150, 400),
    "Stationery Office": (150, 550),
    "Maths Lab": (150, 700),

    "Classroom 2": (400, 100),
    "Classroom 3": (650, 100),
    "Staff Room": (850, 100),

    "Classroom 4": (850, 350),
    "Classroom 5": (850, 550),
    "Staircase 1": (850, 700),
    "Main Office": (850, 800),

    "Seating Area": (150, 900),
    "Consultant-in-Charge Office": (400, 780),
    "Principal's Office": (650, 780),

    "Quadrangle Entrance": (750, 650),
    "Quadrangle": (500, 550)
}

print("Floor plan coordinates loaded!") 