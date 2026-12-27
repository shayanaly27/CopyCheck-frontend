FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PIP_NO_CACHE_DIR=1

RUN apt-get update && apt-get install -y --no-install-recommends mpich libmpich-dev gosu && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt ./requirements.txt
RUN pip install --upgrade pip && pip install -r requirements.txt
COPY app ./app

RUN useradd --create-home --uid 10001 appuser && mkdir -p /var/data/uploads && chown -R appuser:appuser /app /var/data

EXPOSE 10000
CMD ["sh", "-c", "mkdir -p /var/data && chown -R appuser:appuser /var/data && exec gosu appuser uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
