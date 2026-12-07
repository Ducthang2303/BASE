import { Injectable } from '@angular/core'
import { HttpParams } from '@angular/common/http'
import { Observable } from 'rxjs'
import { EndpointBase } from './endpoint-base.service'
import { BaseResponse } from '@core/models/BaseResponse.model'

export interface QueryParams {
  [key: string]: string | number | boolean | null | undefined
}

@Injectable({ providedIn: 'root' })
export class GenericEndpointService extends EndpointBase {
  getList<T>(
    url: string,
    params: QueryParams = {}
  ): Observable<BaseResponse<T>> {
    return this.http.get<BaseResponse<T>>(`${this.baseUrl}${url}`, {
      params: this.toHttpParams(params),
    })
  }

  getDetail<T>(
    url: string,
    params: QueryParams = {}
  ): Observable<BaseResponse<T>> {
    return this.http.get<BaseResponse<T>>(`${this.baseUrl}${url}`, {
      params: this.toHttpParams(params),
    })
  }

  saveOrUpdate<T>(
    url: string,
    body: unknown,
    params: QueryParams = {}
  ): Observable<BaseResponse<T>> {
    return this.http.post<BaseResponse<T>>(`${this.baseUrl}${url}`, body, {
      params: this.toHttpParams(params),
    })
  }

  delete<T>(url: string, body: unknown): Observable<BaseResponse<T>> {
    return this.http.request<BaseResponse<T>>(
      'DELETE',
      `${this.baseUrl}${url}`,
      { body }
    )
  }

  // Bỏ các tham số rỗng (null/undefined/'') trước khi gửi
  private toHttpParams(params: QueryParams): HttpParams {
    let httpParams = new HttpParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value))
      }
    })
    return httpParams
  }
}
