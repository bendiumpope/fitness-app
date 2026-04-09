def calculate_bmi(weight, height):
    w = float(weight)
    h = float(height)
    bmi = w / (h**2)
    return round(bmi, 2)
