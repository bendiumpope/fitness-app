from flask import Flask, request, jsonify
from flask_cors import CORS

import auth
import diet
import progress
import workout
from database import connect_db, create_tables

app = Flask(__name__)
# Explicit CORS for browser clients (Angular on :4200, SSR on :4000, etc.)
CORS(
    app,
    resources={r"/*": {
        "origins": [
            "http://localhost:4200",
            "http://127.0.0.1:4200",
            "http://localhost:4000",
            "http://127.0.0.1:4000",
            "http://[::1]:4200",
        ],
        "methods": ["GET", "POST", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "max_age": 600,
    }},
)

create_tables()


@app.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get("email")
    password = data.get("password")
    if not email or not password:
        return jsonify({"status": "failed"}), 400
    result = auth.login_user(email, password)
    if result is not None:
        return jsonify({"status": "success", "user_id": result})
    return jsonify({"status": "failed"})


@app.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    if not name or not email or not password:
        return jsonify({"status": "error", "message": "Missing fields"}), 400
    if auth.register_user(name, email, password):
        return jsonify({"status": "registered"})
    return jsonify({"status": "error", "message": "Email already registered"}), 409


@app.route("/add_workout", methods=["POST"])
def add_workout():
    try:
        data = request.get_json(silent=True) or {}
        user_id = data.get("user_id")
        exercise = data.get("exercise")
        sets = data.get("sets")
        reps = data.get("reps")
        if user_id is None or exercise is None or sets is None or reps is None:
            return jsonify({"status": "error", "message": "Missing fields"}), 400
        workout.add_workout(user_id, exercise, sets, reps)
        return jsonify({"status": "saved"})
    except (TypeError, ValueError) as e:
        return jsonify({"status": "error", "message": str(e)}), 400
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


@app.route("/workouts/<user_id>", methods=["GET"])
def get_workouts(user_id):
    try:
        uid = int(user_id)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid user id"}), 400
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT workout_id, exercise, sets, reps, date
        FROM workouts
        WHERE user_id=?
        ORDER BY date DESC, workout_id DESC
        """,
        (uid,),
    )
    rows = cursor.fetchall()
    conn.close()
    workouts = [
        {"id": r[0], "exercise": r[1], "sets": r[2], "reps": r[3], "date": r[4]}
        for r in rows
    ]
    return jsonify(workouts)


@app.route("/workout/<int:workout_id>", methods=["DELETE"])
def delete_workout_route(workout_id):
    try:
        # Query param: DELETE bodies are often stripped by proxies / dev servers.
        uid = request.args.get("user_id", type=int)
        if uid is None:
            data = request.get_json(silent=True) or {}
            raw = data.get("user_id")
            if raw is not None:
                uid = int(raw)
        if uid is None:
            return jsonify({"status": "error", "message": "Missing user_id"}), 400
        if workout.delete_workout(workout_id, uid):
            return jsonify({"status": "deleted"})
        return jsonify({"status": "error", "message": "Workout not found"}), 404
    except (TypeError, ValueError) as e:
        return jsonify({"status": "error", "message": str(e)}), 400


@app.route("/add_diet", methods=["POST"])
def add_diet_route():
    data = request.get_json(silent=True) or {}
    user_id = data.get("user_id")
    food = data.get("food")
    calories = data.get("calories")
    meal = data.get("meal")
    if user_id is None or food is None or calories is None or meal is None:
        return jsonify({"status": "error", "message": "Missing fields"}), 400
    diet.add_meal(user_id, food, calories, meal)
    return jsonify({"status": "saved"})


@app.route("/bmi", methods=["POST"])
def bmi():
    data = request.get_json(silent=True) or {}
    weight = data.get("weight")
    height = data.get("height")
    if weight is None or height is None:
        return jsonify({"error": "Missing weight or height"}), 400
    bmi_value = progress.calculate_bmi(weight, height)
    return jsonify({"bmi": bmi_value})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
