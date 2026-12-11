from flask import Flask, request, jsonify
from flask_cors import CORS

from navigation_graph import graph, floor_coordinates
from pathfinding import dijkstra


# Initialize Flask application
app = Flask(__name__)

# Enable communication with React
CORS(app)


# ==========================================
# HOME ROUTE
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "message": "COLLENAV Backend is running!",
        "status": "success"
    })


# ==========================================
# GET ALL AVAILABLE LOCATIONS
# ==========================================

@app.route("/api/locations", methods=["GET"])
def get_locations():

    locations = list(graph.keys())

    return jsonify({
        "locations": locations
    })


# ==========================================
# FIND SHORTEST ROUTE
# ==========================================

@app.route("/api/route", methods=["POST"])
def find_route():

    data = request.get_json(silent=True) or {}

    start = data.get("start")
    destination = data.get("destination")

    # Validate input
    if not start or not destination:

        return jsonify({
            "error": "Starting point and destination are required."
        }), 400

    # Validate locations
    if start not in graph or destination not in graph:

        return jsonify({
            "error": "Invalid location selected."
        }), 400

    # Calculate shortest route
    path, distance = dijkstra(
        graph,
        start,
        destination
    )

    # Check route availability
    if path is None:

        return jsonify({
            "error": "No route found."
        }), 404

    # Return route information
    return jsonify({
        "status": "success",
        "start": start,
        "destination": destination,
        "route": path,
        "distance": distance
    })
# ==========================================
# GET FLOOR PLAN COORDINATES
# ==========================================

@app.route("/api/coordinates", methods=["GET"])
def get_coordinates():

    return jsonify({
        "coordinates": floor_coordinates
    })


# ==========================================
# RUN FLASK SERVER
# ==========================================

if __name__ == "__main__":

    app.run(debug=True, port=5000)