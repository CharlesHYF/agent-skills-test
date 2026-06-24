FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt ./
RUN python -c "from pathlib import Path; p = Path('requirements.txt'); b = p.read_bytes(); enc = 'utf-16' if b[:2] in (b'\xff\xfe', b'\xfe\xff') else 'utf-8'; Path('/tmp/requirements.txt').write_text(b.decode(enc), encoding='utf-8')" \
    && python -m pip install --upgrade pip \
    && pip install -r /tmp/requirements.txt

COPY . .

EXPOSE 8000

ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
