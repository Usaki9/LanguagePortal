import os
import re
import sqlite3
import webbrowser
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import parse_qsl

os.chdir(os.path.dirname(os.path.abspath(__file__)))
db = sqlite3.connect('school.db')
db.execute('''CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY,
    name TEXT,
    phone TEXT,
    email TEXT,
    course TEXT,
    consent INTEGER,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
)''')


class Site(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path != '/signup':
            return self.send_error(404)

        size = int(self.headers.get('Content-Length', 0))
        if size < 1 or size > 8192:
            return self.send_error(400)

        data = dict(parse_qsl(self.rfile.read(size).decode()))
        name = data.get('name', '').strip()
        phone = data.get('phone', '')
        email = data.get('email', '')
        course = data.get('course', '')

        valid = (
            re.fullmatch(r'[А-Яа-яЁё ]{1,120}', name)
            and re.fullmatch(r'\+7\([0-9]{3}\)-[0-9]{3}-[0-9]{2}-[0-9]{2}', phone)
            and re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s.]+', email)
            and course in ['en', 'zh', 'it', 'es']
            and data.get('consent') == 'on'
        )

        if valid:
            db.execute('INSERT INTO applications (name, phone, email, course, consent) VALUES (?, ?, ?, ?, 1)',
                       (name, phone, email, course))
            db.commit()

        self.send_response(303)
        self.send_header('Location', '/signup.html?ok' if valid else '/signup.html?error')
        self.end_headers()


os.chdir('site')
server = HTTPServer(('127.0.0.1', 8000), Site)
print('http://127.0.0.1:8000/')
webbrowser.open('http://127.0.0.1:8000/')
server.serve_forever()
