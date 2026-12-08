# BluePen API

---

title: BluePen API
emoji: 🖊️
colorFrom: indigo
colorTo: purple
sdk: docker
app_port: 7860
pinned: false

---

# BluePen

A hackathon project built by -
Meherun Mosharraf Zaara, Fatima Ashraf Sarah, Md. Abir Ebna Anowar

Md. Abir Ebna Anowar worked on backend, database and infrastructure and cloud.
Meherrun Mosharraf Zaara and Fatima Ashraf Sarah worked on the Frontend including the design and how the chatbot would behave.

BluePen is an AI-powered productivity application designed to help users organize their daily activities, manage tasks, store files, and stay productive. It combines task management features with an AI assistant to provide a simple and organized workspace.

## Features

- **User Authentication:** Secure user registration and login.
- **Task Management:** Create, update, delete, and organize tasks.
- **Recurring Tasks:** Manage tasks that repeat on a regular schedule.
- **Folders:** Organize tasks and files into folders.
- **File Management:** Upload, access, and manage personal files.
- **User Profiles:** Manage personal account information and profile pictures.
- **AI Assistant (FaZa):** An AI-powered assistant that can answer questions using the user's task-related information.
- **Daily Briefing:** Receive a summary of relevant tasks and productivity information.

## Technologies Used

### Frontend

- **React:** JavaScript library for building the user interface.
- **TypeScript:** Provides static typing and improved code reliability.
- **Vite:** Frontend development and build tool.
- **Tailwind CSS:** Utility-first CSS framework for styling.
- **React Router:** Handles navigation and application routing.
- **Lucide React:** Provides icons for the user interface.

### Backend

- **Python:** Main programming language for backend development.
- **FastAPI:** Framework for building REST APIs.
- **SQLAlchemy:** ORM for database operations.
- **Pydantic:** Data validation and serialization.
- **Alembic:** Database migration management.
- **Google Gemini API:** Powers the AI assistant.
- **gemini-3.5-flash-lite** Gemini Model

### Database and Storage

- **PostgreSQL:** Relational database for storing application data.
- **Supabase:** Provides hosted PostgreSQL database and file storage.
- **Supabase Storage:** Stores user files and profile pictures.

### Deployment and Development Tools

- **Docker:** Containerizes the backend application.
- **Git and GitHub:** Version control and source code management.
- **Render:** Frontend hosting.
- **Vercel:** Backend API hosting.
- **Hugging Face Spaces:** Supports Docker-based application hosting.
- **ChatGPT Classic** For Code boilerplate and template.

## System Architecture

BluePen follows a client-server architecture with a React frontend and a Python FastAPI backend. The frontend provides the user interface, while the backend handles application logic, authentication, database operations, file management, and communication with external services.

The frontend communicates with the backend through HTTP requests using REST API endpoints. When a user logs in, the backend verifies their credentials and provides an access token. The frontend stores this token and includes it in subsequent authenticated requests. The backend uses the token to identify the user and ensure that users can access only their own protected resources.

The backend uses SQLAlchemy to communicate with the PostgreSQL database. User accounts, tasks, recurring task information, folders, and other application data are stored in the database. Alembic is used to manage database schema changes through migrations.

File uploads are handled by the backend and stored using Supabase Storage. The database maintains the relevant file information and ownership details, allowing users to manage their uploaded files and profile pictures.

The AI assistant is integrated with the Google Gemini API. When a user sends a message, the backend retrieves relevant task information associated with that user and provides it as context to Gemini. The AI generates a response based on the supplied information. The assistant is designed to provide information and suggestions rather than directly modifying the user's tasks or other application data.

## Project Structure

The project is organized into two main applications:

```text
BluePen/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── ai/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── storage/
│   │   └── utils/
│   ├── api/
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── package.json
│
├── database/
├── infrastructure/
│   └── docker/
├── storage/
├── .env.example
├── Dockerfile
└── README.md
```

## Running Locally

### Prerequisites

Make sure the following tools are installed:

- Python 3.12 or later
- Node.js and npm
- PostgreSQL or a configured Supabase project
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/itsqyp/bluepen.git
cd bluepen
```

### 2. Configure Environment Variables

Create a `.env` file using `.env.example` as a reference.

```bash
cp .env.example .env
```

Configure the required database connection, authentication, storage, frontend URL, and Gemini API settings.

Do not commit your `.env` file or expose API keys and other credentials.

### 3. Run the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a Python virtual environment.

On Windows:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Start the development server:

```bash
uvicorn app.main:app --reload
```

The backend API will be available at:

```text
http://127.0.0.1:8000
```

FastAPI interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 4. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

Make sure the frontend API base URL points to the running backend.

## Deployment

The application uses separate frontend and backend deployments. The frontend is hosted on Render, while the FastAPI backend is deployed on Vercel. Supabase provides the hosted PostgreSQL database and file storage.

Environment variables must be configured in the respective hosting platforms for the application to communicate with its database, storage service, and AI provider.

## Future Improvements

Potential future improvements include:

- Email-based password recovery.
- More advanced task scheduling and reminders.
- Additional AI-powered productivity features.
- Improved analytics and productivity insights.
- Expanded collaboration and sharing capabilities.

## License

This project is licensed under the [MIT License](LICENSE).
