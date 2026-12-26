/**
 * Small pure-CSS template preview cards.
 * No images - just shapes that suggest a real CV layout.
 */

function ClassicPreview() {
  return (
    <div className="h-full w-full bg-white p-4 text-[6px] leading-[1.4] text-gray-600">
      <div className="border-b-2 border-primary-800 pb-2 mb-2">
        <div className="text-[10px] font-bold text-primary-900 tracking-wide uppercase">
          Suman Adhikari
        </div>
        <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[5px] text-gray-500">
          <span>+977 98XXXXXXXX</span>
          <span>•</span>
          <span>Pokhara, Nepal</span>
          <span>•</span>
          <span>suman@email.com</span>
        </div>
      </div>
      <div className="mb-2">
        <div className="text-[6px] font-bold text-primary-800 uppercase tracking-wider mb-1">
          Experience
        </div>
        <div className="mb-1.5">
          <div className="flex justify-between">
            <span className="font-semibold text-gray-800">Front Desk Assistant</span>
            <span className="text-gray-400">2021 - Present</span>
          </div>
          <div className="text-gray-500">Hotel Lakeside Retreat</div>
          <div className="mt-0.5 space-y-0.5">
            <div className="flex gap-1">
              <span>•</span>
              <span className="h-1 w-24 bg-gray-200 rounded mt-0.5 inline-block" />
            </div>
            <div className="flex gap-1">
              <span>•</span>
              <span className="h-1 w-20 bg-gray-200 rounded mt-0.5 inline-block" />
            </div>
          </div>
        </div>
      </div>
      <div className="mb-2">
        <div className="text-[6px] font-bold text-primary-800 uppercase tracking-wider mb-1">
          Education
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-gray-800">+2 Management</span>
          <span className="text-gray-400">2017</span>
        </div>
        <div className="text-gray-500">Tribhuvan University</div>
      </div>
      <div>
        <div className="text-[6px] font-bold text-primary-800 uppercase tracking-wider mb-1">
          Skills
        </div>
        <div className="flex flex-wrap gap-1">
          {['Customer service', 'MS Office', 'Teamwork'].map((s) => (
            <span key={s} className="px-1 py-0.5 bg-primary-50 text-primary-800 rounded">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function ModernPreview() {
  return (
    <div className="h-full w-full bg-white flex text-[6px] leading-[1.4] text-gray-600">
      <div className="w-[34%] bg-primary-900 text-white p-3">
        <div className="w-8 h-8 rounded-full bg-primary-400/40 mb-2 mx-auto flex items-center justify-center">
          <span className="text-[8px] font-bold text-primary-100">SA</span>
        </div>
        <div className="text-[5px] font-bold uppercase tracking-wider text-primary-200 mb-1">
          Contact
        </div>
        <div className="space-y-0.5 text-[4px] text-primary-100/90 mb-3">
          <div>+977 98XXXXXXXX</div>
          <div>Pokhara, Nepal</div>
          <div>suman@email.com</div>
        </div>
        <div className="text-[5px] font-bold uppercase tracking-wider text-primary-200 mb-1">
          Skills
        </div>
        <div className="space-y-1">
          {['Customer service', 'MS Office', 'Teamwork'].map((s) => (
            <div key={s}>
              <div className="text-[4px] text-primary-100 mb-0.5">{s}</div>
              <div className="h-0.5 bg-primary-700 rounded-full">
                <div className="h-full w-3/4 bg-accent-400 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 p-3">
        <div className="mb-2">
          <div className="text-[10px] font-bold text-primary-900 leading-tight">Suman</div>
          <div className="text-[10px] font-bold text-primary-900 leading-tight">Adhikari</div>
          <div className="text-[5px] text-accent-600 font-semibold mt-0.5 uppercase tracking-wider">
            Front Desk Assistant
          </div>
        </div>
        <div className="mb-2">
          <div className="text-[6px] font-bold text-primary-800 uppercase tracking-wider mb-1 border-b border-gray-200 pb-0.5">
            Experience
          </div>
          <div className="mb-1">
            <div className="font-semibold text-gray-800">Front Desk Assistant</div>
            <div className="text-[5px] text-gray-500">Hotel Lakeside Retreat • 2021 - Present</div>
            <div className="mt-0.5 space-y-0.5">
              <div className="h-1 w-full bg-gray-100 rounded" />
              <div className="h-1 w-4/5 bg-gray-100 rounded" />
            </div>
          </div>
        </div>
        <div>
          <div className="text-[6px] font-bold text-primary-800 uppercase tracking-wider mb-1 border-b border-gray-200 pb-0.5">
            Education
          </div>
          <div className="font-semibold text-gray-800">+2 Management</div>
          <div className="text-[5px] text-gray-500">Tribhuvan University, 2017</div>
        </div>
      </div>
    </div>
  )
}

function MinimalPreview() {
  return (
    <div className="h-full w-full bg-white p-4 text-[6px] leading-[1.4] text-gray-600">
      <div className="mb-3">
        <div className="text-[11px] font-bold text-gray-900 tracking-tight">Suman Adhikari</div>
        <div className="text-[5px] text-gray-500 mt-1 tracking-wide">
          FRONT DESK ASSISTANT &nbsp;·&nbsp; POKHARA, NEPAL
        </div>
        <div className="mt-2 h-px bg-gray-900 w-full" />
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-3">
        <div>
          <div className="mb-2">
            <div className="text-[5px] font-bold text-gray-900 uppercase tracking-[0.15em] mb-1">
              Contact
            </div>
            <div className="space-y-0.5 text-[4.5px]">
              <div>+977 98XXXXXXXX</div>
              <div>suman@email.com</div>
            </div>
          </div>
          <div className="mb-2">
            <div className="text-[5px] font-bold text-gray-900 uppercase tracking-[0.15em] mb-1">
              Skills
            </div>
            <div className="space-y-0.5 text-[4.5px]">
              <div>Customer service</div>
              <div>MS Office</div>
              <div>Teamwork</div>
            </div>
          </div>
          <div>
            <div className="text-[5px] font-bold text-gray-900 uppercase tracking-[0.15em] mb-1">
              Languages
            </div>
            <div className="space-y-0.5 text-[4.5px]">
              <div>Nepali</div>
              <div>English</div>
              <div>Hindi</div>
            </div>
          </div>
        </div>
        <div>
          <div className="mb-2">
            <div className="text-[5px] font-bold text-gray-900 uppercase tracking-[0.15em] mb-1">
              Experience
            </div>
            <div className="mb-1.5">
              <div className="font-semibold text-gray-800">Front Desk Assistant</div>
              <div className="text-gray-500">Hotel Lakeside Retreat</div>
              <div className="text-gray-400">2021 - Present</div>
            </div>
            <div>
              <div className="font-semibold text-gray-800">Service Staff</div>
              <div className="text-gray-500">Pokhara Coffee House</div>
              <div className="text-gray-400">2019 - 2021</div>
            </div>
          </div>
          <div>
            <div className="text-[5px] font-bold text-gray-900 uppercase tracking-[0.15em] mb-1">
              Education
            </div>
            <div className="font-semibold text-gray-800">+2 Management</div>
            <div className="text-gray-500">Tribhuvan University</div>
          </div>
        </div>
      </div>
    </div>
  )
}

const previews = {
  classic: ClassicPreview,
  modern: ModernPreview,
  minimal: MinimalPreview,
}

export default function TemplatePreview({ templateId = 'classic' }) {
  const Preview = previews[templateId] || ClassicPreview
  return <Preview />
}
