import { inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { environment } from '@environment/environment'

export class EndpointBase {
  protected readonly http = inject(HttpClient)
  protected readonly baseUrl = environment.apiBaseUrl
}
