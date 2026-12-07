import { CommonModule } from '@angular/common'
import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation,
} from '@angular/core'

export type AppButtonType = 'button' | 'submit' | 'reset'
export type AppButtonStyleType = 'regular' | 'icon' | 'group' | 'selection'
export type AppButtonVariant =
  | 'primary'
  | 'primary-outline'
  | 'secondary'
  | 'secondary-danger'
  | 'outline-danger'
  | 'secondary-outline'
  | 'text'
  | 'tertiary'
  | 'ghost'
  | 'no-padding'
export type AppButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

@Component({
  selector: 'app-button',
  templateUrl: './app-button.component.html',
  styleUrl: './app-button.component.scss',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'app-button-host',
    '[style.cursor]': 'disabled ? "not-allowed" : null',
    '[attr.aria-disabled]': 'disabled ? true : null',
  },
})
export class AppButtonComponent {
  @Input('class') className = ''
  @Input() buttonClass = ''
  @Input() type: AppButtonType = 'button'
  @Input() buttonType: AppButtonStyleType = 'regular'
  @Input() variant: AppButtonVariant = 'primary'
  @Input() size: AppButtonSize = 'md'
  @Input() block = false
  @Input() circle = false
  @Input() selected = false
  @Input() iconOnly = false
  @Input() disabled = false
  @Input() label = ''
  @Input() ariaLabel = ''
  @Input() leadingIcon = ''
  @Input() trailingIcon = ''
  @Input() iconAlt = ''

  @Output() buttonClick = new EventEmitter<MouseEvent>()

  get computedClass(): string {
    const passedClass = [this.className, this.buttonClass]
      .filter(Boolean)
      .join(' ')
      .trim()
    return passedClass || this.presetClass
  }

  get computedAriaLabel(): string | null {
    return this.ariaLabel || this.label || null
  }

  onClick(event: MouseEvent): void {
    if (this.disabled) {
      event.preventDefault()
      event.stopPropagation()
      return
    }

    this.buttonClick.emit(event)
  }

  private get presetClass(): string {
    switch (this.buttonType) {
      case 'icon':
        return this.iconButtonClass
      case 'group':
        return this.groupButtonClass
      case 'selection':
        return this.selectionButtonClass
      default:
        return this.regularButtonClass
    }
  }

  private get regularButtonClass(): string {
    return [
      'btn',
      this.classFromMap(
        this.variant,
        {
          primary: 'btn-primary',
          'primary-outline': 'btn-primary-outline',
          secondary: 'btn-secondary',
          'secondary-danger': 'btn-secondary-danger',
          'outline-danger': 'btn-outline-danger',
          'secondary-outline': 'btn-secondary-outline',
          text: 'btn-text',
        },
        'btn-primary'
      ),
      this.sizeClass('btn'),
      this.block ? 'btn-block' : '',
    ]
      .filter(Boolean)
      .join(' ')
  }

  private get iconButtonClass(): string {
    return [
      'btn-icon',
      this.classFromMap(
        this.variant,
        {
          primary: 'btn-icon-primary',
          secondary: 'btn-icon-secondary',
          tertiary: 'btn-icon-tertiary',
          ghost: 'btn-icon-ghost',
          'no-padding': 'btn-icon-no-padding',
        },
        'btn-icon-primary'
      ),
      this.sizeClass('btn-icon'),
      this.circle ? 'btn-icon--circle' : '',
    ]
      .filter(Boolean)
      .join(' ')
  }

  private get groupButtonClass(): string {
    return [
      'btn-group-item',
      this.selected ? 'btn-group-item--selected active' : '',
      this.iconOnly ? 'btn-group-item--icon' : '',
      this.sizeClass('btn-group-item'),
    ]
      .filter(Boolean)
      .join(' ')
  }

  private get selectionButtonClass(): string {
    return [
      'btn-selection',
      this.classFromMap(
        this.variant,
        {
          primary: 'btn-selection-primary',
          'primary-outline': 'btn-selection-primary-outline',
          secondary: 'btn-selection-secondary',
          'secondary-outline': 'btn-selection-secondary-outline',
        },
        'btn-selection-secondary'
      ),
    ]
      .filter(Boolean)
      .join(' ')
  }

  private sizeClass(prefix: string): string {
    if (this.size === 'md') {
      return ''
    }

    return `${prefix}-${this.size}`
  }

  private classFromMap<T extends string>(
    key: T,
    classMap: Partial<Record<T, string>>,
    fallbackClass: string
  ): string {
    return classMap[key] || fallbackClass
  }
}
