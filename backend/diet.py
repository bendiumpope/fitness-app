import datetime

from database import connect_db


def add_meal(user_id, food_name, calories, meal_type):
    date = str(datetime.date.today())
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO diet(user_id,food_name,calories,meal_type,date) VALUES(?,?,?,?,?)",
        (user_id, food_name, int(calories), meal_type, date),
    )
    conn.commit()
    conn.close()
