import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle2, ShieldQuestion, Brain, Download, Loader2, ArrowRight } from 'lucide-react';
import { GlowCard } from '@/components/ui/GlowCard';
import { GlowButton, cn } from '@/components/ui/GlowButton';
import { useAuth } from '@/context/AuthContext';

const API = 'http://localhost:8000/api/self-learning';

type Mode = 'guide' | 'quiz';

export default function SelfLearningPage() {
  const { user } = useAuth();
  const [activeMode, setActiveMode] = useState<Mode>('guide');
  
  // Study Guide State
  const [textbookFile, setTextbookFile] = useState<File | null>(null);
  const [qbankFile, setQbankFile] = useState<File | null>(null);
  const [isGeneratingGuide, setIsGeneratingGuide] = useState(false);
  const [guideUrl, setGuideUrl] = useState<string | null>(null);

  // Quiz Generator State
  const [studyGuideFile, setStudyGuideFile] = useState<File | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizData, setQuizData] = useState<any | null>(null);
  
  // Active Quiz State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const handleGenerateGuide = async () => {
    if (!textbookFile || !qbankFile) return;
    setIsGeneratingGuide(true);
    setGuideUrl(null);
    
    try {
      const formData = new FormData();
      formData.append('textbook', textbookFile);
      formData.append('qbank', qbankFile);

      const response = await fetch(`${API}/generate-guide`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server returned ${response.status}`);
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      setGuideUrl(url);

      // Save guide generation record to MongoDB
      try {
        await fetch(`${API}/save-guide-record`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user?.id || 'anonymous',
            textbook_filename: textbookFile.name,
            qbank_filename: qbankFile.name,
            questions_generated: 0,
          }),
        });
      } catch (e) { console.log('Guide record save failed (non-fatal)', e); }
    } catch (e: any) {
      console.error(e);
      alert(`Error: ${e.message || 'Unknown error'}`);
    }
    setIsGeneratingGuide(false);
  };

  const handleGenerateQuiz = async () => {
    if (!studyGuideFile) return;
    setIsGeneratingQuiz(true);
    setQuizData(null);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setCurrentQuestionIdx(0);

    try {
      const formData = new FormData();
      formData.append('study_guide', studyGuideFile);

      const response = await fetch(`${API}/generate-quiz`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server returned ${response.status}`);
      }
      
      const data = await response.json();
      setQuizData(data.questions);
    } catch (e: any) {
      console.error(e);
      alert(`Error: ${e.message || 'Unknown error'}`);
    }
    setIsGeneratingQuiz(false);
  };

  const handleSelectAnswer = (opt: string) => {
    if (quizSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestionIdx]: opt
    }));
  };

  const calculateScore = () => {
    if (!quizData) return 0;
    let score = 0;
    quizData.forEach((q: any, i: number) => {
      if (selectedAnswers[i] === q.correct_answer) score++;
    });
    return score;
  };

  const handleSubmitQuiz = async () => {
    setQuizSubmitted(true);
    const score = calculateScore();
    // Save to MongoDB
    try {
      await fetch(`${API}/save-quiz-result`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || 'anonymous',
          score,
          total: quizData.length,
          questions: quizData,
          selected_answers: selectedAnswers,
          source_filename: studyGuideFile?.name || '',
        }),
      });
    } catch (e) { console.log('Quiz result save failed (non-fatal)', e); }
  };

  return (
    <div className="min-h-[calc(100vh-6rem)] p-6 max-w-6xl mx-auto flex flex-col items-center">
      {/* Header */}
      <div className="text-center mb-10 w-full">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-purple/10 border border-accent-purple/20 text-accent-purple text-sm font-semibold mb-4">
          <Brain className="w-4 h-4" />
          Autonomous RAG Learning
        </div>
        <h1 className="text-4xl font-display font-bold text-white mb-4">AI Study Assistant</h1>
        <p className="text-text-secondary text-lg max-w-2xl mx-auto">
          Upload your class materials to automatically generate a custom Q&A Study Guide PDF based on course context, and then generate interactive quizzes to test your knowledge.
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-4 mb-10 bg-bg-surface p-1.5 rounded-2xl border border-bg-border w-max mx-auto shadow-2xl">
        <button
          onClick={() => setActiveMode('guide')}
          className={cn(
            'px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all',
            activeMode === 'guide' ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30' : 'text-text-secondary hover:text-white'
          )}
        >
          <FileText className="w-4 h-4" /> 1. Generate Study Guide
        </button>
        <button
          onClick={() => setActiveMode('quiz')}
          className={cn(
            'px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all',
            activeMode === 'quiz' ? 'bg-accent-rose/20 text-accent-rose border border-accent-rose/30' : 'text-text-secondary hover:text-white'
          )}
        >
          <ShieldQuestion className="w-4 h-4" /> 2. Generate PDF Quiz
        </button>
      </div>

      <div className="w-full max-w-4xl">
        <AnimatePresence mode="wait">
          {activeMode === 'guide' ? (
            <motion.div
              key="guide"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex flex-col gap-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Textbook Upload */}
                <GlowCard glowColor="blue">
                  <div className="p-6 h-full flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-full bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8 text-accent-blue" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Textbook Content</h3>
                    <p className="text-sm text-text-secondary mb-6">Upload the chapter PDF to be used as ground-truth context (RAG).</p>
                    <label className="cursor-pointer relative overflow-hidden group">
                      <input 
                        type="file" 
                        accept=".pdf" 
                        className="hidden" 
                        onChange={(e) => setTextbookFile(e.target.files?.[0] || null)} 
                      />
                      <div className={cn(
                        "px-6 py-3 rounded-xl text-sm font-bold border transition-all flex items-center gap-2",
                        textbookFile 
                          ? "bg-accent-blue/20 border-accent-blue text-white"
                          : "bg-bg-elevated border-bg-border text-text-muted group-hover:bg-white/5"
                      )}>
                        {textbookFile ? <CheckCircle2 className="w-4 h-4 text-accent-blue" /> : <UploadCloud className="w-4 h-4" />}
                        {textbookFile ? textbookFile.name : "Select PDF File"}
                      </div>
                    </label>
                  </div>
                </GlowCard>

                {/* Question Bank Upload */}
                <GlowCard glowColor="violet">
                  <div className="p-6 h-full flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-full bg-accent-purple/10 border border-accent-purple/20 flex items-center justify-center mb-4">
                      <ShieldQuestion className="w-8 h-8 text-accent-purple" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Question Bank</h3>
                    <p className="text-sm text-text-secondary mb-6">Upload the PDF containing the list of questions you want answered from the textbook.</p>
                    <label className="cursor-pointer relative overflow-hidden group">
                      <input 
                        type="file" 
                        accept=".pdf" 
                        className="hidden" 
                        onChange={(e) => setQbankFile(e.target.files?.[0] || null)} 
                      />
                      <div className={cn(
                        "px-6 py-3 rounded-xl text-sm font-bold border transition-all flex items-center gap-2",
                        qbankFile 
                          ? "bg-accent-purple/20 border-accent-purple text-white"
                          : "bg-bg-elevated border-bg-border text-text-muted group-hover:bg-white/5"
                      )}>
                        {qbankFile ? <CheckCircle2 className="w-4 h-4 text-accent-purple" /> : <UploadCloud className="w-4 h-4" />}
                        {qbankFile ? qbankFile.name : "Select PDF File"}
                      </div>
                    </label>
                  </div>
                </GlowCard>
              </div>

              {/* Guide Generation CTA */}
              <div className="flex flex-col items-center mt-4">
                <GlowButton 
                  variant="blue" 
                  disabled={!textbookFile || !qbankFile || isGeneratingGuide} 
                  onClick={handleGenerateGuide}
                  className="px-8 py-4 text-lg w-full max-w-sm"
                >
                  {isGeneratingGuide ? (
                    <><Loader2 className="w-5 h-5 mr-3 animate-spin inline" /> Mining Context & Generating...</>
                  ) : (
                    <><Brain className="w-5 h-5 mr-3 inline" /> Generate Unified Study Guide</>
                  )}
                </GlowButton>
                <p className="text-xs text-text-muted mt-3">This uses LangChain Retrieval-Augmented Generation to answer the question bank strictly based on the textbook PDF.</p>
              </div>

              {/* Output Download */}
              <AnimatePresence>
                {guideUrl && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-8 relative"
                  >
                    <GlowCard glowColor="emerald">
                      <div className="p-8 flex items-center justify-between">
                         <div>
                            <div className="text-emerald-400 font-bold flex items-center gap-2 mb-1">
                              <CheckCircle2 className="w-5 h-5" /> Generation Complete!
                            </div>
                            <p className="text-sm text-text-secondary">Your unified study guide PDF has been created. It contains AI-generated answers contextually grounded in your textbook.</p>
                         </div>
                         <a href={guideUrl} download="StudyGuide.pdf" className="cursor-pointer bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500 text-emerald-400 px-6 py-3 rounded-xl font-bold flex items-center gap-3 transition-colors shrink-0">
                           <Download className="w-5 h-5" /> Download PDF
                         </a>
                      </div>
                    </GlowCard>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          ) : (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex justify-center"
            >
              {/* QUIZ WORKFLOW */}
              {!quizData ? (
                // PRE-QUIZ: UPLOAD
                <GlowCard glowColor="rose" className="w-full max-w-2xl">
                  <div className="p-8 flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-full bg-accent-rose/10 border border-accent-rose/20 flex items-center justify-center mb-6">
                      <ShieldQuestion className="w-10 h-10 text-accent-rose" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">AI Quiz Generator</h3>
                    <p className="text-text-secondary mb-8">Upload the Study Guide PDF you downloaded from Step 1 (or any PDF). The AI will extract the context and generate a 5-question multiple choice test to evaluate your understanding.</p>
                    
                    <label className="cursor-pointer relative overflow-hidden group w-full mb-6">
                      <input 
                        type="file" 
                        accept=".pdf" 
                        className="hidden" 
                        onChange={(e) => setStudyGuideFile(e.target.files?.[0] || null)} 
                      />
                      <div className={cn(
                        "w-full px-8 py-6 rounded-2xl text-lg font-bold border-2 border-dashed transition-all flex flex-col items-center justify-center gap-3",
                        studyGuideFile 
                          ? "bg-accent-rose/10 border-accent-rose text-white"
                          : "bg-bg-surface border-bg-border text-text-muted group-hover:bg-white/5 group-hover:border-text-secondary"
                      )}>
                        {studyGuideFile ? <CheckCircle2 className="w-8 h-8 text-accent-rose" /> : <UploadCloud className="w-8 h-8" />}
                        {studyGuideFile ? studyGuideFile.name : "Drag & Drop or Click to Upload PDF"}
                      </div>
                    </label>

                    <GlowButton 
                      variant="rose" 
                      disabled={!studyGuideFile || isGeneratingQuiz} 
                      onClick={handleGenerateQuiz}
                      className="px-8 py-4 w-full"
                    >
                      {isGeneratingQuiz ? (
                        <><Loader2 className="w-5 h-5 mr-3 animate-spin inline" /> Reading PDF & Generating Quiz...</>
                      ) : (
                        <><Brain className="w-5 h-5 mr-3 inline" /> Generate Knowledge Check Quiz</>
                      )}
                    </GlowButton>
                  </div>
                </GlowCard>
              ) : (
                // ACTIVE QUIZ INTERFACE
                <div className="w-full">
                  {!quizSubmitted ? (
                    <div className="bg-bg-surface border border-bg-border rounded-2xl p-8 relative overflow-hidden shadow-2xl">
                      <div className="flex justify-between items-center mb-8">
                        <div className="text-sm font-bold text-accent-rose uppercase tracking-wider">
                          Question {currentQuestionIdx + 1} of {quizData.length}
                        </div>
                        <div className="flex gap-1.5">
                          {quizData.map((_: any, i: number) => (
                            <div key={i} className={cn(
                              "w-8 h-2 rounded-full",
                              i === currentQuestionIdx ? "bg-accent-rose" : i < currentQuestionIdx ? "bg-accent-rose/40" : "bg-bg-elevated"
                            )} />
                          ))}
                        </div>
                      </div>

                      <h2 className="text-2xl font-bold text-white mb-8 leading-relaxed">
                        {quizData[currentQuestionIdx].question}
                      </h2>

                      <div className="flex flex-col gap-4 mb-10">
                        {quizData[currentQuestionIdx].options.map((opt: string, i: number) => {
                          const isSelected = selectedAnswers[currentQuestionIdx] === opt;
                          return (
                            <button
                              key={i}
                              onClick={() => handleSelectAnswer(opt)}
                              className={cn(
                                "flex items-center gap-4 p-4 rounded-xl border text-left transition-all",
                                isSelected 
                                  ? "bg-accent-rose/20 border-accent-rose text-white" 
                                  : "bg-bg-elevated border-bg-border text-text-secondary hover:bg-white/5 hover:text-white"
                              )}
                            >
                              <div className={cn(
                                "w-6 h-6 rounded-full border border-current flex flex-shrink-0 items-center justify-center",
                                isSelected && "bg-accent-rose"
                              )}>
                                {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                              </div>
                              <span className="text-lg">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex justify-between items-center border-t border-bg-border pt-6">
                         <button 
                           onClick={() => setCurrentQuestionIdx(p => Math.max(0, p - 1))}
                           disabled={currentQuestionIdx === 0}
                           className="text-text-muted hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors px-4 py-2 font-semibold text-sm"
                         >
                            Previous
                         </button>
                         
                         {currentQuestionIdx < quizData.length - 1 ? (
                           <GlowButton
                             variant="rose"
                             disabled={!selectedAnswers[currentQuestionIdx]}
                             onClick={() => setCurrentQuestionIdx(p => p + 1)}
                           >
                             Next Question <ArrowRight className="w-4 h-4 ml-2" />
                           </GlowButton>
                         ) : (
                           <GlowButton
                             variant="cyan"
                             disabled={Object.keys(selectedAnswers).length < quizData.length}
                             onClick={handleSubmitQuiz}
                           >
                             Submit For Evaluation <CheckCircle2 className="w-4 h-4 ml-2" />
                           </GlowButton>
                         )}
                      </div>
                    </div>
                  ) : (
                    // QUIZ RESULTS
                    <div className="flex flex-col gap-6 w-full">
                       <GlowCard glowColor={calculateScore() >= quizData.length / 2 ? 'cyan' : 'rose'}>
                          <div className="p-8 text-center flex flex-col items-center">
                            <TrophyIcon score={calculateScore()} total={quizData.length} />
                            <h2 className="text-3xl font-display font-bold text-white mb-2">Quiz Completed!</h2>
                            <p className="text-text-secondary mb-8">You scored {calculateScore()} out of {quizData.length} correctly.</p>
                            
                            <div className="flex gap-4">
                              <button onClick={() => setQuizData(null)} className="px-6 py-2 rounded-xl bg-bg-elevated border border-bg-border text-white hover:bg-white/10 transition-colors font-bold text-sm">
                                Generate New Quiz
                              </button>
                            </div>
                          </div>
                       </GlowCard>

                       <h3 className="text-xl font-bold text-white mt-4 border-b border-bg-border pb-2">Review Explanations:</h3>
                       <div className="flex flex-col gap-4">
                          {quizData.map((q: any, i: number) => {
                            const userAnswer = selectedAnswers[i];
                            const isCorrect = userAnswer === q.correct_answer;
                            return (
                              <div key={i} className={cn(
                                "p-6 rounded-xl border",
                                isCorrect ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"
                              )}>
                                <div className="flex justify-between items-start mb-4">
                                  <h4 className="text-white font-bold">{i+1}. {q.question}</h4>
                                  <div className={cn("px-2 py-1 rounded text-xs font-bold shrink-0 ml-4", isCorrect ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400")}>
                                    {isCorrect ? 'Correct ✓' : 'Incorrect ✗'}
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                  <div className="bg-bg-surface p-3 rounded-lg border border-bg-border">
                                    <div className="text-xs text-text-muted uppercase mb-1">Your Answer</div>
                                    <div className={isCorrect ? "text-emerald-400" : "text-red-400"}>{userAnswer || "No answer"}</div>
                                  </div>
                                  <div className="bg-bg-surface p-3 rounded-lg border border-bg-border">
                                    <div className="text-xs text-text-muted uppercase mb-1">Correct Answer</div>
                                    <div className="text-emerald-400">{q.correct_answer}</div>
                                  </div>
                                </div>

                                <div className="bg-accent-blue/10 border border-accent-blue/20 rounded-lg p-4">
                                  <div className="text-xs font-bold text-accent-blue uppercase mb-1 flex items-center gap-2">
                                    <Brain className="w-3 h-3" /> AI Explanation
                                  </div>
                                  <p className="text-sm text-gray-300 leading-relaxed">{q.explanation}</p>
                                </div>
                              </div>
                            );
                          })}
                       </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TrophyIcon({ score, total }: { score: number, total: number }) {
  const isGood = score >= total / 2;
  return (
    <div className={cn(
      "w-24 h-24 flex items-center justify-center rounded-full mb-6 border-4",
      isGood ? "bg-accent-cyan/20 border-accent-cyan shadow-[0_0_30px_rgba(34,211,238,0.3)]" : "bg-accent-rose/20 border-accent-rose shadow-[0_0_30px_rgba(251,113,133,0.3)]"
    )}>
      <span className="text-4xl font-black text-white">{score}<span className="text-xl text-text-muted">/{total}</span></span>
    </div>
  );
}
