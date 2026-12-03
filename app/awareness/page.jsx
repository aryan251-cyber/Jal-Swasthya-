'use client';

import React from 'react';
import {
  ShieldAlert,
  GlassWater,
  Hand,
  Flame,
  Archive,
  Stethoscope,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader } from '@/components/UI';

const AWARENESS_CARDS = {
  en: [
    {
      title: 'Water-Borne Diseases',
      icon: ShieldAlert,
      points: [
        'Cholera, typhoid, hepatitis A, and acute diarrhea spread through contaminated drinking water and poor sanitation.',
        'Early symptoms include watery stools, fever, stomach cramps, and vomiting.',
      ],
    },
    {
      title: 'Diarrhea & Cholera Prevention',
      icon: GlassWater,
      points: [
        'Start Oral Rehydration Solution (ORS) immediately at the first sign of loose motions.',
        'Continue breastfeeding infants and feed light home-cooked meals.',
      ],
    },
    {
      title: 'Proper Handwashing',
      icon: Hand,
      points: [
        'Wash hands with soap and clean water for 20 seconds before eating or cooking.',
        'Always wash hands after using the toilet, cleaning a child, or handling livestock.',
      ],
    },
    {
      title: 'Water Purification',
      icon: Flame,
      points: [
        'Bring drinking water to a rolling boil for at least 1 minute before cooling and drinking.',
        'Use chlorine tablets or liquid chlorine as guided by your ASHA/health worker during monsoon.',
      ],
    },
    {
      title: 'Safe Water Storage',
      icon: Archive,
      points: [
        'Store treated water in narrow-mouthed, covered containers off the floor.',
        'Use a clean long-handled ladle or tap instead of dipping hands or cups into the pot.',
      ],
    },
    {
      title: 'When to Seek a Doctor',
      icon: Stethoscope,
      points: [
        'Visit the PHC/CHC immediately if there is persistent vomiting, sunken eyes, extreme thirst, or blood in stool.',
        'Call 108 Ambulance or your village ASHA worker if a child becomes lethargic or cannot drink.',
      ],
    },
  ],
  hi: [
    {
      title: 'जल-जनित रोग',
      icon: ShieldAlert,
      points: [
        'हैजा, टाइफाइड, पीलिया (हेपेटाइटिस A) और दस्त दूषित पानी और अस्वच्छता से फैलते हैं।',
        'प्रारंभिक लक्षणों में पानी जैसे दस्त, बुखार, पेट में ऐंठन और उल्टी शामिल हैं।',
      ],
    },
    {
      title: 'दस्त और हैजा से बचाव',
      icon: GlassWater,
      points: [
        'दस्त शुरू होते ही तुरंत ORS (ओरल रिहाइड्रेशन घोल) देना शुरू करें।',
        'शिशुओं को स्तनपान जारी रखें और हल्का, साफ घर का भोजन दें।',
      ],
    },
    {
      title: 'सही तरीके से हाथ धोना',
      icon: Hand,
      points: [
        'खाना खाने या पकाने से पहले साबुन और साफ पानी से कम से कम 20 सेकंड तक हाथ धोएं।',
        'शौच के बाद और बच्चे की सफाई के बाद हमेशा साबुन से हाथ धोएं।',
      ],
    },
    {
      title: 'पानी शुद्ध करने के तरीके',
      icon: Flame,
      points: [
        'पीने के पानी को कम से कम 1 मिनट तक उबालें और ठंडा करके ढक कर रखें।',
        'बरसात के मौसम में आशा कार्यकर्ता की सलाह से क्लोरीन की गोलियां उपयोग करें।',
      ],
    },
    {
      title: 'सुरक्षित जल भंडारण',
      icon: Archive,
      points: [
        'साफ पानी को हमेशा ढके हुए, संकरे मुंह वाले बर्तन में जमीन से ऊंचाई पर रखें।',
        'पानी निकालने के लिए लंबे हैंडल वाले चमचे या नल का उपयोग करें, बर्तन में हाथ न डालें।',
      ],
    },
    {
      title: 'डॉक्टर को कब दिखाएं',
      icon: Stethoscope,
      points: [
        'लगातार उल्टी, धंसी हुई आंखें, बहुत प्यास या मल में खून आने पर तुरंत PHC/CHC जाएं।',
        'यदि बच्चा सुस्त हो जाए या पानी न पी पाए, तो तुरंत 108 एम्बुलेंस या आशा दीदी को कॉल करें।',
      ],
    },
  ],
};

export default function AwarenessPage() {
  const { t, lang } = useApp();
  const cards = AWARENESS_CARDS[lang] || AWARENESS_CARDS.en;

  return (
    <div className="space-y-6">
      <PageHeader title={t.awareness.title} subtitle={t.awareness.subtitle} />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <GlassCard key={card.title} hover>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {card.title}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {card.points.map((pt, idx) => (
                  <li key={idx} className="leading-relaxed">
                    • {pt}
                  </li>
                ))}
              </ul>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
