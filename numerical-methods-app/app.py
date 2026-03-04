import os
import math
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

app = Flask(__name__, static_folder='public')
CORS(app)

@app.route('/')
def serve_index():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.static_folder, path)

@app.route('/api/newton-raphson', methods=['POST'])
def newton_raphson():
    data = request.json
    func_str = data.get('func')
    guess = data.get('guess')

    if not func_str or guess is None:
        return jsonify({"error": "Function and initial guess are required"}), 400

    # Ensure func is safe. Here we just replace x^2 with x**2, etc.
    safe_func = func_str.replace('^', '**')

    # Basic whitelist evaluation mapping
    allowed_names = {k: v for k, v in math.__dict__.items() if not k.startswith("__")}
    allowed_names['x'] = 0

    try:
        float(guess)
    except:
        return jsonify({"error": "Invalid guess format"}), 400

    def f(x):
        try:
             # Evaluate the function securely using limited locals
             # We use math functions natively.
             local_context = allowed_names.copy()
             local_context['x'] = x
             return eval(safe_func, {"__builtins__": {}}, local_context)
        except Exception as e:
             raise Exception("Invalid function syntax")

    def derivative(x):
        h = 0.0001
        return (f(x + h) - f(x - h)) / (2 * h)

    x = float(guess)
    data_points = []

    try:
        # Test the function with initial guess
        f(x)
        
        for i in range(15):
            fx = f(x)
            dfx = derivative(x)

            if abs(dfx) < 1e-10:
                break
            
            x = x - fx / dfx
            data_points.append({"x": i, "y": x})

        return jsonify({"root": x, "iterations": data_points})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/lagrange', methods=['POST'])
def lagrange():
    data = request.json
    xs = data.get('xs')
    ys = data.get('ys')
    value = data.get('value')

    if not xs or not ys or value is None:
        return jsonify({"error": "xs, ys, and value are required"}), 400
    
    if len(xs) != len(ys):
        return jsonify({"error": "xs and ys must have the same length"}), 400

    try:
        result = 0
        x = float(value)

        for i in range(len(xs)):
            term = float(ys[i])
            for j in range(len(xs)):
                if j != i:
                    term *= (x - float(xs[j])) / (float(xs[i]) - float(xs[j]))
            result += term

        return jsonify({"interpolatedValue": result})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/taylor', methods=['POST'])
def taylor():
    data = request.json
    x = data.get('x')
    n = data.get('n')

    if x is None or n is None:
        return jsonify({"error": "x and n are required"}), 400

    try:
        terms = int(n)
        x_val = float(x)
        sum_val = 0

        for i in range(terms):
            sum_val += (x_val ** i) / math.factorial(i)

        return jsonify({"approxE": sum_val})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == '__main__':
    app.run(port=3000, debug=True)
