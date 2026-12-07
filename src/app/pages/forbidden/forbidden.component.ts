import { Component, inject } from '@angular/core'
import { Router } from '@angular/router'
import { SharedModule } from '@/app/shared/shared.module'

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './forbidden.component.html',
})
export class ForbiddenComponent {
  private readonly router = inject(Router)

  goHome(): void {
    this.router.navigate(['/'])
  }
}
