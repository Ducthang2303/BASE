import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { ServerRouter, type EntryContext } from 'react-router';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

export const streamTimeout = 5_000;

/**
 * Antd SSR (inline style, theo tài liệu "Server Side Rendering" của antd 5):
 * render xong toàn bộ (onAllReady) → extractStyle(cache) → chèn <style> vào trước </head>.
 * ponytail: không stream từng phần; đổi sang stream nếu TTFB của trang nặng thành vấn đề.
 */
const handleRequest = (
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
): Promise<Response> =>
  new Promise((resolve, reject) => {
    const cache = createCache();
    let statusCode = responseStatusCode;

    const { pipe, abort } = renderToPipeableStream(
      <StyleProvider cache={cache}>
        <ServerRouter context={routerContext} url={request.url} />
      </StyleProvider>,
      {
        onAllReady() {
          const body = new PassThrough();
          const chunks: Buffer[] = [];
          body.on('data', (chunk: Buffer) => chunks.push(chunk));
          body.on('error', reject);
          body.on('end', () => {
            const html = Buffer.concat(chunks)
              .toString('utf8')
              .replace('</head>', `${extractStyle(cache)}</head>`);
            responseHeaders.set('Content-Type', 'text/html; charset=utf-8');
            resolve(new Response(html, { headers: responseHeaders, status: statusCode }));
          });
          pipe(body);
        },
        onShellError(error: unknown) {
          reject(error);
        },
        onError(error: unknown) {
          statusCode = 500;
          console.error(error);
        },
      },
    );

    setTimeout(abort, streamTimeout + 1000);
  });

export default handleRequest;
