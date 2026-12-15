'use client'

/**
 * Biểu mẫu "Thông tin hồ sơ" (bước 1) của trang nộp hồ sơ, theo khối "Biểu mẫu" + "Thao tác hồ sơ" trong Figma.
 * - Sáu mục I–VI là <details> mở sẵn (đóng/mở không cần state, giá trị vẫn giữ trong form).
 * - Lưu nháp: ghi localStorage của trình duyệt theo từng thủ tục, mở lại trang thì điền sẵn.
 * - Tiếp theo: hợp lệ thì lưu tờ khai, đánh dấu đã kê khai và sang bước "Thành phần hồ sơ".
 */

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { App, Checkbox, Form, Input, Radio } from '@/shared/components/ui/antd'
import { REQUIRE_VALIDATION, declaredKey, draftKey as getDraftKey } from '@/features/thu-tuc-hanh-chinh/draft'

type FieldDef = {
  name: string
  label: string
  /** Chiếm cả hàng. */
  wide?: boolean
  type?: 'email' | 'tel'
  /** Chỉ nhận số nguyên không âm. */
  integer?: boolean
}

export const COMPANY_FIELDS: FieldDef[] = [
  { name: 'companyName', label: 'Tên doanh nghiệp' },
  { name: 'taxCode', label: 'Mã số doanh nghiệp/Mã số thuế' },
  { name: 'companyType', label: 'Loại hình doanh nghiệp' },
  { name: 'address', label: 'Địa chỉ trụ sở chính' },
  { name: 'district', label: 'Quận/huyện' },
  { name: 'province', label: 'Tỉnh/thành phố' },
  { name: 'phone', label: 'Điện thoại', type: 'tel' },
  { name: 'email', label: 'Email', type: 'email' },
]

export const SCALE_FIELDS: FieldDef[] = [
  { name: 'industry', label: 'Lĩnh vực sản xuất, kinh doanh chính', wide: true },
  { name: 'employees', label: 'Số lao động tham gia bảo hiểm xã hội bình quân năm', integer: true },
  { name: 'femaleEmployees', label: 'Trong đó, số lao động nữ', integer: true },
  { name: 'capital', label: 'Tổng nguồn vốn' },
  { name: 'revenue', label: 'Tổng doanh thu năm trước liền kề' },
]

const COMPANY_SIZES = ['Doanh nghiệp siêu nhỏ', 'Doanh nghiệp nhỏ', 'Doanh nghiệp vừa']

export const SUPPORTS = [
  'Hỗ trợ công nghệ',
  'Hỗ trợ tư vấn',
  'Hỗ trợ phát triển nguồn nhân lực',
  'Hỗ trợ doanh nghiệp nhỏ và vừa chuyển đổi từ hộ kinh doanh',
  'Hỗ trợ doanh nghiệp nhỏ và vừa khởi nghiệp sáng tạo',
  'Hỗ trợ doanh nghiệp nhỏ và vừa tham gia cụm liên kết ngành, chuỗi giá trị',
]

type Values = { supports?: { selected?: boolean; detail?: string }[] }

// Figma: mục 1 được tích sẵn và mở ô nội dung.
const INITIAL_VALUES: Values = { supports: SUPPORTS.map((_, i) => ({ selected: i === 0 })) }

const PLACEHOLDER = 'Nhập thông tin'

function TextField({ name, label, wide, type, integer }: FieldDef) {
  return (
    <Form.Item
      name={name}
      label={label}
      className={`application-field${wide ? ' is-wide' : ''}`}
      rules={[
        { required: true, whitespace: true, message: `Vui lòng nhập ${label.toLowerCase()}` },
        ...(type === 'email' ? [{ type: 'email' as const, message: 'Email không đúng định dạng' }] : []),
        ...(integer ? [{ pattern: /^\d+$/, message: 'Chỉ nhập số nguyên' }] : []),
      ]}
    >
      <Input
        className="application-input"
        type={type}
        inputMode={integer ? 'numeric' : undefined}
        placeholder={PLACEHOLDER}
        maxLength={255}
      />
    </Form.Item>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="application-section" open>
      <summary>
        <h2>{title}</h2>
      </summary>
      <div className="application-section-body">{children}</div>
    </details>
  )
}

