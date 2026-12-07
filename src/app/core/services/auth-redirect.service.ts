import { Injectable, inject } from '@angular/core'
import { Router } from '@angular/router'

// Ghi nhớ URL người dùng định vào trước khi bị chuyển về /login
@Injectable({ providedIn: 'root' })
export class AuthRedirectService {
  private readonly router = inject(Router)
  private redirectUrl: string | null = null

  setRedirectUrl(url: string): void {
    this.redirectUrl = url
  }

  redirectAfterLogin(): void {
    const url = this.redirectUrl ?? '/'
    this.redirectUrl = null
    this.router.navigateByUrl(url)
  }
}
