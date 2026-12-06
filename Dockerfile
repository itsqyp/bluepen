FROM python:3.12-slim

# Prevent Python from creating bytecode files.
ENV PYTHONDONTWRITEBYTECODE=1

# Ensure Python logs appear immediately.
ENV PYTHONUNBUFFERED=1

# Application directory.
WORKDIR /app

# Install Python dependencies.
COPY backend/requirements.txt /app/backend/requirements.txt

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r /app/backend/requirements.txt

# Copy backend application.
COPY backend/app /app/backend/app

# Create storage directories required by the application.
RUN mkdir -p /app/storage/files \
    /app/storage/profile-pictures

# Configure Python imports.
ENV PYTHONPATH=/app/backend

# Hugging Face Spaces expects port 7860.
EXPOSE 7860

# Start FastAPI.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]