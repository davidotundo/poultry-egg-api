# Poultry Egg Production REST API

A REST API built with Python and Flask to help poultry farmers record daily egg production across multiple poultry sheds, retrieve production records, and calculate total eggs collected.

---

## 1. Project Overview

A poultry farmer managing multiple sheds needs a reliable way to record daily egg production and calculate total production.

Traditionally, farmers may record egg counts in WhatsApp messages or notebooks and manually calculate totals at the end of the week.

This project provides a simple REST API that allows users to:

- Record daily egg production for different sheds.
- Retrieve all egg production records.
- Automatically generate the date and time of each record.
- Calculate the total number of eggs recorded.
- Return structured JSON responses.
- Test API endpoints using PowerShell.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming language |
| Flask | Web framework |
| Flask JSON (`jsonify`) | Returning JSON responses |
| PowerShell | Testing API endpoints |
| REST API | Communication architecture |
| Git and GitHub | Version control and project hosting |

## 3. Project Structure

```text
poultry-egg-api/
│
├── app.py
├── requirements.txt
└── README.md
```

- `app.py`: Contains the Flask application and API endpoints.
- `requirements.txt`: Contains the project's Python dependencies.
- `README.md`: Project documentation.

## 4. Installation and Setup

### Prerequisites

Before running this project, ensure you have:

- Python 3 installed.
- pip installed.
- PowerShell or another terminal.
- Git installed (for GitHub deployment).

### Step 1: Clone the repository

```powershell
git clone https://github.com/davidotundo/poultry-egg-api.git
```

Navigate into the project directory:

```powershell
cd poultry-egg-api
```

### Step 2: Create a virtual environment

```powershell
python -m venv venv
```

### Step 3: Activate the virtual environment

```powershell
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks script execution, run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Then activate the environment again.

### Step 4: Install dependencies

Create a `requirements.txt` file containing:

```text
Flask
```

Install Flask:

```powershell
pip install -r requirements.txt
```

### Step 5: Run the application

```powershell
python app.py
```

The Flask development server will start at:

```text
http://127.0.0.1:5000
```

Keep the terminal running while testing the API.

---

## 5. Complete Flask Application

The following is the core application implementing the GET and POST endpoints and the running total.

**File: `app.py`**

```python
from flask import Flask, jsonify, request
from datetime import datetime

app = Flask(__name__)

log = [{
    'shed_name': 'ombati',
    'date': datetime.now().isoformat(),
    'count': 3
}]


@app.route('/api/eggs', methods=['GET'])
def get_log():
    total_eggs = sum(record['count'] for record in log)

    return jsonify({
        'records': log,
        'total_eggs': total_eggs
    }), 200


@app.route('/api/eggs', methods=['POST'])
def create_log():
    data = request.get_json()

    if not data:
        return jsonify({
            'error': 'No JSON data provided'
        }), 400

    new_log = {
        'shed_name': data['shed_name'],
        'date': datetime.now().isoformat(),
        'count': data.get('count')
    }

    log.append(new_log)

    return jsonify(new_log), 201


if __name__ == '__main__':
    app.run(debug=True)
```

---

## 6. API Endpoints

The application currently provides two endpoints.

| HTTP Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | `/api/eggs` | Retrieve all egg records and the total egg count. | Implemented |
| POST | `/api/eggs` | Create a new egg production record. | Implemented |

### A. GET – Retrieve all egg records

**Endpoint:**

```http
GET /api/eggs
```

This endpoint retrieves all recorded egg production entries and calculates the total number of eggs.

**Implementation:**

```python
@app.route('/api/eggs', methods=['GET'])
def get_log():
    total_eggs = sum(record['count'] for record in log)

    return jsonify({
        'records': log,
        'total_eggs': total_eggs
    }), 200
```

**How the running total works:**

```python
total_eggs = sum(record['count'] for record in log)
```

- `log` contains all egg production records.
- `record['count']` retrieves the egg count from each record.
- `sum()` adds all the egg counts.
- `jsonify()` returns the records and calculated total as JSON.

**Testing GET using PowerShell:**

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Get | ConvertTo-Json -Depth 5
```

The `ConvertTo-Json -Depth 5` command formats the response into readable, indented JSON rather than displaying a long, truncated line.

**Example response:**

