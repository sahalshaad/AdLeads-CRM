'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { APP_NAME } from '@/lib/brand';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'create-leads',
    question: 'Does it create leads for me?',
    answer: `No — your ads create the leads. ${APP_NAME} does not run ads or generate leads on its own. It captures the leads your ads generate instantly, keeps them organised in one place, helps your team follow up faster, and shows which platform and ad bring the best leads.`,
  },
  {
    id: 'platforms-today',
    question: 'Which platforms work today?',
    answer:
      'Meta Lead Ads (Facebook and Instagram) works today — connect your Facebook Page and new form leads arrive automatically, alongside manual lead entry. Snapchat, Google, TikTok, in-CRM WhatsApp Business messaging, and AI qualification agents are marked Coming soon.',
  },
  {
    id: 'technical-knowledge',
    question: 'Do I need technical knowledge?',
    answer:
      'No coding or technical setup is needed to use it. Sign up, connect your Facebook Page in Settings, and leads from your Meta lead forms start appearing in your workspace automatically.',
  },
  {
    id: 'data-safety',
    question: 'Is my data safe?',
    answer:
      'Yes. Each business has its own isolated workspace protected by database Row Level Security, so every business only sees its own leads, stages, and settings. Connected Page access tokens are encrypted on the server and never exposed in the browser.',
  },
  {
    id: 'pricing',
    question: 'How much does it cost?',
    answer:
      'Pricing will be announced soon. You can create a workspace today or join the early access list above — early access users will receive a special offer when paid plans launch.',
  },
];

// Accessible accordion list for Frequently Asked Questions.
export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  function toggle(id: string) {
    setOpenId((current) => (current === id ? null : id));
  }

  return (
    <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
      {FAQ_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-button-${item.id}`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left text-sm sm:text-base font-medium text-stone-900 hover:bg-stone-50/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200 motion-reduce:transition-none ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="px-5 pb-5 sm:px-6 text-sm text-stone-600 leading-relaxed"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
