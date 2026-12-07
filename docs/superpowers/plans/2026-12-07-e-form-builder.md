# E-form builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Builder form cấu hình được (nhiều bước, điều kiện, upload file, kéo thả), trang điền form, lưu và xem bài nộp, phân quyền mô phỏng — chạy hoàn toàn trên trình duyệt.

**Architecture:** Logic thuần trong `src/core/ (e-form)` (types, điều kiện, quyền, lưu trữ async trên localStorage). UI client trong `src/features/e-form/`. Page Server Component mỏng trong `src/app/(marketing)/e-form/`.

**Tech Stack:** Next.js 16 App Router, React 19, antd 6. Không thêm thư viện.

**Spec:** `docs/superpowers/specs/2026-12-07-e-form-builder-design.md`

## Global Constraints
- Page/layout là Server Component, không `'use client'`; mỗi page đúng 1 `<h1>`; metadata qua `buildMetadata({ ..., noIndex: true })`.
- antd chỉ import qua `@/components/ui/antd` (re-export) — kể cả trong component client của e-form.
- Không test framework (CLAUDE.md cấm thêm) → kiểm chứng bằng `npm run lint`, `npm run build`, chạy thử trên trình duyệt.
- File: ≤ 1MB/file, ≤ 3 file/trường mặc định.

## Review Focus
1. Trường điều kiện tham chiếu tới trường đã bị xoá → coi như điều kiện không có (luôn hiện), builder hiện cảnh báo.
2. Trường bắt buộc đang bị ẩn → không chặn gửi, không có trong bài nộp.
3. localStorage đầy khi gửi bài có file → báo lỗi rõ, không mất dữ liệu đang nhập.
4. Mở `/e-form/<id không tồn tại>` → thông báo "Không tìm thấy form", không crash.
5. Vai trò `user` vào thẳng URL `/edit` hoặc `/submissions` → thông báo không có quyền.

---

### Task 1: Lõi dữ liệu
**Files:** Create `src/core/{types,services,utils/helpers}/e-form*.ts`
**Produces:**
- types theo spec + `Role = 'admin' | 'user'`, `Action = 'form:create' | 'form:edit' | 'form:delete' | 'form:fill' | 'submission:view' | 'submission:delete'`.
- `isFieldVisible(field: FormField, values: Record<string, unknown>, allFieldIds: Set<string>): boolean`; `visibleFieldIds(schema, values): Set<string>`; `allFields(schema): FormField[]`.
- `can(role: Role, action: Action): boolean`.
- `storage`: `listForms(): Promise<FormSchema[]>`, `getForm(id): Promise<FormSchema | null>`, `saveForm(f): Promise<void>`, `deleteForm(id): Promise<void>`, `listSubmissions(formId): Promise<Submission[]>`, `saveSubmission(s): Promise<void>`, `deleteSubmission(id): Promise<void>`; lỗi quota ném `StorageFullError`.
- `createSampleForm(): FormSchema` (2 bước, có điều kiện và file), `createEmptyForm()`, `createField(type)`, `newId()`.
- [ ] Viết; `npx tsc --noEmit` sạch.

### Task 2: Vai trò + UI re-export
**Files:** Modify `src/shared/components/ui/antd.ts`, `src/app/layout.tsx`, `src/layouts/header/Header.tsx`, `src/core/constants/site.ts`; Create `src/features/e-form/{RoleProvider,RoleSwitcher,RequireRole}.tsx`
**Produces:** `useRole(): { role, setRole, ready }`; `<RequireRole action>` hiển thị children hoặc `Result 403`.
- [ ] Viết; header có công tắc vai trò; nav có "E-form".

### Task 3: FormRenderer
**Files:** Create `src/features/e-form/{FormRenderer,FileInput}.tsx`
**Produces:** `<FormRenderer schema onSubmit?(values) submitting? />` — Steps khi >1 bước, validate bước hiện tại trước khi Tiếp, ẩn trường theo `isFieldVisible`, `onSubmit` nhận giá trị đã lọc trường ẩn; file → `StoredFile[]`.
- [ ] Viết; Review Focus 1–2.

### Task 4: FormBuilder
**Files:** Create `src/features/e-form/{FormBuilder,FieldEditor}.tsx`
**Produces:** `<FormBuilder formId />` — tải form, sửa bước/trường, kéo thả HTML5 (trong và giữa các bước) + nút ↑↓, xem trước bằng `FormRenderer`, Lưu.
- [ ] Viết; Review Focus 1 (cảnh báo).

### Task 5: Danh sách, trang điền, bài nộp, routes
**Files:** Create `src/features/e-form/{FormList,FillForm,SubmissionList}.tsx`, `src/app/(marketing)/e-form/{page,[id]/page,[id]/edit/page,[id]/submissions/page}.tsx`
- [ ] Viết; Review Focus 3–5.

### Task 6: Kiểm chứng
- [ ] `npm run lint` sạch, `npm run build` thành công.
- [ ] Chạy dev, đi trọn vòng: tạo form mẫu → sửa (kéo thả, điều kiện) → điền 2 bước có file → xem bài nộp → đổi vai trò `user` và thử vào `/edit`.
