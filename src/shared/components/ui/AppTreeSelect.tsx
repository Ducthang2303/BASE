'use client'

/**
 * Cây phân cấp có ô tìm kiếm (bản React của app-tree-select bên quân huấn), vd cây đơn vị.
 * - Tìm KHÔNG DẤU, tự mở các nhánh chứa kết quả.
 * - onSelect(node) khi chọn; node có hasAction hiện nút ⋮, bấm gọi onAction(node).
 */

import { useMemo, useState } from 'react'
import { Tree, type TreeDataNode } from 'antd'
import { MoreOutlined } from '@ant-design/icons'
import { normalizeText } from '@/core/utils/helpers/slugify'
import { AppButton } from '@/shared/components/ui/AppButton'
import { AppSearch } from '@/shared/components/ui/AppSearch'

export interface TreeSelectNode {
  id: string | number
  label: string
  children?: TreeSelectNode[]
  disabled?: boolean
  /** Hiện nút "..." bên phải node. */
  hasAction?: boolean
}

export type AppTreeSelectProps = {
  nodes: TreeSelectNode[]
  selectedId?: string | number | null
  onSelect?: (node: TreeSelectNode) => void
  onAction?: (node: TreeSelectNode) => void
  searchable?: boolean
  placeholder?: string
  defaultExpandAll?: boolean
}

type Node = TreeDataNode & { raw: TreeSelectNode; children?: Node[] }

/** Giữ node khớp từ khoá, hoặc có con khớp (tìm không dấu). Trả về cây đã lọc + key cần mở. */
function filterTree(nodes: TreeSelectNode[], keyword: string, expanded: React.Key[]): Node[] {
  return nodes.flatMap((n) => {
    const children = filterTree(n.children ?? [], keyword, expanded)
    const match = !keyword || normalizeText(n.label).includes(keyword)
    if (!match && children.length === 0) return []
    if (keyword && children.length) expanded.push(n.id)
    return [
      {
        key: n.id,
        title: n.label,
        disabled: n.disabled,
        raw: n,
        // Node khớp thì giữ toàn bộ con; không thì chỉ giữ nhánh con khớp.
        children: match && keyword ? filterTree(n.children ?? [], '', []) : children,
      },
    ]
  })
}

/** Cây phân cấp có ô tìm kiếm, chọn 1 node (bản quân huấn: app-tree-select). */
export function AppTreeSelect({
  nodes,
  selectedId,
  onSelect,
  onAction,
  searchable = true,
  placeholder = 'Tìm kiếm',
  defaultExpandAll,
}: AppTreeSelectProps) {
  const [keyword, setKeyword] = useState('')
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
  const { treeData, searchExpanded } = useMemo(() => {
    const expanded: React.Key[] = []
    return { treeData: filterTree(nodes, normalizeText(keyword.trim()), expanded), searchExpanded: expanded }
  }, [nodes, keyword])

  return (
    <div className="app-tree">
      {searchable && <AppSearch value={keyword} placeholder={placeholder} onChange={setKeyword} />}
      <Tree<Node>
        blockNode
        treeData={treeData}
        defaultExpandAll={defaultExpandAll}
        // Đang tìm thì tự mở các nhánh chứa kết quả.
        expandedKeys={keyword ? searchExpanded : expandedKeys}
        onExpand={setExpandedKeys}
        selectedKeys={selectedId != null ? [selectedId] : []}
        onSelect={(_, { node }) => onSelect?.(node.raw)}
        titleRender={(node) => (
          <span className="app-tree-node">
            <span className="app-tree-label" title={node.raw.label}>
              {node.raw.label}
            </span>
            {node.raw.hasAction && (
              <AppButton
                variant="ghost"
                size="xs"
                leadingIcon={<MoreOutlined />}
                aria-label={`Thao tác: ${node.raw.label}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onAction?.(node.raw)
                }}
              />
            )}
          </span>
        )}
      />
    </div>
  )
}
