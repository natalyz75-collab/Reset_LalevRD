/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, MessageCircle, ArrowLeft, ArrowRight, CheckCheck } from 'lucide-react';
import { QUESTIONS, RESULTS } from './constants';
import { Result } from './types';

const THERAPIST_IMAGE = "https://lh3.googleusercontent.com/d/12bfPSkBTT8OP3Kpx6wD3aCplG_pC7luo";
const ABSTRACT_IMAGE = "https://lh3.googleusercontent.com/d/1MqXRdwQ1wAqHNStt2YDUB5_Sl9bvyNcu"; // New background image

export default function App() {
  const [step, setStep] = useState<'welcome' | 'quiz' | 'lead' | 'result'>('welcome');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finalResult, setFinalResult] = useState<Result | null>(null);
  const [leadData, setLeadData] = useState({ name: '', email: '', phone: '', agreed: false });

  const handleStart = () => setStep('quiz');

  const handleAnswer = (score: number) => {
    const newAnswers = { ...answers, [QUESTIONS[currentQuestionIndex].id]: score };
    setAnswers(newAnswers);

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setStep('lead');
    }
  };

  const calculateResult = async () => {
    const junctions = [
      { id: 1, qIds: [6, 8, 9] },
      { id: 2, qIds: [5, 8, 14] },
      { id: 3, qIds: [4, 6, 13] },
      { id: 4, qIds: [2, 9, 11] },
      { id: 5, qIds: [5, 7, 13] },
      { id: 6, qIds: [4, 8, 13] },
      { id: 7, qIds: [4, 11, 12] },
      { id: 8, qIds: [3, 8, 14] },
    ];

    let maxScore = -1;
    let bestJunctionId = 1;

    junctions.forEach(j => {
      const junctionScore = j.qIds.reduce((sum, qId) => sum + (answers[qId] || 0), 0);
      if (junctionScore > maxScore) {
        maxScore = junctionScore;
        bestJunctionId = j.id;
      }
    });

    const result = RESULTS[bestJunctionId];
    setFinalResult(result);
    setStep('result');

    // Construct WhatsApp message with lead details
    const message = `היי נטלי, יש ליד חדש מהשאלון:
שם: ${leadData.name}
טלפון: ${leadData.phone}
אימייל: ${leadData.email}
פרופיל: ${result.title}`;

    // Redirect to WhatsApp
    const whatsappUrl = `https://wa.me/972505213995?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');

    // Save to Google Sheets via backend
    try {
      await fetch('/api/save-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadData.name,
          email: leadData.email,
          phone: leadData.phone,
          profileName: result.title,
          date: new Date().toLocaleString('he-IL')
        }),
      });
    } catch (error) {
      console.error('Failed to save lead to Google Sheets:', error);
    }
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (leadData.name && leadData.email && leadData.phone && leadData.agreed) {
      calculateResult();
    }
  };

  const resetQuiz = () => {
    setStep('welcome');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setFinalResult(null);
  };

  const progress = ((currentQuestionIndex + 1) / QUESTIONS.length) * 100;

  return (
    <div className="min-h-screen flex flex-col font-sans bg-off-white selection:bg-gold/20">
      {step === 'quiz' && (
        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative flex-1 flex flex-col lg:flex-row"
          >
            {/* Left: Content */}
            <div className="lg:w-1/2 flex flex-col justify-center items-center p-10 lg:p-24 order-2 lg:order-1">
              <div className="max-w-lg w-full text-center lg:text-right space-y-12">
                <div className="space-y-4">
                  <span className="text-gold font-light tracking-[0.2em] uppercase text-sm">שאלון אבחון</span>
                  <h1 className="text-4xl lg:text-6xl font-serif italic text-midnight leading-tight">
                    גלי מה באמת מונע ממך זוגיות בשלה
                  </h1>
                </div>
                
                <p className="text-xl text-midnight/70 font-light leading-relaxed">
                  תוך 5 דקות תגלי בדיוק איפה את תקועה ומה באמת חסר לך - 
                  ותביני מה הצעד הבא שלך צריך להיות כדי להיכנס לזוגיות בשלה.
                </p>

                <div className="flex flex-col items-center lg:items-end gap-10 pt-4">
                  <button 
                    onClick={handleStart}
                    className="btn-gold w-full lg:w-auto group"
                    id="start-quiz-btn"
                  >
                    בואי נתחיל
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Abstract Image */}
            <div className="lg:w-1/2 h-[50vh] lg:h-screen relative order-1 lg:order-2">
              <img 
                src={ABSTRACT_IMAGE} 
                alt="אווירה שקטה" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-midnight/10" />
            </div>
          </motion.div>
        )}

        {step === 'quiz' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12"
          >
            <div className="max-w-2xl w-full space-y-16">
              <div className="text-center space-y-2">
                <span className="text-gold text-xs tracking-widest uppercase font-light">שאלה {currentQuestionIndex + 1} / {QUESTIONS.length}</span>
                <h2 className="text-3xl lg:text-4xl font-serif italic text-midnight">
                  {QUESTIONS[currentQuestionIndex].text}
                </h2>
              </div>

              <div className="space-y-4">
                {QUESTIONS[currentQuestionIndex].options.map((option) => (
                  <motion.div
                    key={option.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    onClick={() => handleAnswer(option.score)}
                    className="quiz-option group"
                  >
                    <span className="text-lg font-light text-midnight/80 group-hover:text-midnight transition-colors text-center w-full">
                      {option.text}
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center">
                <button 
                  onClick={() => currentQuestionIndex > 0 && setCurrentQuestionIndex(currentQuestionIndex - 1)}
                  className={`flex items-center gap-2 text-midnight/40 hover:text-gold transition-colors text-sm uppercase tracking-widest font-light ${currentQuestionIndex === 0 ? 'invisible' : ''}`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  חזרה
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'lead' && (
          <motion.div
            key="lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 bg-off-white"
          >
            <div className="max-w-xl w-full space-y-8 text-center">
              <div className="space-y-4">
                <h2 className="text-3xl lg:text-4xl font-serif italic text-midnight flex items-center justify-center gap-3">
                  התוצאה שלך מוכנה <span className="text-3xl text-red-500 animate-heartbeat">❤️</span>
                </h2>
                <p className="text-lg text-midnight/70 font-light">
                  גיליתי בדיוק איפה את תקועה ומה צריך לקרות עכשיו בשביל השלב הבא בזוגיות שלך.
                </p>
                <p className="text-md text-midnight/50 font-light">
                  השאירי פרטים והתוצאות יישלחו אלייך ולווטסאפ של נטלי לתיאום &gt;&gt;
                </p>
              </div>

              <form onSubmit={handleLeadSubmit} className="space-y-6">
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="השם המלא שלך"
                    required
                    className="w-full p-5 bg-white border border-midnight/10 rounded-full text-right focus:outline-none focus:border-gold transition-colors shadow-sm"
                    value={leadData.name}
                    onChange={e => setLeadData({ ...leadData, name: e.target.value })}
                  />
                  <input
                    type="email"
                    placeholder="כתובת אימייל"
                    required
                    className="w-full p-5 bg-white border border-midnight/10 rounded-full text-right focus:outline-none focus:border-gold transition-colors shadow-sm"
                    value={leadData.email}
                    onChange={e => setLeadData({ ...leadData, email: e.target.value })}
                  />
                  <input
                    type="tel"
                    placeholder="מספר טלפון"
                    required
                    className="w-full p-5 bg-white border border-midnight/10 rounded-full text-right focus:outline-none focus:border-gold transition-colors shadow-sm"
                    value={leadData.phone}
                    onChange={e => setLeadData({ ...leadData, phone: e.target.value })}
                  />
                </div>

                <div className="flex items-start gap-3 text-right">
                  <input
                    type="checkbox"
                    id="terms"
                    required
                    className="mt-1 accent-gold"
                    checked={leadData.agreed}
                    onChange={e => setLeadData({ ...leadData, agreed: e.target.checked })}
                  />
                  <label htmlFor="terms" className="text-xs text-midnight/60 font-light leading-relaxed">
                    אני מאשר/ת שקראתי והסכמתי ל
                    <a href="#" className="text-gold underline mx-1">תנאי השימוש ומדיניות הפרטיות</a>
                    של האתר וקבלה של חומר לימודי ושיווקי בוואטסאפ
                  </label>
                </div>

                <div className="flex flex-col gap-4">
                  <button
                    type="submit"
                    className="btn-gold w-full text-xl py-6"
                  >
                    תראי לי את התוצאה שלי
                  </button>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-px bg-midnight/10" />
                    <span className="text-xs text-midnight/30 uppercase tracking-widest">או</span>
                    <div className="flex-1 h-px bg-midnight/10" />
                  </div>

                  <button
                    type="button"
                    onClick={() => window.open(`https://wa.me/972505213995?text=${encodeURIComponent('היי נטלי, סיימתי את השאלון ואשמח לקבל את התוצאות שלי')}`, '_blank')}
                    className="w-full py-5 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold rounded-full transition-all duration-300 shadow-lg text-xl flex items-center justify-center gap-3"
                  >
                    שלחי לי לווטסאפ
                    <MessageCircle className="w-6 h-6" />
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {step === 'result' && finalResult && (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 bg-off-white overflow-y-auto"
          >
            {/* Result Header */}
            <div className="bg-midnight text-white py-20 lg:py-32 px-6 text-center space-y-6">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h1 className="text-xl lg:text-2xl font-serif italic text-gold/80 mb-4 tracking-widest uppercase">הפרופיל הזוגי שלך</h1>
                <h2 className="text-5xl lg:text-7xl font-serif italic text-gold">
                  {finalResult.title}
                </h2>
                <p className="handwritten text-3xl text-gold/60 mt-8">אני רואה אותך</p>
              </motion.div>
            </div>

            {/* Result Content */}
            <div className="max-w-3xl mx-auto py-16 lg:py-24 px-8">
              <div className="space-y-24">
                {/* Intro Section */}
                <div className="space-y-8">
                  <div className="border-r-4 border-gold pr-8">
                    <p className="text-2xl lg:text-3xl text-midnight font-serif italic leading-relaxed">
                      {finalResult.subtitle}
                    </p>
                  </div>
                  <div className="space-y-6">
                    <p className="text-xl text-midnight/60 italic font-light leading-relaxed">
                      כל זמן פנוי שיש לך - את חושבת על הזוגיות, פעילה באפליקציות, יוצאת לדייטים ועדיין, שום דבר לא זז.
                    </p>
                    <div className="diagnostic-paragraph text-midnight/80 whitespace-pre-line text-lg leading-relaxed">
                      {finalResult.intro}
                    </div>
                  </div>
                </div>

                {/* Expertise Section */}
                <div className="space-y-8">
                  <h3 className="text-3xl lg:text-4xl font-serif italic text-midnight leading-tight">
                    את מעולה במה שאת עושה, אבל את לא יודעת איך ליישם את זה.
                  </h3>
                  <div className="diagnostic-paragraph text-midnight/80 whitespace-pre-line text-lg leading-relaxed">
                    {finalResult.expertise}
                  </div>
                </div>

                {/* Problem Section */}
                <div className="space-y-8">
                  <h3 className="text-3xl lg:text-4xl font-serif italic text-midnight leading-tight">
                    אז מה הבעיה האמיתית?
                  </h3>
                  <div className="diagnostic-paragraph text-midnight/80 whitespace-pre-line text-lg leading-relaxed">
                    {finalResult.problem}
                  </div>
                </div>

                {/* Needs Section */}
                <div className="bg-white p-10 lg:p-16 rounded-3xl shadow-sm space-y-10 border border-midnight/5 text-center">
                  <div className="space-y-6">
                    <h3 className="text-2xl lg:text-3xl font-serif italic text-midnight">
                      מה את באמת צריכה בשלב הזה?
                    </h3>
                    <div className="diagnostic-paragraph text-midnight/80 whitespace-pre-line text-lg leading-relaxed">
                      {finalResult.needs}
                    </div>
                  </div>
                  
                  <div className="pt-6">
                    <button 
                      onClick={() => window.open(`https://wa.me/972505213995?text=${encodeURIComponent('היי נטלי, סיימתי את השאלון ואני רוצה לתאם שיחת אבחון')}`, '_blank')}
                      className="btn-gold py-4 px-12 text-lg shadow-xl hover:scale-105 transition-all"
                    >
                      בואי נתאם שיחת אבחון
                    </button>
                  </div>
                </div>

                {/* About Section */}
                <div className="space-y-12 pt-10 border-t border-midnight/5">
                  <div className="text-center space-y-4">
                    <h3 className="text-xl lg:text-2xl font-serif italic text-gold/80 tracking-widest uppercase">נעים להכיר</h3>
                    <div className="flex flex-col items-center gap-6">
                      <img 
                        src={THERAPIST_IMAGE} 
                        alt="נטלי" 
                        className="w-40 h-40 object-cover rounded-full border-2 border-gold shadow-xl"
                        referrerPolicy="no-referrer"
                      />
                      <div className="space-y-2">
                        <h4 className="text-3xl lg:text-4xl font-serif italic text-midnight">נעים מאוד, אני נטלי</h4>
                        <p className="text-gold font-light tracking-wide">Master Holistic Coach מפתחת שיטת RESET_LALEV</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8 text-lg text-midnight/80 leading-relaxed text-right">
                    <p>
                      אחרי פרידה או גירושין, הלב שלך זקוק ליותר מ"פלסטר" – הוא זקוק לחיבור מחדש.
                      עברת לא מעט, ואולי בדרך שכחת איך זה מרגיש להתרגש באמת או לבחור נכון מבלי לפחד.
                      אני כאן כדי להזכיר לך שהאישה שבך עדיין קיימת, ומחכה שתפגשי אותה שוב.
                    </p>

                    <div className="space-y-4">
                      <h5 className="text-2xl font-serif italic text-midnight">הסיפור שלי והשליחות שלי עבורך</h5>
                      <p>
                        המסע שלי התחיל מתוך חקירה אישית עמוקה של הלב הנשי. אחרי חמישה עשורים של חיים, גילוי עצמי, למידה והתפתחות, אני מרגישה שזו השליחות שלי – לעזור לנשים אחרות למצוא את הדרך חזרה הביתה, אל עצמן.
                      </p>
                    </div>

                    <p>
                      כמלווה בדרגת Master Coach - אני משלבת פסיכולוגיה בשלה עם כלים עוקפי-מודע, כמו NLP, ארומפסיכולוגיה וקונדליני יוגה.
                      מתוך אלו נולדה שיטת RESET_LALEV - תהליך רך וממוקד לניקוי משקעי העבר וחזרה למרכז שלך דרך 6 החושים.
                      השינוי האמיתי מתחיל כשתחושת הביטחון הופכת לברירת המחדל שלך.
                      כשהשקט הזה נוכח, את כבר לא רודפת אחרי אהבה – את מושכת אותה אלייך.
                    </p>

                    <p className="pt-4 border-t border-midnight/5 text-center">
                      למידע נוסף, הכשרות מקצועיות ומאמרים – מוזמנת לבקר באתר שלי <a href="https://resetlalev.netlify.app/" target="_blank" className="text-gold underline">https://resetlalev.netlify.app/</a>
                    </p>
                  </div>
                </div>

                {/* Testimonials Section */}
                <div className="space-y-12 pt-10 border-t border-midnight/5">
                  <div className="text-center space-y-4">
                    <h3 className="text-xl lg:text-2xl font-serif italic text-gold/80 tracking-widest uppercase">מה נשים אומרות</h3>
                    <p className="text-midnight/50 font-light italic">הודעות מהלב של נשים שעברו את תהליך ה-RESET</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                    {[
                      {
                        text: "נטלי, תודה על הדיוק. הרגשתי שאת קוראת את המחשבות הכי כמוסות שלי. ה-RESET הזה היה בדיוק מה שהייתי צריכה כדי להתחיל לנשום שוב.",
                        author: "מיכל",
                        role: "בוגרת תהליך RESET"
                      },
                      {
                        text: "הגעתי סקפטית, אבל האבחון פשוט פתח לי את העיניים. פתאום הבנתי למה אני תקועה באותו לופ כבר שנים. תודה על הרגישות והעומק.",
                        author: "דנה",
                        role: "בוגרת תהליך RESET"
                      },
                      {
                        text: "הליווי של נטלי הוא לא עוד אימון, זה תהליך ריפוי של ממש. היום אני במקום אחר לגמרי בזוגיות שלי ובעיקר עם עצמי.",
                        author: "רונית",
                        role: "בוגרת תהליך RESET"
                      },
                      {
                        text: "הדיוק של האבחון הזה הדהים אותי. זה נתן לי את האומץ להפסיק לפחד ולפתוח את הלב מחדש. ממליצה בחום לכל אישה שמרגישה תקועה.",
                        author: "איילת",
                        role: "בוגרת תהליך RESET"
                      }
                    ].map((msg, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white p-8 rounded-2xl shadow-sm border border-gold/10 flex flex-col justify-between hover:shadow-md transition-shadow duration-300"
                      >
                        <div className="space-y-6">
                          <div className="flex justify-end">
                            <Heart className="w-5 h-5 text-gold/30 fill-gold/10" />
                          </div>
                          <p className="text-midnight/80 italic leading-relaxed text-lg">
                            "{msg.text}"
                          </p>
                        </div>
                        <div className="flex items-center gap-4 pt-8 mt-8 border-t border-gold/5">
                          <div className="w-12 h-12 bg-gold/5 rounded-full flex items-center justify-center text-gold font-serif italic text-xl">
                            {msg.author[0]}
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-midnight">{msg.author}</p>
                            <p className="text-[10px] text-gold uppercase tracking-[0.2em] font-light">{msg.role}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* CTA Section */}
                <div className="text-center space-y-12 pt-10 border-t border-midnight/5">
                  <div className="space-y-6">
                    <h3 className="text-3xl lg:text-4xl font-serif italic text-midnight">
                      הפעם אנחנו עושות את זה נכון.
                    </h3>
                    <p className="text-xl text-midnight/70 max-w-2xl mx-auto leading-relaxed">
                      {finalResult.cta}
                    </p>
                  </div>
                  
                  <div className="flex flex-col items-center gap-8">
                    <button 
                      onClick={() => window.open(`https://wa.me/972505213995?text=${encodeURIComponent(`היי נטלי, שמי ${leadData.name}, סיימתי את השאלון והפרופיל שלי הוא: ${finalResult.title}. אשמח לתאם שיחת אבחון.`)}`, '_blank')}
                      className="btn-gold w-full lg:w-auto text-xl py-6 px-20 shadow-2xl hover:scale-105 transition-all duration-300"
                    >
                      בואי נתאם שיחת התאמה
                    </button>
                    <button 
                      onClick={resetQuiz}
                      className="text-midnight/40 hover:text-midnight transition-colors text-sm uppercase tracking-widest"
                    >
                      חזרה להתחלה
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="p-12 text-center text-[10px] uppercase tracking-[0.3em] text-midnight/20 bg-off-white">
        © {new Date().getFullYear()} Reset_Lalev - Muted Luxury Coaching | All Rights Reserved
      </footer>
    </div>
  );
}
