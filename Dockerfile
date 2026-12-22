FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HOST=0.0.0.0 \
    PORT=7860 \
    SANDBOX_DIR=/tmp/webseclab_sandbox

RUN useradd -m -u 1000 user
WORKDIR /app
COPY --chown=user:user . /app

USER user
EXPOSE 7860

CMD ["python", "-u", "server.py"]
