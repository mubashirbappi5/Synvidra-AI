FROM python:3.12-slim

# System dependencies: ffmpeg for audio/yt-dlp, curl/unzip for deno JS runtime
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    curl \
    unzip \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Create non-root user required by Hugging Face Spaces (uid 1000)
RUN useradd -m -u 1000 user
USER user
ENV HOME=/home/user \
    PATH="/home/user/.local/bin:$PATH" \
    HF_HOME=/home/user/.cache/huggingface \
    TOKENIZERS_PARALLELISM=false

WORKDIR /home/user/app

# Install Python dependencies
COPY --chown=user requirements.txt .
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# Copy backend source
COPY --chown=user . .

# Ensure writable runtime directories exist
RUN mkdir -p /home/user/app/downloades /home/user/app/vector_db

EXPOSE 7860

CMD ["uvicorn", "api_main:app", "--host", "0.0.0.0", "--port", "7860"]