```json
{
    "records": [
        {
            "shed_name": "ombati",
            "date": "2026-12-15T10:00:00",
            "count": 3
        },
        {
            "shed_name": "Ombati",
            "date": "2026-12-15T10:10:00",
            "count": 50
        },
        {
            "shed_name": "David",
            "date": "2026-12-15T10:15:00",
            "count": 40
        }
    ],
    "total_eggs": 93
}
```

HTTP response status:

```text
200 OK
```

### B. POST – Create a new egg production record

**Endpoint:**

```http
POST /api/eggs
```

This endpoint accepts a JSON object containing the shed name and egg count.

The application automatically generates the date and time when the record is created.

**Expected request body:**

```json
{
    "shed_name": "Ombati",
    "count": 50
}
```

Notice that the date is not required in the request body because Python generates it using:

```python
datetime.now().isoformat()
```

**Implementation:**

```python
@app.route('/api/eggs', methods=['POST'])
def create_log():
    data = request.get_json()

    if not data:
        return jsonify({
            'error': 'No JSON data provided'
        }), 400

    new_log = {
        'shed_name': data['shed_name'],
        'date': datetime.now().isoformat(),
        'count': data.get('count')
    }

    log.append(new_log)

    return jsonify(new_log), 201
```

**Explanation:**

- `request.get_json()` reads the incoming JSON request.
- `data['shed_name']` retrieves the poultry shed name.
- `datetime.now().isoformat()` generates the current date and time.
- `data.get('count')` retrieves the number of eggs.
- `log.append(new_log)` adds the new record to the list.
- `jsonify(new_log)` returns the newly created record.
- `201 Created` indicates successful creation.

---

## 7. Testing the POST Endpoint Using PowerShell

During development, PowerShell's `Invoke-RestMethod` was used to send JSON requests successfully.

### Important: Understanding the JSON request

The following PowerShell syntax creates a hashtable:

```powershell
$body = @{
    shed_name = "David"
    count = 50
}
```

Convert the hashtable into JSON:

```powershell
$body = @{
    shed_name = "David"
    count = 50
} | ConvertTo-Json
```

