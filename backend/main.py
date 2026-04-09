from database import create_tables
from auth import register_user, login_user
from workout import add_workout
from diet import add_meal
from progress import calculate_bmi

create_tables()


def dashboard(user):

    while True:

        print("\nFitness Dashboard")

        print("1 Add Workout")
        print("2 Add Meal")
        print("3 Calculate BMI")
        print("4 Logout")

        choice = input("Select: ")

        if choice == "1":
            exercise = input("Exercise: ")
            sets = int(input("Sets: "))
            reps = int(input("Reps: "))
            add_workout(user, exercise, sets, reps)
            print("Workout added")

        elif choice == "2":
            food = input("Food name: ")
            calories = int(input("Calories: "))
            meal = input("Meal type: ")
            add_meal(user, food, calories, meal)
            print("Meal added")

        elif choice == "3":
            weight = float(input("Weight (kg): "))
            height = float(input("Height (m): "))
            print("Your BMI:", calculate_bmi(weight, height))

        elif choice == "4":
            break


def main():

    while True:

        print("\nSecure Fitness Management System")

        print("1 Register")
        print("2 Login")
        print("3 Exit")

        choice = input("Enter choice: ")

        if choice == "1":
            name = input("Enter name: ")
            email = input("Enter email: ")
            password = input("Enter password: ")
            if register_user(name, email, password):
                print("User registered successfully")
            else:
                print("Registration failed (email may already exist)")

        elif choice == "2":

            email = input("Enter email: ")
            password = input("Enter password: ")
            user = login_user(email, password)

            if user is not None:
                print("Login successful")
                dashboard(user)
            else:
                print("Invalid login")

        elif choice == "3":
            break


if __name__ == "__main__":
    main()
