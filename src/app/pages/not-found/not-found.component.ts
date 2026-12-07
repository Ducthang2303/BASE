import { Component, inject } from '@angular/core'
import { Router } from '@angular/router'
import { SharedModule } from '@/app/shared/shared.module'

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {
  private readonly router = inject(Router)

  goHome(): void {
    this.router.navigate(['/'])
  }
}
