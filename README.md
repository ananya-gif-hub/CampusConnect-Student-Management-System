# CampusConnect — Student Management System

A desktop student-management application built with **C++**, **Qt Widgets**, and **CMake**. CampusConnect brings common academic tasks into one interface, with local JSON storage so records remain available after restarting the application.

> **Project status:** Academic demonstration project. Neither version is connected to SRM University systems.

## Two versions of CampusConnect

| Version | Technology | Access |
| --- | --- | --- |
| **PC desktop application** | C++, Qt Widgets, CMake | Original semester project, built and run using Qt Creator. |
| **Web browser application** | HTML, CSS, JavaScript (ES modules) | AI-assisted interactive adaptation for public portfolio demonstration. Runs in a browser with no installation. |

The original C++ code, Qt UI, CMake setup and screenshots are preserved. The web adaptation has separate source files and replicates the main academic features using a different interface and implementation.

## Live web demo

[Open the live CampusConnect web demo](https://campusconnect-student-management-sy-sigma.vercel.app/)

**Fictional data only.** Do not enter actual student information, login credentials, marks, or university records. The website is not an actual student portal.

## Desktop features

| Module | Capabilities |
| --- | --- |
| Login & Logout | Demo student login and logout |
| Dashboard | Overview of academic information and recent announcements |
| My Profile | Student profile display |
| Attendance | Track present/absent classes, calculate attendance percentages, and highlight the 75% threshold |
| My Courses | Add, remove, and search courses; calculate total credits |
| Weekly Timetable | Add, edit, delete, and filter classes; detect schedule clashes |
| Examinations & Results | Schedule exams, enter marks, and calculate percentages and demonstration grades |
| Announcements & Notifications | Create and manage announcements, priorities, and read/unread status |
| Persistent Storage | Save and reload local records using JSON |

## Screenshots

Original desktop application screenshots from the repository.

| Dashboard | Attendance |
| --- | --- |
| ![Dashboard screenshot](screenshots/dashboard.png) | ![Attendance screenshot](screenshots/attendance.png) |

| Timetable | Examinations |
| --- | --- |
| ![Timetable screenshot](screenshots/timetable.png) | ![Examinations screenshot](screenshots/examinations.png) |

| Courses | Announcements |
| --- | --- |
| ![Courses screenshot](screenshots/courses.png) | ![Announcements screenshot](screenshots/announcements.png) |

## Desktop technology stack

- **Language:** C++
- **GUI:** Qt Widgets (Qt 6)
- **Build system:** CMake
- **Development environment:** Qt Creator
- **Storage:** Local JSON file
- **Tested development platform:** Windows

## Getting Started

### Prerequisites

- Qt Creator with a compatible **Qt 6 Widgets** development kit
- CMake and a C++ compiler compatible with the selected Qt kit (for example, MinGW)
- Git (optional, for cloning)

### Build and Run in Qt Creator

1. Clone this repository, or download it using **Code → Download ZIP**:

   ```bash
   git clone https://github.com/ananya-gif-hub/CampusConnect-Student-Management-System.git
   ```

2. Open **Qt Creator**.
3. Select **File → Open File or Project** and open `CMakeLists.txt` from the repository folder.
4. Choose a configured Qt 6 desktop kit and let CMake configure the project.
5. Build the project (`Ctrl+B`).
6. Run the application (`Ctrl+R`).

### Demo Login

```text
Username: student
Password: 1234
```

**Security note:** These credentials are for a classroom demonstration only. This project does not provide production-grade authentication or account security.

## Data Storage

CampusConnect stores course, attendance, timetable, examination, and announcement records locally in JSON format. Records are restored on subsequent launches. The data file is machine-local and is not intended to be committed to GitHub.

## Project Structure

```text
CampusConnect/
├── CMakeLists.txt       # CMake build configuration
├── main.cpp             # Application entry point
├── mainwindow.h         # Main window declarations
├── mainwindow.cpp       # UI and application logic
├── mainwindow.ui        # Qt Designer form
├── student.h            # Student-related declarations
├── screenshots/         # Original desktop screenshots
├── web/                 # Separate HTML/CSS/JavaScript browser demo
├── tests/               # Web model tests
├── .gitignore           # Local and generated files excluded from Git
└── README.md            # Project documentation
```

## Web version features and working

- Dashboard displays weighted attendance, registered courses and credits, upcoming exams, unread notices and recent activity.
- Fixed fictional profile preserves the desktop example concept without requiring login.
- Attendance tracks present and absent classes and calculates the number of classes needed to reach or maintain the demonstration 75% threshold.
- Courses can be added, searched and removed. Removing a course also removes its attendance, timetable slots and exams.
- Timetable supports adding, editing, deleting and filtering classes. Overlapping same-day classes are rejected; back-to-back classes are allowed.
- Examinations can be scheduled, edited and deleted. Marks are checked against the maximum; demonstration grades and percentages are calculated.
- Announcements can be added, edited, deleted, marked important and marked read/unread.
- Browser local storage serializes the demo dataset as JSON, validates restored data and allows records to survive page refreshes. Reset restores the original sample dataset. If storage is unavailable the app displays a warning.
- The responsive interface uses deep plum, lavender, dusty rose, terracotta, muted gold and warm cream colours with dashboard cards, attendance bars and accessible native forms.

The web version uses the same original sample course concepts and grading thresholds. Exam and notice dates are generated relative to the starting date to keep examples useful. No account system or backend is needed; local storage is not secure storage, does not sync between devices, and can be cleared by the browser. No real student data should be entered.

## Web technologies and deployment tools

| Tool | Role |
| --- | --- |
| HTML5 / CSS3 | Responsive interface and visual styling |
| JavaScript ES modules | Interactive UI and independent simulation model |
| localStorage / JSON | Browser-local demonstration persistence |
| GitHub | Source control |
| Vercel | Static website hosting |
| Node.js built-in test runner | Model validation tests |

## Run the web version locally

From the repository root with Python 3 installed:

```bash
python -m http.server 8000 --directory web
```

Open http://localhost:8000 in a web browser. No third-party runtime dependencies are needed. Run the logic tests with Node.js:

```bash
node --test tests/model.test.mjs
```

All 11 local model tests passed, including attendance, duplicate courses, cascading deletion, timetable clashes, grades, announcement updates, persistence and corrupt-data handling. JavaScript syntax and deployment JSON validation passed. The local browser executable was unavailable, but the deployed web app was verified in a real browser. The original C++ desktop app was not rebuilt or changed.

### Live verification

- Confirmed the corrected production homepage loads and the dashboard styling renders.
- Marked a fictional class present: Application Programming changed from 28/40 to 29/41 (70.7%), and the change survived refresh.
- Added a fictional course, confirmed the credits total and searched for the new course.
- Confirmed overlapping timetable entries are rejected and a valid back-to-back class is accepted.
- Entered fictional marks of 45/50 and verified the 90% demonstration grade O.
- Marked an announcement read and verified its changed status.
- Reset the test browser to the original sample records: 82.8% overall attendance, five courses and 17 credits.
- Not every edit/delete workflow, mobile viewport or desktop GUI interaction was independently tested.

## Deploy the web version to Vercel

Import this repository into Vercel, select branch `main` and set **Root Directory** to `web`. Choose **Other** as the framework preset. No build command or install command is necessary, and the output directory is `.` (the selected root). The included `web/vercel.json` configures static hosting and security headers. If the Vercel project instead uses the repository root (`./`), the root-level `vercel.json` directs Vercel to publish only the `web` folder, so the site is available at the domain root in either configuration. No API keys, environment variables, database or payment plan upgrade are required for the demo.

## Limitations and Future Improvements

- Local demonstration login only; no production-ready authentication
- No cloud sync or multi-user backend
- Grade thresholds are demonstration rules, **not official SRM University grade or CGPA calculations**
- Future improvements could include role-based access, secure login, a database backend, and exportable reports

## License

No license has been selected yet. All rights are reserved unless a license is added.
