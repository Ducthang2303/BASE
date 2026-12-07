import { Component, inject } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { SharedModule } from '@/app/shared/shared.module'
import { BaseComponent } from '@/app/shared/common/base.component'

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './home.component.html',
})
export class HomeComponent extends BaseComponent {
  // Tiêu đề lấy từ data.title của route (AppTitleService đặt tiêu đề tab tự động)
  readonly title: string = inject(ActivatedRoute).snapshot.data['title']
}
