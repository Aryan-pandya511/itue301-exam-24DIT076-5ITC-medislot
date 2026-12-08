export function requestLogger(request, response, next) {
  const startedAt = process.hrtime.bigint();

  response.on('finish', () => {
    const elapsedNanoseconds = process.hrtime.bigint() - startedAt;
    const elapsedMilliseconds = (Number(elapsedNanoseconds) / 1_000_000).toFixed(2);
    console.log(`[${request.method}] [${request.originalUrl}] [${response.statusCode}] [${elapsedMilliseconds} ms]`);
  });

  next();
}