Send the JSON to Flask:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Post -ContentType "application/json" -Body $body
```

This approach successfully sends valid JSON to the Flask endpoint.

### Testing with four POST requests

The following tests use two sheds: Ombati and David.

**Request 1: Record production for Ombati**

```powershell
$body = @{
    shed_name = "Ombati"
    count = 50
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Post -ContentType "application/json" -Body $body
```

**Request 2: Record production for David**

```powershell
$body = @{
    shed_name = "David"
    count = 40
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Post -ContentType "application/json" -Body $body
```

**Request 3: Record another production entry for Ombati**

```powershell
$body = @{
    shed_name = "Ombati"
    count = 60
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Post -ContentType "application/json" -Body $body
```

**Request 4: Record another production entry for David**

```powershell
$body = @{
    shed_name = "David"
    count = 45
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Post -ContentType "application/json" -Body $body
```

Each successful request should return the newly created record with an HTTP status code of `201`.

---

## 8. Verify All Records and the Running Total

After submitting the four POST requests, retrieve all records.

**PowerShell command:**

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Get | ConvertTo-Json -Depth 5
```

The application starts with an initial Ombati record containing 3 eggs.

The expected production records are:

| Record | Shed | Egg Count |
|---|---|---:|
| Initial record | Ombati | 3 |
| POST 1 | Ombati | 50 |
| POST 2 | David | 40 |
| POST 3 | Ombati | 60 |
| POST 4 | David | 45 |
| | **Total** | **198** |

**Expected running total:**

```text
3 + 50 + 40 + 60 + 45 = 198 eggs
```

Expected response structure:

```json
{
    "records": [
        {
            "shed_name": "ombati",
            "date": "2026-12-15T10:00:00",
            "count": 3
        },
        {
            "shed_name": "Ombati",
            "date": "2026-12-15T10:10:00",
            "count": 50
        },
        {
            "shed_name": "David",
            "date": "2026-12-15T10:15:00",
            "count": 40
        },
        {
            "shed_name": "Ombati",
            "date": "2026-12-15T10:20:00",
            "count": 60
        },
        {
            "shed_name": "David",
            "date": "2026-12-15T10:25:00",
            "count": 45
        }
    ],
    "total_eggs": 198
}
```

The dates above are illustrative. Actual dates are generated when the requests are submitted.

---

## 9. Understanding HTTP Status Codes

The API uses HTTP status codes to communicate the result of a request.

| Status Code | Meaning | When Used |
|---|---|---|
| 200 | OK | Successfully retrieving egg records. |
| 201 | Created | Successfully creating a new egg record. |
| 400 | Bad Request | No valid JSON data was provided. |

---

## 10. Troubleshooting

### Problem 1: Failed to decode JSON object

An error encountered during development was:

```text
Failed to decode JSON object:
Expecting property name enclosed in double quotes
```

This occurred because the request body was not being sent as valid JSON.

**Solution:**

Use PowerShell's `ConvertTo-Json` before sending the request.

```powershell
$body = @{
    shed_name = "David"
    count = 50
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Post -ContentType "application/json" -Body $body
```

### Problem 2: No JSON data provided

Example response:

```json
{
    "error": "No JSON data provided"
}
```

This happens when Flask does not receive a valid JSON request body.

Check that:

1. The request method is POST.
2. The request contains a JSON body.
3. The content type is `application/json`.
4. The JSON is correctly formatted.

### Problem 3: Making PowerShell output readable

PowerShell may display long API responses on one line or truncate nested objects.

Use:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/eggs" -Method Get | ConvertTo-Json -Depth 5
```

This produces readable JSON output.

---

## 11. Limitations and Future Improvements

The current application uses an in-memory Python list to store records.

This is suitable for learning and testing REST API functionality, but it has limitations.

### Current limitations

- Data disappears when the Flask application restarts.
- Records are not stored in a permanent database.
- There is no user authentication.
- The application does not yet provide a weekly production summary.
- There is no frontend dashboard.
- The application currently calculates a grand total rather than separate totals for each shed.
- The POST endpoint does not yet include comprehensive input validation.

### Planned improvements

Future development could include:

1. **SQLite integration:** Permanently store egg production records.
2. **Weekly reports:** Calculate total egg production over a selected week.
3. **Shed-specific totals:** Calculate production separately for each poultry shed.
4. **Input validation:** Prevent negative egg counts and missing shed names.
5. **Authentication:** Protect API endpoints from unauthorized access.
6. **Frontend dashboard:** Build an interface for farmers to submit and view records.
7. **Deployment:** Host the application online so farmers can access it remotely.

---

## 12. Pricing and Commercial Application

The API demonstrates how a poultry farmer can automate daily egg production recording and reduce manual calculations.

A commercial implementation could be expanded to include database storage, a farmer dashboard, authentication, weekly reports, backups and online deployment.

### Proposed service pricing

| Service | Price |
|---|---|
| API development and customization | KES 20000 |
| Deployment and initial setup | KES 10000 |
| Monthly maintenance and support | KES 10000 |

The final commercial quotation would depend on the number of sheds, users, hosting requirements, database requirements and additional features.

Monthly maintenance could cover:

- Application monitoring.
- Bug fixes.
- Technical support.
- Database backups.
- Minor updates.
- Hosting administration.

---


**GitHub profile:**

https://github.com/davidotundo

**Repository URL (once created):**

https://github.com/davidotundo/poultry-egg-api

---

## 13. Learning Outcomes

Through this project, I practised:

- Understanding REST API architecture.
- Creating Flask routes.
- Using HTTP GET and POST methods.
- Receiving JSON data using `request.get_json()`.
- Returning JSON responses using `jsonify()`.
- Working with Python dictionaries and lists.
- Using `datetime` to generate timestamps.
- Adding records to an in-memory list.
- Calculating totals using Python's `sum()` function.
- Testing POST requests using PowerShell.
- Formatting API responses using `ConvertTo-Json`.
- Understanding HTTP response codes.
- Using Git and GitHub for version control.

---

## 14. Conclusion

The Poultry Egg Production REST API demonstrates how Flask can be used to build a simple backend service for managing daily egg production.

The application allows users to submit production records for multiple sheds, retrieve all submitted records and calculate the total number of eggs collected.

This project provides a foundation for developing a more comprehensive poultry farm management system with persistent database storage, weekly reports, authentication and a user-friendly dashboard.

**Project status:** Core GET and POST functionality with automatic timestamps and running total implemented. Further production features remain planned.

---

**Author:** David Otundo

**GitHub:** https://github.com/davidotundo

**Technology:** Python | Flask | REST API | PowerShell | GitHub