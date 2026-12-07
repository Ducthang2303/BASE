import { Injectable } from '@angular/core'
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http'
import { Observable } from 'rxjs'
import { map } from 'rxjs/operators'
import { BaseResponse } from '@core/models/BaseResponse.model'

function isBaseResponse(body: unknown): body is BaseResponse {
  return !!body && typeof body === 'object' && 'succeeded' in body
}

// Bổ sung `message` cho response chuẩn khi BE không trả (ghép từ errors hoặc 'Thành công')
@Injectable()
export class ResponseNormalizeInterceptor implements HttpInterceptor {
  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      map((event) => {
        if (!(event instanceof HttpResponse)) return event
        const body = event.body
        if (
          !isBaseResponse(body) ||
          (body.message !== undefined && body.message !== null)
        )
          return event
        let message = ''
        if (body.errors) {
          message = Array.isArray(body.errors)
            ? body.errors.join(', ')
            : String(body.errors)
        } else if (body.succeeded) {
          message = 'Thành công'
        }
        return event.clone({ body: { ...body, message } })
      })
    )
  }
}
