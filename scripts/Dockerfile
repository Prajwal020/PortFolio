FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends libatomic1
RUN pip install --no-cache-dir 'playwright>=1.56,<2' 'Pillow>=12,<13' \
    && PLAYWRIGHT_BROWSERS_PATH=/browsers playwright install --with-deps --only-shell chromium \
    && chmod -R a+rX /browsers
ENV PLAYWRIGHT_BROWSERS_PATH=/browsers HOME=/tmp
COPY capture.py /capture.py
USER 10001:10001
ENTRYPOINT ["python", "-B", "/capture.py"]
