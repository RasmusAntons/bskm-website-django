#!/bin/bash

python manage.py migrate
python manage.py collectstatic --noinput

if [ -n "$RUN_IMPORTER" ]
then
  python importer.py
fi

if [ -z "$DEBUG" ]
then
  gunicorn -k uvicorn.workers.UvicornWorker config.asgi:application --workers 8 --forwarded-allow-ips="*" --bind 0.0.0.0:8000
else
  python manage.py runserver 0.0.0.0:8000
fi
