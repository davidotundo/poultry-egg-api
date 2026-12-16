from flask import Flask, jsonify, request, render_template
from datetime import datetime
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return render_template('index.html')

log = [{
    'id': 1,
    'shed_name':'ombati',
    'date': datetime.now().isoformat(),
    'count': 3
},
]

@app.route('/api/eggs', methods = ['GET'])
def get_log():
    total_eggs = sum(record['count'] for record in log)

    return jsonify({
        'records': log,
        'total_eggs': total_eggs
    }), 200


@app.route('/api/eggs/<int:egg_id>', methods = ['GET'])
def get_egg(egg_id):
    egg = next((e for e in log if e['id'] == egg_id), None)
    if egg:
        return jsonify(egg), 200
    return jsonify({'error': 'Egg record not found'}), 404

@app.route('/api/eggs', methods = ['POST'])
def create_log():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'error': 'No JSON data provided'}), 400
    new_log = {
        'id': len(log) + 1,
        'shed_name':data['shed_name'],
        'date': datetime.now().isoformat(),
        'count': data.get('count')
    }

    log.append(new_log)
    return jsonify(new_log), 201

@app.route('/api/eggs/<int:egg_id>', methods=['PUT'])
def update_egg(egg_id):
    egg = next((e for e in log if e['id'] == egg_id), None)

    if not egg:
        return jsonify({'error': 'Egg record not found'}), 404

    data = request.get_json()

    egg['count'] = data.get('count', egg['count'])

    return jsonify(egg), 200


if __name__ == '__main__':
    app.run(debug=True)
