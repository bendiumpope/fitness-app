import datetime

from database import connect_db


def add_workout(user_id, exercise, sets, reps):
    date = str(datetime.date.today())
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO workouts(user_id,exercise,sets,reps,date) VALUES(?,?,?,?,?)",
        (user_id, exercise, int(sets), int(reps), date),
    )
    conn.commit()
    conn.close()


def delete_workout(workout_id, user_id):
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute(
        "DELETE FROM workouts WHERE workout_id=? AND user_id=?",
        (int(workout_id), int(user_id)),
    )
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted
