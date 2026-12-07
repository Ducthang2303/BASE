import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core'

export interface TreeSelectNode {
  id: string | number
  label: string
  children?: TreeSelectNode[]
  expanded?: boolean
  selected?: boolean
  disabled?: boolean
  hasAction?: boolean // Whether to show the action icon (more vertical)
}

@Component({
  selector: 'app-tree-select',
  templateUrl: './app-tree-select.component.html',
  styleUrls: ['./app-tree-select.component.scss'],
  standalone: false,
})
export class AppTreeSelectComponent implements OnInit, OnChanges {
  @Input() nodes: TreeSelectNode[] = []
  @Input() placeholder = 'Tìm kiếm'
  @Input() searchable = true

  @Output() nodeSelect = new EventEmitter<TreeSelectNode>()
  @Output() nodeActionClick = new EventEmitter<TreeSelectNode>()

  searchKeyword = ''
  filteredNodes: TreeSelectNode[] = []

  readonly icons = {
    search: '/icons/common/search.svg',
    arrowDown: '/icons/sidebar/arrow-down.svg',
    moreVertical: '/icons/common/more.svg',
  }

  ngOnInit(): void {
    this.filteredNodes = this.nodes
  }

  // nodes thường được gán bất đồng bộ (sau khi gọi API) SAU khi component đã khởi tạo — phải đồng bộ
  // lại filteredNodes mỗi khi input đổi, không chỉ 1 lần ở ngOnInit, nếu không cây sẽ hiển thị rỗng
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['nodes'] && !changes['nodes'].firstChange) {
      this.onSearchChange()
    }
  }

  onSearchChange(): void {
    const keyword = this.searchKeyword.trim().toLowerCase()
    if (!keyword) {
      this.filteredNodes = this.nodes
      return
    }

    // Deep clone or filter logic
    this.filteredNodes = this.filterNodes(this.nodes, keyword)
  }

  private filterNodes(
    nodes: TreeSelectNode[],
    keyword: string
  ): TreeSelectNode[] {
    return nodes.reduce((acc, node) => {
      const match = node.label.toLowerCase().includes(keyword)
      let childrenMatch: TreeSelectNode[] = []

      if (node.children) {
        childrenMatch = this.filterNodes(node.children, keyword)
      }

      if (match || childrenMatch.length > 0) {
        acc.push({
          ...node,
          expanded: keyword ? true : node.expanded, // auto-expand on search
          children: childrenMatch.length > 0 ? childrenMatch : node.children,
        })
      }
      return acc
    }, [] as TreeSelectNode[])
  }

  toggleNode(node: TreeSelectNode, event: Event): void {
    event.stopPropagation()
    if (node.children && node.children.length > 0) {
      node.expanded = !node.expanded
    }
  }

  selectNode(node: TreeSelectNode): void {
    if (node.disabled) return

    // Clear other selections if single select
    this.clearSelection(this.nodes)
    node.selected = true

    this.nodeSelect.emit(node)
  }

  private clearSelection(nodes: TreeSelectNode[]): void {
    for (const n of nodes) {
      n.selected = false
      if (n.children) {
        this.clearSelection(n.children)
      }
    }
  }

  onActionClick(node: TreeSelectNode, event: Event): void {
    event.stopPropagation()
    this.nodeActionClick.emit(node)
  }
}
