import sqlite3

from database import connect_db
from security import hash_password


def register_user(name, email, password):
    hashed = hash_password(password)
    conn = connect_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO users(name,email,password) VALUES(?,?,?)",
            (name, email, hashed),
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.rollback()
        conn.close()
        return False
    conn.close()
    return True


def login_user(email, password):
    hashed = hash_password(password)
    conn = connect_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT user_id,password FROM users WHERE email=?",
        (email,),
    )
    user = cursor.fetchone()
    conn.close()
    if user and user[1] == hashed:
        return user[0]
    return None
