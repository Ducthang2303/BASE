import { Injectable } from '@angular/core'
import { DefaultUrlSerializer, UrlTree } from '@angular/router'

// Lưu ý: viết thường toàn bộ URL, kể cả query param
@Injectable()
export class LowercaseUrlSerializer extends DefaultUrlSerializer {
  override parse(url: string): UrlTree {
    return super.parse(url.toLowerCase())
  }
}