export function ApplicationForm({ slug, cancelHref }: { slug: string; cancelHref: string }) {
  const [form] = Form.useForm()
  const supports = Form.useWatch('supports', form) as Values['supports']
  const { message } = App.useApp()
  const router = useRouter()
  const draftKey = getDraftKey(slug)

  useEffect(() => {
    try {
      const draft = localStorage.getItem(draftKey)
      if (draft) form.setFieldsValue(JSON.parse(draft))
    } catch {
      // Trình duyệt chặn localStorage hoặc bản nháp hỏng: bỏ qua, điền lại từ đầu.
    }
  }, [draftKey, form])

  /** declared: tờ khai đã qua kiểm tra hợp lệ. Trả false nếu trình duyệt không cho lưu. */
  const store = (declared: boolean) => {
    try {
      localStorage.setItem(draftKey, JSON.stringify(form.getFieldsValue(true)))
      if (declared) localStorage.setItem(declaredKey(slug), '1')
      else localStorage.removeItem(declaredKey(slug))
      return true
    } catch {
      message.error('Không lưu được bản nháp')
      return false
    }
  }

  const saveDraft = () => {
    if (store(false)) message.success('Đã lưu nháp trên trình duyệt này')
  }

  const goNext = () => {
    if (store(true)) router.push(`${cancelHref}/nop-ho-so/thanh-phan-ho-so`)
  }

  const showErrors = ({ errorFields }: { errorFields: { name: (string | number)[] }[] }) => {
    // Mục đang đóng thì không cuộn tới lỗi được: mở hết rồi mới cuộn.
    document.querySelectorAll<HTMLDetailsElement>('.application-section').forEach((d) => (d.open = true))
    form.scrollToField(errorFields[0].name, { block: 'center' })
    message.error('Vui lòng kiểm tra các trường bắt buộc')
  }

  return (
    <Form
      form={form}
      layout="vertical"
      className="application-form"
      initialValues={INITIAL_VALUES}
      validateTrigger={REQUIRE_VALIDATION ? 'onChange' : []}
      requiredMark={(label, { required }) => (
        <span className="application-label">
          {label}
          {required && <span className="app-field-required">*</span>}
        </span>
      )}
      onFinish={goNext}
      onFinishFailed={showErrors}
    >
      <Section title="I. Thông tin chung về doanh nghiệp">
        <div className="application-grid">
          {COMPANY_FIELDS.map((field) => (
            <TextField key={field.name} {...field} />
          ))}
        </div>
      </Section>

      <Section title="II. Thông tin xác định doanh nghiệp do phụ nữ làm chủ">
        <Form.Item
          name="womenOwned"
          label="Có vốn điều lệ do một hoặc nhiều phụ nữ sở hữu từ 51% trở lên:"
          className="application-field"
          rules={[{ required: true, message: 'Vui lòng chọn Có hoặc Không' }]}
        >
          <Radio.Group
            className="application-choices"
            options={[
              { label: 'Có', value: 'yes' },
              { label: 'Không', value: 'no' },
            ]}
          />
        </Form.Item>
        <TextField name="managerName" label="Tên người quản lý điều hành doanh nghiệp" />
      </Section>

      <Section title="III. Thông tin về tiêu chí xác định quy mô doanh nghiệp">
        <div className="application-grid">
          {SCALE_FIELDS.map((field) => (
            <TextField key={field.name} {...field} />
          ))}
        </div>
      </Section>

      <Section title="IV. Doanh nghiệp tự xác định thuộc quy mô">
        <Form.Item
          name="companySize"
          label="Doanh nghiệp tự xác định thuộc quy mô (tích X vào ô tương ứng):"
          className="application-field"
          rules={[{ required: true, message: 'Vui lòng chọn quy mô doanh nghiệp' }]}
        >
          <Radio.Group
            className="application-choices"
            options={COMPANY_SIZES.map((label) => ({ label, value: label }))}
          />
        </Form.Item>
      </Section>

      <Section title="V. Các nội dung đề xuất hỗ trợ">
        {/* Gắn luật "chọn ít nhất một nội dung" vào dòng hướng dẫn để lỗi hiện ngay dưới nó. */}
        <Form.Item
          name="supportCheck"
          className="application-check"
          dependencies={SUPPORTS.map((_, i) => ['supports', i, 'selected'])}
          rules={[
            ({ getFieldValue }) => ({
              validator: () =>
                SUPPORTS.some((_, i) => getFieldValue(['supports', i, 'selected']))
                  ? Promise.resolve()
                  : Promise.reject(new Error('Vui lòng chọn ít nhất một nội dung hỗ trợ')),
            }),
          ]}
        >
          <p className="application-note">
            Doanh nghiệp lựa chọn một hoặc nhiều nội dung hỗ trợ. Điền cụ thể nội dung và mức ngân sách đề nghị được hỗ
            trợ cho từng mục đã chọn. <span className="app-field-required">*</span>
          </p>
        </Form.Item>
        {SUPPORTS.map((title, i) => (
          <div key={title} className="application-support">
            <Form.Item name={['supports', i, 'selected']} valuePropName="checked" noStyle>
              <Checkbox>
                <strong>
                  {i + 1}. {title}
                </strong>
              </Checkbox>
            </Form.Item>
            {supports?.[i]?.selected && (
              <Form.Item
                name={['supports', i, 'detail']}
                label="Nội dung đề xuất hỗ trợ cụ thể"
                className="application-field application-support-detail"
                rules={[{ required: true, whitespace: true, message: 'Vui lòng nhập nội dung đề xuất' }]}
              >
                <Input className="application-input" placeholder="Nhập nội dung đề xuất hỗ trợ cụ thể" />
              </Form.Item>
            )}
          </div>
        ))}
      </Section>

      <Section title="VI. Doanh nghiệp cam kết">
        <h3 className="application-pledge-title">Doanh nghiệp cam kết</h3>
        <ol className="application-terms">
          <li>Về tính chính xác liên quan tới thông tin của doanh nghiệp.</li>
          <li>Chấp hành nghiêm chỉnh các quy định của pháp luật Việt Nam.</li>
        </ol>
        <Form.Item
          name="agreed"
          valuePropName="checked"
          className="application-field application-agree"
          rules={[
            {
              validator: (_, checked) =>
                checked ? Promise.resolve() : Promise.reject(new Error('Vui lòng xác nhận cam đoan')),
            },
          ]}
        >
          <Checkbox>
            Tôi xin cam đoan các thông tin nêu trong hồ sơ này là đúng sự thật và chịu trách nhiệm trước pháp luật về
            nội dung kê khai <span className="app-field-required">*</span>
          </Checkbox>
        </Form.Item>
      </Section>

      <div className="application-actions">
        <Link href={cancelHref} className="application-button">
          Hủy
        </Link>
        <button type="button" className="application-button" onClick={saveDraft}>
          Lưu nháp
        </button>
        {/* Tắt kiểm tra thì không submit form, sang thẳng bước sau. */}
        <button
          type={REQUIRE_VALIDATION ? 'submit' : 'button'}
          className="application-button is-primary"
          onClick={REQUIRE_VALIDATION ? undefined : goNext}
        >
          Tiếp theo: Thành phần hồ sơ →
        </button>
      </div>
    </Form>
  )
}
