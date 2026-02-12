import React, { useState } from 'react';
import { HelpCircle, CheckCircle, XCircle, ChevronRight, Loader2, BrainCircuit } from 'lucide-react';
import { PDFFile, QuizQuestion } from '../types';
import { generateQuiz } from '../services/geminiService';

interface QuizViewProps {
  file: PDFFile;
}

const QuizView: React.FC<QuizViewProps> = ({ file }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);

  const handleGenerateQuiz = async () => {
    setLoading(true);
    setQuestions([]);
    setUserAnswers({});
    setShowResults(false);
    try {
      const result = await generateQuiz(file.data);
      setQuestions(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (qIndex: number, option: string) => {
    if (showResults) return;
    setUserAnswers(prev => ({ ...prev, [qIndex]: option }));
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswer) correct++;
    });
    return correct;
  };

  return (
    <div className="h-full flex flex-col p-8 bg-slate-50 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between mb-8">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <BrainCircuit className="text-orange-500" size={24} />
                    Study Quiz
                </h2>
                <p className="text-slate-500 text-sm mt-1">Test your knowledge of {file.name}</p>
            </div>
          {!loading && questions.length > 0 && !showResults && (
            <button
              onClick={() => setShowResults(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-md transition-colors"
            >
              Submit Answers
            </button>
          )}
          {!loading && showResults && (
             <button
             onClick={handleGenerateQuiz}
             className="px-6 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors"
           >
             New Quiz
           </button>
          )}
        </div>

        {questions.length === 0 && !loading && (
          <div className="text-center bg-white rounded-xl shadow-sm border border-slate-200 p-16">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <BrainCircuit className="text-orange-500" size={32} />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Ready to test your knowledge?</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">
              OmniPDF can generate a multiple-choice quiz based on the contents of your document to help you study.
            </p>
            <button
              onClick={handleGenerateQuiz}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              Generate Quiz
            </button>
          </div>
        )}

        {loading && (
          <div className="text-center py-20">
             <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
             </div>
             <p className="mt-6 text-slate-600 font-medium">Reading document & crafting questions...</p>
             <p className="text-slate-400 text-sm mt-2">This might take a moment.</p>
          </div>
        )}

        {questions.length > 0 && !loading && (
          <div className="space-y-6">
            {showResults && (
              <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-xl flex items-center justify-between animate-fade-in mb-6">
                <div>
                  <h3 className="text-lg font-bold text-emerald-800">Quiz Completed!</h3>
                  <p className="text-emerald-700">You scored {calculateScore()} out of {questions.length}</p>
                </div>
                <div className="text-3xl font-bold text-emerald-600">
                  {Math.round((calculateScore() / questions.length) * 100)}%
                </div>
              </div>
            )}

            {questions.map((q, qIdx) => (
              <div key={qIdx} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500 text-sm">
                    {qIdx + 1}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-slate-800 mb-4">{q.question}</h3>
                    <div className="space-y-3">
                      {q.options.map((option, oIdx) => {
                        const isSelected = userAnswers[qIdx] === option;
                        const isCorrect = option === q.correctAnswer;
                        const showStatus = showResults;

                        let cardClass = "border-slate-200 hover:border-blue-300 hover:bg-slate-50";
                        if (showStatus) {
                           if (isCorrect) cardClass = "border-emerald-500 bg-emerald-50";
                           else if (isSelected && !isCorrect) cardClass = "border-red-500 bg-red-50";
                           else cardClass = "border-slate-200 opacity-60";
                        } else if (isSelected) {
                            cardClass = "border-blue-500 bg-blue-50 ring-1 ring-blue-500";
                        }

                        return (
                          <button
                            key={oIdx}
                            onClick={() => handleAnswerSelect(qIdx, option)}
                            disabled={showResults}
                            className={`w-full text-left p-4 rounded-lg border transition-all flex items-center justify-between ${cardClass}`}
                          >
                            <span className={`text-sm ${showResults && isCorrect ? 'font-semibold text-emerald-900' : 'text-slate-700'}`}>
                                {option}
                            </span>
                            {showResults && isCorrect && <CheckCircle size={18} className="text-emerald-600" />}
                            {showResults && isSelected && !isCorrect && <XCircle size={18} className="text-red-500" />}
                            {!showResults && isSelected && <div className="w-4 h-4 rounded-full bg-blue-500" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizView;